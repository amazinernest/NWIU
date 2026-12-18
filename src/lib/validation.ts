/**
 * Shared validation rules. The same limits are enforced again on the server
 * (supabase/functions/submit and the table check constraints), so the browser
 * is never the only line of defence.
 */
export const limits = {
  name: 80,
  email: 254,
  country: 60,
  title: 120,
  story: 6000,
  message: 3000,
  minStory: 150,
  photoBytes: 8 * 1024 * 1024,
  minFormMs: 2500,
};

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isEmail(v: string) {
  return emailRe.test(v.trim()) && v.trim().length <= limits.email;
}

export type Rule = (value: string, all: Record<string, unknown>) => string | null;

export const rules = {
  required: (label: string): Rule => (v) => (v.trim() ? null : `Please enter ${label}.`),
  email: (): Rule => (v) => (!v.trim() ? 'Please enter your email address.' : isEmail(v) ? null : 'Enter an email address in the format name@example.com.'),
  optionalEmail: (): Rule => (v) => (!v.trim() || isEmail(v) ? null : 'Enter an email address in the format name@example.com.'),
  max: (n: number, label: string): Rule => (v) => (v.length <= n ? null : `${label} must be ${n} characters or fewer. You have ${v.length}.`),
  min: (n: number, label: string): Rule => (v) => (!v.trim() || v.trim().length >= n ? null : `${label} needs at least ${n} characters so we can understand it. You have ${v.trim().length}.`),
  checked: (msg: string): Rule => (v) => (v ? null : msg),
};

export function validateFields(values: Record<string, string | boolean>, schema: Record<string, Rule[]>) {
  const errors: Record<string, string> = {};
  for (const [key, list] of Object.entries(schema)) {
    const raw = values[key];
    const v = typeof raw === 'boolean' ? (raw ? 'yes' : '') : (raw ?? '');
    for (const rule of list) {
      const msg = rule(v, values);
      if (msg) { errors[key] = msg; break; }
    }
  }
  return errors;
}

export function slugify(s: string) {
  return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
}
