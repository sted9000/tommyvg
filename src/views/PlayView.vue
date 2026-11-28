<template>
  <!--
    Free Time: the playground from Tommy's drawing.
    Tap the swing set, the playset, the slide or the tanbark to play a game.
    The Bye cloud goes back to your page.
  -->
  <div class="playground">
    <h1 class="visually-hidden">
      Free Time: pick a game
    </h1>

    <svg
      class="scene"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
      role="group"
      aria-label="The playground"
    >
      <!-- Clouds -->
      <g
        v-for="(c, i) in layout.clouds"
        :key="i"
        class="cloud"
        :style="{ animationDuration: `${c.speed}s` }"
      >
        <g :transform="`translate(${c.x} ${c.y}) scale(${c.size})`">
          <CloudShape />
        </g>
      </g>

      <!-- Phones: a tanbark hill at the back, so the playset and the swing set both fit -->
      <path
        v-if="isTall"
        d="M380 640 C 560 500 1040 500 1220 640 V900 H380 Z"
        class="tanbark"
      />

      <!-- The tanbark ground -->
      <path
        d="M0 735 C 300 712 600 748 900 730 S 1400 714 1600 736 V900 H0 Z"
        class="tanbark"
      />
      <rect
        v-for="(chip, i) in chips"
        :key="i"
        :x="chip.x"
        :y="chip.y"
        width="16"
        height="6"
        rx="2"
        :transform="`rotate(${chip.turn} ${chip.x} ${chip.y})`"
        fill="#a0703c"
      />

      <!-- Bye: the cloud in the top left goes back to your page -->
      <g :transform="layout.place.bye">
        <g
          v-bind="hotspot('Bye: go back to your page', () => router.push('/dashboard'))"
          data-test="bye"
        >
          <CloudShape />
          <text
            x="10"
            y="34"
            class="word word-bye"
          >Bye</text>
        </g>
      </g>

      <!-- Swing set game: the gray swing set with three swings -->
      <g :transform="layout.place.swingset">
        <g
          v-bind="hotspot('Swing set game: stay on the swing', () => router.push('/play/swings'))"
          data-test="swings"
        >
          <rect
            x="-190"
            y="-352"
            width="380"
            height="352"
            fill="transparent"
          />
          <polygon
            points="-170,-290 -140,-290 -128,0 -185,0"
            class="metal"
          />
          <polygon
            points="140,-290 170,-290 185,0 128,0"
            class="metal"
          />
          <g
            v-for="sx in [-80, 0, 80]"
            :key="sx"
          >
            <line
              :x1="sx - 22"
              y1="-290"
              :x2="sx - 22"
              y2="-92"
              class="chain"
            />
            <line
              :x1="sx + 22"
              y1="-290"
              :x2="sx + 22"
              y2="-92"
              class="chain"
            />
            <rect
              :x="sx - 30"
              y="-96"
              width="60"
              height="14"
              rx="5"
              fill="#1a1a1a"
            />
          </g>
          <rect
            x="-185"
            y="-350"
            width="370"
            height="66"
            rx="6"
            class="metal"
          />
          <text
            x="0"
            y="-302"
            class="word word-swingset"
          >SWINGSET</text>
        </g>
      </g>

      <!-- Playset game, and the slide game on its red slide -->
      <g :transform="layout.place.playset">
        <g
          v-bind="hotspot('Playset game: climb to the top', () => router.push('/play/playset'))"
          data-test="playset"
        >
          <rect
            x="-170"
            y="-528"
            width="340"
            height="528"
            fill="transparent"
          />
          <!-- Railing on top -->
          <rect
            x="-150"
            y="-524"
            width="300"
            height="16"
            rx="4"
            class="purple"
          />
          <rect
            v-for="bx in [-142, -100, -58, -16, 26, 68, 110]"
            :key="bx"
            :x="bx"
            y="-508"
            width="12"
            height="130"
            fill="#8e44ad"
          />
          <!-- Tower, climbing net and legs -->
          <rect
            x="-128"
            y="-300"
            width="256"
            height="300"
            fill="#c39bd3"
          />
          <path
            d="M-100 -290 L 100 -10 M-40 -290 L 100 -95 M 30 -290 L 100 -190 M-100 -200 L 35 -10 M-100 -105 L -30 -10
               M100 -290 L -100 -10 M40 -290 L -100 -95 M-30 -290 L -100 -190 M100 -200 L -35 -10 M100 -105 L 30 -10"
            stroke="#5e2b85"
            stroke-width="5"
            fill="none"
          />
          <rect
            x="-132"
            y="-300"
            width="24"
            height="300"
            fill="#5e2b85"
          />
          <rect
            x="108"
            y="-300"
            width="24"
            height="300"
            fill="#5e2b85"
          />
          <!-- The PLAYSET sign is the deck -->
          <rect
            x="-170"
            y="-382"
            width="340"
            height="84"
            rx="6"
            class="purple"
          />
          <text
            x="0"
            y="-322"
            class="word word-playset"
          >PLAYSET</text>
        </g>

        <g
          v-bind="hotspot('Slide game: pick the right slide', () => router.push('/play/slide'))"
          data-test="slide"
        >
          <path
            id="slide-curve"
            d="M186 -336 C 262 -318 294 -214 332 -128 S 392 -14 470 -8"
            fill="none"
            stroke="#1a1a1a"
            stroke-width="74"
            stroke-linecap="round"
          />
          <path
            d="M186 -336 C 262 -318 294 -214 332 -128 S 392 -14 470 -8"
            fill="none"
            stroke="#d62828"
            stroke-width="62"
            stroke-linecap="round"
          />
          <text
            class="word word-slide"
            dy="13"
          >
            <textPath
              href="#slide-curve"
              startOffset="52%"
            >SLIDE</textPath>
          </text>
        </g>
      </g>

      <!-- Tanbark game: in Tommy's drawing the ground just says TANBARK.
           The word and the ground in front of the swing set and playset are the button. -->
      <g
        v-bind="hotspot('Tanbark game: the floor is lava', () => router.push('/play/tanbark'))"
        class="hotspot-ground"
        data-test="tanbark"
      >
        <rect
          x="0"
          y="792"
          width="1600"
          height="108"
          fill="transparent"
        />
        <g :transform="layout.place.word">
          <text
            x="800"
            y="862"
            class="word word-tanbark"
          >TANBARK</text>
        </g>
      </g>
    </svg>
  </div>
</template>

<script setup>
import { computed, h, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { hotspot } from '@/lib/hotspot'
import { seededRandom } from '@/games/draw'

const router = useRouter()

// The same puffy cloud as the rest of School Time
const CloudShape = () => h('g', { fill: '#ffffff' }, [
  h('ellipse', { cx: 0, cy: 20, rx: 110, ry: 32 }),
  h('circle', { cx: -45, cy: 5, r: 40 }),
  h('circle', { cx: 15, cy: -15, r: 55 }),
  h('circle', { cx: 65, cy: 8, r: 38 })
])

// Bits of bark on the ground, in the same spots every time
const rand = seededRandom(9)
const chips = Array.from({ length: 70 }, () => ({
  x: Math.round(rand() * 1580),
  y: Math.round(750 + rand() * 140),
  turn: Math.round(rand() * 180)
}))

// Two layouts of the same picture, like the student home page.
// Wide screens: side by side, like Tommy's drawing.
// Tall phone screens: the playset stands on a hill at the back and the swing set in front,
// so both are big enough to tap.
// "place" moves and shrinks a part: translate(x y) scale(size).
const WIDE = {
  place: {
    swingset: 'translate(470 760)',
    playset: 'translate(820 760)',
    bye: 'translate(430 165) scale(0.95)',
    word: ''
  },
  clouds: [
    { x: 1360, y: 170, size: 0.85, speed: 26 },
    { x: 1010, y: 115, size: 0.45, speed: 32 }
  ]
}

const TALL = {
  place: {
    swingset: 'translate(760 780) scale(0.55)',
    playset: 'translate(700 545) scale(0.5)',
    bye: 'translate(700 120) scale(0.55)',
    word: 'translate(240 258.6) scale(0.7)'
  },
  clouds: [
    { x: 935, y: 205, size: 0.35, speed: 30 }
  ]
}

const isTall = ref(false)
let tallQuery = null
const updateTall = () => { isTall.value = tallQuery.matches }
onMounted(() => {
  tallQuery = window.matchMedia('(max-aspect-ratio: 9/8)')
  updateTall()
  tallQuery.addEventListener('change', updateTall)
})
onBeforeUnmount(() => tallQuery?.removeEventListener('change', updateTall))
const layout = computed(() => isTall.value ? TALL : WIDE)
</script>

<style scoped>
.playground {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  background: linear-gradient(#3a9ff0, #bfe6ff 75%);
}

.scene {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.tanbark {
  fill: #e3b778;
}

.metal {
  fill: #7f8790;
  stroke: #1a1a1a;
  stroke-width: 4;
}

.purple {
  fill: #8e44ad;
  stroke: #1a1a1a;
  stroke-width: 4;
}

.chain {
  stroke: #2b2b2b;
  stroke-width: 5;
}

.word {
  font-family: ui-rounded, 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif;
  font-weight: 900;
  text-anchor: middle;
  fill: #1a1a1a;
}

.word-tanbark {
  font-size: 96px;
  letter-spacing: 8px;
}

.word-swingset {
  font-size: 46px;
}

.word-playset {
  font-size: 54px;
  letter-spacing: 3px;
}

.word-slide {
  font-size: 40px;
  letter-spacing: 6px;
}

.word-bye {
  font-size: 44px;
  fill: #1d3b8f;
}

/* The ground is a button too, but only the word glows, not the whole ground */
.hotspot-ground.hotspot:focus-visible {
  transform: none;
  filter: none;
}

.hotspot-ground:focus-visible .word-tanbark {
  fill: #c0392b;
  filter: drop-shadow(0 0 8px #ffd23f);
}

@media (hover: hover) {
  .hotspot-ground.hotspot:hover {
    transform: none;
    filter: none;
  }

  .hotspot-ground:hover .word-tanbark {
    fill: #c0392b;
    filter: drop-shadow(0 0 8px #ffd23f);
  }
}

.cloud {
  animation: drift ease-in-out infinite alternate;
}

@keyframes drift {
  from { transform: translateX(-30px); }
  to { transform: translateX(30px); }
}

@media (prefers-reduced-motion: reduce) {
  .cloud {
    animation: none;
  }
}
</style>
