import { createRouter, createWebHistory } from 'vue-router'

// Import your components
import HomeView from '../views/HomeView.vue'
import StudentsView from '../views/StudentsView.vue'
import ParentsView from '../views/ParentsView.vue'
import TeachersView from '../views/TeachersView.vue'
import LoginView from '../views/LoginView.vue'
import SignUpView from '../views/SignUpView.vue'
import StudentSignUpView from '../views/StudentSignUpView.vue'
// Define your routes
const routes = [
  {
    path: '/',
    name: 'HomeView',
    component: HomeView
  },
  {
    path: '/login',
    name: 'LoginView',
    component: LoginView
  },
  {
    path: '/signup',
    name: 'SignUpView',
    component: SignUpView
  },
  {
    path: '/signup/student',
    name: 'StudentSignUpView',
    component: StudentSignUpView
  },
  {
    path: '/students',
    name: 'StudentsView',
    component: StudentsView,
    // Alternatively, use lazy loading:
    // component: () => import('../views/About.vue')
  },
  {
    path: '/teachers',
    name: 'TeachersView',
    component: TeachersView,
  },
  {
    path: '/parents',
    name: 'ParentsView',
    component: ParentsView
  },
  {
    // Any unknown URL goes back to the home page
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

// Create router instance
const router = createRouter({
  history: createWebHistory(),
  routes
})

// Optional: Add navigation guards
// router.beforeEach((to, from, next) => {
//   // Example: Check if route requires authentication
//   if (to.meta.requiresAuth && !isAuthenticated()) {
//     next('/login')
//   } else {
//     next()
//   }
// })

export default router
