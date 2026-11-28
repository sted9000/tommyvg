<template>
  <div class="page">
    <h1>Sign Up</h1>
    <p>Signing up is coming soon!</p>
    <RouterLink
      to="/"
      class="back-link"
    >
      Back to home
    </RouterLink>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 2rem;
  box-sizing: border-box;
  background: linear-gradient(#3a9ff0, #bfe6ff);
  color: #ffffff;
  text-align: center;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 5vw, 3rem);
  text-shadow: 0 3px 0 #1f5fa8;
}

p {
  margin: 0;
  font-size: 1.3rem;
  color: #1d3b8f;
}

.back-link {
  color: #1d3b8f;
}
</style>
