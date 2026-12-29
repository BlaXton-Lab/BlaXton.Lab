// 三层对称、各向同性、无损平板。长度统一用 µm，V 用半厚度 a。
export const wavelength = 1.55
export const k0 = 2 * Math.PI / wavelength
export const samples = [
  { label: '课件色散图', core: 1.63, clad: 1.45, initial: 2400, max: 5000 },
  { label: '硅 / 石英', core: 3.476, clad: 1.445, initial: 220, max: 1100 }
]

export function frequency(core: number, clad: number, thicknessNm: number) {
  return k0 * thicknessNm / 2000 * Math.sqrt(core ** 2 - clad ** 2)
}

// 令 u = V cos(t)，w = V sin(t)。在四分之一圆上二分，避开 tan 的极点。
// q = 1 (TE) 或 n1²/n2² (TM)。截止点 w = 0 不计为束缚解。
export function solve(V: number, m: number, q = 1) {
  const cutoff = m * Math.PI / 2
  if (V <= cutoff) return null
  let lo = 0
  let hi = Math.PI / 2
  for (let i = 0; i < 52; i++) {
    const t = (lo + hi) / 2
    const phase = Math.atan2(q * Math.sin(t), Math.cos(t))
    if (V * Math.cos(t) > cutoff + phase) lo = t
    else hi = t
  }
  const t = (lo + hi) / 2
  return { u: V * Math.cos(t), w: V * Math.sin(t), b: Math.sin(t) ** 2 }
}

export function effectiveIndex(core: number, clad: number, b: number) {
  return Math.sqrt(clad ** 2 + b * (core ** 2 - clad ** 2))
}

// s = x/a。芯层内分别用余弦、正弦，包层内从界面值向外指数衰减。
export function profile(s: number, m: number, u: number, w: number) {
  const x = Math.min(1, Math.abs(s))
  const field = m % 2 === 0 ? Math.cos(u*x) : Math.sign(s) * Math.sin(u*x)
  return field * Math.exp(-w * (Math.abs(s) - x))
}
