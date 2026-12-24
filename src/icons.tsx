import type { ReactNode } from 'react'
const Svg = ({ children, size = 32 }: { children: ReactNode; size?: number }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} fill="none" stroke="#111114" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
const R = '#ff4d6d', P = '#ffd1da', W = '#fff'
export const HeartPath = 'M16 28C6 21 3 16 3 11a6.5 6.5 0 0 1 13-2 6.5 6.5 0 0 1 13 2c0 5-3 10-13 17Z'
export const Heart = ({ size }: { size?: number }) => <Svg size={size}><path d={HeartPath} fill={R} /><path d="M8 11a3 3 0 0 1 3-3" stroke={W} /></Svg>
export const Gift = ({ size }: { size?: number }) => <Svg size={size}><rect x="5" y="13" width="22" height="15" rx="2" fill={P} /><rect x="3" y="9" width="26" height="6" rx="2" fill={R} /><path d="M16 9v19M16 9C9 9 8 3 12 3s4 6 4 6 0-6 4-6 3 6-4 6" /></Svg>
export const Star = ({ size }: { size?: number }) => <Svg size={size}><path d="m16 3 4 8.5 9 1-6.700 6.3 1.8 9.200L16 23.400 7.900 28l1.8-9.200L3 12.500l9-1Z" fill={R} /></Svg>
export const Moon = ({ size }: { size?: number }) => <Svg size={size}><path d="M27 20A12 12 0 0 1 12 5a12 12 0 1 0 15 15Z" fill={P} /><path d="M23 5v6M20 8h6" stroke={R} /></Svg>
export const Flower = ({ size }: { size?: number }) => <Svg size={size}>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="16" cy="8" rx="4.500" ry="6" fill={P} transform={`rotate(${a} 16 16)`} />)}<circle cx="16" cy="16" r="4" fill={R} /></Svg>
export const Ring = ({ size }: { size?: number }) => <Svg size={size}><circle cx="16" cy="20" r="9" /><path d="m11 7 3-4h4l3 4-5 5Z" fill={R} /></Svg>
export const Bear = ({ size }: { size?: number }) => <Svg size={size}><circle cx="8" cy="9" r="5" fill={R} /><circle cx="24" cy="9" r="5" fill={R} /><circle cx="16" cy="18" r="11" fill={P} /><path d="M12 15v1M20 15v1M14 20h4l-2 2Zm2 2v2" /></Svg>
export const Basket = ({ size }: { size?: number }) => <Svg size={size}><path d="M10 14 14 4M22 14 18 4" /><path d="M3 13h26l-3 14a2 2 0 0 1-2 1.500H8A2 2 0 0 1 6 27Z" fill={P} /><path d="M11 18v6M16 18v6M21 18v6" stroke={R} /></Svg>
export const Sound = ({ off }: { off: boolean }) => <Svg size={24}><path d="M5 12h5l7-6v20l-7-6H5Z" fill="#111114" />{off ? <path d="m22 13 6 6m0-6-6 6" /> : <path d="M22 11a7 7 0 0 1 0 10M25 7a12 12 0 0 1 0 18" />}</Svg>
export const Arrow = ({ back }: { back?: boolean }) => <Svg size={22}><path d={back ? 'M27 16H5m9-9-9 9 9 9' : 'M5 16h22m-9-9 9 9-9 9'} stroke="currentColor" strokeWidth="3" /></Svg>
export const PAIRS = [Heart, Gift, Star, Moon, Flower, Ring]
