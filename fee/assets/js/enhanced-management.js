import { DataTable } from "./components/DataTable.js"
import { validateField, showNotification, debounce } from "./utils/helpers.js"
import { STORAGE_KEYS, MESSAGES } from "./utils/constants.js"

class ManagementSystem {
  constructor() {
    this.currentUser = this.getCurrentUser()
    this.dataTable = null
    this.init()
  }

  init() {
    this.initializeDataTable()
    this.bindFormEvents()
    this.bindSearchEvents()
    this.loadData()
  }

  getCurrentUser() {
    const userData = localStorage.getItem(STORAGE_KEYS.USER)
    return userData ? JSON.parse(userData) : null
  }

  initializeDataTable() {
    const tableContainer = document.querySelector(".admin-table")?.parentElement
    if (!tableContainer) return

    const pageType = this.getPageType()
    const config = this.getTableConfig(pageType)

    this.dataTable = new DataTable(tableContainer.id || "table-container", config)
  }

  getPageType() {
    const path = window.location.pathname
    if (path.includes("users")) return "users"
    if (path.includes("quizzes")) return "quizzes"
    if (path.includes("questions")) return "questions"
    if (path.includes("roles")) return "roles"
    return "users"
  }

  getTableConfig(type) {
    const configs = {
      users: {
        columns: [
          { key: "firstName", title: "First Name" },
          { key: "lastName", title: "Last Name" },
          { key: "email", title: "Email" },
          { key: "username", title: "User Name" },
          { key: "phone", title: "Phone Number" },
          { key: "status", title: "Status" },
        ],
        actions: [
          {
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>',
            handler: "editUser",
            class: "",
          },
          {
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>',
            handler: "deleteUser",
            class: "icon-button--danger",
          },
        ],
      },
      // Add other configs for quizzes, questions, roles...
    }
    return configs[type] || configs.users
  }

  bindFormEvents() {
    // Enhanced form validation with real-time feedback
    const forms = document.querySelectorAll(".admin-form")
    forms.forEach((form) => {
      const inputs = form.querySelectorAll("input, select, textarea")
      inputs.forEach((input) => {
        input.addEventListener("blur", (e) => this.validateInput(e.target))
        input.addEventListener(
          "input",
          debounce((e) => this.validateInput(e.target), 300),
        )
      })

      form.addEventListener("submit", (e) => this.handleFormSubmit(e))
    })
  }

  validateInput(input) {
    const value = input.value.trim()
    const fieldType =
      input.type === "email"
        ? "email"
        : input.type === "tel"
          ? "phone"
          : input.type === "password"
            ? "password"
            : "text"

    let error = null

    if (input.hasAttribute("required") && !value) {
      error = MESSAGES.ERROR.REQUIRED_FIELD
    } else if (value && fieldType !== "text") {
      const confirmInput =
        fieldType === "password" ? document.querySelector('input[type="password"]:not(#' + input.id + ")") : null
      const confirmValue = confirmInput ? confirmInput.value : null

      error = validateField(fieldType, value, confirmValue)
    }

    this.showFieldError(input, error)
    return !error
  }

  showFieldError(input, error) {
    const formGroup = input.closest(".form-group")
    let errorElement = formGroup.querySelector(".field-error")

    if (error) {
      if (!errorElement) {
        errorElement = document.createElement("span")
        errorElement.className = "field-error"
        formGroup.appendChild(errorElement)
      }
      errorElement.textContent = error
      input.classList.add("error")
    } else {
      if (errorElement) {
        errorElement.remove()
      }
      input.classList.remove("error")
    }
  }

  handleFormSubmit(e) {
    e.preventDefault()
    const form = e.target
    const formData = new FormData(form)
    const data = Object.fromEntries(formData.entries())

    // Validate all fields
    const inputs = form.querySelectorAll("input[required], select[required], textarea[required]")
    let isValid = true

    inputs.forEach((input) => {
      if (!this.validateInput(input)) {
        isValid = false
      }
    })

    if (isValid) {
      this.saveData(data)
      form.reset()
      showNotification(MESSAGES.SUCCESS.USER_CREATED)
    }
  }

  bindSearchEvents() {
    const searchInput = document.querySelector('#search-name, input[placeholder*="search"]')
    if (searchInput && this.dataTable) {
      searchInput.addEventListener(
        "input",
        debounce((e) => {
          this.dataTable.search(e.target.value)
        }, 300),
      )
    }
  }

  loadData() {
    // Load sample data or from API
    const sampleData = this.getSampleData()
    if (this.dataTable) {
      this.dataTable.setData(sampleData)
    }
  }

  getSampleData() {
    return [
      {
        id: 1,
        firstName: "Admin",
        lastName: "User",
        email: "admin@domain.com",
        username: "admin",
        phone: "+84987654321",
        status: "Active",
      },
      {
        id: 2,
        firstName: "Editor",
        lastName: "User",
        email: "editor@domain.com",
        username: "editor",
        phone: "+84987654322",
        status: "Active",
      },
    ]
  }

  saveData(data) {
    // Save to localStorage or send to API
    console.log("Saving data:", data)
  }
}

// Global functions for table actions
window.editUser = (id) => {
  console.log("Edit user:", id)
  showNotification("Edit functionality will be implemented")
}

window.deleteUser = (id) => {
  if (confirm("Are you sure you want to delete this user?")) {
    console.log("Delete user:", id)
    showNotification("User deleted successfully")
  }
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  if (document.body.classList.contains("page-admin")) {
    new ManagementSystem()
  }
})
