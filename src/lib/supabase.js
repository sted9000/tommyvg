import { createClient } from '@supabase/supabase-js'

// These come from .env.local on your computer and from the Vercel project settings online.
// The publishable key is safe to put in the website: the database's security rules decide what it can do.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isConfigured = Boolean(url && key)

const REMEMBER_KEY = 'schooltime-remember-me'

// "Remember Me": when checked, stay logged in after the browser closes (localStorage).
// When not checked, the login only lasts until the browser is closed (sessionStorage).
export function setRememberMe(remember) {
  if (remember) localStorage.setItem(REMEMBER_KEY, '1')
  else localStorage.removeItem(REMEMBER_KEY)
}

const rememberMeStorage = {
  getItem: (k) => localStorage.getItem(k) ?? sessionStorage.getItem(k),
  setItem: (k, v) => {
    const remember = localStorage.getItem(REMEMBER_KEY) === '1'
    ;(remember ? localStorage : sessionStorage).setItem(k, v)
    ;(remember ? sessionStorage : localStorage).removeItem(k)
  },
  removeItem: (k) => {
    localStorage.removeItem(k)
    sessionStorage.removeItem(k)
  }
}

export const supabase = isConfigured
  ? createClient(url, key, {
    auth: {
      storage: rememberMeStorage,
      persistSession: true,
      autoRefreshToken: true
    }
  })
  : null

// A separate connection used when a teacher creates a student's account.
// It keeps nothing saved, so the teacher stays logged in as themselves.
// Made once and reused, so Supabase does not warn about duplicate connections.
let addStudentClient = null
export function getAddStudentClient() {
  addStudentClient ??= createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: 'schooltime-add-student'
    }
  })
  return addStudentClient
}
