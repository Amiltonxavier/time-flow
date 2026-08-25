/** Devolve a cor em hex com um canal alfa aplicado. Ex: withAlpha('#2563eb', 0.5) -> '#2563eb80'. */
export function withAlpha(hex: string, alpha: number): string {
    const channel = Math.round(Math.min(Math.max(alpha, 0), 1) * 255)
    return `${hex}${channel.toString(16).padStart(2, '0')}`
}

/** Indica se uma cor hex é clara o suficiente para usar texto escuro por cima. */
export function isLightColor(hex: string): boolean {
    const value = hex.replace('#', '')
    const r = parseInt(value.slice(0, 2), 16)
    const g = parseInt(value.slice(2, 4), 16)
    const b = parseInt(value.slice(4, 6), 16)
    return (r * 299 + g * 587 + b * 114) / 1000 > 150
}