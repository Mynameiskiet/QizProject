// Chờ cho toàn bộ nội dung trang web được tải xong rồi mới chạy code JS
document.addEventListener("DOMContentLoaded", () => {
  // Authentication Management
  const AuthManager = {
    // Check if user is logged in
    isLoggedIn() {
      return localStorage.getItem("isLoggedIn") === "true"
    },

    // Login user
    login(username, password) {
      // Simple validation - in real app, this would be server-side
      const users = JSON.parse(localStorage.getItem("users") || "[]")
      const user = users.find((u) => u.username === username && u.password === password)

      if (user) {
        localStorage.setItem("isLoggedIn", "true")
        localStorage.setItem("currentUser", JSON.stringify(user))
        return { success: true, user }
      }
      return { success: false, message: "Invalid credentials" }
    },

    // Register new user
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
    },

    // Logout user
    logout() {
      localStorage.removeItem("isLoggedIn")
      localStorage.removeItem("currentUser")
      window.location.href = "home.html"
    },

    // Get current user
    getCurrentUser() {
      return JSON.parse(localStorage.getItem("currentUser") || "null")
    },
  }

  const FormValidator = {
    // Validate email format
    isValidEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(email)
    },

    // Validate password strength
    isValidPassword(password) {
      return password.length >= 6
    },

    // Validate phone number
    isValidPhone(phone) {
      const phoneRegex = /^[0-9+\-\s()]{10,}$/
      return phoneRegex.test(phone)
    },

    // Show error message
    showError(input, message) {
      const errorDiv = input.parentNode.querySelector(".error-message")
      if (errorDiv) {
        errorDiv.textContent = message
        errorDiv.style.display = "block"
      } else {
        const error = document.createElement("div")
        error.className = "error-message"
        error.style.color = "#e74c3c"
        error.style.fontSize = "12px"
        error.style.marginTop = "5px"
        error.textContent = message
        input.parentNode.appendChild(error)
      }
      input.style.borderColor = "#e74c3c"
    },

    // Clear error message
    clearError(input) {
      const errorDiv = input.parentNode.querySelector(".error-message")
      if (errorDiv) {
        errorDiv.style.display = "none"
      }
      input.style.borderColor = "#ddd"
    },
  }

  const ManagementSystem = {
    // Initialize data tables
    initDataTable(tableId, data, columns) {
      const table = document.getElementById(tableId)
      if (!table) return

      const tbody = table.querySelector("tbody")
      if (!tbody) return

      tbody.innerHTML = ""
      data.forEach((item, index) => {
        const row = document.createElement("tr")
        row.innerHTML = columns
          .map((col) => {
            if (col.render) {
              return `<td>${col.render(item, index)}</td>`
            }
            return `<td>${item[col.key] || ""}</td>`
          })
          .join("")
        tbody.appendChild(row)
      })
    },

    // Handle search functionality
    setupSearch(searchInputId, tableId, data, searchFields) {
      const searchInput = document.getElementById(searchInputId)
      if (!searchInput) return

      searchInput.addEventListener("input", (e) => {
        const searchTerm = e.target.value.toLowerCase()
        const filteredData = data.filter((item) =>
          searchFields.some((field) => item[field] && item[field].toString().toLowerCase().includes(searchTerm)),
        )
        this.updateTable(tableId, filteredData)
      })
    },

    // Handle pagination
    setupPagination(data, itemsPerPage = 10) {
      const totalPages = Math.ceil(data.length / itemsPerPage)
      let currentPage = 1

      return {
        getCurrentPageData() {
          const start = (currentPage - 1) * itemsPerPage
          const end = start + itemsPerPage
          return data.slice(start, end)
        },

        goToPage(page) {
          if (page >= 1 && page <= totalPages) {
            currentPage = page
            return this.getCurrentPageData()
          }
          return null
        },

        getTotalPages() {
          return totalPages
        },

        getCurrentPage() {
          return currentPage
        },
      }
    },
  }

  const currentPage = window.location.pathname.split("/").pop()

  // Home page functionality
  if (currentPage === "home.html" || currentPage === "") {
    const guestView = document.getElementById("guest-view")
    const userView = document.getElementById("user-view")

    if (AuthManager.isLoggedIn()) {
      if (guestView) guestView.style.display = "none"
      if (userView) userView.style.display = "flex"

      // Display user info
      const currentUser = AuthManager.getCurrentUser()
      const userNameElement = document.querySelector(".user-name")
      if (userNameElement && currentUser) {
        userNameElement.textContent = currentUser.firstName || currentUser.username
      }
    } else {
      if (guestView) guestView.style.display = "flex"
      if (userView) userView.style.display = "none"
    }
  }

  // Login page functionality
  if (currentPage === "login.html") {
    const loginForm = document.querySelector("form")
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault()

        const username = document.querySelector('input[placeholder*="username"]').value
        const password = document.querySelector('input[type="password"]').value

        const result = AuthManager.login(username, password)
        if (result.success) {
          window.location.href = "home.html"
        } else {
          alert(result.message)
        }
      })
    }
  }

  // Register page functionality
  if (currentPage === "register.html") {
    const registerForm = document.querySelector("form")
    if (registerForm) {
      // Add real-time validation
      const inputs = registerForm.querySelectorAll("input")
      inputs.forEach((input) => {
        input.addEventListener("blur", () => {
          validateField(input)
        })
      })

      registerForm.addEventListener("submit", (e) => {
        e.preventDefault()

        const formData = new FormData(registerForm)
        const userData = {
          firstName: formData.get("firstName") || document.querySelector('input[placeholder*="first name"]').value,
          lastName: formData.get("lastName") || document.querySelector('input[placeholder*="last name"]').value,
          email: formData.get("email") || document.querySelector('input[placeholder*="email"]').value,
          username: formData.get("username") || document.querySelector('input[placeholder*="username"]').value,
          phone: formData.get("phone") || document.querySelector('input[placeholder*="phone"]').value,
          password: formData.get("password") || document.querySelector('input[placeholder*="password"]').value,
        }

        // Validate all fields
        let isValid = true
        inputs.forEach((input) => {
          if (!validateField(input)) {
            isValid = false
          }
        })

        if (isValid) {
          const result = AuthManager.register(userData)
          if (result.success) {
            alert("Registration successful! Please login.")
            window.location.href = "login.html"
          } else {
            alert(result.message)
          }
        }
      })
    }

    function validateField(input) {
      const value = input.value.trim()
      const placeholder = input.placeholder.toLowerCase()

      FormValidator.clearError(input)

      if (!value) {
        FormValidator.showError(input, "This field is required")
        return false
      }

      if (placeholder.includes("email") && !FormValidator.isValidEmail(value)) {
        FormValidator.showError(input, "Please enter a valid email")
        return false
      }

      if (placeholder.includes("password") && !FormValidator.isValidPassword(value)) {
        FormValidator.showError(input, "Password must be at least 6 characters")
        return false
      }

      if (placeholder.includes("phone") && !FormValidator.isValidPhone(value)) {
        FormValidator.showError(input, "Please enter a valid phone number")
        return false
      }

      return true
    }
  }

  // Contact page functionality
  if (currentPage === "contact.html") {
    const contactForm = document.querySelector("form")
    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault()

        const name = document.querySelector('input[placeholder*="name"]').value
        const email = document.querySelector('input[placeholder*="email"]').value
        const message = document.querySelector("textarea").value

        if (name && email && message && FormValidator.isValidEmail(email)) {
          // Simulate sending message
          alert("Thank you for your message! We will get back to you soon.")
          contactForm.reset()
        } else {
          alert("Please fill in all fields with valid information.")
        }
      })
    }
  }

  // Management pages functionality
  if (currentPage.includes("management-")) {
    // Check if user is logged in and has admin access
    if (!AuthManager.isLoggedIn()) {
      window.location.href = "login.html"
      return
    }

    // Initialize sample data for demonstration
    initializeManagementData()

    // Setup logout functionality
    const logoutBtn = document.querySelector(".logout-btn")
    if (logoutBtn) {
      logoutBtn.addEventListener("click", (e) => {
        e.preventDefault()
        AuthManager.logout()
      })
    }
  }

  function initializeManagementData() {
    // Sample data for management pages
    const sampleUsers = [
      {
        id: 1,
        firstName: "Admin",
        lastName: "User",
        email: "admin@domain.com",
        username: "admin",
        phone: "+84987654321",
        status: "Yes",
      },
      {
        id: 2,
        firstName: "Editor",
        lastName: "User",
        email: "editor@domain.com",
        username: "editor",
        phone: "+84987654321",
        status: "Yes",
      },
    ]

    const sampleQuizzes = [
      {
        id: 1,
        title: "Capitals of Country",
        description: "Test your knowledge of country capitals",
        duration: "15m",
        questions: 7,
        status: "Yes",
      },
      {
        id: 2,
        title: "Inventors and Inventions",
        description: "Test your knowledge of inventors and their inventions",
        duration: "20m",
        questions: 10,
        status: "Yes",
      },
    ]

    // Store sample data
    if (!localStorage.getItem("users")) {
      localStorage.setItem("users", JSON.stringify(sampleUsers))
    }
    if (!localStorage.getItem("quizzes")) {
      localStorage.setItem("quizzes", JSON.stringify(sampleQuizzes))
    }
  }

  console.log("Enhanced JavaScript loaded successfully for page:", currentPage)
})
