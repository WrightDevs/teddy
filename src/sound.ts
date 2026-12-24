let ctx: AudioContext | null = null
export const audio = { muted: false }
export function play(notes: number[], step = 0.09) {
  if (audio.muted) return
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain(), t = ctx!.currentTime + i * step
      o.type = 'triangle'; o.frequency.value = f
      g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
      o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + 0.22)
    })
  } catch { /* sound is optional */ }
}
export const yay = () => play([523, 659, 784, 1046])
export const nope = () => play([300, 220], 0.15)
export const pop = () => play([880])
