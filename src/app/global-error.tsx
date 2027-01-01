"use client";
import "./globals.css";

/** Shown when the layout itself fails, for example when the database can't be reached. error.tsx can't catch that. */
export default function GlobalProblem() {
  return (
    <html lang="en-NG" data-colour="auto">
      <body>
        <title>Error: something went wrong on our side | BridgeX</title>
        <main className="page">
          <h1>Something went wrong on our side</h1>
          <p className="lead">It isn&rsquo;t anything you did. Please wait a minute, then try again.</p>
          <p>
            <a href="/">Go to the start</a>
          </p>
        </main>
      </body>
    </html>
  );
}
