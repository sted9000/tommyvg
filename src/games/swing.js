// Swing Set: stay on the swing! It starts slow, then goes really, really, really fast.
// The swing shoves you left and right, harder and more often as it speeds up.
// Press the other way to keep yourself balanced in the middle.
import { approach, clamp, cloud, kid, label, sky } from './draw'

const W = 800
const H = 600
const GROUND = 520
const PIVOT_X = 400
const PIVOT_Y = 150
const ROPE = 290
const RIDE = 48 // seconds to win
const SPEEDS = ['Slow', 'Fast', 'Really fast', 'Really, really fast!']
const STEER = 1.5 // how fast the arrows move you back
const SETTLE = 0.4 // how fast you settle back to the middle by yourself
// These numbers were picked by testing with pretend players: doing nothing falls off
// in about 10 seconds, a careful player usually wins, and a sloppy one falls off when it's really fast.

function create() {
  return {
    time: 0,
    phi: 0, // where the swing is in its back-and-forth
    theta: 0, // the swing's angle
    amp: 0.35,
    omega: 1.6,
    balance: 0, // -1 is falling off one way, 1 the other way
    gust: 0,
    gustTarget: 0,
    gustTime: 1,
    phase: 'ride',
    phaseTime: 0,
    fall: null
  }
}

const speedIndex = (s) => Math.min(SPEEDS.length - 1, Math.floor((s.time / RIDE) * SPEEDS.length))

function seat(s) {
  return {
    x: PIVOT_X + ROPE * Math.sin(s.theta),
    y: PIVOT_Y + ROPE * Math.cos(s.theta)
  }
}

function moveSwing(s, dt) {
  s.phi += s.omega * dt
  s.theta = s.amp * Math.sin(s.phi)
}

function update(s, dt, input) {
  if (s.phase === 'ride') {
    s.time += dt
    const level = clamp(s.time / RIDE, 0, 1)
    s.omega = 1.6 + 3.6 * level ** 1.3
    s.amp = 0.35 + 0.75 * level
    moveSwing(s, dt)

    // A small wobble in time with the swing, plus shoves to one side.
    // The faster it goes, the harder, quicker and more often the shoves come.
    const wobble = -(0.1 + 0.1 * level) * s.omega * Math.cos(s.phi)
    s.gustTime -= dt
    if (s.gustTime <= 0) {
      s.gustTarget = (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.15 + 0.7 * level)
      s.gustTime = (1.4 - 0.8 * level) * (0.7 + Math.random() * 0.6)
    }
    s.gust = approach(s.gust, s.gustTarget, dt * (0.8 + 1.5 * level))
    const steer = ((input.held.right ? 1 : 0) - (input.held.left ? 1 : 0)) * STEER
    s.balance += (wobble + s.gust + steer - SETTLE * s.balance) * dt

    if (Math.abs(s.balance) >= 1) {
      // Fly off the swing in the direction it was going
      const spot = seat(s)
      const turn = s.amp * s.omega * Math.cos(s.phi)
      s.fall = {
        x: spot.x,
        y: spot.y,
        vx: ROPE * turn * Math.cos(s.theta) + Math.sign(s.balance) * 80,
        vy: -ROPE * turn * Math.sin(s.theta) - 250,
        spin: 0,
        landed: false
      }
      s.phase = 'fall'
      s.phaseTime = 2
    } else if (s.time >= RIDE) {
      s.phase = 'slowing'
      s.phaseTime = 2.5
    }
    return null
  }

  // The swing keeps going after the ride, slowing down
  s.amp = Math.max(0.05, s.amp * (1 - dt * 0.9))
  s.omega = Math.max(1.6, s.omega - dt * 1.5)
  moveSwing(s, dt)
  s.phaseTime -= dt

  if (s.phase === 'fall') {
    const f = s.fall
    if (!f.landed) {
      f.vy += 1400 * dt
      f.x += f.vx * dt
      f.y += f.vy * dt
      f.spin += dt * 7 * Math.sign(f.vx || 1)
      if (f.y >= GROUND) {
        f.y = GROUND
        f.landed = true
      }
    }
    return s.phaseTime <= 0 ? 'lost' : null
  }

  s.balance = approach(s.balance, 0, dt)
  return s.phaseTime <= 0 ? 'won' : null
}

function drawFrame(ctx) {
  // The swing set from the side: a gray A shape with the sign on top
  ctx.strokeStyle = '#4d5359'
  ctx.lineCap = 'round'
  ctx.lineWidth = 16
  ctx.beginPath()
  ctx.moveTo(220, GROUND + 6)
  ctx.lineTo(PIVOT_X, PIVOT_Y - 6)
  ctx.lineTo(580, GROUND + 6)
  ctx.stroke()
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(290, 360)
  ctx.lineTo(510, 360)
  ctx.stroke()
  ctx.fillStyle = '#7f8790'
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(290, PIVOT_Y - 60, 220, 46, 6)
  ctx.fill()
  ctx.stroke()
  label(ctx, 'SWINGSET', PIVOT_X, PIVOT_Y - 37, { size: 28, color: '#1a1a1a', outline: null })
  ctx.fillStyle = '#4d5359'
  ctx.beginPath()
  ctx.arc(PIVOT_X, PIVOT_Y, 9, 0, Math.PI * 2)
  ctx.fill()
}

function drawGround(ctx) {
  ctx.fillStyle = '#e3b778'
  ctx.fillRect(0, GROUND, W, H - GROUND)
  ctx.fillStyle = '#a0703c'
  for (let i = 0; i < 60; i++) ctx.fillRect((i * 97) % W, GROUND + 10 + ((i * 31) % 64), 10, 4)
}

function drawBalanceBar(ctx, s) {
  const x1 = 220
  const x2 = 580
  const y = H - 30
  const gradient = ctx.createLinearGradient(x1, 0, x2, 0)
  gradient.addColorStop(0, '#e53935')
  gradient.addColorStop(0.12, '#ffd23f')
  gradient.addColorStop(0.3, '#6cc24a')
  gradient.addColorStop(0.7, '#6cc24a')
  gradient.addColorStop(0.88, '#ffd23f')
  gradient.addColorStop(1, '#e53935')
  ctx.fillStyle = gradient
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(x1, y - 10, x2 - x1, 20, 10)
  ctx.fill()
  ctx.stroke()
  const mx = PIVOT_X + clamp(s.balance, -1, 1) * (x2 - x1) / 2
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.moveTo(mx, y + 6)
  ctx.lineTo(mx - 12, y - 18)
  ctx.lineTo(mx + 12, y - 18)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

function draw(ctx, s) {
  sky(ctx, W, H)
  cloud(ctx, 130, 120, 0.55)
  cloud(ctx, 680, 110, 0.5)
  drawGround(ctx)
  drawFrame(ctx)

  // The swing: chain, seat, and the kid holding on
  const spot = seat(s)
  ctx.strokeStyle = '#2b2b2b'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(PIVOT_X, PIVOT_Y)
  ctx.lineTo(spot.x, spot.y)
  ctx.stroke()
  ctx.save()
  ctx.translate(spot.x, spot.y)
  ctx.rotate(-s.theta)
  ctx.fillStyle = '#1a1a1a'
  ctx.beginPath()
  ctx.roundRect(-30, -4, 60, 9, 4)
  ctx.fill()
  if (s.phase !== 'fall') {
    ctx.rotate(s.balance * 0.6)
    kid(ctx, -6, 12, { sitting: true, arms: 'up', size: 1.15 })
  }
  ctx.restore()

  if (s.phase === 'fall') {
    const f = s.fall
    ctx.save()
    ctx.translate(f.x, f.y)
    if (!f.landed) ctx.rotate(f.spin)
    kid(ctx, 0, f.landed ? 0 : 20, { arms: 'up', size: 1.15, ouch: true, lean: f.landed ? Math.PI / 2 : 0 })
    ctx.restore()
  }

  // How fast it's going, how long until you win, and your balance
  const index = speedIndex(s)
  const colors = ['#ffffff', '#ffd23f', '#ff9f1a', '#ff5a1f']
  if (s.phase === 'ride') {
    label(ctx, SPEEDS[index], W / 2, 34, { size: 36, color: colors[index] })
    const left = Math.ceil(RIDE - s.time)
    label(ctx, `Hold on for ${left} more second${left === 1 ? '' : 's'}`, W / 2, 70, { size: 20 })
    if (s.time < 4) label(ctx, 'Use left and right to stay in the green!', W / 2, GROUND + 22, { size: 20 })
  } else if (s.phase === 'fall') {
    label(ctx, 'Whoa! You fell off!', W / 2, 50, { size: 40, color: '#ffffff', outline: '#c0392b' })
  } else {
    label(ctx, 'You did it!', W / 2, 50, { size: 44, color: '#ffd23f', outline: '#1d3b8f' })
  }
  drawBalanceBar(ctx, s)
}

export default {
  title: 'Swing Set',
  width: W,
  height: H,
  controls: ['left', 'right'],
  howTo: [
    'Stay on the swing!',
    'It starts slow, then it goes really, really, really fast.',
    'The swing pushes you around. Press the other way to keep the arrow in the green.'
  ],
  keys: 'Left and right arrows to balance.',
  create,
  update,
  draw,
  winTitle: 'You stayed on!',
  loseTitle: 'You fell off!',
  result: (s, won) => won
    ? `You held on for the whole ride, even the really, really fast part.`
    : `You held on for ${Math.floor(s.time)} seconds and made it to "${SPEEDS[speedIndex(s)]}". Try again!`
}
