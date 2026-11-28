<template>
  <div class="page">
    <h1>Who is logging in?</h1>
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
  gap: 2rem;
  padding: 2rem;
  box-sizing: border-box;
  background: linear-gradient(#3a9ff0, #bfe6ff);
}

h1 {
  margin: 0;
  color: #ffffff;
  font-size: clamp(2rem, 5vw, 3rem);
  text-shadow: 0 3px 0 #1f5fa8;
  text-align: center;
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
  border-radius: 16px;
  background: #ffffff;
  color: #c0392b;
  font-size: 1.3rem;
  font-weight: 700;
  text-align: center;
  text-decoration: none;
  box-shadow: 0 6px 0 #1f5fa8;
  transition: transform 0.15s;
}

.choice:hover {
  transform: translateY(-3px);
}

.back-link {
  color: #ffffff;
}
</style>
