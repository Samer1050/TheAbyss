


export default function About() {
 return (
  <main
   aria-labelledby="about-title"
   style={{
    maxWidth: 980,
    margin: '2rem auto',
    padding: '1.2rem',
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
    color: '#e6eef8',
   }}
  >
   <header style={{ marginBottom: '1.25rem' }}>
    <h1 id="about-title" style={{ fontSize: '1.9rem', margin: 0, color: '#ffd6e0' }}>
     About The Abyss
    </h1>
    <p style={{ marginTop: '0.5rem', opacity: 0.9 }}>
     A small social/marketplace hybrid demo built with React + TypeScript and a lightweight Node server.
    </p>
   </header>

   <section style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr', marginBottom: '1.25rem' }}>
    <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: 8 }}>
     <h2 style={{ marginTop: 0 }}>What this app does</h2>
     <ul>
      <li>Read/write posts with optional images or videos</li>
      <li>Lightweight authentication with JWT</li>
      <li>Small in-app marketplace and ownership tracking</li>
      <li>Client-side features like friends/online status and a responsive sidebar</li>
     </ul>
    </div>

    <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: 8 }}>
     <h2 style={{ marginTop: 0 }}>Tech stack</h2>
     <p style={{ margin: 0 }}>
      Frontend: React + Vite + TypeScript. Backend: Node + Express (small API). Styling is plain CSS under
      <code style={{ marginLeft: 6 }}>/Client/src/Styles</code>.
     </p>
    </div>
   </section>

   <section style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr', marginBottom: '1.25rem' }}>
    <article style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: 8 }}>
     <h3 style={{ marginTop: 0 }}>How to run locally</h3>
     <ol>
      <li>Open a terminal in <code>Client</code> and run your usual dev command (for example <code>npm run dev</code>).</li>
      <li>Start the server in the <code>Server</code> folder (for example <code>npm run start</code>).</li>
      <li>Open the app in your browser at the address shown by the dev server (commonly <code>http://localhost:5173</code> or similar).</li>
     </ol>
    </article>

    <aside style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 8 }}>
     <h3 style={{ marginTop: 0 }}>Contact & contributing</h3>
     <p style={{ margin: 0 }}>If you'd like help, file issues or open a PR on the repo. Small, focused changes are easiest to review.</p>
    </aside>
   </section>

   <footer style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
    <a href="/" style={{ color: '#9be7ff', textDecoration: 'underline' }}>Go back home</a>
    <span style={{ opacity: 0.8 }}>·</span>
    <a href="#" style={{ color: '#ffd6e0' }}>Project repo</a>
   </footer>
  </main>
 );
}