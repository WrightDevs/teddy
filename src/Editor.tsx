import { useState } from 'react'
import { Content, DEFAULTS, Question, encode } from './content'

export default function Editor({ start, onPreview }: { start: Content; onPreview: (c: Content) => void }) {
  const [c, setC] = useState<Content>(() => structuredClone(start))
  const [link, setLink] = useState('')
  const [copied, setCopied] = useState(false)
  const sandbox = location.hostname.includes('claude')
  const [base, setBase] = useState(sandbox ? '' : location.origin + location.pathname)
  const save = (n: Content) => {
    setC(n); setLink(''); setCopied(false)
    try { localStorage.setItem('gift-draft', JSON.stringify(n)) } catch { /* draft is optional */ }
  }
  const setQ = (i: number, patch: Partial<Question>) => save({ ...c, quiz: c.quiz.map((q, n) => (n === i ? { ...q, ...patch } : q)) })
  const make = async () => {
    const url = (base.split('#')[0] || 'PASTE-YOUR-SITE-ADDRESS') + '#' + encode(c)
    setLink(url)
    try { await navigator.clipboard.writeText(url); setCopied(true) } catch { setCopied(false) }
  }
  return (
    <div className="editor">
      <h1>Your dashboard</h1>
      <label>Her name<input value={c.name} onChange={e => save({ ...c, name: e.target.value })} /></label>
      <h2>Questions</h2>
      {c.quiz.map((q, i) => (
        <fieldset key={i}>
          <label>Question {i + 1}<input value={q.q} onChange={e => setQ(i, { q: e.target.value })} /></label>
          <small>tick the correct answer</small>
          {q.options.map((o, n) => (
            <div className="row" key={n}>
              <input type="radio" aria-label={`answer ${n + 1} is correct`} name={'q' + i} checked={q.answer === n} onChange={() => setQ(i, { answer: n })} />
              <input aria-label={`answer ${n + 1}`} value={o} onChange={e => setQ(i, { options: q.options.map((x, k) => (k === n ? e.target.value : x)) })} />
            </div>
          ))}
          <label>Teddy says when right<input value={q.right} onChange={e => setQ(i, { right: e.target.value })} /></label>
          <label>Teddy says when wrong<input value={q.wrong} onChange={e => setQ(i, { wrong: e.target.value })} /></label>
          {c.quiz.length > 1 && <button className="link" onClick={() => save({ ...c, quiz: c.quiz.filter((_, n) => n !== i) })}>remove question</button>}
        </fieldset>
      ))}
      <button className="opt" onClick={() => save({ ...c, quiz: [...c.quiz, { q: 'New question?', options: ['A', 'B', 'C'], answer: 0, right: 'Yes!', wrong: 'Nope.' }] })}>+ add question</button>
      <label>Reasons you love her (one per line)<textarea rows={14} value={c.reasons.join('\n')} onChange={e => save({ ...c, reasons: e.target.value.split('\n') })} /></label>
      <label>Your note<textarea rows={8} value={c.note} onChange={e => save({ ...c, note: e.target.value })} /></label>
      <label>Your site address<input placeholder="https://your-app.vercel.app" value={base} onChange={e => { setBase(e.target.value); setLink('') }} /></label>
      <button className="go" onClick={make}>{copied ? 'copied ✓' : 'make her link'}</button>
      {link && <textarea aria-label="her link" readOnly rows={3} value={link} onFocus={e => e.target.select()} />}
      <button className="opt" onClick={() => onPreview(c)}>preview the game</button>
      <button className="link" onClick={() => save(structuredClone(DEFAULTS))}>reset everything</button>
    </div>
  )
}
