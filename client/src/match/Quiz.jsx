import { useStore } from '../lib/store.jsx';
import { Section } from '../components/ui.jsx';
import { DEPTHS, answered, vis } from './logic.js';

export function Progress({ step, of }) {
  return (
    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={of} aria-valuenow={step} aria-label="Progress">
      <i style={{ width: `${(step / of) * 100}%` }} />
    </div>
  );
}

export function Steps({ onBack, onNext, ok = true, last }) {
  return (
    <div className="actions">
      <button className="btn ghost" onClick={onBack}>Back</button>
      <button className="btn" onClick={onNext} disabled={!ok}>{last ? 'See my report' : 'Continue'}</button>
    </div>
  );
}

export const go = (setState, step) => { setState((s) => ({ ...s, step })); scrollTo(0, 0); };

export default function Question({ questions, state, setState, extra = 0, note, children }) {
  const { toast } = useStore();
  const list = vis(questions, state.a);
  const q = list[state.step - 1];
  const a = state.a[q.k];
  const of = list.length + extra;

  const choose = (value) => {
    let next = value;
    if (q.multi) {
      const current = a || [];
      if (current.includes(value)) next = current.filter((x) => x !== value);
      else if (value === 'none') next = ['none'];
      else {
        const rest = current.filter((x) => x !== 'none');
        if (rest.length >= q.multi) return toast(`Choose up to ${q.multi}. Remove one first.`);
        next = [...rest, value];
      }
    }
    setState((s) => ({ ...s, a: { ...s.a, [q.k]: next } }));
  };

  return (
    <Section><div className="quiz">
      <Progress step={state.step - 1} of={of} />
      <div className="eyebrow">{q.s} · {state.step} of {of}</div>
      <h2>{q.t}</h2>
      {q.help && <p className="note">{q.help}</p>}
      {q.k === 'depth'
        ? <div className="depths">{DEPTHS.map((c, i) => (
            <button key={c} style={{ background: c, color: i > 4 ? '#fff' : '#302522' }} aria-pressed={a === String(i)}
              aria-label={`Depth ${i + 1} of 10`} onClick={() => choose(String(i))}>{i + 1}</button>
          ))}</div>
        : <div className="answers">{q.o.map(([v, label, detail]) => (
            <button key={v} className="ans" aria-pressed={[].concat(a ?? []).includes(v)} onClick={() => choose(v)}>
              {label}{detail && <small>{detail}</small>}
            </button>
          ))}</div>}
      {children?.(q)}
      <Steps ok={answered(q, a)} last={state.step === of} onBack={() => go(setState, state.step - 1)} onNext={() => go(setState, state.step + 1)} />
      <p className="note">{note}</p>
    </div></Section>
  );
}
