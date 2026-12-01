import { useState } from "react";
export default function Avatar({ name, photo, size = 36 }: { name: string; photo?: string; size?: number }) {
  const [failed, setFailed] = useState("");
  const initials = name.replace(/^\[DEMO\]\s*/, "").trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join("") || "U";
  return <span className="sv-avatar" style={{ width: size, height: size, fontSize: size * .34 }} aria-hidden="true">{photo && failed !== photo ? <img src={photo} alt="" referrerPolicy="no-referrer" onError={() => setFailed(photo)} /> : initials}</span>;
}
