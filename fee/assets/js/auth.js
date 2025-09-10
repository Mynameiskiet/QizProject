// Authentication Management
class AuthManager {
  constructor() {
    this.currentUser = this.getCurrentUser()
    this.init()
  }

  init() {
    this.updateUI()
    this.bindEvents()
  }

  getCurrentUser() {
    const userData = localStorage.getItem("currentUser")
    return userData ? JSON.parse(userData) : null
  }

  setCurrentUser(user) {
    this.currentUser = user
    localStorage.setItem("currentUser", JSON.stringify(user))
    this.updateUI()
  }

  login(username, password) {
    // Simulate API call - replace with real authentication
    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const user = users.find((u) => u.username === username && u.password === password)

    if (user) {
      this.setCurrentUser(user)
      return { success: true, user }
    }
    return { success: false, message: "Invalid credentials" }
  }

  register(userData) {
    const users = JSON.parse(localStorage.getItem("users") || "[]")

    // Check if username already exists
    if (users.find((u) => u.username === userData.username)) {
      return { success: false, message: "Username already exists" }
    }

    // Add new user
    const newUser = {
      id: Date.now(),
      ...userData,
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)
    localStorage.setItem("users", JSON.stringify(users))

    return { success: true, user: newUser }
  }

  logout() {
    this.currentUser = null
    localStorage.removeItem("currentUser")
    this.updateUI()
    window.location.href = "home.html"
  }

  updateUI() {
    const guestView = document.getElementById("guest-view")
    const userView = document.getElementById("user-view")

    if (guestView && userView) {
      if (this.currentUser) {
        guestView.style.display = "none"
        userView.style.display = "flex"

        // Update user info if elements exist
        const userAvatar = document.querySelector(".user-avatar")
        const userName = document.querySelector(".user-name")

        if (userAvatar) userAvatar.src = this.currentUser.avatar || "assets/images/avatar.png"
        if (userName) userName.textContent = this.currentUser.firstName || this.currentUser.username
      } else {
        guestView.style.display = "flex"
        userView.style.display = "none"
      }
    }
  }

  bindEvents() {
    // Logout button
    const logoutBtn = document.querySelector(".logout-btn")
    if (logoutBtn) {
      logoutBtn.addEventListener("click", (e) => {
        e.preventDefault()
        this.logout()
      })
    }
  }

  isAuthenticated() {
    return this.currentUser !== null
  }

  requireAuth() {
    if (!this.isAuthenticated()) {
      window.location.href = "login.html"
      return false
    }
    return true
  }
}

// Initialize auth manager
const authManager = new AuthManager()
