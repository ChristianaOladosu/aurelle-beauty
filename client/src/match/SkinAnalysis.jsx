import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { money } from '../lib/format.js';
import { Img, Section, Split, Head } from '../components/ui.jsx';
import { CARE, COND, SQ, TYPES, analyse, lab, vis } from './logic.js';
import Question, { go } from './Quiz.jsx';
import { Answers, Bullets, Contents, Part, SaveAndRestart, Table } from './Report.jsx';

export default function SkinAnalysis() {
  const { skin, setSkin } = useStore();
  const navigate = useNavigate();
  if (skin.step === 0) {
    return (
      <Split image="m5s" alt="Close portrait with natural skin texture">
        <Head eyebrow="Skin Analysis" title="Let’s get to know your skin.">Answer easy questions about your skin and what you want. It is fine if you only want to glow. You get a simple plan: what to use, when and how.</Head>
        <p className="note">About 4 minutes. This is not a doctor’s advice. Your answers stay in your browser unless you save them.</p>
        <button className="btn" onClick={() => go(setSkin, 1)}>Begin</button>{' '}
        <button className="link" onClick={() => navigate('/match')}>Back</button>
      </Split>
    );
  }
  if (skin.step <= vis(SQ, skin.a).length) {
    return <Question questions={SQ} state={skin} setState={setSkin} note="This helps you shop. It is not a doctor’s advice." />;
  }
  return <SkinReport answers={skin.a} />;
}

const climateAdvice = {
  humid: 'It is hot and sticky, so use thin layers and wash after heavy sweating.',
  harmattan: 'Harmattan dries the skin. Use a thicker cream at night, wash with warm water and look after your lips and hands.',
  ac: 'Air-conditioning dries the skin. Keep face cream near you, even if your face looks shiny.',
  mixed: 'Use lighter layers on hot, sticky days and thicker cream after long hours in air-conditioning.',
};
const labels = {
  glow: 'Niacinamide, vitamin C', hydration: 'Glycerin, hyaluronic acid, ceramides', oil: 'Niacinamide', tone: 'Niacinamide, vitamin C',
  marks: 'Niacinamide, azelaic acid, vitamin C', texture: 'Mild exfoliating acids',
  breakouts: 'Salicylic acid, benzoyl peroxide (ask a pharmacist first)', eyes: 'Glycerin, peptides', body: 'Shea butter, glycerin, urea',
};

function Routine({ steps }) {
  const { by } = useStore();
  return (
    <ol className="steps">{steps.map((x) => {
      const p = by(x.id);
      return (
        <li key={x.id}>
          <Link to={`/product/${p.id}`}><Img name={p.card || p.id} alt={p.name} className={p.card ? 'fit' : undefined} /></Link>
          <div><h3><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
            <p><b>How much:</b> {x.amt}<br /><b>How:</b> {x.how}<br /><b>Why you:</b> {x.why}</p></div>
        </li>
      );
    })}</ol>
  );
}

function SkinReport({ answers: o }) {
  const { by, addToBag, setBagOpen, setSkin, toast } = useStore();
  const r = analyse(o, by);
  const a = r.a;
  const goals = a.concerns;
  const [typeName, typeText] = TYPES[a.type];
  const headline = `${typeName} skin. You want help with ${goals.map((v) => CARE[v][0].toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`;

  const tips = [];
  if (a.spf !== 'daily') tips.push('Keep your sunscreen next to your toothbrush so you remember it.');
  if (a.sleep === 'low') tips.push('Poor sleep shows on the face. Try to sleep a little longer.');
  if (a.makeup !== 'rare') tips.push('Never sleep in makeup. Wash your brushes and sponges every week.');
  if (a.outdoor === 'high') tips.push('Carry sunscreen with you, stay in the shade at noon and wear a hat if you can.');
  if (a.breakouts !== 'never') tips.push('Keep your hands, hair oil and phone away from where you get pimples.');
  tips.push('Start one new product at a time, so you know what works for you.', 'Give your routine six to eight weeks before you decide.');

  const flags = [];
  if (a.breakouts === 'deep') flags.push('You have big or very frequent pimples. Please see a skin doctor (dermatologist). Shop products are not enough.');
  if (r.cond.some((x) => x === 'itchy' || x === 'rash')) flags.push('Please see a skin doctor or pharmacist about the itching or rash before you start new products.');
  else if (o.react === 'often') flags.push('Your skin reacts easily. A skin doctor can help you find out why.');

  const has = (id) => r.weekly.some((x) => x.id === id);
  const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, i) => {
    const extra = [];
    if (has('face-scrub') && (i === 2 || (a.type === 'oily' && i === 5))) extra.push('Face scrub');
    if (has('face-mask') && i === 6) extra.push('Face mask');
    if (has('body-scrub') && (i === 1 || i === 4)) extra.push('Body scrub');
    return [day, 'Morning routine', 'Evening routine', extra.join(', ') || 'Nothing extra'];
  });

  const productLink = (id) => <Link to={`/product/${id}`}>{by(id).name}</Link>;
  const price = (id) => money(by(id).sizes[0][1]);
  const scent = by(a.scent);
  const addSet = () => {
    const added = r.now.map((x) => addToBag(by(x.id), 0, by(x.id).shades ? 0 : null));
    if (added.includes(false)) toast('Some items are sold out and were not added.');
    setBagOpen(true);
  };

  return (
    <Section>
      <div className="split wide-r rhead">
        <div className="frame ph"><Img name="m3s" alt="Model holding brightening serum" /></div>
        <div>
          <div className="eyebrow">Your skin report</div><h1>{headline}</h1><p>{typeText}</p>
          <p className="note">This comes from your answers. It helps you shop. It is not a doctor’s advice.</p>
          {flags.map((f) => <p className="flag" key={f}>{f}</p>)}
        </div>
      </div>
      <Contents items={[['profile', 'Your skin'], ...(r.cond.length ? [['cond', 'Skin conditions']] : []), ['concerns', 'What you want'], ['am', 'Morning'], ['pm', 'Evening'], ['week', 'Your week'], ['plan', 'First month'], ['care', 'Good habits'], ['shop', 'Shopping list']]} />
      <div className="report">
        <Part id="profile" title="Your skin profile">
          <div className="meters">{r.meters.map(([name, value, why]) => (
            <div className="meter" key={name}><b>{name}</b><span>{value} of 5</span>
              <div role="img" aria-label={`${value} of 5`}>{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= value ? 'on' : ''} />)}</div>
              <p className="note">{why}</p></div>
          ))}</div>
          <h3>Right now</h3><p>{climateAdvice[a.climate]}</p>
        </Part>
        {r.cond.length > 0 && <Part id="cond" title="Your skin conditions">
          {r.cond.map((v) => <article className="concern" key={v}><h3>{COND[v][0]}</h3><p>{COND[v][1]}</p></article>)}
        </Part>}
        <Part id="concerns" title="What you want, one by one">
          {goals.map((v, i) => {
            const [title, productId, what, dos, donts] = CARE[v];
            return (
              <article className="concern" key={v}>
                <div className="eyebrow">Goal {i + 1}</div><h3>{title}</h3><p>{what}</p>
                <div className="pair"><div><h4>Do</h4><Bullets items={dos} /></div><div><h4>Avoid</h4><Bullets items={donts} /></div></div>
                <p>Start with {productLink(productId)}.</p>
              </article>
            );
          })}
        </Part>
        <Part id="am" title="Your morning routine" intro="Put on the thinnest product first and the thickest last. Sunscreen is always the end."><Routine steps={r.am} /></Part>
        <Part id="pm" title="Your evening routine" intro={a.time === 'short' ? 'Short, as you asked.' : 'Take your time and wash off the day.'}><Routine steps={r.pm} /></Part>
        <Part id="week" title="Your week">
          {r.weekly.length ? <Routine steps={r.weekly} />
            : <p>Nothing extra each week for now. {r.gentle ? 'Your skin is sensitive, so we left out scrubs.' : 'Your daily routine is enough to start.'}</p>}
          <Table head={['Day', 'Morning', 'Evening', 'Extra']} rows={week} />
        </Part>
        <Part id="plan" title="Your first month">
          <Table head={['When', 'What to do', 'What to watch for']} rows={[
            ['Days 1 to 3', 'Test first: put a little of each new product on your inner arm.', 'Itching, burning or a rash. If you see one, stop.'],
            ['Week 1', 'Use only face wash, cream and sunscreen.', 'Does your skin feel comfortable?'],
            ['Week 2', `Add ${by(CARE[goals[0]][1]).name.toLowerCase()} if you are not using it yet.`, 'Stinging, new bumps or tightness.'],
            ['Week 3', 'Add the other daily products, one every few days.', 'Which ones you enjoy using.'],
            ['Week 4', r.gentle ? 'Keep the same. Add nothing new.' : 'Add the weekly extras if your skin is calm.', 'Compare a photo with day one.'],
          ]} />
        </Part>
        <Part id="care" title="Good habits for you">
          <Bullets items={tips} />
          <h3>Words to look for on a label</h3><p>These are common ingredients. We have not confirmed what is in AURELLE products yet.</p>
          <Table head={['For', 'Look for']} rows={goals.map((v) => [CARE[v][0], labels[v]])} />
          <h3>Sunscreen</h3><p>Skin doctors usually advise sunscreen marked SPF 30 or higher that says "broad spectrum". Every skin colour needs it. We have not yet tested the SPF of the AURELLE sunscreen, so check before you rely on it.</p>
          <h3>When to see a skin doctor</h3><p>Go if you have painful pimples, a rash or itching that will not stop, a sudden change in skin colour, or a spot that is changing.</p>
        </Part>
        <Part id="shop" title="Your shopping list">
          <Table head={['Product', 'Priority', 'Sample price']} rows={[
            ...r.now.map((x) => [productLink(x.id), 'Buy now', price(x.id)]),
            ...r.later.map((x) => [productLink(x.id), 'Add later', price(x.id)]),
          ]} />
          <p className="price">Starting set: {money(r.spent)}</p>
          {r.later.length > 0 && <p className="note">"Add later" means it is above the amount you chose.</p>}
          <button className="btn" onClick={addSet}>Add starting set to bag</button>
          <h3 style={{ marginTop: 32 }}>A scent to go with it</h3>
          <p>You may like our {scent.family.toLowerCase()} perfume. {scent.desc} <Link to={`/product/${scent.id}`}>{scent.name}</Link></p>
        </Part>
        <Answers questions={SQ} answers={o} />
        <SaveAndRestart kind="skin analysis" setState={setSkin}
          summary={`${typeName} skin. Goals: ${lab(SQ.find((q) => q.k === 'concerns'), goals)}.`} />
      </div>
    </Section>
  );
}
