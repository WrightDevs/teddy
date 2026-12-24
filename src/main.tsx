import { Component, FormEvent, ReactNode, useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Teddy, { Mood } from './Teddy'
import { Catch, Love, Memory, Quiz } from './games'
import { apply, content, decode } from './content'
import Editor from './Editor'
import Reasons from './Reasons'
import { Heart, Sound } from './icons'
import { audio, pop, yay } from './sound'
import './style.css'

class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? <div className="nogl"><Heart size={120} /></div> : this.props.children }
}

// a shared link carries the content; otherwise use the draft saved on this device
const shared = location.hash.startsWith('#g-')
try {
  apply(shared ? decode(location.hash) : JSON.parse(localStorage.getItem('gift-draft') || 'null'))
} catch { apply(null) }

const EDIT_PATH = '/edit'
// SHA-256 of the edit password. Change PASSWORD below, then re-hash and paste here.
const EDIT_PASSWORD_HASH = '14d3f05bcced45b09675b22d9047df0fef5c9e889b23ee033f8aad6b93b981cf'

async function sha256(str: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
  return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('')
}

function App({ edit }: { edit: () => void }) {
  const [level, setLevel] = useState(0)
  const [mood, setMood] = useState<Mood>('wave')
  const [say, setSay] = useState(`Psst… ${content.name}! I'm guarding something for you.`)
  const [mute, setMute] = useState(false)
  const [pet, setPet] = useState(0)
  const react = useCallback((m: Mood, s: string) => { setMood(m); setSay(s) }, [])
  const done = useCallback(() => setLevel(l => l + 1), [])
  useEffect(() => { if (level === 5) react('party', 'YOU DID IT!!!') }, [level, react])
  const p = { done, react }
  return (
    <main>
      <header>
        <div className="bar" aria-label={`progress ${level} of 5`}>{[1, 2, 3, 4, 5].map(i => <b key={i} className={level >= i ? 'on' : ''} />)}</div>
        <button className="mute" aria-label="toggle sound" onClick={() => { audio.muted = !mute; setMute(!mute) }}><Sound off={mute} /></button>
      </header>
      <section className="stage">
        <div className="bubble pop" key={say}>{say}</div>
        <Safe><Teddy mood={mood} onPet={() => { pop(); setPet(n => n + 1) }} pet={pet} /></Safe>
        {(mood === 'happy' || mood === 'party' || pet > 0) && <div className="burst" key={say + pet} aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <span key={i} style={{ left: 8 + (i * 29) % 84 + '%', animationDelay: (i % 5) * 0.12 + 's' }}><Heart size={16 + (i % 3) * 8} /></span>)}</div>}
      </section>
      <section className="play">
        {level === 0 && <div className="panel pop"><h1>Teddy has a secret</h1><p>Pass 4 levels to unlock it.</p><button className="go" onClick={() => { yay(); react('idle', 'Okay, first: a quiz about you two.'); done() }}>let's play</button>{!shared && <button className="link" onClick={edit}>edit (for you only)</button>}</div>}
        {level === 1 && <Quiz {...p} />}
        {level === 2 && <Catch {...p} />}
        {level === 3 && <Memory {...p} />}
        {level === 4 && <Love {...p} />}
        {level === 5 && <Reasons />}
      </section>
    </main>
  )
}

function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [pw, setPw] = useState('')
  const [wrong, setWrong] = useState(false)
  const [checking, setChecking] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setChecking(true)
    const hash = await sha256(pw)
    if (hash === EDIT_PASSWORD_HASH) { onUnlock(); setWrong(false) }
    else { setWrong(true) }
    setChecking(false)
  }
  return (
    <div className="editor lock">
      <h1>Enter password</h1>
      {wrong && <p className="error">Wrong password, try again.</p>}
      <form onSubmit={submit}>
        <label>Password<input type="password" autoComplete="current-password" value={pw} onChange={e => setPw(e.target.value)} required /></label>
        <button className="go" disabled={checking}>{checking ? 'unlocking…' : 'unlock'}</button>
      </form>
      <button className="link" onClick={() => { history.pushState(null, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')) }}>back to game</button>
    </div>
  )
}

function Root() {
  const [route, setRoute] = useState(location.pathname)
  const [unlocked, setUnlocked] = useState(false)
  const isEdit = route === EDIT_PATH

  useEffect(() => {
    const onPop = () => { setRoute(location.pathname); if (location.pathname !== EDIT_PATH) setUnlocked(false) }
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [])

  const goEdit = () => { history.pushState(null, '', EDIT_PATH); setRoute(EDIT_PATH); setUnlocked(false) }
  const goHome = () => { history.pushState(null, '', '/'); setRoute('/'); setUnlocked(false) }

  return isEdit
    ? unlocked ? <Editor start={content} onPreview={c => { apply(c); goHome() }} /> : <PasswordGate onUnlock={() => setUnlocked(true)} />
    : <App edit={goEdit} />
}

createRoot(document.getElementById('root')!).render(<Root />)
