import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export type Mood = 'wave' | 'idle' | 'happy' | 'sad' | 'party'

const FUR = '#b9683a', LIGHT = '#f2b98a', DARK = '#2a1208'
type V = [number, number, number]

function noise() {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!, d = g.createImageData(128, 128)
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255 }
  g.putImageData(d, 0, 0)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.5); t.magFilter = THREE.NearestFilter
  return t
}
const fuzz = noise()
const LAYERS = 7

function Ball({ p = [0, 0, 0], s = [1, 1, 1], c = FUR, r = 1, rough = 0.85 }: { p?: V; s?: V | number; c?: string; r?: number; rough?: number }) {
  const plush = c === FUR || c === LIGHT
  return (
    <group position={p} scale={s}>
      <mesh castShadow>
        <sphereGeometry args={[r, 40, 32]} />
        <meshPhysicalMaterial color={c} roughness={rough} sheen={plush ? 1 : 0} sheenColor="#ffc59a" sheenRoughness={0.6} />
      </mesh>
      {plush && Array.from({ length: LAYERS }, (_, i) => (
        <mesh key={i} scale={1 + (i + 1) * (c === FUR ? 0.014 : 0.007)} raycast={() => null}>
          <sphereGeometry args={[r, 40, 32]} />
          <meshStandardMaterial color={new THREE.Color(c).multiplyScalar(0.92 + i * 0.04)} roughness={1} alphaMap={fuzz} alphaTest={(i + 1.5) / (LAYERS + 2)} />
        </mesh>
      ))}
    </group>
  )
}

const HEART = (() => {
  const h = new THREE.Shape()
  h.moveTo(0, -0.3); h.bezierCurveTo(-0.5, 0, -0.3, 0.42, 0, 0.16); h.bezierCurveTo(0.3, 0.42, 0.5, 0, 0, -0.3)
  const g = new THREE.ExtrudeGeometry(h, { depth: 0.1, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 6 }); g.center()
  return g
})()

function Bear({ mood, pet }: { mood: Mood; pet: number }) {
  const ears = useRef<THREE.Group>(null!), heart = useRef<THREE.Mesh>(null!), hat = useRef<THREE.Group>(null!)
  const poke = useRef({ n: pet, t: -9 })
  const all = useRef<THREE.Group>(null!), head = useRef<THREE.Group>(null!)
  const armL = useRef<THREE.Group>(null!), armR = useRef<THREE.Group>(null!)
  const eyes = useRef<THREE.Group>(null!)
  useFrame(({ clock, pointer }, dt) => {
    const t = clock.elapsedTime, k = 1 - Math.exp(-dt * 10)
    let y = Math.sin(t * 2) * 0.04, spin = 0, lz = -0.5, rz = 0.5, hx = 0, hz = Math.sin(t) * 0.05, sq = 1 + Math.sin(t * 2) * 0.012
    if (mood === 'wave') { rz = 2.4 + Math.sin(t * 9) * 0.35; hz = 0.12 }
    if (mood === 'happy') { y = Math.abs(Math.sin(t * 7)) * 0.55; lz = -2.4; rz = 2.4; sq = 1 + Math.sin(t * 14) * 0.06 }
    if (mood === 'sad') { y = -0.12; lz = -0.15; rz = 0.15; hx = 0.4; hz = Math.sin(t * 8) * 0.12 }
    if (mood === 'party') { y = Math.abs(Math.sin(t * 6)) * 0.45; spin = Math.sin(t * 3) * 0.7; lz = -2.2 - Math.sin(t * 12) * 0.5; rz = 2.2 - Math.sin(t * 12) * 0.5; hz = Math.sin(t * 6) * 0.2 }
    const g = all.current, l = THREE.MathUtils.lerp
    // little idle habits
    const beat = t % 9
    if (mood === 'idle' && beat > 6 && beat < 7.6) { rz = 2.3 + Math.sin(t * 10) * 0.3 }
    if (mood === 'idle' && beat > 3 && beat < 4) { hz = 0.28 }
    // being tapped: a jump with a full spin
    if (poke.current.n !== pet) { poke.current = { n: pet, t } }
    const q = (t - poke.current.t) / 0.8
    if (q >= 0 && q < 1) { y += Math.sin(q * Math.PI) * 0.6; lz = -2.3; rz = 2.3; sq = 1 + Math.sin(q * Math.PI * 3) * 0.1 }
    g.position.y = l(g.position.y, y, k)
    g.rotation.y = q >= 0 && q < 1 ? q * Math.PI * 2 : l(g.rotation.y > 5 ? g.rotation.y - Math.PI * 2 : g.rotation.y, spin + pointer.x * 0.3, k)
    g.scale.set(l(g.scale.x, 2 - sq, k), l(g.scale.y, sq, k), 1)
    armL.current.rotation.z = l(armL.current.rotation.z, lz, k)
    armR.current.rotation.z = l(armR.current.rotation.z, rz, k)
    head.current.rotation.x = l(head.current.rotation.x, hx - pointer.y * 0.15, k)
    head.current.rotation.z = l(head.current.rotation.z, hz, k)
    ears.current.children.forEach((e, i) => { e.rotation.z = Math.sin(t * (mood === 'party' ? 12 : 2) + i * 2) * (t % 5 < 0.6 || mood === 'party' ? 0.25 : 0.03) })
    hat.current.rotation.z = -0.28 + Math.sin(t * 3 - 1) * 0.05
    heart.current.scale.setScalar(1 + Math.pow(Math.max(0, Math.sin(t * 4)), 6) * 0.18)
    eyes.current.position.x = l(eyes.current.position.x, pointer.x * 0.05, k)
    eyes.current.scale.y = t % 3.5 < 0.14 ? 0.1 : 1
  })
  return (
    <group ref={all}>
      {/* body */}
      <Ball p={[0, -0.55, 0]} s={[0.85, 0.92, 0.72]} />
      <Ball p={[0, -0.62, 0.52]} s={[0.55, 0.62, 0.26]} c={LIGHT} />
      {/* head */}
      <group ref={head} position={[0, 0.3, 0]}>
        <Ball p={[0, 0.55, 0]} s={[0.95, 0.84, 0.82]} />
        <group ref={ears}>{[-1, 1].map(x => (
          <group key={x} position={[x * 0.72, 1.2, 0]}>
            <Ball s={[0.34, 0.34, 0.2]} />
            <Ball p={[0, 0, 0.14]} s={[0.2, 0.2, 0.1]} c="#ff8fab" />
          </group>
        ))}</group>
        <group ref={hat} position={[0.12, 1.3, 0.05]}>
          <mesh position={[0, 0.34, 0]} castShadow><coneGeometry args={[0.45, 0.75, 40]} /><meshStandardMaterial color="#e5264a" roughness={0.7} /></mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.44, 0.11, 16, 40]} /><meshStandardMaterial color="#fff" roughness={1} /></mesh>
          <Ball p={[0, 0.74, 0]} s={0.14} c="#ffffff" rough={1} />
        </group>
        <Ball p={[0, 0.33, 0.7]} s={[0.42, 0.31, 0.3]} c={LIGHT} />
        <Ball p={[0, 0.45, 0.99]} s={[0.15, 0.1, 0.09]} c={DARK} rough={0.2} />
        <mesh position={[0, 0.27, 0.99]} rotation={[0, 0, mood === 'sad' ? 0 : Math.PI]}>
          <torusGeometry args={[0.11, 0.022, 8, 24, Math.PI]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        <group ref={eyes} position={[0, 0.68, 0.77]}>
          {[-0.32, 0.32].map(x => (
            <group key={x} position={[x, 0, 0]}>
              <Ball s={[0.1, 0.13, 0.07]} c={DARK} rough={0.1} />
              <mesh position={[0.03, 0.05, 0.07]}><sphereGeometry args={[0.03, 12, 12]} /><meshBasicMaterial color="#fff" /></mesh>
            </group>
          ))}
        </group>
        {[-0.57, 0.57].map(x => <Ball key={x} p={[x, 0.38, 0.62]} s={[0.14, 0.09, 0.05]} c="#ff5c8a" />)}
      </group>
      {/* bow tie */}
      {[-1, 1].map(x => (
        <mesh key={x} position={[x * 0.2, 0.16, 0.72]} rotation={[0, 0, x * Math.PI / 2]}>
          <coneGeometry args={[0.17, 0.34, 24]} /><meshStandardMaterial color="#ff4d6d" roughness={0.3} />
        </mesh>
      ))}
      <Ball p={[0, 0.16, 0.76]} s={0.09} c="#111114" rough={0.3} />
      {/* heart on his tummy */}
      <mesh ref={heart} geometry={HEART} position={[0, -0.55, 0.84]}><meshPhysicalMaterial color="#ff4d6d" roughness={0.25} clearcoat={1} /></mesh>
      {/* arms pivot at the shoulder */}
      {([[armL, -1], [armR, 1]] as const).map(([ref, x]) => (
        <group key={x} ref={ref} position={[x * 0.66, -0.12, 0.1]} rotation={[0, 0, x * 0.5]}>
          <Ball p={[0, -0.42, 0]} s={[0.27, 0.52, 0.27]} />
          <Ball p={[0, -0.74, 0.19]} s={[0.15, 0.15, 0.08]} c={LIGHT} />
        </group>
      ))}
      {/* legs */}
      {[-1, 1].map(x => (
        <group key={x} position={[x * 0.55, -1.27, 0.35]} rotation={[0, x * 0.25, 0]}>
          <Ball s={[0.38, 0.34, 0.5]} />
          <Ball p={[0, 0, 0.45]} s={[0.24, 0.22, 0.09]} c={LIGHT} />
        </group>
      ))}
    </group>
  )
}

export default function Teddy({ mood, pet, onPet }: { mood: Mood; pet: number; onPet: () => void }) {
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0, 8.6], fov: 36 }} eventSource={document.body} eventPrefix="client">
      <hemisphereLight args={['#fff', '#b8bcc6', 1.7]} />
      <directionalLight position={[3, 5, 4]} intensity={2} castShadow />
      <pointLight position={[-4, 1, 2]} color="#ffffff" intensity={10} />
      <pointLight position={[4, -1, 1]} color="#dfe6ff" intensity={8} />
      <group position={[0, -0.62, 0]}><group onClick={onPet}><Bear mood={mood} pet={pet} /></group>
      <mesh position={[0, -1.65, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.7, 48]} /><meshStandardMaterial color="#e2e4e9" />
      </mesh>
      </group>
    </Canvas>
  )
}
