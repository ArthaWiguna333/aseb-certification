import './toast.css'

// A pretend cart confirmation. There's no real cart, so this only shows that the press worked.
// The element exists from page load so screen readers announce each new message (role="status")
const toast = document.createElement('div')
toast.className = 'toast'
toast.setAttribute('role', 'status')
document.body.append(toast)

let hideTimer

export function showToast(message) {
  toast.textContent = message
  toast.classList.add('toast--visible')

  // Pressing again restarts the timer, so the newest message stays up for the full 3 seconds
  clearTimeout(hideTimer)
  hideTimer = setTimeout(() => toast.classList.remove('toast--visible'), 3000)
}
