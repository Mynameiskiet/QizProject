// Form Validation Utilities
class FormValidator {
  constructor() {
    this.rules = {
      required: (value) => value.trim() !== "",
      email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      minLength: (value, min) => value.length >= min,
      maxLength: (value, max) => value.length <= max,
      phone: (value) => /^[+]?[0-9\s\-$$$$]{10,}$/.test(value),
      password: (value) => value.length >= 6,
      match: (value, matchValue) => value === matchValue,
    }
    this.authManager = {
      login: (username, password) => {
        // Simulated login logic
        return { success: true, message: "Login successful" }
      },
      register: (data) => {
        // Simulated register logic
        return { success: true, user: { username: data.username }, message: "Registration successful" }
      },
      setCurrentUser: (user) => {
        // Simulated set current user logic
        console.log("Current user set:", user)
      },
    }
  }

  validateField(field, rules) {
    const value = field.value
    const errors = []

    for (const rule of rules) {
      const [ruleName, ...params] = rule.split(":")

      if (ruleName === "required" && !this.rules.required(value)) {
        errors.push("This field is required")
      } else if (ruleName === "email" && value && !this.rules.email(value)) {
        errors.push("Please enter a valid email address")
      } else if (ruleName === "minLength" && value && !this.rules.minLength(value, Number.parseInt(params[0]))) {
        errors.push(`Minimum length is ${params[0]} characters`)
      } else if (ruleName === "phone" && value && !this.rules.phone(value)) {
        errors.push("Please enter a valid phone number")
      } else if (ruleName === "password" && value && !this.rules.password(value)) {
        errors.push("Password must be at least 6 characters")
      } else if (ruleName === "match" && value) {
        const matchField = document.querySelector(`[name="${params[0]}"]`)
        if (matchField && !this.rules.match(value, matchField.value)) {
          errors.push("Passwords do not match")
        }
      }
    }

    return errors
  }

  showFieldErrors(field, errors) {
    const errorContainer = field.parentNode.querySelector(".field-errors")

    if (errors.length > 0) {
      field.classList.add("error")
      if (errorContainer) {
        errorContainer.innerHTML = errors.map((error) => `<span class="error-message">${error}</span>`).join("")
        errorContainer.style.display = "block"
      }
    } else {
      field.classList.remove("error")
      if (errorContainer) {
        errorContainer.style.display = "none"
      }
    }
  }

  validateForm(form) {
    const fields = form.querySelectorAll("[data-validate]")
    let isValid = true

    fields.forEach((field) => {
      const rules = field.dataset.validate.split("|")
      const errors = this.validateField(field, rules)
      this.showFieldErrors(field, errors)

      if (errors.length > 0) {
        isValid = false
      }
    })

    return isValid
  }

  init(formSelector) {
    const forms = document.querySelectorAll(formSelector)

    forms.forEach((form) => {
      // Add error containers
      const fields = form.querySelectorAll("[data-validate]")
      fields.forEach((field) => {
        if (!field.parentNode.querySelector(".field-errors")) {
          const errorDiv = document.createElement("div")
          errorDiv.className = "field-errors"
          errorDiv.style.display = "none"
          field.parentNode.appendChild(errorDiv)
        }

        // Real-time validation
        field.addEventListener("blur", () => {
          const rules = field.dataset.validate.split("|")
          const errors = this.validateField(field, rules)
          this.showFieldErrors(field, errors)
        })
      })

      // Form submission validation
      form.addEventListener("submit", (e) => {
        e.preventDefault()
        if (this.validateForm(form)) {
          // Form is valid, proceed with submission
          this.handleFormSubmit(form)
        }
      })
    })
  }

  handleFormSubmit(form) {
    const formData = new FormData(form)
    const data = Object.fromEntries(formData.entries())

    // Handle different form types
    if (form.id === "loginForm") {
      this.handleLogin(data)
    } else if (form.id === "registerForm") {
      this.handleRegister(data)
    } else if (form.id === "contactForm") {
      this.handleContact(data)
    }
  }

  handleLogin(data) {
    const result = this.authManager.login(data.username, data.password)

    if (result.success) {
      window.location.href = "home.html"
    } else {
      this.showFormMessage("loginForm", result.message, "error")
    }
  }

  handleRegister(data) {
    const result = this.authManager.register(data)

    if (result.success) {
      this.authManager.setCurrentUser(result.user)
      window.location.href = "home.html"
    } else {
      this.showFormMessage("registerForm", result.message, "error")
    }
  }

  handleContact(data) {
    // Simulate sending message
    console.log("Contact form submitted:", data)
    this.showFormMessage("contactForm", "Message sent successfully!", "success")
    document.getElementById("contactForm").reset()
  }

  showFormMessage(formId, message, type) {
    const form = document.getElementById(formId)
    let messageDiv = form.querySelector(".form-message")

    if (!messageDiv) {
      messageDiv = document.createElement("div")
      messageDiv.className = "form-message"
      form.insertBefore(messageDiv, form.firstChild)
    }

    messageDiv.className = `form-message ${type}`
    messageDiv.textContent = message
    messageDiv.style.display = "block"

    // Hide message after 5 seconds
    setTimeout(() => {
      messageDiv.style.display = "none"
    }, 5000)
  }
}

// Initialize form validator
const formValidator = new FormValidator()
