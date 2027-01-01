export const metadata = { title: "Page not found | BridgeX" };

export default function NotFound() {
  return (
    <div className="page">
      <h1>We can&rsquo;t find that page</h1>
      <p className="lead">The link may be old, or typed wrongly.</p>
      <p>
        <a href="/">Go to the start</a>
      </p>
    </div>
  );
}
