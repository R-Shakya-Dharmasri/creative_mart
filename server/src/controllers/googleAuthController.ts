import type { Request, Response } from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const google = new OAuth2Client();

// Google identity is verified on the server; only SriVora issues its session JWT.
export async function loginWithGoogle(req: Request, res: Response): Promise<void> {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const secret = process.env.JWT_SECRET;
  if (!clientId || !secret) {
    res.status(503).json({ message: "Google sign-in is not configured." });
    return;
  }
  if (!req.is("application/json")) {
    res.status(415).json({ message: "JSON request required." });
    return;
  }
  const credential: unknown = req.body?.credential;
  if (typeof credential !== "string" || !credential || credential.length > 16384) {
    res.status(400).json({ message: "Google credential is required." });
    return;
  }

  let payload;
  try {
    const ticket = await google.verifyIdToken({ idToken: credential, audience: clientId });
    payload = ticket.getPayload();
  } catch {
    res.status(401).json({ message: "Google sign-in could not be verified. Try again." });
    return;
  }
  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    res.status(401).json({ message: "A verified Google email is required." });
    return;
  }
  const googleId = payload.sub;
  // Only store avatar URLs returned by verified Google identity tokens.
  let photoUrl: string | undefined;
  if (payload.picture && payload.picture.length <= 2048) {
    try {
      const url = new URL(payload.picture);
      if (url.protocol === "https:" && (url.hostname === "googleusercontent.com" || url.hostname.endsWith(".googleusercontent.com"))) photoUrl = url.href;
    } catch { /* Invalid avatar URL; show initials instead. */ }
  }
  const email = payload.email.trim().toLowerCase();
  const displayName = payload.name?.trim().slice(0, 100) || "SriVora User";
  const name = displayName.length >= 2 ? displayName : "SriVora User";
  try {
    let user = await User.findOne({ googleId, authProvider: "google" });
    if (!user) {
      // Do not merge a local account (or a different Google identity) by email.
      if (await User.exists({ email })) {
        res.status(409).json({ message: "An account already uses this email. Sign in using its original method." });
        return;
      }
      try {
        user = await User.create({ name, email, googleId, photoUrl, authProvider: "google", role: "user", isActive: true });
      } catch (error: unknown) {
        if (typeof error !== "object" || error === null || !("code" in error) || error.code !== 11000) throw error;
        // Handle concurrent first sign-ins without linking unrelated accounts.
        user = await User.findOne({ googleId, authProvider: "google" });
        if (!user) {
          res.status(409).json({ message: "An account already uses this email. Sign in using its original method." });
          return;
        }
      }
    }
    if (!user.isActive) {
      res.status(403).json({ message: "Account is disabled." });
      return;
    }
    if (photoUrl && user.photoUrl !== photoUrl) {
      await User.updateOne({ _id: user._id, googleId, authProvider: "google" }, { $set: { photoUrl } });
      user.photoUrl = photoUrl;
    }
    const token = jwt.sign({ userId: user.id, role: "user" }, secret, { expiresIn: "2h" });
    res.status(200).json({ message: "Google sign-in successful", token, user: {
      id: user.id, name: user.name, email: user.email, role: user.role, authProvider: user.authProvider, photoUrl: user.photoUrl,
    } });
  } catch {
    // Do not log credentials or identity payloads.
    console.error("Google sign-in database or session error");
    res.status(500).json({ message: "Google sign-in failed. Please try again." });
  }
}
