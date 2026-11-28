<template>
  <!-- Tommy's design: the boxes appear in this order -->
  <SignUpForm
    role="teacher"
    title="Teacher Sign Up"
    login-link="/teachers"
    :fields="[
      { key: 'firstName', label: 'First Name' },
      { key: 'lastName', label: 'Last Name' },
      { key: 'grade', label: 'Grade', placeholder: 'Pick the grade you teach' },
      { key: 'username', label: 'Create a Username' },
      { key: 'password', label: 'Create a Password' },
      { key: 'usernameAgain', label: 'Verify Your Username', placeholder: 'Type your username again' },
      { key: 'passwordAgain', label: 'Verify Your Password', placeholder: 'Type your password again' }
    ]"
  />
</template>

<script setup>
import SignUpForm from '@/components/SignUpForm.vue'
</script>
