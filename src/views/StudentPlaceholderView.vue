<template>
  <!-- Used by Lessons, Play and Grade Book until they are designed. Text comes from the router. -->
  <PageLayout>
    <div class="card">
      <h1 class="card-title">
        {{ route.meta.title }}
      </h1>
      <p class="text">
        {{ route.meta.text }}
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
import { useRoute } from 'vue-router'
import PageLayout from '@/components/PageLayout.vue'

const route = useRoute()
</script>

<style scoped>
/* Box and button styles come from src/styles/forms.css */

.card {
  padding-bottom: 1.75rem;
}

.text {
  margin: 0 0 1.5rem;
  text-align: center;
  font-size: 1.2rem;
  color: #1d3b8f;
}

.back {
  text-align: center;
  text-decoration: none;
}
</style>
