import { VALIDATION_RULES, MESSAGES } from "./constants.js"

export const validateField = (field, value, confirmValue = null) => {
  if (!value || value.trim() === "") {
    return MESSAGES.ERROR.REQUIRED_FIELD
  }

  switch (field) {
    case "email":
      return VALIDATION_RULES.EMAIL.test(value) ? null : MESSAGES.ERROR.INVALID_EMAIL
    case "phone":
      return VALIDATION_RULES.PHONE.test(value) ? null : MESSAGES.ERROR.INVALID_PHONE
    case "password":
      if (value.length < VALIDATION_RULES.PASSWORD.MIN_LENGTH) {
        return MESSAGES.ERROR.WEAK_PASSWORD
      }
      return VALIDATION_RULES.PASSWORD.PATTERN.test(value) ? null : MESSAGES.ERROR.WEAK_PASSWORD
    case "confirmPassword":
      return value === confirmValue ? null : MESSAGES.ERROR.PASSWORD_MISMATCH
    default:
      return null
  }
}

export const showNotification = (message, type = "success") => {
  const notification = document.createElement("div")
  notification.className = `notification notification--${type}`
  notification.innerHTML = `
        <div class="notification__content">
            <span class="notification__message">${message}</span>
            <button class="notification__close" onclick="this.parentElement.parentElement.remove()">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
            </button>
        </div>
    `

  document.body.appendChild(notification)

  // Auto remove after 5 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.remove()
    }
  }, 5000)
}

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString("vi-VN")
}

export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}
