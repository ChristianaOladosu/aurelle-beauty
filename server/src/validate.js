export class BadRequest extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

export function text(value, label, { max = 120, optional = false } = {}) {
  const v = typeof value === 'string' ? value.trim() : '';
  if (!v && !optional) throw new BadRequest(`Enter your ${label}.`);
  if (v.length > max) throw new BadRequest(`Your ${label} is too long.`);
  return v;
}

export function email(value) {
  const v = text(value, 'email', { max: 200 }).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(v)) throw new BadRequest('Enter an email like name@example.com.');
  return v;
}

export function phone(value, { optional = false } = {}) {
  const v = text(value, 'phone number', { max: 30, optional });
  if (v && v.replace(/\D/g, '').length < 7) throw new BadRequest('Enter a phone number with at least 7 digits.');
  return v;
}
