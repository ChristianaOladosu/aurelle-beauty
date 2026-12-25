import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { money } from '../lib/format.js';
import { Head, Img, Section, Split } from '../components/ui.jsx';
import { CQ, DEPTHS, PANS, code, lab, undertone, vis } from './logic.js';
import Question, { Progress, Steps, go } from './Quiz.jsx';
import { Answers, Bullets, Contents, Part, SaveAndRestart, Table } from './Report.jsx';

const readFile = (file, done) => {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => done(reader.result);
  reader.readAsDataURL(file);
};

const luminance = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;

// Reads the tapped patch on the customer's own device and returns the closest depth (0 to 9).
function closestDepth(event) {
  const image = event.currentTarget;
  const box = image.getBoundingClientRect();
  const scale = image.naturalWidth / box.width;
  const n = Math.max(9, Math.round(image.naturalWidth / 60));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = n;
  const g = canvas.getContext('2d');
  g.drawImage(image, (event.clientX - box.left) * scale - n / 2, (event.clientY - box.top) * scale - n / 2, n, n, 0, 0, n, n);
  const data = g.getImageData(0, 0, n, n).data;
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum += luminance(data[i], data[i + 1], data[i + 2]);
  const average = sum / (data.length / 4);
  const distance = DEPTHS.map((h) => Math.abs(luminance(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))) - average));
  return distance.indexOf(Math.min(...distance));
}

export default function ShadeFinder() {
  const { shade: s, setShade } = useStore();
  const navigate = useNavigate();
  const n = vis(CQ, s.a).length;
  const set = (patch) => setShade((old) => ({ ...old, ...patch }));

  if (s.step === 0) {
    return (
      <Split image="m3c" alt="Model with freckles and curly hair">
        <Head eyebrow="AURELLE Shade Finder" title="Don’t know your shade? We will help.">You do not need to know any makeup words. If you are not sure, use a photo and three easy checks. You get your shades and simple steps to put them on.</Head>
        <p className="note">About 3 minutes. Our shades are still ideas until we test them on real products.</p>
        <button className="btn" onClick={() => go(setShade, 1)}>Begin</button>{' '}
        <button className="link" onClick={() => navigate('/match')}>Back</button>
      </Split>
    );
  }

  if (s.step <= n) {
    return (
      <Question questions={CQ} state={s} setState={setShade} extra={2} note="These shades are still ideas. We have not tested them on real products yet.">
        {(q) => q.k === 'depth' && (
          <div className="box" style={{ marginTop: 20 }}>
            <h3>Not sure? Use a photo</h3>
            <p className="note">Take a photo near a window, with no filter and no makeup. Then tap your cheek on the photo. It stays on your device.</p>
            <div className="field"><label htmlFor="tone">Choose a photo</label>
              <input id="tone" type="file" accept="image/*" onChange={(e) => readFile(e.target.files[0], (tone) => set({ tone, picked: null }))} /></div>
            {s.tone && <img id="tonepic" src={s.tone} alt="Your photo. Tap your cheek." style={{ maxHeight: 340, cursor: 'crosshair' }}
              onClick={(e) => { const picked = closestDepth(e); setShade((old) => ({ ...old, picked, a: { ...old.a, depth: String(picked) } })); }} />}
            {s.picked != null && <p role="status"><b>Closest match: {s.picked + 1}.</b> It is selected above. Light can change photo colours, so change it if it looks wrong.</p>}
          </div>
        )}
      </Question>
    );
  }

  const extra = (title, body, last) => (
    <Section><div className="quiz">
      <Progress step={s.step - 1} of={n + 2} />
      <div className="eyebrow">Optional · {s.step} of {n + 2}</div>
      <h2>{title}</h2>{body}
      <Steps last={last} onBack={() => go(setShade, s.step - 1)} onNext={() => go(setShade, s.step + 1)} />
    </div></Section>
  );
  if (s.step === n + 1) {
    return extra('Do you already wear a foundation?',
      <div className="field" style={{ margin: '20px 0' }}><label htmlFor="ref">Brand and shade (optional)</label>
        <input id="ref" value={s.ref || ''} onChange={(e) => set({ ref: e.target.value })} /></div>);
  }
  if (s.step === n + 2) {
    return extra('Add a photo in natural light?', <>
      <p>This is optional. The photo stays on your device, is not uploaded or saved, and is not used to calculate your match.</p>
      <div className="field"><label htmlFor="photo">Choose a photo</label>
        <input id="photo" type="file" accept="image/*" onChange={(e) => readFile(e.target.files[0], (photo) => set({ photo }))} /></div>
      {s.photo && <img src={s.photo} alt="Your photo" style={{ maxHeight: 260 }} />}
    </>, true);
  }
  return <ShadeReport state={s} />;
}

const PAN_COLOURS = ['#EBD8C4', '#CFAE8E', '#8F7364', '#8A5B43', '#B87470', '#A8606C', '#78283A', '#553040', '#8C6248', '#D9B4A0', '#4A2C25', '#B4664C'];
const LIP_PARTS = { 'lip-liner': 0, lipstick: 1, 'lip-gloss': 2 };
const PAIRS = {
  'Caramel Nude': ['Terracotta', 'Caramel Nude', 'Caramel Nude'], 'Dusty Rose': ['Dusty Rose', 'Dusty Rose', 'Dusty Rose'],
  Terracotta: ['Terracotta', 'Terracotta', 'Caramel Nude'], Berry: ['Plum', 'Berry', 'Berry'], Plum: ['Plum', 'Plum', 'Berry'],
};
const EYES = {
  soft: [['Everyday wash', [2, 3, 4], 'Sand over the lid, taupe in the crease, cocoa close to the lashes.'], ['Rose veil', [1, 5, 6], 'Ivory at the inner corner, rose on the lid, mauve in the centre.'], ['Quiet definition', [1, 3, 11], 'Keep the lid light and press espresso along the upper lashes.']],
  glow: [['Golden hour', [2, 9, 12], 'Terracotta in the crease, bronze on the lid, sand under the brow.'], ['Champagne light', [10, 4, 9], 'Pink champagne in the centre, cocoa outside, bronze to blend.'], ['Warm smoke', [12, 4, 11], 'Terracotta first, cocoa outer corner, a touch of espresso.']],
  bold: [['Plum smoke', [6, 8, 11], 'Mauve on the lid, plum outer corner, espresso at the lash line.'], ['Wine statement', [7, 8, 5], 'Wine across the lid, plum to deepen, rose to soften the edge.'], ['Bronze edge', [9, 11, 10], 'Bronze lid, a sharp espresso wing, champagne at the inner corner.']],
};

const Dot = ({ colour, name }) => <span className="tag"><i style={{ background: colour }} />{name}</span>;

function ShadeReport({ state: s }) {
  const { by, addToBag, setBagOpen, setShade, toast } = useStore();
  const o = s.a;
  const a = { ...o, lip: o.lip === '?' ? (+o.depth >= 6 ? 'Berry' : +o.depth >= 3 ? 'Terracotta' : 'Dusty Rose') : o.lip };
  const d = +a.depth, u = undertone(a), deep = d >= 6, mid = d >= 3 && d < 6, lighter = Math.max(0, d - 1), deeper = Math.min(9, d + 1);
  const warm = u === 'W' || u === 'O';
  const day = deep ? ['Terracotta', warm ? 'Terracotta' : 'Berry', warm ? 'Caramel Nude' : 'Dusty Rose']
    : mid ? [warm ? 'Terracotta' : 'Dusty Rose', warm ? 'Caramel Nude' : 'Dusty Rose', 'Dusty Rose']
    : ['Dusty Rose', warm ? 'Caramel Nude' : 'Dusty Rose', 'Dusty Rose'];
  const evening = deep ? ['Plum', 'Plum', 'Berry'] : ['Plum', 'Berry', 'Berry'];
  const blush = { soft: 'A small amount on the apples, blended back towards the ear.', glow: 'Sweep high on the cheekbone and a little across the nose.', bold: 'Build along the cheekbone up towards the temple.' }[a.look];
  const cover = { sheer: 'Use one thin layer, spread with fingers or a damp sponge. Spot-conceal only where you wish.', medium: 'Apply one even layer, then add a second only around the nose, chin or marks.', full: 'Build two thin layers rather than one thick one, letting the first settle.' }[a.coverage];
  const finish = { matte: 'Press setting powder over the whole face with a puff, then keep highlighter small.', natural: 'Powder only the forehead, sides of nose and chin.', glow: 'Powder lightly under the eyes and nose only, and add highlighter on the high points.' }[a.finish];
  const prep = { dry: 'Moisturise well and wait a few minutes before foundation. Keep powder light.', oily: 'Use a thin moisturiser, let sunscreen set fully and carry blotting paper.', combination: 'Richer on the cheeks, lighter through the centre, powder your forehead and nose.', balanced: 'Moisturiser, sunscreen, then straight into makeup.' }[a.type];
  const lipShades = by('lipstick').shades;
  const lipDot = (name, i) => <Dot key={i} name={name} colour={lipShades.find((x) => x[0] === name)[1]} />;
  const kit = ['foundation', 'concealer', 'setting-powder', 'blush', a.look === 'bold' ? 'lip-liner' : 'lip-gloss', 'lipstick', ...(a.look !== 'soft' ? ['bronzer', 'highlighter'] : []), 'eyeshadow'];
  const kitShade = (id) => (id === 'foundation' ? code(d, u) : id === 'concealer' ? code(lighter, u) : id in LIP_PARTS ? PAIRS[a.lip][LIP_PARTS[id]] : 'One shade');

  const addKit = () => {
    const added = kit.map((id) => {
      const p = by(id);
      let shadeIndex = null;
      if (p.shades) {
        shadeIndex = p.shades.length === 1 ? 0 : id === 'foundation' ? d : id === 'concealer' ? lighter
          : p.shades.findIndex((x) => x[0] === PAIRS[a.lip][LIP_PARTS[id]]);
      }
      return addToBag(p, 0, shadeIndex);
    });
    if (added.includes(false)) toast('Some items are sold out and were not added.');
    setBagOpen(true);
  };

  const cell = (depth, label, why) => (
    <div className="shade"><span style={{ background: DEPTHS[depth] }} /><b>{code(depth, u)}</b><small>{label}</small><p className="note">{why}</p></div>
  );

  return (
    <Section>
      <div className="split wide-r rhead">
        <div className="frame ph"><Img name={{ soft: 'm2c', glow: 'm3c', bold: 'm4c' }[a.look]} alt="Model wearing AURELLE colour" /></div>
        <div>
          <div className="eyebrow">Your colour report</div><h1>{code(d, u)}</h1>
          <p>Your skin colour is {d + 1} out of 10, with a {{ C: 'pink', N: 'in-between', W: 'golden', O: 'olive' }[u]} undertone.</p>
          {o.under === '?' && <p>We worked out your undertone from your three easy checks.</p>}
          <p className="note">These shades are still ideas. We have not tested them on real products yet.</p>
        </div>
      </div>
      <Contents items={[['base', 'Complexion'], ['lips', 'Lips'], ['cheeks', 'Cheeks'], ['eyes', 'Eyes'], ['apply', 'Application'], ['kit', 'Your kit']]} />
      <div className="report">
        <Part id="base" title="Your complexion shades">
          <div className="shades">
            {cell(d, 'Best match', 'Try this one first.')}
            {d > 0 && cell(lighter, 'One lighter', 'For under the eyes, or if the first looks too dark.')}
            {d < 9 && cell(deeper, 'One deeper', a.sun === 'W' || a.sun === 'N' ? 'Good after time in the sun.' : 'If the first looks too light or grey.')}
          </div>
          <Table head={['Product', 'Shade', 'Where']} rows={[
            ['Foundation', code(d, u), 'All over, blended into the neck'],
            ['Concealer to brighten', code(lighter, u), 'Under the eyes and centre of the face'],
            ['Concealer for spots', code(d, u), 'Directly on marks, pat the edges'],
          ]} />
          <h3>How to test it</h3>
          <Bullets items={['Put a line of each of the three shades on your jaw.', 'Go into daylight and wait ten minutes, because colour can change as it dries.', 'The right one seems to disappear. Grey means too light. Orange means too warm or too dark.', 'Compare it with your neck, not your hand.']} />
          {s.ref && <p>You told us you wear {s.ref}. Compare the two side by side in daylight.</p>}
        </Part>
        <Part id="lips" title="Your lip pairings" intro={`Built around ${a.lip}, your depth and your undertone. Draw the edge with liner, add lipstick, then a little gloss in the middle.`}>
          <Table head={['Moment', 'Liner', 'Lipstick', 'Gloss']} rows={[['Your favourite', ...PAIRS[a.lip].map(lipDot)], ['Daytime', ...day.map(lipDot)], ['Evening', ...evening.map(lipDot)]]} />
        </Part>
        <Part id="cheeks" title="Cheeks and light">
          <Table head={['Product', 'Shade', 'Placement']} rows={[
            ['Blush', <Dot colour="#C46A68" name="Rose" />, blush + (deep ? ' Build in layers so it shows clearly.' : ' Start very lightly.')],
            ['Bronzer', <Dot colour="#A9704A" name="Warm Bronze" />, deep ? 'Use for warmth on forehead and jaw. A darker foundation shade may shape the face better.' : 'Around your hairline, under your cheekbones and along your jaw.'],
            ['Highlighter', <Dot colour="#E6CBA8" name="Champagne" />, 'Top of your cheeks, down your nose and above your top lip.' + (d >= 7 ? ' Tap a small amount and blend well so it does not look grey.' : '')],
          ]} />
        </Part>
        <Part id="eyes" title="Three eye looks for you" intro="From the twelve-pan palette. Each colour has a simple name.">
          <div className="shades">{EYES[a.look].map(([name, pans, how]) => (
            <div className="shade" key={name}><b>{name}</b><div className="tags">{pans.map((i) => <Dot key={i} colour={PAN_COLOURS[i - 1]} name={PANS[i - 1]} />)}</div><p>{how}</p></div>
          ))}</div>
        </Part>
        <Part id="apply" title="How to put it on, step by step">
          <ol>{[prep, 'Sunscreen, fully set.', cover, 'Pat concealer under your eyes and on marks. Do not rub.', finish, a.look === 'soft' ? 'Blush, then brows and eyes.' : 'Bronzer, blush, then highlighter.', 'Eyes, using one of the looks above.', 'Lips last: liner, lipstick, gloss.'].map((x) => <li key={x}>{x}</li>)}</ol>
          <h3>Removing it</h3><p>Remove eye and lip colour gently first, then cleanse and moisturise.</p>
        </Part>
        <Part id="kit" title="Your kit">
          <Table head={['Product', 'Your shade', 'Sample price']} rows={kit.map((id) => [<Link to={`/product/${id}`}>{by(id).name}</Link>, kitShade(id), money(by(id).sizes[0][1])])} />
          <p className="price">Total: {money(kit.reduce((t, id) => t + by(id).sizes[0][1], 0))}</p>
          <button className="btn" onClick={addKit}>Add kit to bag</button>
        </Part>
        <Answers questions={CQ} answers={o} />
        {s.photo && <img src={s.photo} alt="Your reference photo" style={{ maxHeight: 220 }} />}
        <SaveAndRestart kind="shade match" setState={setShade} summary={`${code(d, u)}, ${lab(CQ.find((q) => q.k === 'finish'), a.finish).toLowerCase()} finish`} />
      </div>
    </Section>
  );
}
