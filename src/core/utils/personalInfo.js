// Spots personal details people often paste into public posts (§12.15).
// Used for a gentle warning only; posting is never blocked.
const PATTERNS = [
  { kind: 'phone number', re: /(?:\+?63|0)9\d{2}[\s-]?\d{3}[\s-]?\d{4}\b/ },
  { kind: 'email address', re: /[\w.+-]+@[\w-]+\.[\w.-]+/ },
  { kind: 'plate number', re: /\b[A-Z]{3}[\s-]?\d{3,4}\b/ },
];

/** Returns the kinds of personal details found in the text, e.g. ['phone number']. */
export function findPersonalInfo(text = '') {
  return PATTERNS.filter(({ re }) => re.test(text)).map(({ kind }) => kind);
}

export function describePersonalInfo(kinds) {
  if (kinds.length === 0) return '';
  const list = kinds.length === 1 ? kinds[0] : `${kinds.slice(0, -1).join(', ')} and ${kinds.at(-1)}`;
  return `Posts are public. It looks like this includes a ${list}. Remove it unless you want everyone to see it.`;
}
