// 教学双总线微环：两个耦合区相同，忽略反射，参考谐振固定在 1550 nm。
export const center = 1550
export const minGap = 180

export function ringModel(radiusUm: number, gapNm: number) {
  const groupIndex = 4.2
  const fsr = center ** 2 / (2 * Math.PI * radiusUm * 1000 * groupIndex)
  const a = 0.99 // 单圈振幅保留系数
  const k = 0.12 * Math.exp(-(gapNm - 200) / 75) // 示例功率耦合比
  const t = 1 - k

  function power(offsetNm: number) {
    const phaseTerm = 4 * Math.sin(Math.PI * offsetNm / fsr) ** 2
    const denominator = (1 - t * a) ** 2 + t * a * phaseTerm
    const through = t * ((1 - a) ** 2 + a * phaseTerm) / denominator
    const drop = k ** 2 * a / denominator
    return { through, drop, loss: Math.max(0, 1 - through - drop) }
  }

  return { fsr, power }
}
