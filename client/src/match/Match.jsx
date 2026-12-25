import { Head, Panel, Section } from '../components/ui.jsx';

export default function Match() {
  return (
    <Section>
      <Head eyebrow="Find Your Match" title="LET'S FIND YOUR MATCH.">Answer a few easy questions and we will show you what to use.</Head>
      <div className="split" style={{ alignItems: 'start' }}>
        <Panel to="/skin-analysis" image="m5s" alt="Natural skin portrait" title="Skin Analysis" more="Start"
          text="About 4 minutes. For skin problems, or if you just want to glow. You get a simple daily plan." />
        <Panel to="/shade-finder" image="m2c" alt="Glowing complexion portrait" title="AURELLE Shade Finder" more="Start"
          text="About 3 minutes. It is fine if you do not know your shade. You get your colours and how to use them." />
      </div>
    </Section>
  );
}
