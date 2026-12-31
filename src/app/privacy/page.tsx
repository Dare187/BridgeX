import { Page, titled } from "@/components/page";

export const generateMetadata = () => titled("Your information");

export default function Privacy() {
  return (
    <Page title="Your information" lead="What BridgeX keeps, who can see it and how to delete it.">
      <h2>What we keep</h2>
      <ul>
        <li>Your name, email address and a scrambled form of your password that nobody can read.</li>
        <li>The stories, skills, work and applications you add.</li>
        <li>What helps you, only if you answer and agree. We never ask for a diagnosis.</li>
        <li>For under-18s, the name of the parent or guardian who agreed.</li>
      </ul>
      <h2>Who can see it</h2>
      <ul>
        <li>You can see all of it.</li>
        <li>The BridgeX team&rsquo;s pages show problems you report, with your name so they can help, and totals such as how many people have paid work.</li>
        <li>The team&rsquo;s pages don&rsquo;t show your stories or what helps you. The people who run the database could reach them, and should do so only to fix a fault.</li>
        <li>Employers see nothing unless you give them your work profile.</li>
      </ul>
      <h2>Your choices</h2>
      <ul>
        <li>Delete a story, a skill or a record of paid work on its own page.</li>
        <li>Delete what helps you on the <a href="/tools">tools page</a>.</li>
        <li>Delete your whole account on the <a href="/me">Me page</a>.</li>
      </ul>
      <h2>Cookies</h2>
      <p>We use two: one keeps you signed in, and one remembers your text and colours. Neither follows you to other sites.</p>
    </Page>
  );
}
