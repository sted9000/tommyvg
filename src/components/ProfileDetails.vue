<template>
  <!-- The logged-in person's details: name, username, account type and grade -->
  <dl
    v-if="auth.profile"
    class="details"
  >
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
  <p
    v-else
    class="loading"
  >
    Loading...
  </p>
</template>

<script setup>
import { auth } from '@/lib/auth'
</script>

<style scoped>
.details {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem 1rem;
  margin: 0 0 1.25rem;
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

.loading {
  margin: 0 0 1.25rem;
  text-align: center;
  color: #1d3b8f;
}
</style>
