import { useEffect, useRef, useState } from 'react'
import { content } from './content'
import { Arrow, Bear, Flower, Gift, Heart, Moon, Ring, Star } from './icons'
import { pop, yay } from './sound'

const ART = [Heart, Star, Flower, Gift, Moon, Ring, Bear]

export default function Reasons() {
  const reasons = content.reasons.filter(r => r.trim())
  const total = reasons.length + (content.note.trim() ? 1 : 0)
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const x = useRef<number | null>(null)
  useEffect(() => { yay() }, [])
  const go = (d: number) => { const n = i + d; if (n < 0 || n >= total) return; setDir(d); setI(n); pop() }
  const isNote = i === reasons.length
  const Art = ART[i % ART.length]
  return (
    <div className="panel story pop" tabIndex={0}
      onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
      onPointerDown={e => (x.current = e.clientX)}
      onPointerUp={e => { if (x.current === null) return; const d = e.clientX - x.current; x.current = null; if (Math.abs(d) > 45) go(d < 0 ? 1 : -1) }}>
      <small>{isNote ? 'one last thing' : `reason ${i + 1} of ${reasons.length}`}</small>
      <div className={'slide ' + (dir > 0 ? 'right' : 'left')} key={i}>
        {isNote ? <div className="note">{content.note}</div> : <><span className="art"><Art size={56} /></span><p className="reason">{reasons[i]}</p></>}
      </div>
      <div className="meter"><b style={{ width: ((i + 1) / total) * 100 + '%' }} /></div>
      <nav>
        <button className="round" aria-label="previous" disabled={i === 0} onClick={() => go(-1)}><Arrow back /></button>
        {i === total - 1 ? <button className="go" onClick={() => { setDir(-1); setI(0) }}>read again</button>
          : <button className="round dark" aria-label="next" onClick={() => go(1)}><Arrow /></button>}
      </nav>
    </div>
  )
}
