import { useEffect, useRef, useState } from 'react'
import { content } from './content'
import { nope, pop, yay } from './sound'
import { Arrow, Basket, Heart, PAIRS } from './icons'
import type { Mood } from './Teddy'

type P = { done: () => void; react: (m: Mood, say: string) => void }

export function Quiz({ done, react }: P) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const q = content.quiz[i], right = picked === q.answer
  const pick = (n: number) => {
    if (right) return
    setPicked(n)
    if (n !== q.answer) { nope(); react('sad', q.wrong); return }
    yay(); react('happy', q.right)
  }
  const next = () => { if (i + 1 === content.quiz.length) return done(); setI(i + 1); setPicked(null); react('idle', 'Next one…') }
  return (
    <div className="panel pop" key={i}>
      <small>question {i + 1} of {content.quiz.length}</small>
      <h2>{q.q}</h2>
      {q.options.map((o, n) => (
        <button key={n} className={'opt ' + (picked === n ? (right ? 'yes' : 'no') : '')} onClick={() => pick(n)}>{o}</button>
      ))}
      {right && <button className="go" onClick={next}>next <Arrow /></button>}
    </div>
  )
}

const GOAL = 12
export function Catch({ done, react }: P) {
  const box = useRef<HTMLDivElement>(null)
  const x = useRef(50)
  const [items, setItems] = useState<{ id: number; x: number; y: number }[]>([])
  const [bx, setBx] = useState(50)
  const [score, setScore] = useState(0)
  const state = useRef({ list: [] as { id: number; x: number; y: number }[], score: 0, id: 0, last: 0 })
  useEffect(() => {
    let raf = 0, prev = performance.now()
    const tick = (now: number) => {
      const s = state.current, dt = Math.min(50, now - prev); prev = now
      if (now - s.last > 550) { s.last = now; s.list.push({ id: s.id++, x: 10 + Math.random() * 80, y: -5 }) }
      s.list = s.list.filter(h => {
        h.y += dt * 0.045
        if (h.y > 80 && h.y < 94 && Math.abs(h.x - x.current) < 14) { s.score++; pop(); return false }
        return h.y < 105
      })
      setItems(s.list.map(h => ({ ...h }))); setScore(s.score)
      if (s.score >= GOAL) { yay(); done(); return }
      raf = requestAnimationFrame(tick)
    }
    react('wave', 'Drag the basket. Catch my hearts!')
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line
  }, [])
  const move = (cx: number) => {
    const r = box.current!.getBoundingClientRect()
    x.current = Math.max(8, Math.min(92, ((cx - r.left) / r.width) * 100)); setBx(x.current)
  }
  return (
    <div className="panel field pop" ref={box} tabIndex={0} autoFocus onPointerDown={e => move(e.clientX)} onPointerMove={e => move(e.clientX)}
      onKeyDown={e => { if (e.key.startsWith('Arrow')) { x.current = Math.max(8, Math.min(92, x.current + (e.key === 'ArrowLeft' ? -8 : 8))); setBx(x.current) } }}>
      <h2>{score} / {GOAL}</h2>
      {items.map(h => <span key={h.id} className="fall" style={{ left: h.x + '%', top: h.y + '%' }}><Heart size={34} /></span>)}
      <span className="basket" style={{ left: bx + '%' }}><Basket size={64} /></span>
    </div>
  )
}

export function Memory({ done, react }: P) {
  const [cards] = useState(() => [...PAIRS.keys(), ...PAIRS.keys()].map(v => ({ v, r: Math.random() })).sort((a, b) => a.r - b.r).map(c => c.v))
  const [open, setOpen] = useState<number[]>([])
  const [found, setFound] = useState<number[]>([])
  useEffect(() => { react('idle', 'Find all the pairs, sharp girl.') }, []) // eslint-disable-line
  useEffect(() => {
    if (open.length < 2) return
    const hit = cards[open[0]] === cards[open[1]]
    if (hit) { yay(); react('happy', 'A match, like us!') } else react('sad', 'Hmm, not that one.')
    const t = setTimeout(() => {
      if (hit) setFound(f => { const n = [...f, cards[open[0]]]; if (n.length === PAIRS.length) setTimeout(done, 500); return n })
      setOpen([])
    }, 700)
    return () => clearTimeout(t)
  }, [open]) // eslint-disable-line
  return (
    <div className="panel grid pop">
      {cards.map((v, i) => {
        const Icon = PAIRS[v]
        const up = open.includes(i) || found.includes(v)
        return (
          <button key={i} aria-label={up ? 'card ' + v : 'hidden card'} data-v={v} className={'card' + (up ? ' up' : '')}
            onClick={() => { if (!up && open.length < 2) { pop(); setOpen([...open, i]) } }}>
            <span className="back">?</span><span className="face"><Icon size={38} /></span>
          </button>
        )
      })}
    </div>
  )
}

const NOPES = ['No', 'You sure?', 'Ahn ahn', 'Try again', 'Abeg', 'Stop it']
export function Love({ done, react }: P) {
  const [n, setN] = useState(0)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  useEffect(() => { react('wave', 'One last question…') }, []) // eslint-disable-line
  const run = () => {
    nope(); react('sad', 'Why would you even try that?')
    setN(n + 1); setPos({ x: (Math.random() - 0.5) * 180, y: (Math.random() - 0.5) * 80 })
  }
  return (
    <div className="panel pop">
      <h2>Do you love him?</h2>
      <button className="go" style={{ transform: `scale(${1 + Math.min(n, 5) * 0.1})` }} onClick={done}>YESSS <Heart size={22} /></button>
      {n < 6 && <button className="opt runaway" style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${1 - n * 0.09})` }} onPointerEnter={run} onClick={run}>{NOPES[n]}</button>}
    </div>
  )
}
