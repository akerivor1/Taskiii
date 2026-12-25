export const EFFECTS = ['none', 'confetti', 'stars', 'balloons', 'hearts'] as const
export type Effect = (typeof EFFECTS)[number]

export type EffectSettings = { all: Effect; byCategory: Record<string, Effect> }

export const EFFECTS_KEY = 'taskiii.effects'

const isEffect = (value: unknown): value is Effect => EFFECTS.includes(value as Effect)

export function parseEffects(raw: string | null): EffectSettings {
  const settings: EffectSettings = { all: 'confetti', byCategory: {} }
  try {
    const data = JSON.parse(raw ?? '{}') as { all?: unknown; byCategory?: unknown } | null
    if (isEffect(data?.all)) settings.all = data.all
    const byCategory = Object.entries(data?.byCategory ?? {})
    settings.byCategory = Object.fromEntries(byCategory.filter((e): e is [string, Effect] => isEffect(e[1])))
  } catch {
    // Damaged storage falls back to the defaults.
  }
  return settings
}

/** A category's own choice wins over the general one. */
export function effectFor(settings: EffectSettings, category: string): Effect {
  return Object.hasOwn(settings.byCategory, category) ? settings.byCategory[category] : settings.all
}

const PIECES: Record<Exclude<Effect, 'none'>, string[]> = {
  confetti: ['#5b8ca6', '#8b7bb5', '#c98363', '#6f9a7d', '#d9b45b'],
  stars: ['⭐', '✨', '🌟'],
  balloons: ['🎈'],
  hearts: ['💜', '💙', '💚', '🧡'],
}

/** A short burst from the given element. Skipped when the device asks for reduced motion. */
export function playEffect(effect: Effect, from: Element) {
  if (effect === 'none' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = from.getBoundingClientRect()
  // An open modal dialog covers the body, so the pieces must be drawn inside it.
  const host = from.closest('dialog') ?? document.body
  const pieces = PIECES[effect]

  for (let i = 0; i < 24; i++) {
    const piece = document.createElement('span')
    piece.className = 'effect-piece'
    piece.setAttribute('aria-hidden', 'true')
    piece.style.left = `${box.left + box.width / 2}px`
    piece.style.top = `${box.top + box.height / 2}px`
    if (effect === 'confetti') {
      Object.assign(piece.style, { width: '8px', height: '12px', backgroundColor: pieces[i % pieces.length] })
    } else {
      piece.textContent = pieces[i % pieces.length]
    }

    const x = (Math.random() - 0.5) * 260
    const up = effect === 'balloons' ? 180 + Math.random() * 220 : 60 + Math.random() * 120
    const end = effect === 'balloons' ? -up : effect === 'confetti' ? 90 + Math.random() * 100 : -up * 1.2
    const spin = effect === 'balloons' ? 0 : (Math.random() - 0.5) * 720
    host.append(piece)
    const animation = piece.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1 },
        { transform: `translate(${x * 0.7}px, ${-up * 0.7}px) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${x}px, ${end}px) rotate(${spin}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 700, easing: 'ease-out', fill: 'forwards' },
    )
    animation.onfinish = () => piece.remove()
  }
}
