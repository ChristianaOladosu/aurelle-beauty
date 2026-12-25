import { useStore } from '../lib/store.jsx';
import { COL } from '../lib/format.js';
import { Btn, Campaign, Grid, Head, Hero, Panel, Section, Split } from '../components/ui.jsx';

const panels = [
  ['skin', 'CARE THAT FEELS LIKE YOU.', 'Thoughtful skincare for the skin you live in, every day.', 'm2s', 'Model with AURELLE Hydrating Toner'],
  ['colour', 'EXPRESSION WITHOUT LIMITS.', 'Colour that gives you more ways to express yourself.', 'm6c', 'Model holding the eyeshadow palette'],
  ['fragrance', 'LEAVE YOUR IMPRESSION.', 'Fragrance that becomes part of your presence.', 'amber', 'Amber Eau de Parfum on stone'],
];

export default function Home() {
  const { featured, by } = useStore();
  return (<>
    <Hero eyebrow="AURELLE" title="The star was always you." image="m4c" alt="A model wearing plum lipstick, holding the AURELLE lipstick"
      text="Beauty was never something you needed to find. It was already yours. We're here to give you more ways to express it."
      actions={<><Btn to="/shop">Explore AURELLE</Btn><Btn to="/story" kind="ghost">Discover Our Story</Btn></>} />
    <Split image="m1s" alt="A model holding AURELLE Hydrating Serum">
      <Head eyebrow="The AURELLE point of view" title="BEAUTY, WITHOUT THE RULES." level="h2">
        You don't need another version of yourself. You don't need permission to express who you are. You only need the freedom to be exactly that.
      </Head>
    </Split>
    <Section className="tint"><div className="three">
      {panels.map(([k, title, text, image, alt]) => (
        <Panel key={k} to={`/${k}`} image={image} alt={alt} eyebrow={COL[k]} title={title} text={text} more={`Explore ${COL[k]}`} />
      ))}
    </div></Section>
    <Section><Head title="THE AURELLE EDIT." level="h2" /><Grid products={featured.map(by)} /></Section>
    <Campaign title="NOT A NEW YOU. JUST MORE OF YOU." label="Discover the Collection" to="/shop" image="m3c" alt="Smiling model holding AURELLE blush"
      text="A little more colour. A little more care. A little more of whatever makes you feel like yourself." />
    <Split image="m5c" alt="Model holding AURELLE lip liner" flip>
      <Head eyebrow="Find Your Match" title="YOUR BEAUTY. YOUR WAY." level="h2">
        A little guidance can make discovering the right products easier. Let's find what works for you.
      </Head>
      <div className="box" style={{ marginBottom: 12 }}><h3>Skin Analysis</h3><p>Understand your skin preferences and discover products suited to your needs.</p></div>
      <div className="box"><h3>AURELLE Shade Finder</h3><p>Explore complexion shades and find a foundation and concealer match.</p></div>
      <div className="actions"><Btn to="/match">Find Your Match</Btn></div>
    </Split>
    <section className="pad dark center"><div className="wrap"><h2>BE BOLD. BE BEAUTIFUL. BE YOU.</h2><div className="actions"><Btn to="/shop" kind="light">Shop AURELLE</Btn></div></div></section>
  </>);
}
