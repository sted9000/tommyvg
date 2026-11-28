<template>
  <!--
    The whole picture is drawn with shapes, so every color and position can be changed here.
    The drawing area is 1600 wide and 900 tall. x goes left to right, y goes top to bottom.
  -->
  <svg
    class="scene"
    :viewBox="viewBox"
    :preserveAspectRatio="fit"
    :role="interactive ? 'group' : 'img'"
    :aria-label="interactive ? undefined : 'A red schoolhouse with an American flag on a green hill under a blue sky with white clouds, and a yellow flower in the grass'"
  >
    <!-- White clouds -->
    <g class="clouds">
      <g
        v-for="(cloud, i) in clouds"
        :key="i"
        class="cloud"
        :style="{ animationDuration: `${cloud.speed}s` }"
      >
        <g :transform="`translate(${cloud.x} ${cloud.y}) scale(${cloud.size})`">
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
        </g>
      </g>
    </g>

    <!-- Back hill (darker green) -->
    <path
      d="M0 640 C 250 560 500 600 760 650 S 1300 560 1600 610 V900 H0 Z"
      fill="#4caf50"
    />

    <!-- Extra drawings from the page using this scene (for example the student home page) -->
    <slot />

    <!-- Flagpole with the American flag -->
    <g
      v-if="showSchool"
      class="flagpole"
    >
      <rect
        x="982"
        y="330"
        width="6"
        height="345"
        fill="#c9ced6"
      />
      <circle
        cx="985"
        cy="326"
        r="8"
        fill="#ffd23f"
      />
      <g class="flag">
        <rect
          v-for="n in 13"
          :key="n"
          x="988"
          :y="335 + (n - 1) * stripe"
          width="100"
          :height="stripe + 0.3"
          :fill="n % 2 === 1 ? '#d62828' : '#ffffff'"
        />
        <rect
          x="988"
          y="335"
          width="42"
          :height="stripe * 7"
          fill="#1d3b8f"
        />
        <template v-for="row in 4">
          <circle
            v-for="col in 5"
            :key="`${row}-${col}`"
            :cx="988 + col * 7"
            :cy="335 + row * 7"
            r="1.6"
            fill="#ffffff"
          />
        </template>
      </g>
    </g>

    <!-- Red schoolhouse -->
    <g
      v-if="showSchool"
      class="school"
    >
      <!-- Bell tower -->
      <rect
        x="730"
        y="298"
        width="60"
        height="92"
        fill="#c0392b"
      />
      <path
        d="M745 372 V330 a15 15 0 0 1 30 0 V372 Z"
        fill="#5a1a12"
      />
      <path
        d="M750 358 q10 -26 20 0 Z"
        fill="#ffd23f"
      />
      <polygon
        points="718,300 760,258 802,300"
        fill="#7b241c"
        stroke="#ffffff"
        stroke-width="4"
        stroke-linejoin="round"
      />

      <!-- Main building and roof -->
      <rect
        x="600"
        y="470"
        width="320"
        height="205"
        fill="#c0392b"
      />
      <polygon
        points="580,478 760,375 940,478"
        fill="#c0392b"
      />
      <polyline
        points="580,478 760,375 940,478"
        fill="none"
        stroke="#ffffff"
        stroke-width="8"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
      <circle
        cx="760"
        cy="435"
        r="20"
        fill="#aee4ff"
        stroke="#ffffff"
        stroke-width="6"
      />

      <!-- Sign -->
      <rect
        x="705"
        y="488"
        width="110"
        height="32"
        rx="4"
        fill="#ffffff"
      />
      <text
        x="760"
        y="511"
        text-anchor="middle"
        class="sign-text"
      >SCHOOL</text>

      <!-- Windows -->
      <g
        v-for="wx in [628, 822]"
        :key="wx"
      >
        <rect
          :x="wx"
          y="530"
          width="70"
          height="70"
          fill="#aee4ff"
          stroke="#ffffff"
          stroke-width="6"
        />
        <line
          :x1="wx + 35"
          y1="530"
          :x2="wx + 35"
          y2="600"
          stroke="#ffffff"
          stroke-width="4"
        />
        <line
          :x1="wx"
          y1="565"
          :x2="wx + 70"
          y2="565"
          stroke="#ffffff"
          stroke-width="4"
        />
      </g>

      <!-- Door and steps -->
      <path
        d="M728 675 V570 a32 32 0 0 1 64 0 V675 Z"
        fill="#6b2a10"
        stroke="#ffffff"
        stroke-width="5"
      />
      <line
        x1="760"
        y1="540"
        x2="760"
        y2="675"
        stroke="#ffffff"
        stroke-width="3"
      />
      <circle
        cx="752"
        cy="625"
        r="4"
        fill="#ffd23f"
      />
      <circle
        cx="768"
        cy="625"
        r="4"
        fill="#ffd23f"
      />
      <rect
        x="716"
        y="675"
        width="88"
        height="10"
        fill="#d9d9d9"
      />
      <rect
        x="706"
        y="685"
        width="108"
        height="10"
        fill="#c4c4c4"
      />
    </g>

    <!-- Front grass (lighter green) and the path to the door -->
    <path
      d="M0 745 C 300 700 600 725 800 738 S 1300 690 1600 720 V900 H0 Z"
      fill="#6cc24a"
    />
    <polygon
      v-if="showSchool"
      points="725,695 795,695 880,900 640,900"
      fill="#e9dcb8"
    />

    <!-- Extra drawings that stand in front of the grass -->
    <slot name="front" />

    <!-- Yellow flowers: the first one is the big one up front -->
    <g
      v-for="(flower, i) in flowers"
      :key="`flower-${i}`"
      :transform="`translate(${flower.x} ${flower.y}) scale(${flower.size})`"
      class="flower"
    >
      <path
        d="M0 0 C -6 40 6 80 0 120"
        stroke="#2e7d32"
        stroke-width="7"
        fill="none"
        stroke-linecap="round"
      />
      <path
        d="M2 70 C 30 45 55 55 60 60 C 40 75 20 78 2 70 Z"
        fill="#2e7d32"
      />
      <ellipse
        v-for="angle in [0, 45, 90, 135, 180, 225, 270, 315]"
        :key="angle"
        cx="0"
        cy="-24"
        rx="12"
        ry="22"
        fill="#ffd23f"
        :transform="`rotate(${angle})`"
      />
      <!-- Smiley flowers (from Tommy's teacher page drawing) have a green face -->
      <circle
        :r="flower.smile ? 17 : 14"
        :fill="flower.smile ? '#7cc242' : '#e07a1f'"
      />
      <template v-if="flower.smile">
        <circle
          cx="-6"
          cy="-4"
          r="2.6"
          fill="#1a1a1a"
        />
        <circle
          cx="6"
          cy="-4"
          r="2.6"
          fill="#1a1a1a"
        />
        <path
          d="M-8 3 Q0 12 8 3"
          fill="none"
          stroke="#1a1a1a"
          stroke-width="2.6"
          stroke-linecap="round"
        />
      </template>
    </g>
  </svg>
</template>

<script setup>
defineProps({
  // Set to false on inner pages to show only the sky, clouds, hills and flowers
  showSchool: {
    type: Boolean,
    default: true
  },
  // Which part of the 1600 x 900 drawing to show, and how to fit it on the screen
  viewBox: {
    type: String,
    default: '0 0 1600 900'
  },
  fit: {
    type: String,
    default: 'xMidYMax slice'
  },
  // True when the page puts buttons inside the picture
  interactive: {
    type: Boolean,
    default: false
  },
  // Where the white clouds float: [{ x, y, size, speed }]
  clouds: {
    type: Array,
    default: () => [
      { x: 90, y: 140, size: 0.8, speed: 26 },
      { x: 190, y: 340, size: 0.7, speed: 32 },
      { x: 560, y: 285, size: 0.55, speed: 28 },
      { x: 900, y: 235, size: 0.5, speed: 34 },
      { x: 1270, y: 280, size: 0.65, speed: 30 },
      { x: 1460, y: 160, size: 0.9, speed: 22 }
    ]
  },
  // Where the yellow flowers grow: [{ x, y, size, smile }]. smile: true adds a happy face.
  flowers: {
    type: Array,
    default: () => [
      { x: 590, y: 760, size: 1.0 },
      { x: 1060, y: 800, size: 0.5 },
      { x: 470, y: 830, size: 0.45 }
    ]
  }
})

// One flag stripe is 1/13 of the flag's height
const stripe = 65 / 13
</script>

<style scoped>
.scene {
  display: block;
  width: 100%;
  height: 100%;
}

.sign-text {
  font: bold 20px system-ui, sans-serif;
  letter-spacing: 2px;
  fill: #c0392b;
}

.cloud {
  animation: drift ease-in-out infinite alternate;
}

.flag {
  transform-box: fill-box;
  transform-origin: left center;
  animation: wave 2.5s ease-in-out infinite alternate;
}

@keyframes drift {
  from { transform: translateX(-30px); }
  to { transform: translateX(30px); }
}

@keyframes wave {
  from { transform: skewY(-3deg) scaleX(0.97); }
  to { transform: skewY(3deg) scaleX(1); }
}

@media (prefers-reduced-motion: reduce) {
  .cloud,
  .flag {
    animation: none;
  }
}
</style>
