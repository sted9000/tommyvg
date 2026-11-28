<template>
  <PageLayout>
    <div class="card">
      <h1 class="card-title">
        Are you a teacher or a student?
      </h1>

      <div class="choices">
        <button
          type="button"
          class="choice choice-teacher"
          @click="choose('Teacher')"
        >
          Teacher
        </button>
        <button
          type="button"
          class="choice choice-student"
          @click="choose('Student')"
        >
          Student
        </button>
      </div>

      <p
        class="message"
        aria-live="polite"
      >
        {{ message }}
      </p>

      <p class="login-line">
        Already have an account?
        <RouterLink
          to="/login"
          class="login-link"
        >
          Login
        </RouterLink>
      </p>
    </div>
  </PageLayout>
</template>

<script setup>
import { ref } from 'vue'
import PageLayout from '@/components/PageLayout.vue'

const message = ref('')

// Placeholder: the next sign-up step does not exist yet
const choose = (role) => {
  message.value = `${role} sign up is coming soon!`
}
</script>

<style scoped>
.card {
  width: 100%;
  max-width: 380px;
  box-sizing: border-box;
  padding: 2rem 1.75rem 1.5rem;
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 8px 0 #1f5fa8, 0 18px 40px rgba(0, 0, 0, 0.2);
  text-align: center;
}

.card-title {
  margin: 0 0 1.5rem;
  font-family: ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif;
  font-size: 1.9rem;
  font-weight: 900;
  line-height: 1.15;
  color: #c0392b;
}

.choices {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.choice {
  padding: 1rem;
  font-size: 1.4rem;
  font-weight: 800;
  border: none;
  border-radius: 999px;
  color: #ffffff;
  cursor: pointer;
  transition: transform 0.15s;
}

.choice:hover {
  transform: scale(1.03);
}

.choice:focus-visible,
.login-link:focus-visible {
  outline: 3px solid #1d3b8f;
  outline-offset: 3px;
}

.choice-teacher {
  background: #1d3b8f;
}

.choice-student {
  background: #c0392b;
}

.message {
  margin: 1rem 0 0;
  color: #1d3b8f;
  font-weight: 600;
}

.message:empty {
  margin: 0;
}

.login-line {
  margin: 1.25rem 0 0;
  color: #1d3b8f;
  font-weight: 600;
}

.login-link {
  color: #c0392b;
  font-weight: 800;
}
</style>
