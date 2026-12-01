import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import dns from "node:dns";
import User from "../src/models/User.js";
import { Seller, Listing } from "../src/marketplace/models.js";
import { connectDB } from "../src/config/db.js";

const creators = [
  { key: "pixelcraft", name: "PixelCraft Studio", category: "Graphic Design", bio: "Brand identity, social media campaigns and polished visual designs for small businesses.", services: [
    { title: "Social Media Campaign Design", description: "A coordinated set of promotional graphics for your brand.", price: 1500 },
    { title: "Minimal Brand Identity", description: "Clean visual direction, logo concept and brand color palette.", price: 5000 }] },
  { key: "frameflow", name: "FrameFlow Studio", category: "Video Editing", bio: "Story-driven edits, reels and promotional videos with clean transitions and cinematic color.", services: [
    { title: "Short Form Video Editing", description: "Vertical social video editing with titles and transitions. Sample motion preview included.", price: 3500, video: true },
    { title: "Cinematic Promo Edit", description: "Promotional editing, color grading and visual storytelling.", price: 8500 }] },
  { key: "motionverse", name: "MotionVerse Studio", category: "Motion Graphics", bio: "Animated logos, kinetic typography and motion graphics for modern digital brands.", services: [
    { title: "Animated Logo Reveal", description: "An animated brand reveal with a short sample motion preview.", price: 4500, video: true },
    { title: "Kinetic Typography", description: "Dynamic text animation for explainers and advertisements.", price: 6500 }] },
  { key: "lenscraft", name: "LensCraft Studio", category: "Photography", bio: "Creative product and portrait photography concepts, with attention to lighting and composition.", services: [
    { title: "Product Photography Concept", description: "Product styling and visual planning. Preview is a concept illustration, not a real shoot.", price: 5000 },
    { title: "Portrait Session Concept", description: "Portrait lighting and composition planning. Illustrative preview.", price: 7000 }] },
  { key: "nova", name: "Nova Interface", category: "UI/UX Design", bio: "Responsive web interfaces, mobile app concepts and user-centered visual systems.", services: [
    { title: "Landing Page UI Design", description: "A responsive landing page design concept for your product.", price: 6000 },
    { title: "Mobile App UI Kit", description: "A coordinated set of mobile app screens and reusable components.", price: 12000 }] },
  { key: "brandbloom", name: "BrandBloom Studio", category: "Graphic Design", bio: "Colorful marketing graphics, packaging concepts and event designs.", services: [
    { title: "Event Poster Design", description: "A bold print and social-ready event poster concept.", price: 2000 },
    { title: "Packaging Design Concept", description: "A cohesive visual concept for retail product packaging.", price: 7500 }] },
];
const oid = (key: string) => new mongoose.Types.ObjectId(createHash("sha256").update("srivora-demo-creators-v1:"+key).digest("hex").slice(0,24));
const storage = path.resolve("uploads", "seller-media");
const assets = path.resolve("scripts", "demo-creators-assets");
const args = process.argv.slice(2);
const apply = args.length === 1 && args[0] === "--apply";
const remove = args.length === 1 && args[0] === "--remove";
const phone = (process.env.SRIVORA_DEMO_WHATSAPP ?? "").trim().replace(/^\+/, "");
const demoPhone = phone || "DEMO"; // non-dialable sentinel; frontend handles it explicitly.
const demoEmail = (key: string) => `srivora-demo-${key}@example.invalid`;
const demoName = (name: string) => `[DEMO] ${name}`;
const mediaName = (key: string, i: number, video: boolean) => `srivora-demo-v1-${key}-${i+1}.${video?"mp4":"png"}`;

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Demo seeding is disabled in production.");
  if (!apply && !remove) throw new Error("Run with exactly --apply or --remove from the server directory.");
  if (apply && phone && !/^[1-9]\d{7,14}$/.test(phone)) throw new Error("Use your own international test WhatsApp number, digits only (optional leading +).");
  if (apply) for (const c of creators) for (const [i,s] of c.services.entries()) await fs.access(path.join(assets,mediaName(c.key,i,!!s.video)));
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
  await connectDB();
  console.log(`Target database: ${mongoose.connection.name} (explicit ${remove?"remove":"apply"})`);
  // Validate ownership before writing or removing any records.
  for (const c of creators) {
    const userId=oid(c.key+":user"), sellerId=oid(c.key+":seller");
    const user=await User.findOne({$or:[{_id:userId},{email:demoEmail(c.key)}]});
    if (user && (String(user._id)!==String(userId)||user.email!==demoEmail(c.key)||user.name!==demoName(c.name))) throw new Error(`Demo account collision: ${c.key}`);
    const seller=await Seller.findOne({$or:[{_id:sellerId},{userId}]});
    if(seller && (!seller._id.equals(sellerId)||!seller.userId.equals(userId)||seller.displayName!==demoName(c.name))) throw new Error(`Demo seller collision: ${c.key}`);
    for(const [i,s] of c.services.entries()) {
      const listing=await Listing.findById(oid(c.key+":listing:"+i));
      if(listing&&(!listing.sellerId.equals(sellerId)||listing.fileName!==mediaName(c.key,i,!!s.video))) throw new Error(`Demo listing collision: ${c.key}/${i}`);
    }
    if(remove && await Listing.exists({sellerId,_id:{$nin:c.services.map((_,i)=>oid(c.key+":listing:"+i))}})) throw new Error(`Unexpected listings on ${c.key}; refusing cleanup.`);
  }
  if(apply) await fs.mkdir(storage,{recursive:true});
  for(const c of creators) {
    const userId=oid(c.key+":user"), sellerId=oid(c.key+":seller");
    if(remove) {
      for(const [i,s] of c.services.entries()) {
        const name=mediaName(c.key,i,!!s.video);
        await Listing.deleteOne({_id:oid(c.key+":listing:"+i),sellerId,fileName:name});
        await fs.rm(path.join(storage,name),{force:true});
      }
      await Seller.deleteOne({_id:sellerId,userId,displayName:demoName(c.name)});
      await User.deleteOne({_id:userId,email:demoEmail(c.key),name:demoName(c.name)});
      console.log(`Removed demo: ${c.name}`);
      continue;
    }
    // Passwords are random and never printed; demo accounts are not intended for login.
    if(!await User.exists({_id:userId})) await User.create({_id:userId,name:demoName(c.name),email:demoEmail(c.key),passwordHash:await bcrypt.hash(randomBytes(32).toString("hex"),12),authProvider:"local",role:"user",isActive:true});
    await Seller.updateOne({_id:sellerId,userId},{$set:{whatsapp:demoPhone},$setOnInsert:{displayName:demoName(c.name),category:c.category,bio:"Fictional demo profile. "+c.bio,status:"approved"}},{upsert:true,runValidators:true});
    for(const [i,s] of c.services.entries()) {
      const fileName=mediaName(c.key,i,!!s.video);
      await fs.copyFile(path.join(assets,fileName),path.join(storage,fileName));
      await Listing.updateOne({_id:oid(c.key+":listing:"+i),sellerId},{$setOnInsert:{title:s.title,description:"Demo portfolio sample. "+s.description,category:c.category,price:s.price,fileName,mime:s.video?"video/mp4":"image/png",status:"approved"}},{upsert:true,runValidators:true});
    }
    console.log(`Seeded demo: ${c.name} (${c.services.length} listings)`);
  }
  console.log(remove?"Demo cleanup complete.":`Seed complete: ${creators.length} creators, ${creators.reduce((n,c)=>n+c.services.length,0)} listings. WhatsApp ${phone?"uses your supplied test number":"disabled until a test number is supplied"}.`);
}
main().catch(err=>{console.error(err instanceof Error?err.message:err);process.exitCode=1;}).finally(async()=>{await mongoose.disconnect();});
