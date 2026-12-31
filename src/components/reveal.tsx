"use client";
import { useEffect, useState } from "react";

/** A tick box that shows the password as text. Appears only when scripts run, because it does nothing without them. */
export function ShowPassword({ target }: { target: string }) {
  const [ready, setReady] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- shown only once scripts are running
  useEffect(() => setReady(true), []);
  if (!ready) return null;
  return (
    <label className="pick small">
      <input type="checkbox" onChange={(e) => document.getElementById(target)?.setAttribute("type", e.target.checked ? "text" : "password")} />
      <span>Show password</span>
    </label>
  );
}
