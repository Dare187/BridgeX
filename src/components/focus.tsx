"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Moves focus to a message when the page opens, so it is the first thing a screen reader says. */
export function Focused({ children, className, id }: { children: ReactNode; className: string; id: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.focus(), []);
  return (
    <div ref={box} id={id} tabIndex={-1} role="group" aria-labelledby={`${id}-title`} className={className}>
      {children}
    </div>
  );
}
