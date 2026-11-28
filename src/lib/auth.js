import { reactive } from 'vue'
import { supabase, isConfigured, setRememberMe } from './supabase'

// Supabase logins need an email address, but kids sign up with a username.
// So each username is turned into a made-up email address that only this app uses.
// No emails are ever sent to it.
const EMAIL_DOMAIN = 'users.schooltime.app'
const usernameToEmail = (username) => `${username.toLowerCase()}@${EMAIL_DOMAIN}`

export const USERNAME_RULE = /^[a-z0-9_]{3,20}$/

// Must match the list in the database (supabase/migrations)
export const GRADES = [
  'Kindergarten',
  '1st Grade', '2nd Grade', '3rd Grade', '4th Grade', '5th Grade', '6th Grade',
  '7th Grade', '8th Grade', '9th Grade', '10th Grade', '11th Grade', '12th Grade',
  'College'
]
export const MIN_PASSWORD_LENGTH = 6

// Shared login state for the whole app
export const auth = reactive({
  ready: false, // true once we know whether someone is logged in
  session: null,
  profile: null
})

const NOT_SET_UP = 'Accounts are not set up yet. Check back soon!'

async function loadProfile() {
  if (!auth.session) {
    auth.profile = null
    return
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('role, username, first_name, last_name, grade')
    .eq('id', auth.session.user.id)
    .single()
  auth.profile = error ? null : data
}

let readyPromise = null

// Call once when the app starts. Resolves when the login state is known.
export function initAuth() {
  if (readyPromise) return readyPromise
  readyPromise = (async () => {
    if (!isConfigured) {
      auth.ready = true
      return
    }
    const { data } = await supabase.auth.getSession()
    auth.session = data.session
    await loadProfile()
    auth.ready = true
    supabase.auth.onAuthStateChange((_event, session) => {
      auth.session = session
      // Load the profile outside the callback, as Supabase recommends
      setTimeout(loadProfile, 0)
    })
  })()
  return readyPromise
}

// role is 'student' or 'teacher'. Returns an error message to show, or null when it worked.
export async function signUp({ role, firstName, lastName, grade, username, password }) {
  if (!isConfigured) return NOT_SET_UP
  setRememberMe(false)
  const { data, error } = await supabase.auth.signUp({
    email: usernameToEmail(username),
    password,
    options: {
      data: {
        role,
        username: username.toLowerCase(),
        first_name: firstName,
        last_name: lastName,
        grade
      }
    }
  })
  if (error) {
    if (error.code === 'user_already_exists') return 'That username is already taken. Try another one.'
    if (error.code === 'weak_password') return `Your password needs at least ${MIN_PASSWORD_LENGTH} characters.`
    return 'Something went wrong. Please try again.'
  }
  auth.session = data.session
  await loadProfile()
  return null
}

// role is 'student', 'teacher' or 'parent'. Returns an error message, or null when it worked.
export async function logIn({ username, password, remember, role }) {
  if (!isConfigured) return NOT_SET_UP
  setRememberMe(remember)
  const { data, error } = await supabase.auth.signInWithPassword({
    email: usernameToEmail(username.trim()),
    password
  })
  if (error) return 'That username or password is not right. Try again.'
  auth.session = data.session
  await loadProfile()
  if (auth.profile && auth.profile.role !== role) {
    const actual = auth.profile.role
    await logOut()
    return `This is a ${actual} account. Use the ${actual[0].toUpperCase() + actual.slice(1)} login instead.`
  }
  return null
}

export async function logOut() {
  if (!isConfigured) return
  await supabase.auth.signOut()
  auth.session = null
  auth.profile = null
}
