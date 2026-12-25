import { useState } from 'react';

// Keeps field values, checks required ones and reports the server's message.
export function useForm(initial, { optional = [], labels = {} } = {}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);

  const bind = (id, label) => ({
    id, label, value: values[id] ?? '', error: errors[id],
    onChange: (v) => { setValues((s) => ({ ...s, [id]: v })); setErrors((s) => ({ ...s, [id]: '' })); },
  });

  const submit = (action) => async (event) => {
    event.preventDefault();
    const found = {};
    for (const id of Object.keys(initial)) {
      const v = String(values[id] ?? '').trim();
      const name = labels[id] || id;
      if (!v && !optional.includes(id)) found[id] = `Enter your ${name}.`;
      else if (id === 'email' && !/^\S+@\S+\.\S+$/.test(v)) found[id] = 'Enter an email like name@example.com.';
      else if (id === 'phone' && v && v.replace(/\D/g, '').length < 7) found[id] = 'Enter a phone number with at least 7 digits.';
      else if (id === 'password' && v.length < 8) found[id] = 'Use at least 8 characters.';
    }
    setErrors(found);
    setFailure('');
    const first = Object.keys(found)[0];
    if (first) return document.getElementById(first)?.focus();
    setBusy(true);
    try { await action(values); } catch (e) { setFailure(e.message); } finally { setBusy(false); }
  };

  return { values, setValues, bind, submit, failure, busy };
}
