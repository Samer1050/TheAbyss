import { useState, useMemo } from 'react';

type Message = {
 id: number;
 sender: string;
 text: string;
 createdAt: string;
};

type Thread = {
 id: number;
 withUser: string;
 avatar?: string;
 lastMessage: string;
 unread: number;
 messages: Message[];
};
const DEFAULT_PFP = 'https://www.gravatar.com/avatar?d=mp';

// build fake threads based on the viewer's username
const buildThreadsForViewer = (viewer: string | null): Thread[] => {
 const makeThread = (id: number, name: string, unread = 0): Thread => ({
  id,
  withUser: name,
  avatar: DEFAULT_PFP,
  lastMessage: 'Hey, check this out!',
  unread,
  messages: [
   { id: id * 10 + 1, sender: name, text: `Hello ${viewer}`, createdAt: '2025-11-17T09:00:00Z' },
   { id: id * 10 + 2, sender: 'You', text: `Hey ${name}`, createdAt: '2025-11-17T09:05:00Z' }
  ]
 });

 if (!viewer) return [makeThread(1, 'CyberNinja', 1), makeThread(2, 'NeonKnight', 0), makeThread(3, 'PixelWarrior', 2)];

 const v = viewer.toLowerCase();
 if (v === 'genji') return [makeThread(1, 'Tracer', 2), makeThread(2, 'Mercy', 0), makeThread(3, 'Hanzo', 1)];
 if (v.includes('mesmer')) return [makeThread(1, 'Malenia', 2), makeThread(2, 'Radahn', 0), makeThread(3, 'Ranni', 1)];
 if (v === 'hornet') return [makeThread(1, 'Lace', 2), makeThread(2, 'Shakra', 0), makeThread(3, 'Forge', 1)];

 return [makeThread(1, 'CyberNinja', 1), makeThread(2, 'NeonKnight', 0), makeThread(3, 'PixelWarrior', 2)];
};

export default function Messages() {
 // determine viewer username from token (if present)
 const viewer = useMemo(() => {
  try {
   const token = localStorage.getItem('accessToken');
   if (!token) return null;
   const payload = JSON.parse(atob(token.split('.')[1]));
   return payload.username || null;
  } catch {
   return null;
  }
 }, []);

 const threads = useMemo(() => buildThreadsForViewer(viewer), [viewer]);
 const [activeThreadId, setActiveThreadId] = useState<number | null>(threads[0]?.id ?? null);

 const activeThread = threads.find(t => t.id === activeThreadId) || null;

 return (
  <main style={{ padding: '1.25rem', maxWidth: 980, margin: '1rem auto', color: '#e6eef8' }}>
   <h1 style={{ color: '#ffd6e0' }}>Messages</h1>
   <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1rem', marginTop: '1rem' }}>
    <aside style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 8, padding: '0.6rem' }}>
     <h3 style={{ margin: '0 0 0.6rem 0' }}>Conversations</h3>
     <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {threads.map(t => (
       <button key={t.id} onClick={() => setActiveThreadId(t.id)} style={{ textAlign: 'left', padding: '0.6rem', borderRadius: 6, background: t.id === activeThreadId ? 'rgba(155,231,255,0.06)' : 'transparent', border: 'none', cursor: 'pointer', color: '#e6eef8' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
         <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
          <img src={t.avatar || DEFAULT_PFP} alt={t.withUser} style={{ width: 40, height: 40, borderRadius: 999, objectFit: 'cover' }} />
          <div>
           <div style={{ fontWeight: 700 }}>{t.withUser}</div>
           <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>{t.lastMessage}</div>
          </div>
         </div>
         <div style={{ textAlign: 'right' }}>
          {t.unread > 0 ? <span style={{ background: '#e23f6f', color: '#fff', padding: '0.12rem 0.45rem', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700 }}>{t.unread}</span> : <span style={{ opacity: 0.6, fontSize: '0.85rem' }}>Now</span>}
         </div>
        </div>
       </button>
      ))}
     </div>
    </aside>

    <section style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 8, padding: '0.8rem', minHeight: 300 }}>
     {activeThread ? (
      <>
       <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
         <h2 style={{ margin: 0 }}>{activeThread.withUser}</h2>
         <div style={{ opacity: 0.8, fontSize: '0.9rem' }}>{activeThread.lastMessage}</div>
        </div>
        <div>
         <button style={{ padding: '0.4rem 0.6rem', borderRadius: 6, background: 'transparent', border: '1px solid rgba(255,255,255,0.06)', color: '#e6eef8' }}>Info</button>
        </div>
       </header>

       <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {activeThread.messages.map(m => (
         <div key={m.id} style={{ alignSelf: m.sender === 'You' ? 'flex-end' : 'flex-start', background: m.sender === 'You' ? 'linear-gradient(90deg, rgba(139,38,53,0.9), rgba(107,39,55,0.9))' : 'rgba(255,255,255,0.03)', color: m.sender === 'You' ? '#fff' : '#e6eef8', padding: '0.6rem 0.8rem', borderRadius: 8, maxWidth: '72%' }}>
          <div style={{ fontSize: '0.9rem' }}>{m.text}</div>
          <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '0.25rem' }}>{new Date(m.createdAt).toLocaleString()}</div>
         </div>
        ))}
       </div>

       <footer style={{ marginTop: '1rem' }}>
        <form onSubmit={(e) => { e.preventDefault(); alert('This is a fake demo.'); }}>
         <input placeholder="Write a message..." style={{ width: '100%', padding: '0.6rem', borderRadius: 6, border: '1px solid rgba(255,255,255,0.06)', background: 'transparent', color: '#e6eef8' }} />
        </form>
       </footer>
      </>
     ) : (
      <div style={{ opacity: 0.9 }}>Select a conversation to view messages.</div>
     )}
    </section>
   </div>
  </main>
 );
}
