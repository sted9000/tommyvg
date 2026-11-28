<template>
  <!--
    Shared sign-up form for students and teachers.
    Each page passes its own title, box labels and box order (see StudentSignUpView and TeacherSignUpView).
  -->
  <PageLayout>
    <form
      class="card"
      novalidate
      @submit.prevent="handleSubmit"
    >
      <h1 class="card-title">
        {{ title }}
      </h1>

      <template
        v-for="field in fields"
        :key="field.key"
      >
        <label
          class="field-label"
          :for="`${role}-${field.key}`"
        >{{ field.label }}</label>

        <!-- Grade dropdown: Kindergarten to College -->
        <select
          v-if="field.key === 'grade'"
          :id="`${role}-${field.key}`"
          v-model="form.grade"
          class="field field-select"
          :class="{ 'field-invalid': errors.grade }"
          :aria-describedby="errors.grade ? `${role}-grade-error` : undefined"
        >
          <option
            value=""
            disabled
          >
            {{ field.placeholder }}
          </option>
          <option
            v-for="grade in GRADES"
            :key="grade"
            :value="grade"
          >
            {{ grade }}
          </option>
        </select>

        <input
          v-else
          :id="`${role}-${field.key}`"
          v-model="form[field.key]"
          class="field"
          :class="{ 'field-invalid': errors[field.key] }"
          v-bind="INPUT_SETTINGS[field.key]"
          :placeholder="field.placeholder"
          :aria-describedby="errors[field.key] ? `${role}-${field.key}-error` : undefined"
        >

        <p
          v-if="errors[field.key]"
          :id="`${role}-${field.key}-error`"
          :key="`${field.key}-error`"
          class="field-error"
        >
          {{ errors[field.key] }}
        </p>
      </template>

      <button
        class="btn-primary"
        type="submit"
        :disabled="busy"
      >
        {{ busy ? 'Signing up...' : 'Sign Up' }}
      </button>

      <p
        class="message"
        aria-live="polite"
      >
        {{ message }}
      </p>

      <p class="card-line">
        Already have an account?
        <RouterLink
          :to="loginLink"
          class="text-link"
        >
          Log in
        </RouterLink>
      </p>
    </form>
  </PageLayout>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageLayout from '@/components/PageLayout.vue'
import { signUp, GRADES, USERNAME_RULE, MIN_PASSWORD_LENGTH } from '@/lib/auth'

const props = defineProps({
  // 'student' or 'teacher'
  role: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  // The boxes in the order they appear: [{ key, label, placeholder }]
  // key is one of: firstName, lastName, grade, username, usernameAgain, password, passwordAgain
  fields: {
    type: Array,
    required: true
  },
  // Where "Log in" goes
  loginLink: {
    type: String,
    required: true
  }
})

const router = useRouter()

// Browser settings for each kind of box
const INPUT_SETTINGS = {
  firstName: { type: 'text', autocomplete: 'given-name' },
  lastName: { type: 'text', autocomplete: 'family-name' },
  username: { type: 'text', autocomplete: 'username', autocapitalize: 'off', spellcheck: 'false' },
  usernameAgain: { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' },
  password: { type: 'password', autocomplete: 'new-password' },
  passwordAgain: { type: 'password', autocomplete: 'new-password' }
}

const form = reactive({
  firstName: '',
  lastName: '',
  grade: '',
  username: '',
  usernameAgain: '',
  password: '',
  passwordAgain: ''
})

const errors = reactive({})
const message = ref('')
const busy = ref(false)

// Checks the boxes are filled in and the "verify" boxes match.
const validate = () => {
  for (const key of Object.keys(errors)) delete errors[key]
  const firstName = form.firstName.trim()
  const lastName = form.lastName.trim()
  const username = form.username.trim()
  const usernameAgain = form.usernameAgain.trim()

  if (!firstName) errors.firstName = 'Please type your first name.'
  if (!lastName) errors.lastName = 'Please type your last name.'
  if (!form.grade) errors.grade = 'Please pick a grade.'
  if (!username) errors.username = 'Please make a username.'
  else if (!USERNAME_RULE.test(username.toLowerCase())) {
    errors.username = 'Use 3 to 20 letters, numbers or _ (no spaces).'
  }
  if (!usernameAgain) errors.usernameAgain = 'Please type your username again.'
  else if (usernameAgain.toLowerCase() !== username.toLowerCase()) {
    errors.usernameAgain = 'The usernames do not match.'
  }
  if (!form.password) errors.password = 'Please make a password.'
  else if (form.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  if (!form.passwordAgain) errors.passwordAgain = 'Please type your password again.'
  else if (form.passwordAgain !== form.password) errors.passwordAgain = 'The passwords do not match.'

  return Object.keys(errors).length === 0
}

const handleSubmit = async () => {
  message.value = ''
  if (!validate()) return
  busy.value = true
  const error = await signUp({
    role: props.role,
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    grade: form.grade,
    username: form.username.trim(),
    password: form.password
  })
  busy.value = false
  if (error) {
    message.value = error
    return
  }
  router.push('/dashboard')
}
</script>

<style scoped>
/* Box, field and button styles come from src/styles/forms.css */

.card {
  max-width: 420px;
}

.field-select {
  cursor: pointer;
}
</style>
