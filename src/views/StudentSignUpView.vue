<template>
  <!-- Tommy's design: the boxes appear in this order -->
  <SignUpForm
    role="student"
    title="Student Signup"
    login-link="/students"
    :fields="[
      { key: 'firstName', label: 'First Name' },
      { key: 'lastName', label: 'Last Name' },
      { key: 'grade', label: 'Grade', placeholder: 'Pick your grade' },
      { key: 'username', label: 'Make a Username' },
      { key: 'usernameAgain', label: 'Verify It', placeholder: 'Type your username again' },
      { key: 'password', label: 'Make a Password' },
      { key: 'passwordAgain', label: 'Verify It', placeholder: 'Type your password again' }
    ]"
  />
</template>

<script setup>
import SignUpForm from '@/components/SignUpForm.vue'
</script>
