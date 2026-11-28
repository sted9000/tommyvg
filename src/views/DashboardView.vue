<template>
  <PageLayout>
    <div class="card">
      <template v-if="auth.profile">
        <h1 class="card-title">
          Welcome, {{ auth.profile.first_name }}!
        </h1>
        <p class="intro">
          This is your School Time page. More is coming soon!
        </p>
        <dl class="details">
          <dt>Name</dt>
          <dd>{{ auth.profile.first_name }} {{ auth.profile.last_name }}</dd>
          <dt>Username</dt>
          <dd>{{ auth.profile.username }}</dd>
          <dt>Account</dt>
          <dd class="capitalize">
            {{ auth.profile.role }}
          </dd>
          <template v-if="auth.profile.grade">
            <dt>Grade</dt>
            <dd>{{ auth.profile.grade }}</dd>
          </template>
        </dl>
      </template>
      <p
        v-else
        class="intro"
      >
        Loading your page...
      </p>

      <button
        type="button"
        class="btn-primary"
        @click="handleLogOut"
      >
        Log Out
      </button>
    </div>
  </PageLayout>
</template>

<script setup>
import { useRouter } from 'vue-router'
import PageLayout from '@/components/PageLayout.vue'
import { auth, logOut } from '@/lib/auth'

const router = useRouter()

const handleLogOut = async () => {
  await logOut()
  router.push('/')
}
</script>

<style scoped>
/* Box and button styles come from src/styles/forms.css */

.intro {
  margin: 0 0 1.25rem;
  text-align: center;
  color: #1d3b8f;
  font-size: 1.1rem;
}

.details {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem 1rem;
  margin: 0 0 1.5rem;
  padding: 1rem 1.25rem;
  border-radius: 12px;
  background: #f0f7ff;
}

dt {
  font-weight: 700;
  color: #1d3b8f;
}

dd {
  margin: 0;
  color: #1a1a1a;
}

.capitalize {
  text-transform: capitalize;
}
</style>
