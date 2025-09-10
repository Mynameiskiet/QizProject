export class DataTable {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId)
    this.options = {
      itemsPerPage: 10,
      searchable: true,
      sortable: true,
      ...options,
    }
    this.data = []
    this.filteredData = []
    this.currentPage = 1
    this.init()
  }

  init() {
    this.render()
    this.bindEvents()
  }

  setData(data) {
    this.data = data
    this.filteredData = [...data]
    this.currentPage = 1
    this.render()
  }

  render() {
    const { columns, actions } = this.options
    const startIndex = (this.currentPage - 1) * this.options.itemsPerPage
    const endIndex = startIndex + this.options.itemsPerPage
    const pageData = this.filteredData.slice(startIndex, endIndex)

    const tableHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        ${columns.map((col) => `<th>${col.title}</th>`).join("")}
                        ${actions ? "<th>Action</th>" : ""}
                    </tr>
                </thead>
                <tbody>
                    ${pageData
                      .map(
                        (row) => `
                        <tr>
                            ${columns.map((col) => `<td>${row[col.key] || ""}</td>`).join("")}
                            ${actions ? `<td>${this.renderActions(row)}</td>` : ""}
                        </tr>
                    `,
                      )
                      .join("")}
                </tbody>
            </table>
            ${this.renderPagination()}
        `

    this.container.innerHTML = tableHTML
  }

  renderActions(row) {
    const { actions } = this.options
    return `
            <div class="admin-table__actions">
                ${actions
                  .map(
                    (action) => `
                    <button class="icon-button ${action.class || ""}" 
                            onclick="${action.handler}('${row.id}')">
                        ${action.icon}
                    </button>
                `,
                  )
                  .join("")}
            </div>
        `
  }

  renderPagination() {
    const totalPages = Math.ceil(this.filteredData.length / this.options.itemsPerPage)
    const startItem = (this.currentPage - 1) * this.options.itemsPerPage + 1
    const endItem = Math.min(this.currentPage * this.options.itemsPerPage, this.filteredData.length)

    return `
            <div class="pagination">
                <div style="display: flex; align-items: center; gap: 16px;">
                    <span>Items per page:</span>
                    <select class="form-select pagination-size" style="width: 80px;">
                        <option value="10" ${this.options.itemsPerPage === 10 ? "selected" : ""}>10</option>
                        <option value="20" ${this.options.itemsPerPage === 20 ? "selected" : ""}>20</option>
                        <option value="50" ${this.options.itemsPerPage === 50 ? "selected" : ""}>50</option>
                    </select>
                </div>
                <span>${startItem}-${endItem} of ${this.filteredData.length}</span>
                <div class="pagination__controls">
                    <button class="icon-button" ${this.currentPage === 1 ? "disabled" : ""} 
                            onclick="dataTable.goToPage(${this.currentPage - 1})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M11 17l-5-5 5-5v10z"/>
                        </svg>
                    </button>
                    ${this.renderPageNumbers(totalPages)}
                    <button class="icon-button" ${this.currentPage === totalPages ? "disabled" : ""} 
                            onclick="dataTable.goToPage(${this.currentPage + 1})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M13 7l5 5-5 5V7z"/>
                        </svg>
                    </button>
                </div>
            </div>
        `
  }

  renderPageNumbers(totalPages) {
    const pages = []
    const maxVisible = 5
    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2))
    const end = Math.min(totalPages, start + maxVisible - 1)

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1)
    }

    for (let i = start; i <= end; i++) {
      pages.push(`
                <button class="icon-button ${i === this.currentPage ? "active" : ""}" 
                        onclick="dataTable.goToPage(${i})">${i}</button>
            `)
    }
    return pages.join("")
  }

  goToPage(page) {
    const totalPages = Math.ceil(this.filteredData.length / this.options.itemsPerPage)
    if (page >= 1 && page <= totalPages) {
      this.currentPage = page
      this.render()
    }
  }

  search(query) {
    if (!query) {
      this.filteredData = [...this.data]
    } else {
      this.filteredData = this.data.filter((item) =>
        Object.values(item).some((value) => value.toString().toLowerCase().includes(query.toLowerCase())),
      )
    }
    this.currentPage = 1
    this.render()
  }

  bindEvents() {
    // Bind pagination size change
    this.container.addEventListener("change", (e) => {
      if (e.target.classList.contains("pagination-size")) {
        this.options.itemsPerPage = Number.parseInt(e.target.value)
        this.currentPage = 1
        this.render()
      }
    })
  }
}
