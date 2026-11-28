<template>
  <div class="container">
    <div class="title">
      Log in As {{ role }}
    </div>
    <form
      class="login-form"
      @submit.prevent="handleSubmit"
    >
      <div class="form-group">
        <label :for="`${role}-username`">Username:</label>
        <input
          :id="`${role}-username`"
          v-model="username"
          type="text"
          autocomplete="username"
          placeholder="Enter your username"
        >
      </div>
      <div class="form-group">
        <label :for="`${role}-password`">Password:</label>
        <input
          :id="`${role}-password`"
          v-model="password"
          type="password"
          autocomplete="current-password"
          placeholder="Enter your password"
        >
      </div>
      <button
        class="login-button"
        type="submit"
      >
        Let me in
      </button>
      <p
        v-if="message"
        class="message"
      >
        {{ message }}
      </p>
    </form>
    <RouterLink
      to="/"
      class="back-link"
    >
      Back to home
    </RouterLink>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  role: {
    type: String,
    required: true
  }
})

const username = ref('')
const password = ref('')
const message = ref('')

// Placeholder: there is no real login yet. Nothing is sent anywhere.
const handleSubmit = () => {
  message.value = 'Logins are coming soon!'
  password.value = ''
}
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 2rem;
  box-sizing: border-box;
  background-color: #f0f7ff;
}

.title {
  font-size: 2.5rem;
  margin-bottom: 2rem;
  color: #4a90e2;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  max-width: 320px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.form-group input {
  padding: 0.6rem;
  font-size: 1rem;
  border: 1px solid #ccc;
  border-radius: 6px;
}

.login-button {
  padding: 0.8rem;
  font-size: 1.2rem;
  border: none;
  border-radius: 25px;
  background-color: #ff6b6b;
  color: white;
  cursor: pointer;
  transition: transform 0.2s;
}

.login-button:hover {
  transform: scale(1.05);
  background-color: #ff5252;
}

.message {
  text-align: center;
  color: #666;
}

.back-link {
  margin-top: 2rem;
  color: #4a90e2;
}
</style>
