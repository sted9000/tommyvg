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
          @click="message = 'Teacher sign up is coming soon!'"
        >
          Teacher
        </button>
        <RouterLink
          to="/signup/student"
          class="choice choice-student"
        >
          Student
        </RouterLink>
      </div>

      <p
        class="message"
        aria-live="polite"
      >
        {{ message }}
      </p>

      <p class="card-line">
        Already have an account?
        <RouterLink
          to="/login"
          class="text-link"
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
</script>

<style scoped>
/* Box and link styles come from src/styles/forms.css */

.card {
  padding-bottom: 1.5rem;
}

.card-title {
  margin-bottom: 1.5rem;
  font-size: 1.9rem;
}

.choices {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.choice {
  padding: 1rem;
  font: inherit;
  font-size: 1.4rem;
  font-weight: 800;
  text-align: center;
  text-decoration: none;
  border: none;
  border-radius: 999px;
  color: #ffffff;
  cursor: pointer;
  transition: transform 0.15s;
}

.choice:hover {
  transform: scale(1.03);
}

.choice:focus-visible {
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
  margin-top: 1rem;
}
</style>
