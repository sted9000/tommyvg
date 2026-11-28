// Drawing helpers shared by the playground games.
// Every game draws on a canvas with its own size (for example 800 x 600). x goes right, y goes down.

export const FONT = "ui-rounded, 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif"

// Random numbers that come out the same every time for the same seed,
// so a game's level looks the same each time you play it.
export function seededRandom(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// Move a number toward a target by at most step
export const approach = (value, target, step) =>
  value < target ? Math.min(value + step, target) : Math.max(value - step, target)

export function sky(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height)
  gradient.addColorStop(0, '#3a9ff0')
  gradient.addColorStop(1, '#bfe6ff')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
}

// The same puffy cloud as the rest of School Time
export function cloud(ctx, x, y, size = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.ellipse(0, 20, 110, 32, 0, 0, Math.PI * 2)
  ctx.moveTo(-5, 5)
  ctx.arc(-45, 5, 40, 0, Math.PI * 2)
  ctx.moveTo(70, -15)
  ctx.arc(15, -15, 55, 0, Math.PI * 2)
  ctx.moveTo(103, 8)
  ctx.arc(65, 8, 38, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

// Big bubbly words with an outline
export function label(ctx, text, x, y, { size = 28, color = '#ffffff', outline = '#1d3b8f', align = 'center' } = {}) {
  ctx.save()
  ctx.font = `800 ${size}px ${FONT}`
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  if (outline) {
    ctx.lineWidth = Math.max(3, size / 5)
    ctx.strokeStyle = outline
    ctx.strokeText(text, x, y)
  }
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
  ctx.restore()
}

export function heart(ctx, x, y, size, full) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 28, size / 28)
  ctx.beginPath()
  ctx.moveTo(0, 12)
  ctx.bezierCurveTo(-20, 0, -14, -18, 0, -8)
  ctx.bezierCurveTo(14, -18, 20, 0, 0, 12)
  ctx.closePath()
  ctx.fillStyle = full ? '#e53935' : 'rgba(255, 255, 255, 0.5)'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = '#1a1a1a'
  ctx.stroke()
  ctx.restore()
}

// A row of hearts in the top left corner
export function hearts(ctx, count, max, x = 26, y = 28) {
  for (let i = 0; i < max; i++) heart(ctx, x + i * 34, y, 28, i < count)
}

// A kid, standing with their feet at (x, y). About 52 tall at size 1.
// facing: 1 looks right, -1 looks left. lean tips the whole kid (in radians).
export function kid(ctx, x, y, { facing = 1, lean = 0, size = 1, arms = 'down', sitting = false, ouch = false } = {}) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(lean)
  ctx.scale(size * facing, size)
  ctx.lineCap = 'round'

  // Legs and shoes
  ctx.strokeStyle = '#1d3b8f'
  ctx.lineWidth = 6
  ctx.beginPath()
  if (sitting) {
    ctx.moveTo(-4, -14)
    ctx.lineTo(10, -14)
    ctx.lineTo(12, -2)
    ctx.moveTo(2, -14)
    ctx.lineTo(14, -12)
    ctx.lineTo(18, -2)
  } else {
    ctx.moveTo(-5, -15)
    ctx.lineTo(-6, -3)
    ctx.moveTo(5, -15)
    ctx.lineTo(6, -3)
  }
  ctx.stroke()
  ctx.fillStyle = '#1a1a1a'
  ctx.beginPath()
  if (sitting) {
    ctx.ellipse(14, -2, 5, 3, 0, 0, Math.PI * 2)
    ctx.ellipse(20, -2, 5, 3, 0, 0, Math.PI * 2)
  } else {
    ctx.ellipse(-6, -2, 5, 3, 0, 0, Math.PI * 2)
    ctx.ellipse(7, -2, 5, 3, 0, 0, Math.PI * 2)
  }
  ctx.fill()

  // Shirt
  ctx.fillStyle = '#d62828'
  ctx.beginPath()
  ctx.roundRect(-10, -33, 20, 21, 6)
  ctx.fill()

  // Arms
  ctx.strokeStyle = '#f2c29b'
  ctx.lineWidth = 5
  ctx.beginPath()
  if (arms === 'up') {
    ctx.moveTo(-8, -29)
    ctx.lineTo(-15, -44)
    ctx.moveTo(8, -29)
    ctx.lineTo(15, -44)
  } else if (arms === 'forward') {
    ctx.moveTo(-6, -29)
    ctx.lineTo(8, -40)
    ctx.moveTo(6, -29)
    ctx.lineTo(14, -40)
  } else {
    ctx.moveTo(-9, -29)
    ctx.lineTo(-14, -17)
    ctx.moveTo(9, -29)
    ctx.lineTo(14, -17)
  }
  ctx.stroke()

  // Head and hair
  ctx.fillStyle = '#f5c99e'
  ctx.beginPath()
  ctx.arc(0, -43, 11, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#5a3418'
  ctx.beginPath()
  ctx.arc(0, -45, 11.5, Math.PI * 1.05, Math.PI * 1.95)
  ctx.lineTo(4, -49)
  ctx.closePath()
  ctx.fill()

  // Face
  ctx.fillStyle = '#1a1a1a'
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 1.6
  if (ouch) {
    // Squeezed-shut eyes and an open mouth
    ctx.beginPath()
    ctx.moveTo(0, -46)
    ctx.lineTo(3, -44)
    ctx.lineTo(0, -42)
    ctx.moveTo(8, -46)
    ctx.lineTo(5, -44)
    ctx.lineTo(8, -42)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(5, -37.5, 2.5, 2, 0, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.beginPath()
    ctx.arc(1, -44, 1.6, 0, Math.PI * 2)
    ctx.arc(7, -44, 1.6, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(4, -40, 3.5, 0.15 * Math.PI, 0.85 * Math.PI)
    ctx.stroke()
  }
  ctx.restore()
}

// A green monster with big eyes and pointy teeth, sitting on (x, y). About 34 wide.
export function monster(ctx, x, y, { size = 1, squashed = 0, look = 1, time = 0 } = {}) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size * (1 + squashed * 0.5), size * (1 - squashed * 0.7))
  const bob = Math.sin(time * 8) * 1.5
  ctx.fillStyle = '#3fa34d'
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(-17, 0)
  ctx.quadraticCurveTo(-19, -30 + bob, 0, -31 + bob)
  ctx.quadraticCurveTo(19, -30 + bob, 17, 0)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  // Horns
  ctx.fillStyle = '#f3e9d2'
  ctx.beginPath()
  ctx.moveTo(-10, -27 + bob)
  ctx.lineTo(-13, -37 + bob)
  ctx.lineTo(-5, -30 + bob)
  ctx.moveTo(10, -27 + bob)
  ctx.lineTo(13, -37 + bob)
  ctx.lineTo(5, -30 + bob)
  ctx.fill()
  // Eyes
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(-6, -19 + bob, 5.5, 0, Math.PI * 2)
  ctx.arc(6, -19 + bob, 5.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1a1a1a'
  ctx.beginPath()
  ctx.arc(-6 + look * 2, -19 + bob, 2.4, 0, Math.PI * 2)
  ctx.arc(6 + look * 2, -19 + bob, 2.4, 0, Math.PI * 2)
  ctx.fill()
  // Mouth with teeth
  ctx.fillStyle = '#5a1a12'
  ctx.beginPath()
  ctx.roundRect(-9, -10 + bob, 18, 6, 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  for (let i = 0; i < 4; i++) {
    ctx.moveTo(-9 + i * 4.5, -10 + bob)
    ctx.lineTo(-6.75 + i * 4.5, -6 + bob)
    ctx.lineTo(-4.5 + i * 4.5, -10 + bob)
  }
  ctx.fill()
  ctx.restore()
}

// A row of gray spikes standing on y, from x to x + width
export function spikes(ctx, x, y, width, height = 16) {
  const count = Math.max(2, Math.round(width / 12))
  const step = width / count
  ctx.fillStyle = '#b8bec7'
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 2
  ctx.beginPath()
  for (let i = 0; i < count; i++) {
    ctx.moveTo(x + i * step, y)
    ctx.lineTo(x + i * step + step / 2, y - height)
    ctx.lineTo(x + (i + 1) * step, y)
  }
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

// Bubbling lava filling everything below y
export function lava(ctx, x, y, width, bottom, time) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + 80)
  gradient.addColorStop(0, '#ffb300')
  gradient.addColorStop(0.35, '#ff5a1f')
  gradient.addColorStop(1, '#b3261e')
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.moveTo(x, bottom)
  for (let px = x; px <= x + width + 20; px += 20) {
    ctx.lineTo(px, y + Math.sin(px * 0.045 + time * 3) * 5)
  }
  ctx.lineTo(x + width + 20, bottom)
  ctx.closePath()
  ctx.fill()
  // Bubbles
  ctx.fillStyle = '#ffd54f'
  for (let i = 0; i < 6; i++) {
    const bx = x + ((i * 137 + time * 40) % (width + 40)) - 20
    const life = (time * 0.9 + i * 0.37) % 1
    ctx.globalAlpha = 1 - life
    ctx.beginPath()
    ctx.arc(bx, y + 18 - life * 22, 3 + life * 4, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}
