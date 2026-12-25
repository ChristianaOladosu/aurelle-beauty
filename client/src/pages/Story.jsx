import { COL } from '../lib/format.js';
import { Btn, Campaign, Head, Img, Panel, Section, Split } from '../components/ui.jsx';

const Trio = ({ items }) => <div className="three">{items.map(([h, t]) => <div key={h}><h3>{h}</h3><p>{t}</p></div>)}</div>;
const Chapter = ({ image, alt, eyebrow, title, flip, tint, children }) => (
  <Split image={image} alt={alt} flip={flip} className={tint ? 'tint' : ''}>
    <Head eyebrow={eyebrow} title={title} level="h2" />{children}
  </Split>
);

export function Story() {
  return (
    <div className="story">
      <img className="full" src="/img/colour-range.webp" alt="The AURELLE collection arranged on stone" />
      <Section className="center">
        <Head eyebrow="Our Story" title="THE STAR WAS ALWAYS YOU." />
        <p>AURELLE is a beauty brand for skin, colour and fragrance.</p>
        <p>We do not believe you need a product to become beautiful. You already are. Our products are here to help you care for yourself, have fun and show who you are.</p>
      </Section>
      <Chapter image="m6s" alt="Model applying moisturiser with her eyes closed" eyebrow="Where it begins" title="It starts with you, not with a problem." flip tint>
        <p>So much beauty talk begins with what is “wrong” with you: your spots, your dark marks, your skin tone or your age. It can make you feel that you must fix yourself before you can be seen.</p>
        <p>AURELLE starts in a different place. You are already whole. If you want help with a skin concern, we will help you. If you only want to glow, that is just as good a reason to be here.</p>
      </Chapter>
      <Chapter image="m2s" alt="Model with long braids holding toner" eyebrow="Why AURELLE exists" title="More ways to be yourself.">
        <p>Some days you want a clean face and a little sunscreen. Other days you want a deep berry lip and a scent people remember. Both are you.</p>
        <p>We want to give you choices for every kind of day, and explain them in words you can understand without being a beauty expert.</p>
      </Chapter>
      <Chapter image="m4c" alt="Model wearing plum lipstick" eyebrow="Our philosophy" title="Beauty is not something you earn." flip tint>
        <p>You do not have to lose weight, clear every mark or learn a long routine before you are allowed to enjoy beauty.</p>
        <p>There are no rules about who can wear a bold colour or how much is too much. Wear what you like, how you like it, and change your mind whenever you want.</p>
      </Chapter>
      <Section className="center">
        <Head eyebrow="What our words mean" title="Be bold. Be beautiful. Be you." level="h2" />
        <Trio items={[
          ['Be bold', 'Try the colour you keep looking at. Bold does not have to mean loud. It can simply mean choosing something because you like it.'],
          ['Be beautiful', 'This is not an order to change. It is a reminder that beauty is already yours, with or without makeup.'],
          ['Be you', 'Your face, your pace and your taste. You do not need to copy anyone to look good.'],
        ]} />
      </Section>
      <Section className="center tint">
        <Head eyebrow="What we believe" title="Your beauty. Your rules. Your spotlight." level="h2" />
        <div className="strip">{['m1s', 'm3s', 'm4s', 'm5s'].map((m, i) => <Img key={m} name={m} alt={`AURELLE model ${i + 1}`} />)}</div>
        <Trio items={[
          ['Your beauty', 'Skin has texture, freckles and marks. These are normal. Care is about comfort and health, not about looking perfect.'],
          ['Your rules', 'Use one product or ten. A short routine you enjoy is better than a long one you give up on.'],
          ['Your spotlight', 'You are the main person in the picture. The product is only there to support you.'],
        ]} />
      </Section>
      <Section className="center">
        <Head eyebrow="What we make" title="Three ways to express yourself." level="h2">Each collection has a simple job.</Head>
        <div className="three">
          {[['skin', 'daily-moisturiser', 'Care for the skin you live in.', 'Cleansers, serums, creams, sunscreen and body care. Use them to keep your skin clean, soft and protected.'],
            ['colour', 'm6c', 'Colour to play with.', 'Foundation, concealer, blush, eye and lip colour. Wear a soft everyday look or make a statement.'],
            ['fragrance', 'floral', 'A scent that stays with you.', 'Six scents, from fresh to warm. Pick the one that feels like you, or choose by your mood.']].map(([k, image, title, text]) => (
            <Panel key={k} to={`/${k}`} image={image} alt={COL[k]} eyebrow={COL[k]} title={title} text={text} more={`Explore ${COL[k]}`} />
          ))}
        </div>
      </Section>
      <Chapter image="m5c" alt="Model holding AURELLE lip liner" eyebrow="Choosing made easy" title="Not sure where to start? We will help." flip tint>
        <p>Find Your Match asks easy questions. Skin Analysis suggests a daily routine. Shade Finder suggests colours, even if you do not know your shade or undertone.</p>
        <p><Btn to="/match">Find Your Match</Btn></p>
      </Chapter>
      <Section className="center">
        <Head eyebrow="Being honest with you" title="We tell you what is still being tested." level="h2" />
        <p>AURELLE is still being built. Our prices are samples, our shades are still ideas and our ingredient lists are not final. We would rather say so than guess.</p>
        <p>Our skin advice helps you shop. It does not replace a doctor. If your skin itches, has a rash or has painful pimples, please see a skin doctor or pharmacist.</p>
      </Section>
      <Campaign title="NOT A NEW YOU. JUST MORE OF YOU." text="Come as you are. Take what you like. Leave what you do not need."
        label="Shop AURELLE" to="/shop" image="m3c" alt="Model holding blush" />
    </div>
  );
}

export const Philosophy = () => (
  <Split image="m1s" alt="Model holding hydrating serum">
    <Head eyebrow="Our philosophy" title="BEAUTY, WITHOUT THE RULES.">Beauty is not something you earn. You don't need permission to express who you are.</Head>
    <p>You can wear a lot or a little. You can care about your skin, your colour, your scent or all three. None of it decides your worth. It is simply yours to enjoy.</p>
    <Btn to="/story">Read our story</Btn>
  </Split>
);
