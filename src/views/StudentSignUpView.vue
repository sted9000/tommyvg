<template>
  <PageLayout>
    <form
      class="card"
      novalidate
      @submit.prevent="handleSubmit"
    >
      <h1 class="card-title">
        Student Signup
      </h1>

      <!-- 1. First Name -->
      <label
        class="field-label"
        for="first-name"
      >First Name</label>
      <input
        id="first-name"
        v-model.trim="form.firstName"
        class="field"
        :class="{ 'field-invalid': errors.firstName }"
        type="text"
        autocomplete="given-name"
        :aria-describedby="errors.firstName ? 'first-name-error' : undefined"
      >
      <p
        v-if="errors.firstName"
        id="first-name-error"
        class="field-error"
      >
        {{ errors.firstName }}
      </p>

      <!-- 2. Last Name -->
      <label
        class="field-label"
        for="last-name"
      >Last Name</label>
      <input
        id="last-name"
        v-model.trim="form.lastName"
        class="field"
        :class="{ 'field-invalid': errors.lastName }"
        type="text"
        autocomplete="family-name"
        :aria-describedby="errors.lastName ? 'last-name-error' : undefined"
      >
      <p
        v-if="errors.lastName"
        id="last-name-error"
        class="field-error"
      >
        {{ errors.lastName }}
      </p>

      <!-- 3. Grade dropdown: Kindergarten to College -->
      <label
        class="field-label"
        for="grade"
      >Grade</label>
      <select
        id="grade"
        v-model="form.grade"
        class="field"
        :class="{ 'field-invalid': errors.grade }"
        :aria-describedby="errors.grade ? 'grade-error' : undefined"
      >
        <option
          value=""
          disabled
        >
          Pick your grade
        </option>
        <option
          v-for="grade in grades"
          :key="grade"
          :value="grade"
        >
          {{ grade }}
        </option>
      </select>
      <p
        v-if="errors.grade"
        id="grade-error"
        class="field-error"
      >
        {{ errors.grade }}
      </p>

      <!-- 4. Make a Username -->
      <label
        class="field-label"
        for="username"
      >Make a Username</label>
      <input
        id="username"
        v-model.trim="form.username"
        class="field"
        :class="{ 'field-invalid': errors.username }"
        type="text"
        autocomplete="username"
        autocapitalize="off"
        spellcheck="false"
        :aria-describedby="errors.username ? 'username-error' : undefined"
      >
      <p
        v-if="errors.username"
        id="username-error"
        class="field-error"
      >
        {{ errors.username }}
      </p>

      <!-- 5. Verify It (type the username again) -->
      <label
        class="field-label"
        for="username-again"
      >Verify It</label>
      <input
        id="username-again"
        v-model.trim="form.usernameAgain"
        class="field"
        :class="{ 'field-invalid': errors.usernameAgain }"
        type="text"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        placeholder="Type your username again"
        :aria-describedby="errors.usernameAgain ? 'username-again-error' : undefined"
      >
      <p
        v-if="errors.usernameAgain"
        id="username-again-error"
        class="field-error"
      >
        {{ errors.usernameAgain }}
      </p>

      <!-- 6. Make a Password -->
      <label
        class="field-label"
        for="password"
      >Make a Password</label>
      <input
        id="password"
        v-model="form.password"
        class="field"
        :class="{ 'field-invalid': errors.password }"
        type="password"
        autocomplete="new-password"
        :aria-describedby="errors.password ? 'password-error' : undefined"
      >
      <p
        v-if="errors.password"
        id="password-error"
        class="field-error"
      >
        {{ errors.password }}
      </p>

      <!-- 7. Verify It (type the password again) -->
      <label
        class="field-label"
        for="password-again"
      >Verify It</label>
      <input
        id="password-again"
        v-model="form.passwordAgain"
        class="field"
        :class="{ 'field-invalid': errors.passwordAgain }"
        type="password"
        autocomplete="new-password"
        placeholder="Type your password again"
        :aria-describedby="errors.passwordAgain ? 'password-again-error' : undefined"
      >
      <p
        v-if="errors.passwordAgain"
        id="password-again-error"
        class="field-error"
      >
        {{ errors.passwordAgain }}
      </p>

      <!-- 8. Sign Up -->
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
          to="/students"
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
import { signUpStudent, USERNAME_RULE, MIN_PASSWORD_LENGTH } from '@/lib/auth'

const router = useRouter()

const grades = [
  'Kindergarten',
  '1st Grade',
  '2nd Grade',
  '3rd Grade',
  '4th Grade',
  '5th Grade',
  '6th Grade',
  '7th Grade',
  '8th Grade',
  '9th Grade',
  '10th Grade',
  '11th Grade',
  '12th Grade',
  'College'
]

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

// Checks the boxes are filled in and the "Verify It" boxes match.
const validate = () => {
  for (const key of Object.keys(errors)) delete errors[key]

  if (!form.firstName) errors.firstName = 'Please type your first name.'
  if (!form.lastName) errors.lastName = 'Please type your last name.'
  if (!form.grade) errors.grade = 'Please pick your grade.'
  if (!form.username) errors.username = 'Please make a username.'
  else if (!USERNAME_RULE.test(form.username.toLowerCase())) {
    errors.username = 'Use 3 to 20 letters, numbers or _ (no spaces).'
  }
  if (!form.usernameAgain) errors.usernameAgain = 'Please type your username again.'
  else if (form.usernameAgain !== form.username) errors.usernameAgain = 'The usernames do not match.'
  if (!form.password) errors.password = 'Please make a password.'
  else if (form.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  if (!form.passwordAgain) errors.passwordAgain = 'Please type your password again.'
  else if (form.passwordAgain !== form.password) errors.passwordAgain = 'The passwords do not match.'

  return Object.keys(errors).length === 0
}

const busy = ref(false)

const handleSubmit = async () => {
  message.value = ''
  if (!validate()) return
  busy.value = true
  const error = await signUpStudent(form)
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

select.field {
  cursor: pointer;
}
</style>
