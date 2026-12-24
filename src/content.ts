export type Question = { q: string; options: string[]; answer: number; right: string; wrong: string }
export type Content = { name: string; quiz: Question[]; reasons: string[]; note: string }

export const DEFAULTS: Content = {
  name: 'Jennifer',
  quiz: [
    { q: 'Who loves who more?', options: ['Me, obviously', 'Him… by far', 'We are equal abeg'], answer: 1, right: 'Correct. No argument.', wrong: 'Lies!! Try again.' },
    { q: 'What happens when you are hungry?', options: ['I stay calm and sweet', 'Everybody must suffer', 'What is hunger?'], answer: 1, right: 'Finally, honesty', wrong: 'Teddy does not believe you.' },
    { q: 'Who is usually right?', options: ['Him', 'Teddy', 'You (he said so)'], answer: 2, right: 'He will deny this later.', wrong: 'Think again, madam.' },
    { q: 'What is he thinking about right now?', options: ['Code', 'Football', 'You'], answer: 2, right: 'Always.', wrong: 'Ouch. Teddy is hurt.' },
  ],
  reasons: [
    'Your smile resets my whole day.',
    'You make ordinary gist feel important.',
    'Your laugh is my favourite sound.',
    'You care, even when you act like you don’t.',
    'You make me want to do better.',
    'I can be my unserious self with you.',
    'Your stubbornness. Yes, even that.',
    'You listen to me.',
    'You notice when something is off.',
    'You are beautiful without trying.',
    'Your voice calms me down.',
    'You cheer for my small wins.',
    'You tell me the truth.',
    'Quiet time with you is never boring.',
    'Your wahala keeps life interesting.',
    'You have a soft heart.',
    'You are strong in your own way.',
    'You make plans feel like adventures.',
    'You feel like home.',
    'You are you. That one is enough.',
  ],
  note: 'Babe,\n\nI could have just said Merry Christmas, but you deserve more than three words. Thank you for being my person. I love you, today and on the days you stress me.\n\nYours.',
}

// the game reads this object; the editor and shared links replace its values
export const content: Content = structuredClone(DEFAULTS)

const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d)
export function apply(raw: any) {
  const quiz = (Array.isArray(raw?.quiz) ? raw.quiz : []).filter((x: any) => str(x?.q) && Array.isArray(x.options) && x.options.length >= 2)
  content.name = str(raw?.name, DEFAULTS.name)
  content.quiz = quiz.length ? quiz : structuredClone(DEFAULTS.quiz)
  content.reasons = Array.isArray(raw?.reasons) ? raw.reasons.map((r: unknown) => str(r)) : [...DEFAULTS.reasons]
  content.note = str(raw?.note, DEFAULTS.note)
}

// hex keeps the link to letters and numbers only
export const encode = (c: Content) => 'g-' + Array.from(new TextEncoder().encode(JSON.stringify(c)), b => b.toString(16).padStart(2, '0')).join('')
export function decode(hash: string): unknown {
  const hex = hash.replace(/^#?g-/, '')
  return JSON.parse(new TextDecoder().decode(new Uint8Array(hex.match(/../g)!.map(h => parseInt(h, 16)))))
}
