// Slide: pick the right slide! All three slides have a danger on them:
// spikes, lava, or a monster. The dangers pop out and hide again.
// Pick a slide when its danger is about to hide, and you slide past safely.
import { clamp, cloud, hearts, kid, label, lava, monster, sky, spikes } from './draw'

const W = 800
const H = 600
const DECK = 140 // the top of the playset, where you start
const GROUND = 520
const STARTS = [300, 400, 500]
const ENDS = [120, 400, 680]
const SLIDES_TO_WIN = 5
const DANGER_AT = 0.54 // how far down each slide the danger is
const ZONE = [0.46, 0.62] // the part of the slide where the danger can get you
const WARN = 0.35 // seconds of warning before a danger pops out
const MAX_HEARTS = 3
const TYPES = ['spikes', 'lava', 'monster']

// A point along slide i. t goes from 0 (top) to 1 (bottom).
function point(i, t) {
  const sx = STARTS[i]
  const ex = ENDS[i]
  const u = 1 - t
  const x = u * u * u * sx + 3 * u * u * t * sx + 3 * u * t * t * ex + t * t * t * ex
  const y = u * u * u * DECK + 3 * u * u * t * (DECK + 170) + 3 * u * t * t * (GROUND - 200) + t * t * t * GROUND
  return { x, y }
}

function newRound(s) {
  const k = (s.round - 1) / (SLIDES_TO_WIN - 1) // 0 on the first slide, 1 on the last
  const types = [...TYPES].sort(() => Math.random() - 0.5)
  s.dangers = types.map((type) => {
    const period = (2.4 - 0.9 * k) * (0.8 + Math.random() * 0.4)
    return { type, period, onTime: period * (0.35 + 0.2 * k), offset: Math.random() * period }
  })
  s.slideTime = 1.25 - 0.3 * k
  s.phase = 'choose'
  s.ride = null
}

function create() {
  const s = { time: 0, round: 1, hearts: MAX_HEARTS, phase: 'choose', phaseTime: 0, ride: null, dangers: [] }
  newRound(s)
  return s
}

// 'on' (it can get you), 'warn' (about to pop out) or 'off' (hiding)
function dangerState(d, time) {
  const c = (time + d.offset) % d.period
  if (c < d.onTime) return 'on'
  if (c >= d.period - WARN) return 'warn'
  return 'off'
}

function pick(input) {
  if (input.taps.length) return clamp(Math.floor(input.taps[0].x / (W / 3)), 0, 2)
  const keys = { 1: 0, 2: 1, 3: 2, left: 0, down: 1, jump: 1, right: 2 }
  for (const key of input.pressed) if (key in keys) return keys[key]
  return null
}

function update(s, dt, input) {
  s.time += dt

  if (s.phase === 'choose') {
    const choice = pick(input)
    if (choice !== null) {
      s.phase = 'slide'
      s.ride = { path: choice, u: 0, t: 0 }
    }
    return null
  }

  if (s.phase === 'slide') {
    const r = s.ride
    r.u = Math.min(1, r.u + dt / s.slideTime)
    r.t = r.u ** 1.5 // slides start slow and speed up
    if (r.t >= ZONE[0] && r.t <= ZONE[1] && dangerState(s.dangers[r.path], s.time) === 'on') {
      s.hearts -= 1
      s.phase = 'ouch'
      s.phaseTime = 1.1
      r.hitBy = s.dangers[r.path].type
    } else if (r.t >= 1) {
      s.phase = 'landed'
      s.phaseTime = 0.9
    }
    return null
  }

  s.phaseTime -= dt
  if (s.phaseTime > 0) return null
  if (s.phase === 'ouch') {
    if (s.hearts <= 0) return 'lost'
    s.phase = 'choose'
    s.ride = null
  } else if (s.phase === 'landed') {
    if (s.round >= SLIDES_TO_WIN) return 'won'
    s.round += 1
    newRound(s)
  }
  return null
}

function drawSlide(ctx, i) {
  const trace = () => {
    ctx.beginPath()
    for (let t = 0; t <= 1.001; t += 0.05) {
      const p = point(i, t)
      if (t === 0) ctx.moveTo(p.x, p.y)
      else ctx.lineTo(p.x, p.y)
    }
  }
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  trace()
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 48
  ctx.stroke()
  ctx.strokeStyle = '#d62828'
  ctx.lineWidth = 40
  ctx.stroke()
  ctx.strokeStyle = '#ff6b6b'
  ctx.lineWidth = 6
  ctx.stroke()
}

function drawDanger(ctx, d, state, time, x, y) {
  const shake = state === 'warn' ? Math.sin(time * 60) * 2.5 : 0
  ctx.save()
  ctx.translate(x + shake, y)
  // The hole the danger comes out of
  ctx.fillStyle = '#3b0d0d'
  ctx.beginPath()
  ctx.ellipse(0, 4, 22, 8, 0, 0, Math.PI * 2)
  ctx.fill()

  if (d.type === 'spikes') {
    if (state === 'on') spikes(ctx, -24, 8, 48, 40)
    else if (state === 'warn') spikes(ctx, -18, 8, 36, 14)
  } else if (d.type === 'lava') {
    if (state === 'on') {
      ctx.save()
      ctx.beginPath()
      ctx.ellipse(0, -16, 22, 30, 0, 0, Math.PI * 2)
      ctx.clip()
      lava(ctx, -30, -46, 60, 20, time)
      ctx.restore()
    } else if (state === 'warn') {
      ctx.fillStyle = '#ff9f1a'
      ctx.beginPath()
      ctx.ellipse(0, 2, 16, 6, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (state === 'on') {
    monster(ctx, 0, 8, { size: 1.3, time })
  } else if (state === 'warn') {
    // Just the eyes, peeking out
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(-6, 0, 4, 0, Math.PI * 2)
    ctx.arc(6, 0, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#1a1a1a'
    ctx.beginPath()
    ctx.arc(-6, 0, 2, 0, Math.PI * 2)
    ctx.arc(6, 0, 2, 0, Math.PI * 2)
    ctx.fill()
  }
  if (state === 'warn') label(ctx, '!', 0, -40, { size: 30, color: '#ffd23f', outline: '#c0392b' })
  ctx.restore()
}

function draw(ctx, s) {
  sky(ctx, W, H)
  cloud(ctx, 120, 110, 0.55)
  cloud(ctx, 690, 120, 0.5)

  // Tanbark on the ground
  ctx.fillStyle = '#e3b778'
  ctx.fillRect(0, GROUND, W, H - GROUND)
  ctx.fillStyle = '#a0703c'
  for (let i = 0; i < 50; i++) ctx.fillRect((i * 97) % W, GROUND + 8 + ((i * 31) % 70), 10, 4)

  // The purple playset: legs, the deck, and the railing on top
  ctx.fillStyle = '#5e2b85'
  ctx.fillRect(244, DECK, 14, GROUND - DECK)
  ctx.fillRect(542, DECK, 14, GROUND - DECK)
  ctx.fillStyle = '#8e44ad'
  ctx.fillRect(236, DECK - 76, 328, 10)
  for (let x = 246; x < 560; x += 36) ctx.fillRect(x, DECK - 70, 7, 70)
  ctx.fillStyle = '#9b59b6'
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(236, DECK - 6, 328, 22, 4)
  ctx.fill()
  ctx.stroke()

  for (let i = 0; i < 3; i++) drawSlide(ctx, i)
  for (let i = 0; i < 3; i++) {
    const p = point(i, DANGER_AT)
    drawDanger(ctx, s.dangers[i], dangerState(s.dangers[i], s.time), s.time, p.x, p.y)
    const end = point(i, 1)
    ctx.fillStyle = '#ffffff'
    ctx.strokeStyle = '#1a1a1a'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(end.x, GROUND + 46, 20, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    label(ctx, String(i + 1), end.x, GROUND + 47, { size: 24, color: '#c0392b', outline: null })
  }

  // The kid
  if (s.phase === 'choose') {
    kid(ctx, 400, DECK - 6, { arms: 'down', size: 1.1 })
  } else {
    const r = s.ride
    const p = point(r.path, r.t)
    const ahead = point(r.path, Math.min(1, r.t + 0.02))
    const facing = ahead.x >= p.x ? 1 : -1
    if (s.phase === 'ouch') {
      const pop = 1.1 - s.phaseTime
      kid(ctx, p.x, p.y - 10 - pop * 40, { arms: 'up', size: 1.1, ouch: true, facing })
    } else {
      kid(ctx, p.x, p.y - 8, { sitting: true, arms: 'forward', size: 1.1, facing })
    }
  }

  hearts(ctx, s.hearts, MAX_HEARTS)
  label(ctx, `Slide ${s.round} of ${SLIDES_TO_WIN}`, W - 100, 28, { size: 24 })
  if (s.phase === 'choose') {
    label(ctx, 'Pick a slide when its danger is hiding!', W / 2, 30, { size: 24, color: '#ffd23f' })
  } else if (s.phase === 'ouch') {
    const words = { spikes: 'Ouch, spikes!', lava: 'Hot, hot lava!', monster: 'The monster got you!' }
    label(ctx, words[s.ride.hitBy], W / 2, 30, { size: 34, color: '#ffffff', outline: '#c0392b' })
  } else if (s.phase === 'landed') {
    label(ctx, s.round >= SLIDES_TO_WIN ? 'You made it!' : 'Made it! Next slide!', W / 2, 30, { size: 34, color: '#ffd23f' })
  }
}

export default {
  title: 'Slide',
  width: W,
  height: H,
  controls: ['choose'],
  howTo: [
    'There are three slides, and every one is dangerous!',
    'Spikes, lava and monsters pop out and hide again. A "!" means one is about to pop out.',
    `Pick a slide when its danger is hiding. Make it down ${SLIDES_TO_WIN} times to win.`
  ],
  keys: 'Tap a slide, or press 1, 2 or 3.',
  create,
  update,
  draw,
  winTitle: 'You made it down every slide!',
  loseTitle: 'Ouch!',
  result: (s, won) => won
    ? `You picked the right slide all ${SLIDES_TO_WIN} times and still had ${s.hearts} heart${s.hearts === 1 ? '' : 's'} left.`
    : `You made it to slide ${s.round} of ${SLIDES_TO_WIN}. Try again!`
}
