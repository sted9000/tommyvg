<template>
  <PageLayout>
    <div class="card">
      <h1 class="card-title">
        My Profile
      </h1>
      <ProfileDetails />
      <p class="note">
        Changing your profile is coming soon!
      </p>
      <RouterLink
        to="/dashboard"
        class="btn-primary back"
      >
        Back to My Page
      </RouterLink>
    </div>
  </PageLayout>
</template>

<script setup>
import PageLayout from '@/components/PageLayout.vue'
import ProfileDetails from '@/components/ProfileDetails.vue'
</script>

<style scoped>
/* Box and button styles come from src/styles/forms.css */

.card {
  padding-bottom: 1.75rem;
}

.note {
  margin: 0 0 1.25rem;
  text-align: center;
  color: #1d3b8f;
}

.back {
  text-align: center;
  text-decoration: none;
}
</style>
