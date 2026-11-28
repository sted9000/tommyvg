<template>
  <!-- Students and teachers get Tommy's picture pages. Parents get a simple welcome box for now. -->
  <StudentHome v-if="auth.profile?.role === 'student'" />
  <TeacherHome v-else-if="auth.profile?.role === 'teacher'" />

  <PageLayout v-else>
    <div class="card">
      <h1
        v-if="auth.profile"
        class="card-title"
      >
        Welcome, {{ auth.profile.first_name }}!
      </h1>
      <p
        v-if="auth.profile"
        class="intro"
      >
        This is your School Time page. More is coming soon!
      </p>
      <ProfileDetails />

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
import ProfileDetails from '@/components/ProfileDetails.vue'
import StudentHome from '@/components/StudentHome.vue'
import TeacherHome from '@/components/TeacherHome.vue'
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
</style>
