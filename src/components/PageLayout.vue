<template>
  <!-- Shared look for inner pages: same sky, clouds, hills and flowers as the home page -->
  <div class="page">
    <SchoolScene
      class="background"
      :show-school="false"
    />

    <header class="top-bar">
      <RouterLink
        to="/"
        class="home-link"
      >
        School Time
      </RouterLink>
    </header>

    <main class="content">
      <slot />
    </main>
  </div>
</template>

<script setup>
import SchoolScene from '@/components/SchoolScene.vue'
</script>

<style scoped>
.page {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: linear-gradient(#3a9ff0, #bfe6ff 75%);
}

.background {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
}

.top-bar {
  position: relative;
  z-index: 1;
  padding: 1.25rem 1.5rem;
}

.home-link {
  font-family: ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif;
  font-size: 1.5rem;
  font-weight: 900;
  color: #ffffff;
  text-decoration: none;
  text-shadow: 0 2px 0 #1f5fa8;
}

.home-link:focus-visible {
  outline: 3px solid #1d3b8f;
  outline-offset: 3px;
}

.content {
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.25rem;
  padding: 0 1.25rem 3rem;
}

@media (max-aspect-ratio: 3/4) {
  .background {
    height: 72%;
  }
}
</style>
