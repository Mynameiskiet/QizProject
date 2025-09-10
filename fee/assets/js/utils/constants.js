export const API_ENDPOINTS = {
  USERS: "/api/users",
  QUIZZES: "/api/quizzes",
  QUESTIONS: "/api/questions",
  ROLES: "/api/roles",
  AUTH: "/api/auth",
}

export const STORAGE_KEYS = {
  USER: "quiz_app_user",
  TOKEN: "quiz_app_token",
  THEME: "quiz_app_theme",
}

export const VALIDATION_RULES = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^(\+84|0)[0-9]{9,10}$/,
  PASSWORD: {
    MIN_LENGTH: 6,
    PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
  },
}

export const MESSAGES = {
  SUCCESS: {
    USER_CREATED: "User created successfully",
    USER_UPDATED: "User updated successfully",
    USER_DELETED: "User deleted successfully",
  },
  ERROR: {
    REQUIRED_FIELD: "This field is required",
    INVALID_EMAIL: "Please enter a valid email address",
    INVALID_PHONE: "Please enter a valid phone number",
    PASSWORD_MISMATCH: "Passwords do not match",
    WEAK_PASSWORD: "Password must contain at least 6 characters with uppercase, lowercase and number",
  },
}
