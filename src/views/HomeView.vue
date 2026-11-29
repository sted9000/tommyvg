<template>
  <div class="home">
    <SchoolScene class="background" />

    <header class="top-bar">
      <!-- Logged in: go to your page. Logged out: Login and Sign Up. -->
      <RouterLink
        v-if="auth.session"
        to="/dashboard"
        class="btn btn-signup"
      >
        My Page
      </RouterLink>
      <template v-else>
        <RouterLink
          to="/login"
          class="btn btn-login"
        >
          Login
        </RouterLink>
        <RouterLink
          to="/signup"
          class="btn btn-signup"
        >
          Sign Up
        </RouterLink>
      </template>
    </header>

    <h1 class="title">
      Welcome to School Time
    </h1>
  </div>
</template>

<script setup>
import SchoolScene from '@/components/SchoolScene.vue'
import { auth } from '@/lib/auth'
</script>

<style scoped>
.home {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  /* Blue sky */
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
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1.25rem 1.5rem;
}

.btn {
  padding: 0.6rem 1.4rem;
  border-radius: 999px;
  font-weight: 700;
  font-size: 1.05rem;
  text-decoration: none;
  transition: transform 0.15s;
}

.btn:hover {
  transform: scale(1.06);
}

.btn:focus-visible {
  outline: 3px solid #1d3b8f;
  outline-offset: 3px;
}

/* Black words and outline, so Login is easy to see against the sky (Tommy's request) */
.btn-login {
  color: #1a1a1a;
  border: 2px solid #1a1a1a;
  background: rgba(255, 255, 255, 0.15);
}

.btn-signup {
  color: #1d3b8f;
  border: 2px solid #ffd23f;
  background: #ffd23f;
}

.title {
  position: relative;
  z-index: 1;
  margin: 0;
  padding: 2vh 1.5rem 0;
  text-align: center;
  font-family: ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif;
  font-size: clamp(2.4rem, 7vw, 5.5rem);
  font-weight: 900;
  line-height: 1.05;
  color: #ffffff;
  text-shadow:
    0 4px 0 #1f5fa8,
    0 10px 20px rgba(0, 0, 0, 0.2);
}

/* Tall phone screens: keep the picture in the bottom part so the school and flag fit */
@media (max-aspect-ratio: 3/4) {
  .background {
    height: 72%;
  }

  .title {
    padding-top: 4vh;
  }
}
</style>
