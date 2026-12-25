import { NavLink } from 'react-router-dom';
import RichText from '../components/RichText.jsx';
import { Section } from '../components/ui.jsx';
import { MAIL, TEL } from '../content/care.js';

const TABS = [['contact', 'Contact Us'], ['faqs', 'FAQs'], ['shipping', 'Delivery'], ['returns', 'Returns'], ['privacy', 'Privacy'], ['terms', 'Terms']];
const mail = <a href={`mailto:${MAIL}`}>{MAIL}</a>;
const tel = <a href="tel:+2348067192830">{TEL}</a>;
const Text = ({ value }) => (value === MAIL ? mail : value === TEL ? tel : <RichText>{value}</RichText>);

export default function Care({ page }) {
  return (
    <Section><div className="quiz policy">
      <div className="eyebrow">Customer Care</div>
      <h1>{page.title}</h1>
      <div className="tabs" role="navigation" aria-label="Customer care">
        {TABS.map(([to, t]) => <NavLink key={to} to={`/${to}`} className="chip">{t}</NavLink>)}
      </div>
      <p>{page.lead}</p>
      {page.sections.map(([heading, ...blocks]) => (
        <div key={heading}>
          <h2>{heading}</h2>
          {page.title === 'FAQs'
            ? blocks[0].map(([q, a]) => <details key={q}><summary>{q}</summary><p><Text value={a} /></p></details>)
            : blocks.map((b, i) => Array.isArray(b)
              ? <ul key={i}>{b.map((x) => <li key={x}><Text value={x} /></li>)}</ul>
              : <p key={i}><Text value={b} /></p>)}
        </div>
      ))}
      <div className="box"><h3>Need help?</h3><p>Email {mail}<br />Call {tel}</p></div>
    </div></Section>
  );
}
