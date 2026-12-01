import './fake-auth.css'
import { aa } from './insights.js'

// A pretend sign-in, to see how Algolia handles signed-in users. There's no password: signing in
// only remembers a made-up user ID in localStorage, so it survives moving between pages
const STORAGE_KEY = 'demo-signed-in-user'
const DEMO_USER = 'demo-user-1'

function readUser() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // storage blocked (some private windows), so nobody is signed in
  }
}

export const signedInUser = readUser()

// Step 5: search-insights forgets the authenticated token on every page load, so we set it again
// each time. From then on, every event carries authenticatedUserToken (this person) as well as the
// anonymous userToken (this browser). Use an internal user ID here, never an email address or name
if (signedInUser) {
  aa('setAuthenticatedUserToken', signedInUser)
}

// Signing in or out reloads the page, like most real sign-ins. The reload also starts search-insights
// fresh, so signing out needs no aa call. A single-page app that doesn't reload would call
// aa('setAuthenticatedUserToken', undefined) on sign-out instead
function setUser(user) {
  try {
    if (user) localStorage.setItem(STORAGE_KEY, user)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage blocked: the sign-in can't be remembered
  }
  window.location.reload()
}

function code(text) {
  const element = document.createElement('code')
  element.textContent = text
  return element
}

// Shows who's signed in and which tokens the events on this page carry
export function renderAccountBar(container) {
  const userToken = aa('getUserToken')
  const status = document.createElement('p')
  status.className = 'account-bar__status'

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'account-bar__button'

  if (signedInUser) {
    status.append(
      `Signed in as ${signedInUser} · Events carry userToken `,
      code(userToken),
      ' and authenticatedUserToken ',
      code(signedInUser),
    )
    button.textContent = 'Sign out'
    button.addEventListener('click', () => setUser(null))
  } else {
    status.append('Signed out · Events carry userToken ', code(userToken), ' only')
    button.textContent = `Sign in as ${DEMO_USER}`
    button.addEventListener('click', () => setUser(DEMO_USER))
  }

  container.className = 'account-bar'
  container.replaceChildren(status, button)
}
