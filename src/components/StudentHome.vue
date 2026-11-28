<template>
  <!--
    The student home page, drawn from Tommy's picture.
    Every button is part of the drawing: School, Profile, Grade Book, Bye, Play and Pause.
  -->
  <div class="student-home">
    <h1 class="greeting">
      Hi, {{ auth.profile.first_name }}!
    </h1>

    <SchoolScene
      class="background"
      :show-school="false"
      :clouds="layout.clouds"
      :flowers="layout.flowers"
      interactive
    >
      <!-- Grade Book: green chalkboard on a post (top left) -->
      <g :transform="layout.place.gradebook">
        <g
          v-bind="hotspot('Grade Book: check your grades', () => router.push('/gradebook'))"
          data-test="gradebook"
        >
        <!-- Invisible area so clicks around the post still count -->
        <rect
          x="340"
          y="260"
          width="222"
          height="360"
          fill="transparent"
        />
        <rect
          x="446"
          y="360"
          width="10"
          height="260"
          fill="#8d5524"
        />
        <rect
          x="340"
          y="260"
          width="222"
          height="112"
          rx="8"
          fill="#8d5524"
        />
        <rect
          x="352"
          y="272"
          width="198"
          height="88"
          rx="4"
          fill="#2e7d4f"
        />
        <text
          x="451"
          y="308"
          class="chalk"
        >Grade</text>
        <text
          x="451"
          y="346"
          class="chalk"
        >Book</text>
        </g>
      </g>

      <!-- School: the big red school in the middle, with Lessons on the door -->
      <g
        v-bind="hotspot('School: go to your lessons', () => router.push('/lessons'))"
        data-test="school"
      >
        <rect
          x="630"
          y="470"
          width="340"
          height="225"
          fill="#c0392b"
        />
        <polygon
          points="610,478 800,365 990,478"
          fill="#c0392b"
        />
        <polyline
          points="610,478 800,365 990,478"
          fill="none"
          stroke="#ffffff"
          stroke-width="8"
          stroke-linejoin="round"
          stroke-linecap="round"
        />
        <rect
          x="680"
          y="492"
          width="240"
          height="64"
          rx="8"
          fill="#ffffff"
          stroke="#1a1a1a"
          stroke-width="3"
        />
        <text
          x="800"
          y="538"
          class="label label-school"
        >School</text>
        <rect
          x="740"
          y="588"
          width="120"
          height="107"
          rx="4"
          fill="#ffffff"
          stroke="#1a1a1a"
          stroke-width="3"
        />
        <text
          x="800"
          y="648"
          class="label label-door"
        >Lessons</text>
      </g>

      <!-- Profile: flag ball on top of the school -->
      <g
        v-bind="hotspot('Profile: see and change your profile', () => router.push('/profile'))"
        data-test="profile"
      >
        <defs>
          <clipPath id="profile-ball">
            <circle
              cx="800"
              cy="318"
              r="46"
            />
          </clipPath>
        </defs>
        <g clip-path="url(#profile-ball)">
          <rect
            v-for="n in 9"
            :key="n"
            x="754"
            :y="272 + (n - 1) * 10.3"
            width="92"
            height="10.6"
            :fill="n % 2 === 1 ? '#d62828' : '#ffffff'"
          />
          <rect
            x="754"
            y="272"
            width="44"
            height="41"
            fill="#1d3b8f"
          />
          <template v-for="row in 3">
            <circle
              v-for="col in 3"
              :key="`${row}-${col}`"
              :cx="760 + col * 9"
              :cy="274 + row * 9"
              r="2"
              fill="#ffffff"
            />
          </template>
        </g>
        <circle
          cx="800"
          cy="318"
          r="46"
          fill="none"
          stroke="#1a1a1a"
          stroke-width="3"
        />
        <rect
          x="758"
          y="318"
          width="84"
          height="28"
          rx="14"
          fill="#ffffff"
          stroke="#1a1a1a"
          stroke-width="2"
        />
        <text
          x="800"
          y="338"
          class="label label-profile"
        >Profile</text>
      </g>

      <!-- Play, Pause and Bye are drawn in front of the grass, so it never covers them -->
      <template #front>
      <!-- Play: purple playground with a slide (right of the school) -->
      <g :transform="layout.place.play">
        <g
          v-bind="hotspot('Play: go to free time', () => router.push('/play'))"
          data-test="play"
        >
        <!-- Invisible area so clicks between the legs and rungs still count -->
        <rect
          x="1015"
          y="365"
          width="250"
          height="320"
          fill="transparent"
        />
        <rect
          x="1030"
          y="470"
          width="12"
          height="215"
          fill="#5e2b85"
        />
        <rect
          x="1138"
          y="470"
          width="12"
          height="215"
          fill="#5e2b85"
        />
        <line
          v-for="rung in [520, 560, 600, 640]"
          :key="rung"
          x1="1042"
          :y1="rung"
          x2="1138"
          :y2="rung"
          stroke="#8e44ad"
          stroke-width="6"
        />
        <path
          d="M1150 478 C 1190 520 1200 610 1250 670"
          fill="none"
          stroke="#8e44ad"
          stroke-width="22"
          stroke-linecap="round"
        />
        <rect
          x="1020"
          y="462"
          width="140"
          height="18"
          rx="4"
          fill="#5e2b85"
        />
        <rect
          x="1050"
          y="440"
          width="8"
          height="24"
          fill="#5e2b85"
        />
        <rect
          x="1122"
          y="440"
          width="8"
          height="24"
          fill="#5e2b85"
        />
        <rect
          x="1022"
          y="370"
          width="136"
          height="74"
          rx="8"
          fill="#8e44ad"
          stroke="#1a1a1a"
          stroke-width="3"
        />
        <text
          x="1090"
          y="420"
          class="label label-play"
        >Play</text>
        </g>
      </g>

      <!-- Pause: blue bathroom door with the boy and girl signs (right) -->
      <g :transform="layout.place.pause">
        <g
          ref="pauseDoor"
          v-bind="hotspot('Pause: take a break for a drink or the bathroom', startBreak)"
          data-test="pause"
        >
        <rect
          x="1268"
          y="500"
          width="112"
          height="205"
          rx="4"
          fill="#2f6fd6"
          stroke="#1a1a1a"
          stroke-width="3"
        />
        <line
          x1="1324"
          y1="525"
          x2="1324"
          y2="612"
          stroke="#ffffff"
          stroke-width="3"
        />
        <circle
          cx="1300"
          cy="540"
          r="9"
          fill="#ffffff"
        />
        <rect
          x="1292"
          y="553"
          width="16"
          height="50"
          rx="4"
          fill="#ffffff"
        />
        <circle
          cx="1348"
          cy="540"
          r="9"
          fill="#ffffff"
        />
        <polygon
          points="1348,553 1362,595 1334,595"
          fill="#ffffff"
        />
        <rect
          x="1342"
          y="593"
          width="4"
          height="12"
          fill="#ffffff"
        />
        <rect
          x="1350"
          y="593"
          width="4"
          height="12"
          fill="#ffffff"
        />
        <text
          x="1324"
          y="660"
          class="label label-pause"
        >Pause</text>
        </g>
      </g>

      <!-- Bye: the cloud that logs you out (top right) -->
      <g :transform="layout.place.bye">
        <g
          v-bind="hotspot('Bye: log out', handleBye)"
          data-test="bye"
        >
        <g transform="translate(1300 165) scale(0.95)">
          <ellipse
            cx="0"
            cy="20"
            rx="110"
            ry="32"
            fill="#ffffff"
          />
          <circle
            cx="-45"
            cy="5"
            r="40"
            fill="#ffffff"
          />
          <circle
            cx="15"
            cy="-15"
            r="55"
            fill="#ffffff"
          />
          <circle
            cx="65"
            cy="8"
            r="38"
            fill="#ffffff"
          />
          <text
            x="10"
            y="28"
            class="label label-bye"
          >Bye</text>
        </g>
        </g>
      </g>
      </template>
    </SchoolScene>

    <!-- Break screen for the Pause door -->
    <div
      v-if="onBreak"
      class="break-overlay"
      @keydown.esc="endBreak"
    >
      <div
        class="card break-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="break-title"
      >
        <h2
          id="break-title"
          class="card-title"
        >
          Break Time!
        </h2>
        <p class="break-text">
          Go get a drink or use the bathroom.
          Press Resume when you're back.
        </p>
        <p
          class="break-timer"
          aria-live="off"
        >
          {{ breakClock }}
        </p>
        <button
          ref="resumeButton"
          type="button"
          class="btn-primary"
          @click="endBreak"
        >
          Resume
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import SchoolScene from '@/components/SchoolScene.vue'
import { auth, logOut } from '@/lib/auth'

const router = useRouter()

// Two layouts of the same picture.
// Wide screens: everything side by side, like Tommy's drawing.
// Tall phone screens: the school stays big in the middle, Grade Book and Bye move up into
// the sky, and Play and Pause move down onto the grass, so every button is big enough to tap.
// "place" moves and shrinks a button: translate(x y) scale(size).
const WIDE = {
  place: { gradebook: '', play: '', pause: '', bye: '' },
  clouds: [
    { x: 120, y: 150, size: 0.8, speed: 26 },
    { x: 200, y: 470, size: 0.55, speed: 32 },
    { x: 640, y: 185, size: 0.5, speed: 30 },
    { x: 960, y: 230, size: 0.5, speed: 34 },
    { x: 1500, y: 330, size: 0.75, speed: 28 }
  ],
  flowers: undefined // the usual flowers
}

const TALL = {
  place: {
    gradebook: 'translate(372 -42) scale(0.7)',
    play: 'translate(-9 486) scale(0.6)',
    pause: 'translate(81 410) scale(0.65)',
    bye: 'translate(228 98) scale(0.55)'
  },
  clouds: [
    { x: 805, y: 120, size: 0.35, speed: 30 },
    { x: 975, y: 300, size: 0.4, speed: 34 }
  ],
  flowers: [
    { x: 815, y: 790, size: 0.55 },
    { x: 865, y: 845, size: 0.35 }
  ]
}

// Makes a part of the drawing work like a button (mouse, touch and keyboard)
const hotspot = (label, action) => ({
  class: 'hotspot',
  role: 'button',
  tabindex: 0,
  'aria-label': label,
  onClick: action,
  onKeydown: (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      action()
    }
  }
})

const isTall = ref(false)
let tallQuery = null
const updateTall = () => { isTall.value = tallQuery.matches }
onMounted(() => {
  tallQuery = window.matchMedia('(max-aspect-ratio: 1/1)')
  updateTall()
  tallQuery.addEventListener('change', updateTall)
})
const layout = computed(() => isTall.value ? TALL : WIDE)

const handleBye = async () => {
  await logOut()
  router.push('/')
}

// Pause: a break screen with a timer
const onBreak = ref(false)
const breakSeconds = ref(0)
const resumeButton = ref(null)
const pauseDoor = ref(null)
let timer = null

const breakClock = computed(() => {
  const minutes = Math.floor(breakSeconds.value / 60)
  const seconds = String(breakSeconds.value % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
})

async function startBreak() {
  onBreak.value = true
  breakSeconds.value = 0
  timer = setInterval(() => { breakSeconds.value += 1 }, 1000)
  await nextTick()
  resumeButton.value?.focus()
}

function endBreak() {
  onBreak.value = false
  clearInterval(timer)
  pauseDoor.value?.focus()
}

onBeforeUnmount(() => {
  clearInterval(timer)
  tallQuery?.removeEventListener('change', updateTall)
})
</script>

<style scoped>
.student-home {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  background: linear-gradient(#3a9ff0, #bfe6ff 75%);
}

.background {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.greeting {
  position: relative;
  z-index: 1;
  margin: 0;
  padding: 1.25rem 1.5rem 0;
  text-align: center;
  font-family: ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif;
  font-size: clamp(2rem, 5vw, 3.5rem);
  font-weight: 900;
  color: #ffffff;
  text-shadow: 0 4px 0 #1f5fa8, 0 10px 20px rgba(0, 0, 0, 0.2);
  pointer-events: none;
}

/* Buttons inside the drawing */
.hotspot {
  cursor: pointer;
  transform-box: fill-box;
  transform-origin: center;
  transition: transform 0.15s, filter 0.15s;
  outline: none;
}

/* Glow when pointed at with a mouse, or reached with the keyboard.
   (Phones skip the mouse glow, because it would stick after a tap.) */
.hotspot:focus-visible {
  transform: scale(1.04);
  filter: drop-shadow(0 0 10px #ffd23f) drop-shadow(0 0 4px #ffd23f);
}

@media (hover: hover) {
  .hotspot:hover {
    transform: scale(1.04);
    filter: drop-shadow(0 0 10px #ffd23f) drop-shadow(0 0 4px #ffd23f);
  }
}

.chalk {
  font: 700 30px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif;
  fill: #ffffff;
  text-anchor: middle;
}

.label {
  font-family: ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif;
  font-weight: 800;
  text-anchor: middle;
}

.label-school {
  font-size: 42px;
  fill: #1a1a1a;
}

.label-door {
  font-size: 24px;
  fill: #1d3b8f;
}

.label-profile {
  font-size: 18px;
  fill: #1d3b8f;
}

.label-play {
  font-size: 40px;
  fill: #ffffff;
}

.label-pause {
  font-size: 28px;
  fill: #ffffff;
}

.label-bye {
  font-size: 40px;
  fill: #1d3b8f;
}

/* Break screen */
.break-overlay {
  position: fixed;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
  background: rgba(29, 59, 143, 0.6);
}

.break-card {
  text-align: center;
}

.break-text {
  margin: 0 0 1rem;
  font-size: 1.15rem;
  color: #1d3b8f;
}

.break-timer {
  margin: 0 0 1.25rem;
  font-size: 2.5rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #c0392b;
}

@media (prefers-reduced-motion: reduce) {
  .hotspot {
    transition: none;
  }
}
</style>
