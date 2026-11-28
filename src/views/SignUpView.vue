<template>
  <PageLayout>
    <div class="card">
      <h1 class="card-title">
        Sign Up
      </h1>
      <p>Signing up is coming soon!</p>
      <RouterLink
        to="/login"
        class="link"
      >
        Already have an account? Login
      </RouterLink>
    </div>
  </PageLayout>
</template>

<script setup>
import PageLayout from '@/components/PageLayout.vue'
</script>

<style scoped>
.card {
  width: 100%;
  max-width: 380px;
  box-sizing: border-box;
  padding: 2rem 1.75rem;
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 8px 0 #1f5fa8, 0 18px 40px rgba(0, 0, 0, 0.2);
  text-align: center;
}

.card-title {
  margin: 0 0 1rem;
  font-family: ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif;
  font-size: 2rem;
  font-weight: 900;
  color: #c0392b;
}

p {
  margin: 0 0 1.25rem;
  font-size: 1.2rem;
  color: #1d3b8f;
}

.link {
  color: #c0392b;
  font-weight: 700;
}
</style>
