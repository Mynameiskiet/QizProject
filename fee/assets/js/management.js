// Management Pages Functionality
class ManagementSystem {
  constructor() {
    this.currentPage = 1
    this.itemsPerPage = 10
    this.authManager = new AuthManager() // Declare authManager
    this.init()
  }

  init() {
    // Check authentication for management pages
    if (!this.authManager.requireAuth()) return

    this.bindEvents()
    this.initializeCurrentPage()
  }

  initializeCurrentPage() {
    const path = window.location.pathname

    if (path.includes("management-users")) {
      this.initUserManagement()
    } else if (path.includes("management-quizzes")) {
      this.initQuizManagement()
    } else if (path.includes("management-questions")) {
      this.initQuestionManagement()
    } else if (path.includes("management-roles")) {
      this.initRoleManagement()
    }
  }

  bindEvents() {
    // Search functionality
    const searchInputs = document.querySelectorAll(".search-input")
    searchInputs.forEach((input) => {
      input.addEventListener("input", (e) => {
        this.handleSearch(e.target.value)
      })
    })

    // Clear button
    const clearBtns = document.querySelectorAll(".clear-btn")
    clearBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.clearSearch()
      })
    })

    // Pagination
    const paginationBtns = document.querySelectorAll(".pagination-btn")
    paginationBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const page = Number.parseInt(e.target.dataset.page)
        if (page) this.goToPage(page)
      })
    })

    // Items per page
    const itemsSelect = document.querySelector(".items-per-page")
    if (itemsSelect) {
      itemsSelect.addEventListener("change", (e) => {
        this.itemsPerPage = Number.parseInt(e.target.value)
        this.refreshTable()
      })
    }
  }

  handleSearch(query) {
    const rows = document.querySelectorAll(".data-table tbody tr")

    rows.forEach((row) => {
      const text = row.textContent.toLowerCase()
      const matches = text.includes(query.toLowerCase())
      row.style.display = matches ? "" : "none"
    })
  }

  clearSearch() {
    const searchInputs = document.querySelectorAll(".search-input")
    searchInputs.forEach((input) => (input.value = ""))

    const rows = document.querySelectorAll(".data-table tbody tr")
    rows.forEach((row) => (row.style.display = ""))
  }

  goToPage(page) {
    this.currentPage = page
    this.refreshTable()
    this.updatePagination()
  }

  refreshTable() {
    // This would typically fetch data from an API
    console.log(`Refreshing table - Page: ${this.currentPage}, Items: ${this.itemsPerPage}`)
  }

  updatePagination() {
    const currentPageSpan = document.querySelector(".current-page")
    if (currentPageSpan) {
      currentPageSpan.textContent = this.currentPage
    }
  }

  initUserManagement() {
    console.log("User management initialized")
    // Add user-specific functionality here
  }

  initQuizManagement() {
    console.log("Quiz management initialized")
    // Add quiz-specific functionality here
  }

  initQuestionManagement() {
    console.log("Question management initialized")

    // Show/hide answers section
    const showAnswersBtn = document.querySelector(".show-answers-btn")
    if (showAnswersBtn) {
      showAnswersBtn.addEventListener("click", () => {
        const answersSection = document.querySelector(".answers-section")
        if (answersSection) {
          const isVisible = answersSection.style.display !== "none"
          answersSection.style.display = isVisible ? "none" : "block"
          showAnswersBtn.textContent = isVisible ? "Show Answers" : "Hide Answers"
        }
      })
    }
  }

  initRoleManagement() {
    console.log("Role management initialized")
    // Add role-specific functionality here
  }
}

// Initialize management system
const managementSystem = new ManagementSystem()

// AuthManager class definition
class AuthManager {
  requireAuth() {
    // Placeholder for authentication logic
    return true
  }
}
