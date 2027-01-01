import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Nav } from "@/components/nav";
import { Listen } from "@/components/listen";
import { FIT_COOKIE, readFit } from "@/lib/fit";
import { getUser } from "@/lib/session";
import "./globals.css";

// Drawn by the Braille Institute for people with low vision: letters such as I, l and 1 can't be mistaken for each other.
const font = Atkinson_Hyperlegible_Next({ variable: "--font", subsets: ["latin"], adjustFontFallback: false });

export const metadata: Metadata = {
  title: "BridgeX: from what you can do to paid work",
  description: "Find the skills you already have, learn new ones, set up the tools that help you and get to paid work. Built so that disabled and non-disabled people can use all of it.",
};

export default async function Layout({ children }: { children: ReactNode }) {
  const fit = readFit((await cookies()).get(FIT_COOKIE)?.value);
  const user = await getUser();
  return (
    <html lang="en-NG" className={font.variable} data-size={fit.size} data-colour={fit.colour} data-space={fit.space} data-motion={fit.motion}>
      <body>
        <a className="skip" href="#main">
          Skip to the main part
        </a>
        <header className="top">
          <a href={user ? "/today" : "/"} className="name" aria-label="BridgeX home">
            Bridge<b>X</b>
          </a>
          <Nav signedIn={!!user} team={!!user?.team} />
          {fit.listen === "on" ? <Listen /> : null}
          <a href="/fit" className="fitlink">
            Text and colours
          </a>
        </header>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <footer className="foot">
          {user ? <a href="/barriers">Something is hard to use</a> : null}
          <a href="/privacy">Your information</a>
          {user ? (
            <form method="post" action="/do/signout">
              <button className="plain">Sign out</button>
            </form>
          ) : null}
          <p>BridgeX brings together SkillBridge and Abled Me. It gives guidance. It can&rsquo;t promise a job.</p>
        </footer>
      </body>
    </html>
  );
}
