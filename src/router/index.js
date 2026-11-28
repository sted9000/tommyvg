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
import ProfileView from '../views/ProfileView.vue'
import StudentPlaceholderView from '../views/StudentPlaceholderView.vue'
import { GAMES } from '../games'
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
  // Pages opened from the student home page
  {
    path: '/profile',
    name: 'ProfileView',
    component: ProfileView,
    meta: { requiresAuth: true }
  },
  {
    path: '/lessons',
    name: 'LessonsView',
    component: StudentPlaceholderView,
    meta: { requiresAuth: true, title: 'Lessons', text: 'Your lessons will be here soon!' }
  },
  {
    // Free time: the playground from Tommy's drawing, and its games
    path: '/play',
    name: 'PlayView',
    component: () => import('../views/PlayView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/play/:game',
    name: 'GameView',
    component: () => import('../views/GameView.vue'),
    meta: { requiresAuth: true },
    beforeEnter: (to) => (Object.hasOwn(GAMES, to.params.game) ? true : '/play')
  },
  {
    path: '/gradebook',
    name: 'GradebookView',
    component: StudentPlaceholderView,
    meta: { requiresAuth: true, title: 'Grade Book', text: 'Your grades will show up here soon!' }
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
