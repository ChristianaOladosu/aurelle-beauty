import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { api } from '../lib/api.js';
import { lab, vis } from './logic.js';
import { go } from './Quiz.jsx';

export const Part = ({ id, title, intro, children }) => (
  <section className="rsec" id={`r-${id}`} tabIndex={-1}><h2>{title}</h2>{intro && <p>{intro}</p>}{children}</section>
);

export function Contents({ items }) {
  const jump = (id) => {
    const target = document.getElementById(`r-${id}`);
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    target.focus({ preventScroll: true });
  };
  return <nav className="toc" aria-label="Report contents">{items.map(([id, t]) => <button key={id} className="chip" onClick={() => jump(id)}>{t}</button>)}</nav>;
}

export const Bullets = ({ items }) => <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>;

export const Table = ({ head, rows }) => (
  <div className="scroll"><table>
    <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((row, r) => (
      <tr key={r}>{row.map((cell, i) => (i ? <td key={i}>{cell}</td> : <th scope="row" key={i}>{cell}</th>))}</tr>
    ))}</tbody>
  </table></div>
);

export const Answers = ({ questions, answers }) => (
  <Part id="answers" title="What you told us">
    <Table head={['Question', 'Your answer']} rows={vis(questions, answers).map((q) => [q.t, lab(q, answers[q.k])])} />
  </Part>
);

export function SaveAndRestart({ kind, summary, setState }) {
  const { user, toast } = useStore();
  const [consent, setConsent] = useState(false);
  const save = async () => {
    if (!consent) return toast('Tick the box to save.');
    try {
      await api('/preferences', { method: 'PUT', body: { kind, summary, consent } });
      toast('Saved to your profile.');
    } catch (e) { toast(e.message); }
  };
  return (<>
    <div className="box" style={{ marginTop: 28 }}>
      {user ? <>
        <label className="check" htmlFor="consent">
          <input type="checkbox" id="consent" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I agree to save this {kind} to my beauty profile.
        </label>
        <button className="btn ghost" onClick={save}>Save to profile</button>
      </> : <p><Link to="/sign-in">Sign in</Link> to save this to your beauty profile. Your answers will stay while you do.</p>}
    </div>
    <div className="actions">
      <button className="btn ghost" onClick={() => go(setState, 1)}>Change my answers</button>
      <button className="btn ghost" onClick={() => { setState({ step: 0, a: {} }); scrollTo(0, 0); }}>Start again</button>
    </div>
  </>);
}
