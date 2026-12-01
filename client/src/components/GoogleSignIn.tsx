import { useRef, useState } from "react";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { AxiosError } from "axios";
import { useNavigate } from "react-router-dom";
import { useUserAuth } from "../context/UserAuthContext";
import { useTheme } from "../context/ThemeContext";
import { loginWithGoogle } from "../services/userAuthService";

export default function GoogleSignIn({ disabled = false }: { disabled?: boolean }) {
  const { theme } = useTheme();
  const clientId = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const { refreshUser } = useUserAuth();
  const navigate = useNavigate();

  async function signIn(credential?: string) {
    if (pending.current || disabled) return;
    if (!credential) { setError("Google did not return a credential. Try again."); return; }
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await loginWithGoogle(credential);
      await refreshUser();
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof AxiosError ? err.response?.data?.message || "Google sign-in failed. Try again." : "Google sign-in failed. Try again.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  if (!clientId) return null;
  return <div className="mt-6 space-y-4">
    <div className="flex items-center gap-3 text-xs text-zinc-500"><span className="h-px flex-1 bg-zinc-800"/>OR<span className="h-px flex-1 bg-zinc-800"/></div>
    {busy ? <p role="status" className="text-center text-sm text-zinc-400">Signing in with Google…</p> :
      disabled ? <p className="text-center text-sm text-zinc-500">Please wait for sign-in to finish.</p> :
      <div className="flex justify-center">
        <GoogleOAuthProvider clientId={clientId} onScriptLoadError={() => setError("Google sign-in could not load. Check your connection and try again.")}>
          <GoogleLogin onSuccess={response => void signIn(response.credential)} onError={() => setError("Google sign-in was unsuccessful. Please try again.")} theme={theme === "dark" ? "filled_black" : "outline"} size="large" shape="rectangular" text="continue_with" />
        </GoogleOAuthProvider>
      </div>}
    {error && <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-400">{error}</p>}
  </div>;
}
