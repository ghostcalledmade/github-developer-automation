import React, { useEffect, useState } from 'react';

const api = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const tasks = [
  ['Continuous Integration', 'Lint, test and build on every push and pull request', 'Active'],
  ['Security Scanning', 'CodeQL and dependency review', 'Active'],
  ['AI Pull Request Review', 'Advisory AI review comments when configured', 'Optional'],
  ['Automatic Deployment', 'Deploy main branch to Render and Vercel', 'Configured by secrets']
];

export default function App() {
  const [health, setHealth] = useState('Checking');
  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch(`${api}/api/health`).then(r => r.ok ? r.json() : Promise.reject())
      .then(d => setHealth(d.status === 'ok' ? 'Operational' : 'Unavailable'))
      .catch(() => setHealth('API unavailable'));
  }, []);
  async function ask(e) {
    e.preventDefault(); setBusy(true); setAnswer('');
    try {
      const r = await fetch(`${api}/api/assistant`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({prompt}) });
      const d = await r.json();
      setAnswer(r.ok ? d.answer : (d.error || 'Request failed'));
    } catch { setAnswer('Could not connect to the API.'); }
    finally { setBusy(false); }
  }
  return <main className="shell">
    <header><div className="mark">⌘</div><div><p className="eyebrow">ENGINEERING WORKSPACE</p><h1>Developer Automation</h1><p className="sub">One workspace for delivery, quality and developer productivity.</p></div><span className="pill">ADVANCED</span></header>
    <section className="hero"><div><p className="eyebrow">PLATFORM STATUS</p><h2>Ship better software.<br/><em>Automate the routine.</em></h2><p className="sub">GitHub Actions · AI assistance · Security · Continuous delivery</p></div><div className="status"><span className="dot"/><strong>{health}</strong><small>API health</small></div></section>
    <section className="section"><div className="section-head"><div><p className="eyebrow">AUTOMATION LAYER</p><h2>Workflows</h2></div><span className="muted">4 capabilities</span></div><div className="cards">{tasks.map(([name,desc,state],i)=><article className="card" key={name}><div className="cardtop"><span className="symbol">{['↗','◇','✳','⇧'][i]}</span><span className="tag">{state}</span></div><h3>{name}</h3><p>{desc}</p></article>)}</div></section>
    <section className="assistant"><div><p className="eyebrow">AI DEVELOPER ASSISTANT</p><h2>Ask an engineering question</h2><p className="sub">Uses your server-side OpenAI configuration. The API key is never sent to the browser.</p></div><form onSubmit={ask}><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} maxLength={4000} placeholder="e.g. Help me design a safe release workflow..." required/><button disabled={busy || !prompt.trim()}>{busy ? 'Thinking…' : 'Ask assistant →'}</button></form>{answer && <pre className="answer">{answer}</pre>}</section>
    <footer>Developer Automation Platform <span>Built for GitHub-native delivery</span></footer>
  </main>;
}
