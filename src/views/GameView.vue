<template>
  <!-- Runs one of the playground games (see src/games). The Bye cloud goes back to the playground. -->
  <div class="game-page">
    <header class="game-bar">
      <button
        type="button"
        class="bye-cloud"
        aria-label="Bye: back to the playground"
        data-test="game-bye"
        @click="router.push('/play')"
      >
        <svg
          viewBox="-160 -80 330 140"
          aria-hidden="true"
        >
          <g fill="#ffffff">
            <ellipse
              cx="0"
              cy="20"
              rx="110"
              ry="32"
            />
            <circle
              cx="-45"
              cy="5"
              r="40"
            />
            <circle
              cx="15"
              cy="-15"
              r="55"
            />
            <circle
              cx="65"
              cy="8"
              r="38"
            />
          </g>
          <text
            x="10"
            y="32"
          >Bye</text>
        </svg>
      </button>

      <h1 class="game-title">
        {{ game?.title }}
      </h1>

      <button
        type="button"
        class="pause-button"
        :disabled="status !== 'playing'"
        aria-label="Pause"
        @click="pause"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <rect
            x="6"
            y="5"
            width="4"
            height="14"
            rx="1"
          />
          <rect
            x="14"
            y="5"
            width="4"
            height="14"
            rx="1"
          />
        </svg>
      </button>
    </header>

    <div
      ref="stage"
      class="stage"
    >
      <canvas
        ref="canvas"
        class="game-canvas"
        role="img"
        :aria-label="game ? `${game.title} game` : 'Loading the game'"
        @pointerdown="canvasDown"
        @pointerup="canvasUp"
        @pointercancel="canvasUp"
        @contextmenu.prevent
      />

      <div
        v-if="status !== 'playing'"
        class="overlay"
      >
        <div
          class="card game-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="game-card-title"
        >
          <template v-if="status === 'loading'">
            <h2
              id="game-card-title"
              class="card-title"
            >
              Getting ready...
            </h2>
          </template>

          <template v-else-if="status === 'ready'">
            <h2
              id="game-card-title"
              class="card-title"
            >
              {{ game.title }}
            </h2>
            <p
              v-for="line in game.howTo"
              :key="line"
              class="how-to"
            >
              {{ line }}
            </p>
            <p class="keys">
              {{ game.keys }}
            </p>
            <p
              v-if="hasButtons"
              class="keys touch-only"
            >
              On a tablet or phone, use the buttons under the game.
            </p>
            <button
              ref="mainButton"
              type="button"
              class="btn-primary"
              @click="start"
            >
              Start
            </button>
          </template>

          <template v-else-if="status === 'paused'">
            <h2
              id="game-card-title"
              class="card-title"
            >
              Paused
            </h2>
            <button
              ref="mainButton"
              type="button"
              class="btn-primary"
              @click="resume"
            >
              Keep Playing
            </button>
            <button
              type="button"
              class="text-button"
              @click="start"
            >
              Start Over
            </button>
          </template>

          <template v-else>
            <h2
              id="game-card-title"
              class="card-title"
            >
              {{ status === 'won' ? game.winTitle : game.loseTitle }}
            </h2>
            <p class="how-to">
              {{ resultText }}
            </p>
            <button
              ref="mainButton"
              type="button"
              class="btn-primary"
              @click="start"
            >
              {{ status === 'won' ? 'Play Again' : 'Try Again' }}
            </button>
            <button
              type="button"
              class="text-button"
              @click="router.push('/play')"
            >
              Back to the Playground
            </button>
          </template>
        </div>
      </div>
    </div>

    <!-- Buttons for tablets and phones (hidden when there is a mouse) -->
    <div
      v-if="hasButtons"
      class="touch-controls"
    >
      <div class="pad">
        <button
          v-if="has('left')"
          type="button"
          class="pad-button"
          aria-label="Left"
          v-bind="padEvents('left')"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          ><path d="M15 4 L6 12 L15 20 Z" /></svg>
        </button>
        <button
          v-if="has('right')"
          type="button"
          class="pad-button"
          aria-label="Right"
          v-bind="padEvents('right')"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          ><path d="M9 4 L18 12 L9 20 Z" /></svg>
        </button>
      </div>
      <button
        v-if="has('jump')"
        type="button"
        class="pad-button jump-button"
        v-bind="padEvents('jump')"
      >
        Jump
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GAMES } from '@/games'

const route = useRoute()
const router = useRouter()

const game = shallowRef(null)
// loading, ready, playing, paused, won or lost
const status = ref('loading')
const stage = ref(null)
const canvas = ref(null)
const mainButton = ref(null)
let state = null

const has = (control) => game.value?.controls.includes(control)
const hasButtons = computed(() => has('left') || has('right') || has('jump'))
const resultText = computed(() => (state && game.value ? game.value.result(state, status.value === 'won') : ''))

// ---- What the player is pressing ----
// held: buttons being held down right now. pressed: buttons pushed since the last step. taps: where the game was tapped.
const held = { left: false, right: false, jump: false }
let pressed = new Set()
let taps = []

const KEYS = {
  arrowleft: 'left', a: 'left',
  arrowright: 'right', d: 'right',
  arrowup: 'jump', w: 'jump', ' ': 'jump',
  arrowdown: 'down', s: 'down',
  1: '1', 2: '2', 3: '3'
}

function press(action) {
  if (status.value !== 'playing') return
  if (action in held) held[action] = true
  pressed.add(action)
}

function release(action) {
  if (action in held) held[action] = false
}

function releaseAll() {
  held.left = held.right = held.jump = false
}

function onKeyDown(event) {
  if (event.key === 'Escape' || event.key === 'p' || event.key === 'P') {
    if (status.value === 'playing') pause()
    else if (status.value === 'paused') resume()
    return
  }
  const action = KEYS[event.key.toLowerCase()]
  if (!action || status.value !== 'playing') return
  event.preventDefault() // keep the arrows and space from scrolling the page
  if (!event.repeat) press(action)
  else if (action in held) held[action] = true
}

function onKeyUp(event) {
  const action = KEYS[event.key.toLowerCase()]
  if (action) release(action)
}

// Buttons under the game, for touch screens
const padEvents = (action) => ({
  onPointerdown: (event) => {
    event.preventDefault()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    press(action)
  },
  onPointerup: () => release(action),
  onPointercancel: () => release(action),
  onLostpointercapture: () => release(action),
  onContextmenu: (event) => event.preventDefault()
})

// Tapping the game itself (picking a slide, or jumping in Tanbark)
function canvasDown(event) {
  if (status.value !== 'playing' || !game.value) return
  const box = canvas.value.getBoundingClientRect()
  taps.push({
    x: ((event.clientX - box.left) / box.width) * game.value.width,
    y: ((event.clientY - box.top) / box.height) * game.value.height
  })
  if (game.value.tapToJump) press('jump')
}

function canvasUp() {
  if (game.value?.tapToJump) release('jump')
}

// ---- Fitting the game on the screen ----
let scaleX = 1
let scaleY = 1
let needsDraw = true

function fit() {
  if (!game.value || !stage.value || !canvas.value) return
  const box = stage.value.getBoundingClientRect()
  const size = Math.max(0.1, Math.min((box.width - 16) / game.value.width, (box.height - 16) / game.value.height))
  const width = Math.floor(game.value.width * size)
  const height = Math.floor(game.value.height * size)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.value.style.width = `${width}px`
  canvas.value.style.height = `${height}px`
  canvas.value.width = Math.round(width * dpr)
  canvas.value.height = Math.round(height * dpr)
  scaleX = canvas.value.width / game.value.width
  scaleY = canvas.value.height / game.value.height
  needsDraw = true
}

function draw() {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx || !state) return
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0)
  game.value.draw(ctx, state)
}

// ---- The game loop ----
// The game moves in small steps of the same size (120 a second), so it plays the same on every screen.
const STEP = 1 / 120
let frame = 0
let last = 0
let leftover = 0

function loop(now) {
  frame = requestAnimationFrame(loop)
  const elapsed = Math.min((now - last) / 1000, 0.1)
  last = now
  if (status.value === 'playing') {
    leftover += elapsed
    let steps = 0
    while (leftover >= STEP && steps < 12) {
      const result = game.value.update(state, STEP, { held, pressed, taps })
      pressed = new Set()
      taps = []
      leftover -= STEP
      steps += 1
      if (result) {
        finish(result)
        break
      }
    }
    if (steps === 12) leftover = 0
    needsDraw = true
  }
  if (needsDraw) {
    draw()
    needsDraw = false
  }
}

async function showCard() {
  releaseAll()
  await nextTick()
  mainButton.value?.focus()
}

function start() {
  state = game.value.create()
  releaseAll()
  pressed = new Set()
  taps = []
  leftover = 0
  status.value = 'playing'
  needsDraw = true
  // Move focus off the button, so Space jumps instead of pressing it again
  document.activeElement?.blur?.()
}

function pause() {
  if (status.value !== 'playing') return
  status.value = 'paused'
  showCard()
}

function resume() {
  leftover = 0
  status.value = 'playing'
  document.activeElement?.blur?.()
}

function finish(result) {
  status.value = result
  showCard()
}

function onHidden() {
  if (document.hidden) pause()
}

async function load(name) {
  const loader = GAMES[name]
  if (!loader) return
  status.value = 'loading'
  game.value = (await loader()).default
  state = game.value.create()
  status.value = 'ready'
  fit()
  showCard()
}

watch(() => route.params.game, (name) => { if (name) load(name) }, { immediate: true })

let observer = null
onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', releaseAll)
  document.addEventListener('visibilitychange', onHidden)
  observer = new ResizeObserver(fit)
  observer.observe(stage.value)
  last = performance.now()
  frame = requestAnimationFrame(loop)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  window.removeEventListener('blur', releaseAll)
  document.removeEventListener('visibilitychange', onHidden)
})
</script>

<style scoped>
.game-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  background: linear-gradient(#3a9ff0, #bfe6ff 80%);
  user-select: none;
  -webkit-user-select: none;
}

.game-bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem 0;
}

.bye-cloud {
  justify-self: start;
  width: 110px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: 20px;
  transition: transform 0.15s, filter 0.15s;
}

.bye-cloud svg {
  display: block;
  width: 100%;
}

.bye-cloud text {
  font: 900 46px ui-rounded, 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif;
  text-anchor: middle;
  fill: #1d3b8f;
}

.bye-cloud:focus-visible {
  outline: none;
  transform: scale(1.06);
  filter: drop-shadow(0 0 8px #ffd23f) drop-shadow(0 0 3px #ffd23f);
}

@media (hover: hover) {
  .bye-cloud:hover {
    transform: scale(1.06);
    filter: drop-shadow(0 0 8px #ffd23f) drop-shadow(0 0 3px #ffd23f);
  }
}

.game-title {
  margin: 0;
  font-family: ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif;
  font-size: clamp(1.4rem, 4vw, 2.2rem);
  font-weight: 900;
  color: #ffffff;
  text-shadow: 0 3px 0 #1f5fa8;
  white-space: nowrap;
}

.pause-button {
  justify-self: end;
  width: 48px;
  height: 48px;
  padding: 8px;
  border: 3px solid #1a1a1a;
  border-radius: 14px;
  background: #ffffff;
  cursor: pointer;
}

.pause-button svg {
  display: block;
  fill: #1d3b8f;
}

.pause-button:disabled {
  visibility: hidden;
}

.pause-button:focus-visible {
  outline: 3px solid #ffd23f;
  outline-offset: 2px;
}

.stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.game-canvas {
  display: block;
  border: 4px solid #1a1a1a;
  border-radius: 16px;
  background: #bfe6ff;
  box-shadow: 0 8px 0 #1f5fa8;
  touch-action: none;
}

.overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(29, 59, 143, 0.45);
}

.game-card {
  max-width: 440px;
  max-height: 100%;
  overflow-y: auto;
  padding-bottom: 1.5rem;
  text-align: center;
}

.game-card .card-title {
  margin-bottom: 0.75rem;
}

.how-to {
  margin: 0 0 0.6rem;
  font-size: 1.1rem;
  color: #1d3b8f;
}

.keys {
  margin: 0.4rem 0 1rem;
  font-size: 0.95rem;
  font-weight: 700;
  color: #5e2b85;
}

.touch-only {
  display: none;
}

.text-button {
  margin-top: 0.9rem;
  padding: 0.4rem;
  border: none;
  background: none;
  font: inherit;
  font-weight: 700;
  font-size: 1rem;
  color: #1d3b8f;
  text-decoration: underline;
  cursor: pointer;
}

/* Touch buttons only show up on touch screens */
.touch-controls {
  display: none;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem 1rem calc(0.75rem + env(safe-area-inset-bottom));
}

.pad {
  display: flex;
  gap: 0.75rem;
}

.pad-button {
  width: 76px;
  height: 76px;
  padding: 14px;
  border: 4px solid #1a1a1a;
  border-radius: 22px;
  background: #ffffff;
  box-shadow: 0 5px 0 #1f5fa8;
  touch-action: none;
  -webkit-touch-callout: none;
}

.pad-button svg {
  display: block;
  fill: #1d3b8f;
}

.pad-button:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 #1f5fa8;
}

.jump-button {
  width: 120px;
  margin-left: auto;
  font: 900 1.5rem ui-rounded, 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif;
  color: #ffffff;
  background: #d62828;
}

@media (any-pointer: coarse) {
  .touch-controls {
    display: flex;
  }

  .touch-only {
    display: block;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bye-cloud {
    transition: none;
  }
}
</style>
