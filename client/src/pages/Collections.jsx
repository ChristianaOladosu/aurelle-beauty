import { Fragment, useState } from 'react';
import { useStore } from '../lib/store.jsx';
import { money } from '../lib/format.js';
import { Btn, Grid, Head, Hero, Img, Section, Split } from '../components/ui.jsx';

export function Skin() {
  const { products } = useStore();
  const [type, setType] = useState('');
  const list = products.filter((p) => p.col === 'skin' && (!type || p.type === type));
  return (<>
    <Hero eyebrow="Skin" title="CARE THAT FEELS LIKE YOU." image="m3s" alt="Model with curly hair holding AURELLE Brightening Serum"
      text="Skincare should feel considered, comfortable and personal. Discover everyday essentials designed to become part of your routine."
      actions={<Btn to="/skin-analysis">Take the Skin Analysis</Btn>} />
    <Section>
      <div className="tabs" role="group" aria-label="Category">
        {['', 'Cleansing', 'Hydration', 'Treatment', 'Moisturising', 'Sun protection', 'Body'].map((t) => (
          <button key={t} className="chip" aria-pressed={type === t} onClick={() => setType(t)}>{t || 'All'}</button>
        ))}
      </div>
      <Grid products={list} />
    </Section>
    <Split image="m4s" alt="Model holding AURELLE Sunscreen" flip className="tint">
      <Head title="YOUR SKIN, YOUR KIND OF CARE." level="h2">Some days ask for three steps and some ask for one. Care should fit the life you already have.</Head>
    </Split>
    <Split image="m5s" alt="Close portrait of a model with natural, freckled skin">
      <Head eyebrow="Find Your Skin Match" title="Start with how your skin feels." level="h2">Answer easy questions, then get a routine with the reason for each pick.</Head>
      <Btn to="/skin-analysis">Start Skin Analysis</Btn>
    </Split>
  </>);
}

export function Colour() {
  const { products } = useStore();
  const list = products.filter((p) => p.col === 'colour');
  return (<>
    <Hero eyebrow="Colour" title="EXPRESSION WITHOUT LIMITS." image="m1c" alt="Model wearing berry lip gloss"
      text="Colour is personal. Whether you love a little definition or a statement look, discover products that let you express yourself."
      actions={<Btn to="/shade-finder">Find Your Shade</Btn>} />
    <Section><Head title="Twelve ways to express it." level="h2" /><Grid products={list} /></Section>
    <Section className="tint">
      <Head title="YOUR SHADE. YOUR EXPRESSION." level="h2" />
      <div className="strip">{['m1c', 'm2c', 'm4c', 'm5c'].map((m, i) => <Img key={m} name={m} alt={`Model portrait ${i + 1}`} />)}</div>
    </Section>
    <Split image="m2c" alt="Model holding AURELLE highlighter" flip>
      <Head eyebrow="Shade Finder" title="Find your complexion shade." level="h2">Tell us your depth and undertone and we will suggest a foundation and concealer to try.</Head>
      <Btn to="/shade-finder">Find Your Shade</Btn>
    </Split>
    <Section>
      <Head eyebrow="Makeup inspiration" title="Soft, glowing or bold." level="h2" />
      <div className="strip">
        {[['m3c', 'A rosy blush look'], ['m6c', 'Smoky plum eyes'], ['m4c', 'A deep plum lip'], ['m2c', 'A luminous skin look']].map(([m, c]) => (
          <figure key={m} style={{ margin: 0 }}><Img name={m} alt={c} /><figcaption className="note">{c}</figcaption></figure>
        ))}
      </div>
    </Section>
  </>);
}

export function Fragrance() {
  const { products } = useStore();
  const list = products.filter((p) => p.col === 'fragrance');
  return (<>
    <Hero eyebrow="Fragrance" title="LEAVE YOUR IMPRESSION." image="fragrance-hero" position="50% 20%"
      alt="A model with closed eyes spraying AURELLE Floral Eau de Parfum"
      text="Some things are remembered without a word. Discover fragrance expressions that become part of your presence." />
    <Section><Grid products={list} /></Section>
    {list.map((p, i) => (
      <Fragment key={p.id}>
        <Split image={p.id + '-1'} alt={p.name + ' detail'} flip={i % 2 === 0} className={i % 2 ? '' : 'tint'}>
          <Head eyebrow={`${p.family} scent family`} title={p.name} level="h2">{p.desc}</Head>
          <p><b>Notes:</b> to be confirmed once the formulation is verified.<br /><b>Sizes:</b> {p.sizes.map((s) => `${s[0]} ${money(s[1])}`).join(', ')}</p>
          <Btn to={`/product/${p.id}`}>View {p.family}</Btn>
        </Split>
      </Fragment>
    ))}
    <section className="dark center"><img className="full" src="/img/fragrance-range.webp" alt="The six AURELLE fragrances" /></section>
  </>);
}
