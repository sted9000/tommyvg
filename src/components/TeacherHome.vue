<template>
  <!--
    The teacher home page, drawn from Tommy's picture:
    Goodbye hand (top left), Add Student (top right), and the middle box with the teacher's students.
  -->
  <div class="teacher-home">
    <SchoolScene
      class="background"
      :show-school="false"
      :flowers="flowers"
    />

    <header class="top-bar">
      <!-- Goodbye: a waving hand that logs out -->
      <button
        type="button"
        class="goodbye"
        aria-label="Goodbye: log out"
        @click="handleGoodbye"
      >
        <svg
          viewBox="0 0 130 112"
          aria-hidden="true"
        >
          <!-- Drawn twice: a dark copy underneath makes the outline -->
          <g
            v-for="layer in ['outline', 'fill']"
            :key="layer"
            :fill="layer === 'outline' ? '#1a1a1a' : '#ffe0bd'"
            :stroke="layer === 'outline' ? '#1a1a1a' : 'none'"
            :stroke-width="layer === 'outline' ? 6 : 0"
          >
            <rect
              v-for="finger in [[28, 14], [46, 6], [64, 10], [82, 20]]"
              :key="finger[0]"
              :x="finger[0]"
              :y="finger[1]"
              width="17"
              height="60"
              rx="8.5"
            />
            <rect
              x="4"
              y="58"
              width="40"
              height="17"
              rx="8.5"
              transform="rotate(-32 24 66)"
            />
            <rect
              x="22"
              y="46"
              width="82"
              height="60"
              rx="22"
            />
          </g>
          <text
            x="63"
            y="84"
            class="goodbye-text"
          >Goodbye</text>
        </svg>
      </button>

      <button
        v-if="mode === 'list'"
        type="button"
        class="btn-add"
        @click="openAddForm"
      >
        + Add Student
      </button>
    </header>

    <main class="content">
      <!-- The middle box: the list of students -->
      <section
        v-if="mode === 'list'"
        class="card middle-box"
        aria-live="polite"
      >
        <div
          v-if="justAdded"
          class="added"
        >
          <p class="added-title">
            Added {{ justAdded.firstName }} {{ justAdded.lastName }}!
          </p>
          <p class="added-text">
            Give them this so they can log in:
          </p>
          <dl class="added-login">
            <dt>Username</dt>
            <dd>{{ justAdded.username }}</dd>
            <dt>Password</dt>
            <dd>{{ justAdded.password }}</dd>
          </dl>
          <button
            type="button"
            class="text-button"
            @click="justAdded = null"
          >
            Got it
          </button>
        </div>

        <p
          v-if="loading"
          class="status"
        >
          Loading your students...
        </p>
        <p
          v-else-if="loadError"
          class="status"
        >
          {{ loadError }}
        </p>
        <template v-else-if="students.length === 0">
          <h1 class="card-title">
            You don't have any students
          </h1>
          <p class="status">
            Press <strong>+ Add Student</strong> to add your first one.
          </p>
        </template>
        <template v-else>
          <h1 class="card-title">
            You have {{ students.length }} {{ students.length === 1 ? 'student' : 'students' }}
          </h1>
          <ul class="student-list">
            <li
              v-for="student in students"
              :key="student.id"
              class="student"
            >
              <!-- Profile picture: a normal person -->
              <svg
                class="avatar"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <circle
                  cx="24"
                  cy="24"
                  r="24"
                  fill="#bfe6ff"
                />
                <path
                  d="M8 44 C 10 33 16 30 24 30 C 32 30 38 33 40 44 Z"
                  fill="#3a9ff0"
                />
                <circle
                  cx="24"
                  cy="19"
                  r="9"
                  fill="#f5c9a0"
                />
                <path
                  d="M15 18 C 15 9 33 9 33 18 C 30 14 18 14 15 18 Z"
                  fill="#6b3e1f"
                />
              </svg>
              <span class="student-name">{{ student.first_name }} {{ student.last_name }}</span>
              <span class="student-username">{{ student.username }}</span>
            </li>
          </ul>
        </template>
      </section>

      <!-- The middle box turns into the Add Student form -->
      <form
        v-else
        class="card middle-box"
        novalidate
        @submit.prevent="handleAddStudent"
      >
        <h1 class="card-title">
          Add Student
        </h1>

        <template
          v-for="field in FIELDS"
          :key="field.key"
        >
          <label
            class="field-label"
            :for="`add-${field.key}`"
          >{{ field.label }}</label>
          <input
            :id="`add-${field.key}`"
            v-model="form[field.key]"
            class="field"
            :class="{ 'field-invalid': errors[field.key] }"
            type="text"
            autocomplete="off"
            :autocapitalize="field.key === 'username' || field.key === 'password' ? 'off' : undefined"
            :spellcheck="field.key === 'username' || field.key === 'password' ? 'false' : undefined"
            :aria-describedby="errors[field.key] ? `add-${field.key}-error` : (field.hint ? `add-${field.key}-hint` : undefined)"
          >
          <p
            v-if="errors[field.key]"
            :id="`add-${field.key}-error`"
            class="field-error"
          >
            {{ errors[field.key] }}
          </p>
          <p
            v-else-if="field.hint"
            :id="`add-${field.key}-hint`"
            class="field-hint"
          >
            {{ field.hint }}
          </p>
        </template>

        <button
          class="btn-primary"
          type="submit"
          :disabled="busy"
        >
          {{ busy ? 'Adding...' : 'Add Student' }}
        </button>
        <p
          class="message"
          aria-live="polite"
        >
          {{ message }}
        </p>
        <button
          type="button"
          class="text-button cancel"
          @click="closeAddForm"
        >
          Cancel
        </button>
      </form>
    </main>
  </div>
</template>

<script setup>
import { nextTick, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import SchoolScene from '@/components/SchoolScene.vue'
import { addStudent, loadMyStudents, logOut, USERNAME_RULE, MIN_PASSWORD_LENGTH } from '@/lib/auth'

const router = useRouter()

// Smiley flowers like in Tommy's drawing: two on the left, one on the right
const flowers = [
  { x: 300, y: 745, size: 1.0, smile: true },
  { x: 430, y: 780, size: 0.85, smile: true },
  { x: 1300, y: 745, size: 1.0, smile: true },
  // Closer to the middle, so phones see some too
  { x: 650, y: 800, size: 0.6, smile: true },
  { x: 960, y: 790, size: 0.7, smile: true }
]

// The Add Student boxes, in Tommy's order
const FIELDS = [
  { key: 'firstName', label: 'First Name' },
  { key: 'lastName', label: 'Last Name' },
  { key: 'username', label: 'Create a Username' },
  { key: 'password', label: 'Create a Password', hint: 'Write it down to give to your student.' }
]

const mode = ref('list') // 'list' or 'add'
const students = ref([])
const loading = ref(true)
const loadError = ref('')
const justAdded = ref(null)

async function refreshStudents() {
  loading.value = true
  const result = await loadMyStudents()
  students.value = result.students
  loadError.value = result.error || ''
  loading.value = false
}

onMounted(refreshStudents)

const handleGoodbye = async () => {
  await logOut()
  router.push('/')
}

// Add Student form
const emptyForm = () => ({ firstName: '', lastName: '', username: '', password: '' })
const form = reactive(emptyForm())
const errors = reactive({})
const message = ref('')
const busy = ref(false)

async function openAddForm() {
  Object.assign(form, emptyForm())
  for (const key of Object.keys(errors)) delete errors[key]
  message.value = ''
  justAdded.value = null
  mode.value = 'add'
  await nextTick()
  document.getElementById('add-firstName')?.focus()
}

function closeAddForm() {
  mode.value = 'list'
}

function validate() {
  for (const key of Object.keys(errors)) delete errors[key]
  if (!form.firstName.trim()) errors.firstName = "Please type the student's first name."
  if (!form.lastName.trim()) errors.lastName = "Please type the student's last name."
  const username = form.username.trim()
  if (!username) errors.username = 'Please make a username.'
  else if (!USERNAME_RULE.test(username.toLowerCase())) {
    errors.username = 'Use 3 to 20 letters, numbers or _ (no spaces).'
  }
  if (!form.password) errors.password = 'Please make a password.'
  else if (form.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  return Object.keys(errors).length === 0
}

async function handleAddStudent() {
  message.value = ''
  if (!validate()) return
  busy.value = true
  const student = {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    username: form.username.trim().toLowerCase(),
    password: form.password
  }
  const error = await addStudent(student)
  busy.value = false
  if (error) {
    message.value = error
    return
  }
  justAdded.value = student
  mode.value = 'list'
  await refreshStudents()
}
</script>

<style scoped>
/* Box, field and button styles come from src/styles/forms.css */

.teacher-home {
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
  inset: 0;
  width: 100%;
  height: 100%;
}

.top-bar {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1rem 1.25rem;
}

.goodbye {
  width: 120px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  transform-origin: 50% 90%;
}

.goodbye svg {
  display: block;
  width: 100%;
}

.goodbye-text {
  font: 800 15px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif;
  fill: #1d3b8f;
  text-anchor: middle;
}

.goodbye:focus-visible,
.btn-add:focus-visible,
.text-button:focus-visible {
  outline: 3px solid #1d3b8f;
  outline-offset: 3px;
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .goodbye:hover {
    animation: wave 0.6s ease-in-out 2;
  }
}

@keyframes wave {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-14deg); }
  75% { transform: rotate(14deg); }
}

.btn-add {
  padding: 0.75rem 1.4rem;
  font: inherit;
  font-size: 1.15rem;
  font-weight: 800;
  border: 3px solid #1a1a1a;
  border-radius: 12px;
  background: #ffffff;
  color: #1a1a1a;
  cursor: pointer;
  box-shadow: 0 5px 0 #1f5fa8;
  transition: transform 0.15s;
}

.btn-add:hover {
  transform: translateY(-2px);
}

.content {
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 1.25rem 3rem;
}

.middle-box {
  max-width: 460px;
  border: 3px solid #1a1a1a;
}

.status {
  margin: 0 0 0.75rem;
  text-align: center;
  color: #1d3b8f;
  font-size: 1.1rem;
}

.student-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  max-height: 45vh;
  margin: 0 0 0.5rem;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.student {
  display: grid;
  grid-template-columns: 48px 1fr;
  grid-template-rows: auto auto;
  column-gap: 0.9rem;
  align-items: center;
  padding: 0.6rem 0.8rem;
  border-radius: 12px;
  background: #f0f7ff;
}

.avatar {
  grid-row: 1 / 3;
  width: 48px;
  height: 48px;
}

.student-name {
  font-weight: 800;
  font-size: 1.1rem;
  color: #1a1a1a;
}

.student-username {
  color: #1d3b8f;
}

.added {
  margin: 0 0 1.25rem;
  padding: 1rem;
  border: 2px solid #4caf50;
  border-radius: 12px;
  background: #eefbea;
  text-align: center;
}

.added-title {
  margin: 0 0 0.25rem;
  font-size: 1.2rem;
  font-weight: 800;
  color: #2e7d32;
}

.added-text {
  margin: 0 0 0.5rem;
  color: #1a1a1a;
}

.added-login {
  display: grid;
  grid-template-columns: auto auto;
  justify-content: center;
  gap: 0.25rem 0.75rem;
  margin: 0 0 0.5rem;
  font-size: 1.15rem;
}

.added-login dt {
  font-weight: 700;
  color: #1d3b8f;
  text-align: right;
}

.added-login dd {
  margin: 0;
  font-family: ui-monospace, 'SF Mono', Menlo, monospace;
  font-weight: 700;
  text-align: left;
}

.field-hint {
  margin: -0.6rem 0 1rem;
  font-size: 0.95rem;
  color: #1d3b8f;
}

.text-button {
  padding: 0.25rem 0.5rem;
  font: inherit;
  font-weight: 700;
  border: none;
  background: none;
  color: #c0392b;
  text-decoration: underline;
  cursor: pointer;
}

.cancel {
  align-self: center;
  margin-top: 0.75rem;
}

@media (max-width: 480px) {
  .goodbye {
    width: 96px;
  }

  .btn-add {
    font-size: 1rem;
    padding: 0.6rem 1rem;
  }
}
</style>
