<template>
  <PageLayout>
    <!-- The login box -->
    <form
      class="card"
      @submit.prevent="handleSubmit"
    >
      <h1 class="card-title">
        {{ role }} Login
      </h1>

      <label
        class="field-label"
        :for="`${id}-username`"
      >Username</label>
      <input
        :id="`${id}-username`"
        v-model="username"
        class="field"
        type="text"
        autocomplete="username"
        autocapitalize="off"
        spellcheck="false"
        required
      >

      <label
        class="field-label"
        :for="`${id}-password`"
      >Password</label>
      <input
        :id="`${id}-password`"
        v-model="password"
        class="field"
        type="password"
        autocomplete="current-password"
        required
      >

      <label class="remember">
        <!-- Not saved anywhere yet: there are no real accounts -->
        <input
          v-model="rememberMe"
          type="checkbox"
        >
        Remember Me
      </label>

      <button
        class="btn-primary"
        type="submit"
      >
        Let Me In
      </button>

      <p
        class="message"
        aria-live="polite"
      >
        {{ message }}
      </p>
    </form>

    <!-- Under the box -->
    <div class="below">
      <button
        v-if="showQr"
        type="button"
        class="btn-light"
        @click="message = 'QR Code login is coming soon!'"
      >
        <svg
          class="qr-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M3 3h8v8H3zM5 5v4h4V5zM13 3h8v8h-8zM15 5v4h4V5zM3 13h8v8H3zM5 15v4h4v-4zM13 13h3v3h-3zM18 13h3v3h-3zM16 16h2v2h-2zM13 18h3v3h-3zM18 18h3v3h-3z"
            fill="currentColor"
          />
        </svg>
        QR Code
      </button>

      <p class="signup-line">
        Don't have an account?
        <RouterLink
          to="/signup"
          class="signup-link"
        >
          Sign Up
        </RouterLink>
      </p>

      <button
        type="button"
        class="btn-help"
        :aria-expanded="showHelp"
        @click="showHelp = !showHelp"
      >
        Help
      </button>
      <p
        v-if="showHelp"
        class="help-box"
      >
        {{ helpText }}
      </p>
    </div>
  </PageLayout>
</template>

<script setup>
import { computed, ref } from 'vue'
import PageLayout from '@/components/PageLayout.vue'

const props = defineProps({
  role: {
    type: String,
    required: true
  },
  showQr: {
    type: Boolean,
    default: false
  },
  helpText: {
    type: String,
    default: 'Forgot your username or password? Ask your school for help.'
  }
})

const id = computed(() => props.role.toLowerCase())

const username = ref('')
const password = ref('')
const rememberMe = ref(false)
const message = ref('')
const showHelp = ref(false)

// Placeholder: there is no real login yet. Nothing is sent anywhere.
const handleSubmit = () => {
  message.value = 'Logins are coming soon!'
  password.value = ''
}
</script>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 380px;
  box-sizing: border-box;
  padding: 2rem 1.75rem 1.25rem;
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 8px 0 #1f5fa8, 0 18px 40px rgba(0, 0, 0, 0.2);
}

.card-title {
  margin: 0 0 1.25rem;
  text-align: center;
  font-family: ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif;
  font-size: 2rem;
  font-weight: 900;
  color: #c0392b;
}

.field-label {
  margin-bottom: 0.35rem;
  font-weight: 700;
  color: #1d3b8f;
}

.field {
  margin-bottom: 1rem;
  padding: 0.75rem 0.9rem;
  font-size: 1.1rem;
  border: 2px solid #cfd8e3;
  border-radius: 12px;
}

.field:focus {
  outline: none;
  border-color: #3a9ff0;
  box-shadow: 0 0 0 3px rgba(58, 159, 240, 0.25);
}

.remember {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.9rem;
  color: #1d3b8f;
  font-weight: 600;
  cursor: pointer;
}

.remember input {
  width: 1.2rem;
  height: 1.2rem;
  accent-color: #c0392b;
}

.btn-primary {
  padding: 0.85rem;
  font-size: 1.3rem;
  font-weight: 800;
  border: none;
  border-radius: 999px;
  background: #c0392b;
  color: #ffffff;
  cursor: pointer;
  transition: transform 0.15s;
}

.btn-primary:hover {
  transform: scale(1.03);
}

.btn-primary:focus-visible,
.btn-light:focus-visible,
.btn-help:focus-visible,
.signup-link:focus-visible {
  outline: 3px solid #1d3b8f;
  outline-offset: 3px;
}

.message {
  margin: 0.75rem 0 0;
  text-align: center;
  color: #1d3b8f;
  font-weight: 600;
}

.message:empty {
  margin: 0;
}

.below {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  max-width: 380px;
}

.btn-light {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 1.6rem;
  font-size: 1.15rem;
  font-weight: 800;
  border: none;
  border-radius: 999px;
  background: #ffd23f;
  color: #1d3b8f;
  cursor: pointer;
  transition: transform 0.15s;
}

.btn-light:hover {
  transform: scale(1.05);
}

.qr-icon {
  width: 1.4rem;
  height: 1.4rem;
}

.signup-line {
  margin: 0;
  padding: 0.4rem 1rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.85);
  color: #1d3b8f;
  font-weight: 600;
}

.signup-link {
  color: #c0392b;
  font-weight: 800;
}

.btn-help {
  padding: 0.45rem 1.3rem;
  font-size: 1rem;
  font-weight: 700;
  border: 2px solid #ffffff;
  border-radius: 999px;
  background: rgba(29, 59, 143, 0.75);
  color: #ffffff;
  cursor: pointer;
}

.help-box {
  margin: 0;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  background: #ffffff;
  color: #1d3b8f;
  text-align: center;
}
</style>
