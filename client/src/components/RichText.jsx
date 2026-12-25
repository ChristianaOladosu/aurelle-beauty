import { Fragment } from 'react';
import { Link } from 'react-router-dom';

// Turns <a href="/path">text</a> inside our own wording into router links, without injecting HTML.
export default function RichText({ children }) {
  const parts = String(children).split(/<a href="([^"]+)">([^<]+)<\/a>/);
  return parts.map((part, i) => {
    if (i % 3 === 1) return <Link key={i} to={part}>{parts[i + 1]}</Link>;
    if (i % 3 === 2) return null;
    return <Fragment key={i}>{part}</Fragment>;
  });
}
