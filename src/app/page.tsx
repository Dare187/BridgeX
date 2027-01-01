import { redirect } from "next/navigation";
import { Focused } from "@/components/focus";
import { getFlash, getUser } from "@/lib/session";

const spans = [
  ["Discover", "Tell us what you've done, at work, at home or anywhere else. We find the skills in it and show you the words that prove them."],
  ["Learn", "Follow a short route with one clear step at a time. Send in what you made to open the next one."],
  ["Enable", "Say what helps you. Get free tools that fit, and tell us when something is hard to use."],
  ["Connect", "See work and opportunities that match your skills, with the access details up front."],
  ["Earn", "Get paid, and keep a record of the work you've done."],
];

export default async function Home() {
  const { notice } = await getFlash();
  if (!notice && (await getUser())) redirect("/today");
  return (
    <div className="page wide">
      {notice ? (
        <Focused id="notice" className="message good">
          <p id="notice-title">{notice}</p>
        </Focused>
      ) : null}
      <div className="hero">
        <h1>From what you can do to paid work.</h1>
        <p className="lead">BridgeX takes you there one step at a time. It is for everyone, and it is built so that disabled people can use every part of it.</p>
        <div className="row">
          <a className="button main" href="/join">
            Create your account
          </a>
          <a className="button second" href="/fit">
            Set text and colours first
          </a>
        </div>
      </div>
      <h2>Five spans, one bridge</h2>
      <p>Start with any of them.</p>
      <ol className="spans across">
        {spans.map(([name, what]) => (
          <li key={name} className="crossed">
            <h3>{name}</h3>
            <p>{what}</p>
          </li>
        ))}
      </ol>
      <h2>Made to be used your way</h2>
      <ul>
        <li>Works with a screen reader, a keyboard, a switch or your voice.</li>
        <li>Text up to twice the size, dark colours, or yellow on black.</li>
        <li>One thing on each page, in plain English.</li>
        <li>Light pages that don&rsquo;t eat your data.</li>
      </ul>
      <p>
        Been here before? <a href="/signin">Sign in</a>.
      </p>
    </div>
  );
}
