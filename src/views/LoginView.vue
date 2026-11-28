<template>
  <PageLayout>
    <h1 class="heading">
      Who is logging in?
    </h1>
    <div class="choices">
      <RouterLink
        to="/students"
        class="choice"
      >
        Student
      </RouterLink>
      <RouterLink
        to="/teachers"
        class="choice"
      >
        Teacher
      </RouterLink>
      <RouterLink
        to="/parents"
        class="choice"
      >
        Parent
      </RouterLink>
    </div>
  </PageLayout>
</template>

<script setup>
import PageLayout from '@/components/PageLayout.vue'
</script>

<style scoped>
.heading {
  margin: 0;
  text-align: center;
  font-family: ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif;
  font-size: clamp(2.2rem, 6vw, 4rem);
  font-weight: 900;
  color: #ffffff;
  text-shadow: 0 4px 0 #1f5fa8, 0 10px 20px rgba(0, 0, 0, 0.2);
}

.choices {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem;
}

.choice {
  min-width: 9rem;
  padding: 1.25rem 2rem;
  border-radius: 20px;
  background: #ffffff;
  color: #c0392b;
  font-size: 1.4rem;
  font-weight: 800;
  text-align: center;
  text-decoration: none;
  box-shadow: 0 6px 0 #1f5fa8;
  transition: transform 0.15s;
}

.choice:hover {
  transform: translateY(-3px);
}

.choice:focus-visible {
  outline: 3px solid #1d3b8f;
  outline-offset: 3px;
}
</style>
