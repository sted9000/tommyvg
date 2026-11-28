// Playset Climb: climb to the top of the purple playset.
// Watch out for spikes, slippery ice, monsters, and the lava rising up from the bottom.
import { approach, clamp, cloud, hearts, kid, label, lava, monster, seededRandom, sky, spikes } from './draw'

const W = 480 // what you see at once
const H = 720
const WORLD = 3200 // how tall the whole playset is
const FLOOR = WORLD - 40
const TOP = 160 // the top deck, where you win
const ROW = 120 // space between platforms (a jump goes about 185 high)
const GRAVITY = 2000
const JUMP = 860
const RUN = 250
const PW = 24 // the kid's size for bumping into things
const PH = 42
const LAVA_SPEED = 22 // how fast the lava rises
const LAVA_GAP = 540 // the lava never falls further behind you than this
const MAX_HEARTS = 5

// The playset is built the same way every time, so you can learn it.
// Bottom part: spikes. Next: ice. Next: monsters. Last part: all of them.
// A wide platform with a flag starts each part. Fall in the lava and you go back to the last flag.
function buildLevel() {
  const rand = seededRandom(2026)
  const platforms = [{ x: 0, y: FLOOR, w: W, floor: true, checkpoint: 0 }]
  const spikeList = []
  const monsters = []
  const checkpoints = [{ x: W / 2, y: FLOOR }]
  const rows = Math.round((FLOOR - TOP) / ROW) - 1
  let center = W / 2

  for (let i = 1; i <= rows; i++) {
    const y = FLOOR - i * ROW
    const part = Math.min(3, Math.floor((i - 1) / 6))

    if (i % 6 === 0 && i < rows) {
      const w = 200
      center = clamp(center + (rand() < 0.5 ? -1 : 1) * (60 + rand() * 60), w / 2 + 20, W - w / 2 - 20)
      platforms.push({ x: center - w / 2, y, w, checkpoint: checkpoints.length })
      checkpoints.push({ x: center, y })
      continue
    }

    const wantsMonster = (part === 2 && rand() < 0.65) || (part === 3 && rand() < 0.4)
    const w = wantsMonster ? 160 + Math.floor(rand() * 30) : 100 + Math.floor(rand() * 60)
    let next = center + (rand() < 0.5 ? -1 : 1) * (90 + rand() * 80)
    if (next < w / 2 + 20 || next > W - w / 2 - 20) next = center - (next - center)
    next = clamp(next, w / 2 + 20, W - w / 2 - 20)

    const iceChance = [0, 0.7, 0.2, 0.45][part]
    const platform = { x: next - w / 2, y, w, ice: rand() < iceChance }
    platforms.push(platform)

    if (wantsMonster) {
      monsters.push({
        x: platform.x + w / 2,
        y,
        minX: platform.x + 18,
        maxX: platform.x + w - 18,
        vx: (rand() < 0.5 ? -1 : 1) * (45 + rand() * 30 + part * 10),
        alive: true,
        squash: 0
      })
    } else {
      const spikeChance = [0.55, 0.35, 0.4, 0.45][part]
      if (i > 1 && rand() < spikeChance) {
        const sw = Math.max(32, Math.round(w * 0.35))
        spikeList.push({ x: rand() < 0.5 ? platform.x : platform.x + w - sw, y, w: sw })
      }
    }
    center = next
  }

  platforms.push({ x: 0, y: TOP, w: W, top: true })
  return { platforms, spikes: spikeList, monsters, checkpoints }
}

const newPlayer = (spot) => ({
  x: spot.x - PW / 2,
  y: spot.y - PH,
  vx: 0,
  vy: 0,
  prevBottom: spot.y,
  facing: 1,
  onGround: true,
  ground: null,
  coyote: 0,
  jumpBuffer: 0,
  safe: 1.2 // a moment where nothing can hurt you
})

function create() {
  const level = buildLevel()
  return {
    ...level,
    time: 0,
    player: newPlayer(level.checkpoints[0]),
    hearts: MAX_HEARTS,
    checkpoint: 0,
    lavaY: WORLD + 300,
    camY: WORLD - H,
    phase: 'climb',
    phaseTime: 0,
    best: 0,
    message: { text: 'Climb to the top!', time: 3 },
    sawIce: false
  }
}

const say = (s, text, time = 1.8) => { s.message = { text, time } }

function hurt(s) {
  const p = s.player
  if (p.safe > 0 || s.phase !== 'climb') return
  s.hearts -= 1
  s.phase = 'ouch'
  s.phaseTime = s.hearts > 0 ? 0.9 : 1.3
  p.vx = 0
  p.vy = -450
}

function respawn(s) {
  const spot = s.checkpoints[s.checkpoint]
  s.player = newPlayer(spot)
  s.lavaY = Math.max(s.lavaY, spot.y + LAVA_GAP)
  s.phase = 'climb'
  say(s, 'Back to the flag!', 1.2)
}

function movePlayer(s, dt, input) {
  const p = s.player
  const dir = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0)
  if (dir) p.facing = dir

  // Ice is slippery: you speed up and slow down slowly
  const onIce = p.onGround && p.ground?.ice
  const accel = p.onGround ? (onIce ? 420 : 2600) : 1500
  p.vx = approach(p.vx, dir * RUN, accel * dt)

  // Jumping. You can press jump a tiny bit early, or a tiny bit after stepping off an edge.
  if (p.onGround) p.coyote = 0.1
  if (input.pressed.has('jump')) p.jumpBuffer = 0.14
  if (p.jumpBuffer > 0 && p.coyote > 0) {
    p.vy = -JUMP
    p.jumpBuffer = 0
    p.coyote = 0
  }
  p.jumpBuffer = Math.max(0, p.jumpBuffer - dt)
  p.coyote = Math.max(0, p.coyote - dt)

  p.vy = Math.min(p.vy + GRAVITY * dt, 1200)
  p.x += p.vx * dt
  if (p.x < 14 || p.x > W - 14 - PW) {
    p.x = clamp(p.x, 14, W - 14 - PW)
    p.vx = 0
  }
  p.prevBottom = p.y + PH
  p.y += p.vy * dt

  // Land on platforms from above. You can jump up through them from below.
  p.onGround = false
  p.ground = null
  if (p.vy >= 0) {
    for (const pl of s.platforms) {
      if (p.x + PW > pl.x + 3 && p.x < pl.x + pl.w - 3 && p.prevBottom <= pl.y + 0.01 && p.y + PH >= pl.y) {
        p.y = pl.y - PH
        p.vy = 0
        p.onGround = true
        p.ground = pl
        break
      }
    }
  }

  const ground = p.ground
  if (ground?.checkpoint > s.checkpoint) {
    s.checkpoint = ground.checkpoint
    say(s, 'Flag! You will start here if you get hurt.', 2.2)
  }
  if (ground?.ice && !s.sawIce) {
    s.sawIce = true
    say(s, 'Ice! It is slippery!')
  }
  if (ground?.top) {
    s.phase = 'won'
    s.phaseTime = 1.6
  }
}

const overlaps = (ax1, ay1, ax2, ay2, bx1, by1, bx2, by2) => ax1 < bx2 && ax2 > bx1 && ay1 < by2 && ay2 > by1

function checkDangers(s) {
  const p = s.player
  const x1 = p.x + 3
  const x2 = p.x + PW - 3
  const y1 = p.y + 6
  const y2 = p.y + PH

  for (const sp of s.spikes) {
    if (overlaps(x1, y1, x2, y2, sp.x + 3, sp.y - 13, sp.x + sp.w - 3, sp.y)) return hurt(s)
  }
  for (const m of s.monsters) {
    if (!m.alive || !overlaps(x1, y1, x2, y2, m.x - 15, m.y - 28, m.x + 15, m.y)) continue
    if (p.vy > 0 && p.prevBottom <= m.y - 18) {
      // Bonk! Jumping on a monster's head knocks it out.
      m.alive = false
      m.squash = 0.5
      p.vy = -620
      say(s, 'Bonk!', 0.8)
    } else {
      return hurt(s)
    }
  }
  if (y2 > s.lavaY + 10) hurt(s)
}

function moveCamera(s, dt) {
  const p = s.player
  const target = clamp(p.y + PH / 2 - H * 0.6, 0, WORLD - H)
  s.camY += (target - s.camY) * Math.min(1, dt * 6)
}

function update(s, dt, input) {
  s.time += dt
  if (s.message) {
    s.message.time -= dt
    if (s.message.time <= 0) s.message = null
  }
  for (const m of s.monsters) {
    if (m.alive) {
      m.x += m.vx * dt
      if (m.x < m.minX || m.x > m.maxX) {
        m.x = clamp(m.x, m.minX, m.maxX)
        m.vx = -m.vx
      }
    } else if (m.squash > 0) {
      m.squash = Math.max(0, m.squash - dt)
    }
  }

  const p = s.player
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
    s.phaseTime -= dt
    moveCamera(s, dt)
    return s.phaseTime <= 0 ? 'won' : null
  }

  p.safe = Math.max(0, p.safe - dt)
  movePlayer(s, dt, input)
  if (s.phase !== 'climb') return null

  s.lavaY = Math.min(s.lavaY - LAVA_SPEED * dt, p.y + PH + LAVA_GAP)
  s.best = Math.max(s.best, (FLOOR - (p.y + PH)) / (FLOOR - TOP))
  checkDangers(s)
  moveCamera(s, dt)
  return null
}

function drawPlatform(ctx, pl) {
  if (pl.floor) {
    ctx.fillStyle = '#e3b778'
    ctx.fillRect(pl.x, pl.y, pl.w, 60)
    ctx.fillStyle = '#a0703c'
    for (let i = 0; i < 24; i++) ctx.fillRect(pl.x + ((i * 53) % pl.w), pl.y + 8 + ((i * 17) % 26), 9, 4)
    return
  }
  if (pl.ice) {
    ctx.fillStyle = '#bfe9ff'
    ctx.beginPath()
    ctx.roundRect(pl.x, pl.y, pl.w, 14, 4)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(pl.x + 6, pl.y + 3, pl.w - 12, 3)
    ctx.fillStyle = '#9ed8f5'
    ctx.beginPath()
    for (let ix = pl.x + 10; ix < pl.x + pl.w - 10; ix += 22) {
      ctx.moveTo(ix, pl.y + 14)
      ctx.lineTo(ix + 5, pl.y + 26)
      ctx.lineTo(ix + 10, pl.y + 14)
    }
    ctx.fill()
    ctx.strokeStyle = '#4a90c2'
    ctx.lineWidth = 2
    ctx.strokeRect(pl.x, pl.y, pl.w, 14)
    return
  }
  ctx.fillStyle = pl.top ? '#8e44ad' : '#9b59b6'
  ctx.beginPath()
  ctx.roundRect(pl.x, pl.y, pl.w, 14, 4)
  ctx.fill()
  ctx.fillStyle = '#5e2b85'
  ctx.fillRect(pl.x, pl.y + 10, pl.w, 4)
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 2
  ctx.strokeRect(pl.x, pl.y, pl.w, 14)
}

function drawFlag(ctx, x, y, reached) {
  ctx.fillStyle = '#c9ced6'
  ctx.fillRect(x, y - 60, 4, 60)
  ctx.fillStyle = reached ? '#ffd23f' : '#ffffff'
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x + 4, y - 60)
  ctx.lineTo(x + 34, y - 50)
  ctx.lineTo(x + 4, y - 40)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

function draw(ctx, s) {
  sky(ctx, W, H)
  for (let i = 0; i < 9; i++) {
    const y = i * 120 - s.camY * 0.3 + 760
    if (y > -80 && y < H + 80) cloud(ctx, i % 2 ? 380 : 90, y, 0.45)
  }

  ctx.save()
  ctx.translate(0, -Math.round(s.camY))
  const top = s.camY - 60
  const bottom = s.camY + H + 60

  // The playset: purple posts on both sides, with crossbars
  ctx.fillStyle = 'rgba(94, 43, 133, 0.25)'
  for (let y = TOP + 200; y < FLOOR; y += 400) {
    if (y > top && y < bottom) ctx.fillRect(14, y, W - 28, 10)
  }
  ctx.fillStyle = '#5e2b85'
  ctx.fillRect(0, TOP - 130, 14, FLOOR - TOP + 130)
  ctx.fillRect(W - 14, TOP - 130, 14, FLOOR - TOP + 130)

  // The railing at the top, like in Tommy's drawing
  if (top < TOP) {
    ctx.fillStyle = '#8e44ad'
    ctx.fillRect(0, TOP - 130, W, 12)
    for (let x = 40; x < W; x += 50) ctx.fillRect(x, TOP - 120, 8, 120)
    ctx.fillStyle = '#c9ced6'
    ctx.fillRect(W / 2 - 2, TOP - 230, 5, 230)
    ctx.fillStyle = '#ffd23f'
    ctx.strokeStyle = '#1a1a1a'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(W / 2 + 3, TOP - 230)
    ctx.lineTo(W / 2 + 83, TOP - 205)
    ctx.lineTo(W / 2 + 3, TOP - 180)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    label(ctx, 'TOP', W / 2 + 34, TOP - 205, { size: 18, color: '#c0392b', outline: null })
  }

  for (const pl of s.platforms) {
    if (pl.y < top || pl.y > bottom) continue
    drawPlatform(ctx, pl)
    if (pl.checkpoint > 0) drawFlag(ctx, pl.x + pl.w - 24, pl.y, s.checkpoint >= pl.checkpoint)
  }
  for (const sp of s.spikes) {
    if (sp.y > top && sp.y < bottom) spikes(ctx, sp.x, sp.y, sp.w, 15)
  }
  for (const m of s.monsters) {
    if (m.y < top || m.y > bottom) continue
    if (m.alive) monster(ctx, m.x, m.y, { look: Math.sign(m.vx), time: s.time + m.minX })
    else if (m.squash > 0) {
      ctx.globalAlpha = m.squash * 2
      monster(ctx, m.x, m.y, { squashed: 1 })
      ctx.globalAlpha = 1
    }
  }

  const p = s.player
  const blink = p.safe > 0 && Math.floor(s.time * 10) % 2 === 0
  if (!blink) {
    kid(ctx, p.x + PW / 2, p.y + PH, {
      facing: p.facing,
      size: 0.82,
      arms: s.phase === 'won' || !p.onGround ? 'up' : 'down',
      ouch: s.phase === 'ouch'
    })
  }

  if (s.lavaY < bottom) lava(ctx, 0, s.lavaY, W, s.lavaY + H + 100, s.time)
  ctx.restore()

  // Hearts, how high you are, and messages
  hearts(ctx, s.hearts, MAX_HEARTS)
  const barTop = 70
  const barBottom = H - 40
  // The bar sits on the purple post, out of the way
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.beginPath()
  ctx.roundRect(W - 11, barTop, 8, barBottom - barTop, 4)
  ctx.fill()
  const climbed = clamp((FLOOR - (p.y + PH)) / (FLOOR - TOP), 0, 1)
  ctx.fillStyle = '#ffd23f'
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(W - 7, barBottom - climbed * (barBottom - barTop), 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  label(ctx, 'Top', W - 24, barTop - 16, { size: 16 })

  if (s.phase === 'climb' && s.lavaY - (p.y + PH) < 200 && Math.floor(s.time * 3) % 2 === 0) {
    label(ctx, 'Lava is coming! Climb!', W / 2, H - 40, { size: 26, color: '#ffd23f', outline: '#b3261e' })
  }
  if (s.phase === 'ouch') label(ctx, s.hearts > 0 ? 'Ouch!' : 'Oh no!', W / 2, H / 2 - 60, { size: 48, color: '#ffffff', outline: '#c0392b' })
  else if (s.phase === 'won') label(ctx, 'You made it!', W / 2, H / 2 - 120, { size: 48, color: '#ffd23f', outline: '#5e2b85' })
  else if (s.message) label(ctx, s.message.text, W / 2, 110, { size: 22 })
}

export default {
  title: 'Playset Climb',
  width: W,
  height: H,
  controls: ['left', 'right', 'jump'],
  howTo: [
    'Climb all the way to the top of the playset.',
    'Jump over spikes, be careful on ice, and bonk monsters on the head.',
    'The lava keeps rising, so keep climbing!'
  ],
  keys: 'Left and right arrows to move. Space or the up arrow to jump.',
  create,
  update,
  draw,
  winTitle: 'You made it to the top!',
  loseTitle: 'Oh no!',
  result: (s, won) => won
    ? `You climbed the whole playset in ${Math.round(s.time)} seconds.`
    : `You climbed ${Math.round(s.best * 100)}% of the way up. Try again!`
}
