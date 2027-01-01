"use client";
import { useEffect, useState } from "react";

/** Reads the main part of the page with the voice already on the device. Nothing is sent anywhere. */
export function Listen() {
  const [can, setCan] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser knows
    setCan("speechSynthesis" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);
  if (!can) return null;

  function toggle() {
    window.speechSynthesis.cancel();
    if (on) return setOn(false);
    const main = document.getElementById("main");
    const parts = [...(main?.querySelectorAll("h1,h2,h3,p,li,legend,label,dt,dd") ?? [])]
      .filter((e) => !e.querySelector("h1,h2,h3,p,li,label") && !e.closest("[data-quiet]"))
      .map((e) => (e as HTMLElement).innerText.trim())
      .filter(Boolean);
    parts.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-NG";
      if (i === parts.length - 1) u.onend = () => setOn(false);
      window.speechSynthesis.speak(u);
    });
    setOn(parts.length > 0);
  }
  return (
    <button type="button" className="plain" onClick={toggle} data-quiet>
      {on ? "Stop reading" : "Read this page aloud"}
    </button>
  );
}
