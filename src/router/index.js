import { createRouter, createWebHistory } from 'vue-router'
import { auth, initAuth } from '../lib/auth'

// Import your components
import HomeView from '../views/HomeView.vue'
import StudentsView from '../views/StudentsView.vue'
import ParentsView from '../views/ParentsView.vue'
import TeachersView from '../views/TeachersView.vue'
import LoginView from '../views/LoginView.vue'
import SignUpView from '../views/SignUpView.vue'
import StudentSignUpView from '../views/StudentSignUpView.vue'
import TeacherSignUpView from '../views/TeacherSignUpView.vue'
import DashboardView from '../views/DashboardView.vue'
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
    path: '/signup/teacher',
    name: 'TeacherSignUpView',
    component: TeacherSignUpView
  },
  {
    // The page you see after logging in. Only for logged-in users.
    path: '/dashboard',
    name: 'DashboardView',
    component: DashboardView,
    meta: { requiresAuth: true }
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

// Pages marked requiresAuth send logged-out visitors to the Login page
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return true
  await initAuth()
  return auth.session ? true : '/login'
})

export default router
