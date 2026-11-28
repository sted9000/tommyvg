// Tanbark: the floor is lava! Jump from tire to stump to bench to beam
// all the way across the playground, and don't touch the ground.
import { clamp, cloud, hearts, kid, label, lava, seededRandom, sky } from './draw'

const W = 800
const H = 450
const LAVA_Y = 392
const SCREEN_X = 170 // where the kid stays on the screen while the playground goes by
const GRAVITY = 2300
const JUMP = 830 // jumps about 150 high
const START_SPEED = 260
const END_SPEED = 380
const LENGTH = 9000 // how far it is to the safe grass
const PW = 22
const PH = 42
const MAX_HEARTS = 3

const speedAt = (x) => START_SPEED + (END_SPEED - START_SPEED) * clamp(x / LENGTH, 0, 1)

// The playground is built the same way every time, and gets harder the further you go:
// bigger gaps and smaller things to land on.
function buildCourse() {
  const rand = seededRandom(4242)
  const items = [{ x: -400, w: 760, y: 320, kind: 'bench' }]
  const kinds = ['tire', 'stump', 'bench', 'beam']
  let x = 360
  let y = 320
  while (x < LENGTH) {
    const hard = x / LENGTH
    const kind = kinds[Math.floor(rand() * kinds.length)]
    const base = { tire: 74, stump: 70, bench: 160, beam: 210 }[kind]
    const nextY = Math.round(clamp(y + (rand() * 2 - 1) * 70, 250, 340))
    // How far a jump from the very edge goes before landing at the next height
    const drop = nextY - y
    const reach = speedAt(x) * (JUMP + Math.sqrt(JUMP * JUMP + 2 * GRAVITY * drop)) / GRAVITY
    // Keep every gap short enough to clear, and every landing spot long enough to hit
    const gap = clamp(60 + rand() * (60 + 70 * hard), 50, reach - 50)
    const w = Math.round(Math.max(base * (1 - 0.3 * hard) + rand() * 30, reach - gap + 30))
    x += gap
    items.push({ x, w, y: nextY, kind })
    x += w
    y = nextY
  }
  const finish = x + 90
  items.push({ x: finish, w: 1200, y: 320, kind: 'grass' })
  return { items, finish }
}

function create() {
  const { items, finish } = buildCourse()
  return {
    items,
    finish,
    time: 0,
    hearts: MAX_HEARTS,
    player: { x: 0, y: 320 - PH, vy: 0, onGround: true, coyote: 0, jumpBuffer: 0 },
    lastItem: items[0],
    phase: 'getset',
    phaseTime: 1.2,
    best: 0
  }
}

function hurt(s) {
  s.hearts -= 1
  s.phase = 'ouch'
  s.phaseTime = s.hearts > 0 ? 1.1 : 1.4
  s.player.vy = -650
}

function respawn(s) {
  const item = s.lastItem
  const p = s.player
  p.x = item.x + Math.min(20, Math.max(0, item.w - PW - 10))
  p.y = item.y - PH
  p.vy = 0
  p.onGround = true
  s.phase = 'getset'
  s.phaseTime = 1
}

function update(s, dt, input) {
  s.time += dt
  const p = s.player

  if (s.phase === 'getset') {
    s.phaseTime -= dt
    if (s.phaseTime <= 0) s.phase = 'run'
    return null
  }
  if (s.phase === 'ouch') {
    p.vy += GRAVITY * dt
    p.y += p.vy * dt
    s.phaseTime -= dt
    if (s.phaseTime <= 0) {
      if (s.hearts <= 0) return 'lost'
      respawn(s)
    }
    return null
  }
  if (s.phase === 'won') {
    p.x += 120 * dt
    s.phaseTime -= dt
    return s.phaseTime <= 0 ? 'won' : null
  }

  // Run, and jump. You can press jump a tiny bit early, or just after running off an edge.
  if (p.onGround) p.coyote = 0.1
  if (input.pressed.has('jump')) p.jumpBuffer = 0.14
  if (p.jumpBuffer > 0 && p.coyote > 0) {
    p.vy = -JUMP
    p.jumpBuffer = 0
    p.coyote = 0
  }
  p.jumpBuffer = Math.max(0, p.jumpBuffer - dt)
  p.coyote = Math.max(0, p.coyote - dt)

  const prevRight = p.x + PW
  const prevBottom = p.y + PH
  p.x += speedAt(p.x) * dt
  p.vy = Math.min(p.vy + GRAVITY * dt, 1300)
  p.y += p.vy * dt
  s.best = Math.max(s.best, clamp(p.x / s.finish, 0, 1))

  p.onGround = false
  for (const item of s.items) {
    if (item.x > p.x + PW + 10) break
    if (p.x + PW <= item.x + 2 || p.x >= item.x + item.w - 2) continue
    if (p.vy >= 0 && prevBottom <= item.y + 0.01 && p.y + PH >= item.y) {
      p.y = item.y - PH
      p.vy = 0
      p.onGround = true
      s.lastItem = item
    } else if (prevRight <= item.x + 2 && p.y + PH > item.y + 12) {
      // Ran into the side of something taller: bonk, and down into the lava
      hurt(s)
      return null
    }
  }

  if (p.onGround && s.lastItem.kind === 'grass' && p.x >= s.finish + 20) {
    s.phase = 'won'
    s.phaseTime = 1.5
  }
  if (p.y + PH > LAVA_Y + 8) hurt(s)
  return null
}

function drawItem(ctx, item) {
  const { x, w, y } = item
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 3
  if (item.kind === 'tire') {
    ctx.fillStyle = '#2b2b2b'
    ctx.beginPath()
    ctx.roundRect(x, y, w, LAVA_Y + 30 - y, [18, 18, 0, 0])
    ctx.fill()
    ctx.fillStyle = '#555b61'
    for (let ty = y + 14; ty < LAVA_Y; ty += 16) ctx.fillRect(x + 8, ty, w - 16, 4)
    ctx.fillStyle = '#4a4a4a'
    ctx.beginPath()
    ctx.ellipse(x + w / 2, y + 4, w / 2 - 10, 5, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (item.kind === 'stump') {
    ctx.fillStyle = '#8d5524'
    ctx.fillRect(x, y, w, LAVA_Y + 30 - y)
    ctx.strokeRect(x, y, w, LAVA_Y + 30 - y)
    ctx.fillStyle = '#d9a86c'
    ctx.beginPath()
    ctx.ellipse(x + w / 2, y, w / 2, 7, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = '#a0703c'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(x + w / 2, y, w / 4, 3.5, 0, 0, Math.PI * 2)
    ctx.stroke()
  } else if (item.kind === 'bench' || item.kind === 'beam') {
    const beam = item.kind === 'beam'
    ctx.fillStyle = beam ? '#7f8790' : '#6b3d1e'
    ctx.fillRect(x + 12, y + 12, 10, LAVA_Y + 30 - y)
    ctx.fillRect(x + w - 22, y + 12, 10, LAVA_Y + 30 - y)
    ctx.fillStyle = beam ? '#d62828' : '#b5793f'
    ctx.beginPath()
    ctx.roundRect(x, y, w, 16, 4)
    ctx.fill()
    ctx.stroke()
  } else {
    // The safe grass at the end, with a flag
    ctx.fillStyle = '#6cc24a'
    ctx.fillRect(x, y, w, H - y)
    ctx.fillStyle = '#4caf50'
    ctx.fillRect(x, y, w, 8)
    ctx.fillStyle = '#c9ced6'
    ctx.fillRect(x + 140, y - 120, 5, 120)
    ctx.fillStyle = '#ffd23f'
    ctx.beginPath()
    ctx.moveTo(x + 145, y - 120)
    ctx.lineTo(x + 215, y - 100)
    ctx.lineTo(x + 145, y - 80)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    label(ctx, 'SAFE!', x + 178, y - 100, { size: 16, color: '#c0392b', outline: null })
  }
}

// Swing sets and playsets far away, sliding by slowly
function drawFarPlayground(ctx, camX) {
  ctx.save()
  ctx.globalAlpha = 0.35
  const shift = -((camX * 0.3) % 900)
  for (let i = -1; i < 3; i++) {
    const bx = shift + i * 900
    ctx.strokeStyle = '#4d5359'
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(bx + 40, LAVA_Y)
    ctx.lineTo(bx + 110, 230)
    ctx.lineTo(bx + 180, LAVA_Y)
    ctx.stroke()
    ctx.fillStyle = '#8e44ad'
    ctx.fillRect(bx + 420, 210, 150, 16)
    ctx.fillRect(bx + 430, 226, 12, LAVA_Y - 226)
    ctx.fillRect(bx + 548, 226, 12, LAVA_Y - 226)
    for (let rx = bx + 430; rx < bx + 570; rx += 28) ctx.fillRect(rx, 160, 6, 50)
    ctx.fillRect(bx + 420, 156, 150, 8)
    ctx.strokeStyle = '#d62828'
    ctx.lineWidth = 16
    ctx.beginPath()
    ctx.moveTo(bx + 570, 220)
    ctx.quadraticCurveTo(bx + 620, 260, bx + 660, LAVA_Y)
    ctx.stroke()
  }
  ctx.restore()
}

function draw(ctx, s) {
  const p = s.player
  const camX = p.x - SCREEN_X
  sky(ctx, W, H)
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 260 - camX * 0.1) % 1040 + 1040) % 1040 - 120
    cloud(ctx, cx, 70 + (i % 2) * 50, 0.45)
  }
  drawFarPlayground(ctx, camX)

  ctx.save()
  ctx.translate(-Math.round(camX), 0)
  for (const item of s.items) {
    if (item.x + item.w < camX - 20) continue
    if (item.x > camX + W + 20) break
    drawItem(ctx, item)
  }
  const running = s.phase === 'run' && p.onGround
  const bounce = running ? Math.abs(Math.sin(s.time * 14)) * 3 : 0
  kid(ctx, p.x + PW / 2, p.y + PH - bounce, {
    size: 0.85,
    arms: p.onGround && s.phase !== 'won' ? 'forward' : 'up',
    lean: running ? 0.12 : 0,
    ouch: s.phase === 'ouch'
  })
  ctx.restore()

  lava(ctx, 0, LAVA_Y, W, H, s.time)

  // Hearts and how far you have to go
  hearts(ctx, s.hearts, MAX_HEARTS)
  const x1 = 260
  const x2 = 560
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.beginPath()
  ctx.roundRect(x1, 22, x2 - x1, 12, 6)
  ctx.fill()
  ctx.fillStyle = '#d62828'
  ctx.beginPath()
  ctx.arc(x1 + clamp(p.x / s.finish, 0, 1) * (x2 - x1), 28, 9, 0, Math.PI * 2)
  ctx.fill()
  label(ctx, 'Safe', x2 + 34, 28, { size: 18 })

  if (s.phase === 'getset') label(ctx, s.time < 1.5 ? 'The floor is lava!' : 'Get set...', W / 2, 140, { size: 44, color: '#ffd23f', outline: '#b3261e' })
  else if (s.phase === 'run' && s.time < 3.5) label(ctx, 'Jump! Don\'t touch the lava!', W / 2, 140, { size: 30 })
  else if (s.phase === 'ouch') label(ctx, s.hearts > 0 ? 'Hot, hot, hot!' : 'Oh no!', W / 2, 140, { size: 48, color: '#ffffff', outline: '#c0392b' })
  else if (s.phase === 'won') label(ctx, 'Safe!', W / 2, 140, { size: 52, color: '#ffd23f', outline: '#1d3b8f' })
}

export default {
  title: 'Tanbark',
  width: W,
  height: H,
  controls: ['jump'],
  tapToJump: true,
  howTo: [
    'The floor is lava!',
    'You run by yourself. Jump from tire to stump to bench, and don\'t touch the ground.',
    'Make it all the way to the safe grass to win.'
  ],
  keys: 'Space or the up arrow to jump. On a tablet, tap anywhere.',
  create,
  update,
  draw,
  winTitle: 'You made it across!',
  loseTitle: 'Hot, hot, hot!',
  result: (s, won) => won
    ? `You crossed the whole playground with ${s.hearts} heart${s.hearts === 1 ? '' : 's'} left.`
    : `You got ${Math.round(s.best * 100)}% of the way to the safe grass. Try again!`
}
