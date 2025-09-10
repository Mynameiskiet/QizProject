/**
 * Quiz App - Main JavaScript File
 * Description: This file handles all client-side logic for the Quiz App,
 * including layout loading, authentication, form validation, and page-specific interactions.
 */
"use strict";

// Wait for the DOM to be fully loaded before running the script
document.addEventListener('DOMContentLoaded', () => {

    /**
     * @class DataTable
     * @description A class to create and manage data tables with pagination and actions.
     * This class is defined here to be accessible within the App namespace without module conflicts.
     */
    class DataTable {
        constructor(container, config, data) {
            this.container = container;
            this.config = config;
            this.data = data;
            this.filteredData = [...data];
            this.currentPage = 1;
            this.itemsPerPage = 10;
            this.render();
        }

        render() {
            this.container.innerHTML = `
                <table class="admin-table">
                    ${this.createHeader()}
                    ${this.createBody()}
                </table>
                ${this.createPagination()}
            `;
            this.bindEvents();
        }

        createHeader() {
            const headers = this.config.columns.map(col => `<th>${col.title}</th>`).join('');
            return `<thead><tr>${headers}${this.config.actions ? '<th>Action</th>' : ''}</tr></thead>`;
        }

        createBody() {
            const startIndex = (this.currentPage - 1) * this.itemsPerPage;
            const pageData = this.filteredData.slice(startIndex, startIndex + this.itemsPerPage);

            if(pageData.length === 0) {
                const columnCount = this.config.columns.length + (this.config.actions ? 1 : 0);
                return `<tbody><tr><td colspan="${columnCount}" style="text-align: center; padding: 2rem;">No data available.</td></tr></tbody>`;
            }

            const rows = pageData.map(row => {
                const cells = this.config.columns.map(col => `<td>${row[col.key] || ''}</td>`).join('');
                const actions = this.config.actions ? `<td class="admin-table__actions">${this.createActions(row.id)}</td>` : '';
                return `<tr>${cells}${actions}</tr>`;
            }).join('');
            return `<tbody>${rows}</tbody>`;
        }

        createActions(id) {
            return this.config.actions.map(action => 
                `<button class="${action.class}" data-id="${id}" data-action="${action.label.toLowerCase()}">${action.icon || action.label}</button>`
            ).join('');
        }

        createPagination() {
            const totalPages = Math.ceil(this.filteredData.length / this.itemsPerPage);
            if (totalPages <= 1) return '';
            
            let pageNumbers = '';
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers += `<button class="pagination__number ${i === this.currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
            }

            return `<nav class="pagination">
                        <span>Showing ${this.filteredData.length > 0 ? (this.currentPage - 1) * this.itemsPerPage + 1 : 0}-${Math.min(this.currentPage * this.itemsPerPage, this.filteredData.length)} of ${this.filteredData.length}</span>
                        <div class="pagination__controls">${pageNumbers}</div>
                    </nav>`;
        }
        
        search(query) {
            const lowerCaseQuery = query.toLowerCase();
            this.filteredData = this.data.filter(item => 
                this.config.columns.some(col => 
                    item[col.key] && item[col.key].toString().toLowerCase().includes(lowerCaseQuery)
                )
            );
            this.currentPage = 1;
            this.render();
        }

        bindEvents() {
            this.container.addEventListener('click', e => {
                const button = e.target.closest('button');
                if (!button) return;

                if (button.matches('[data-page]')) {
                    this.currentPage = parseInt(button.dataset.page);
                    this.render();
                }
                if (button.matches('[data-action]')) {
                    const action = this.config.actions.find(a => a.label.toLowerCase() === button.dataset.action);
                    if (action && action.handler) {
                        action.handler(button.dataset.id);
                    }
                }
            });
        }
    }


    /**
     * @namespace App
     * @description Main application object to encapsulate all functionalities.
     */
    const App = {
        init: function() {
            this.loadLayout().then(() => {
                this.initPageSpecificLogic();
            });
        },

        loadLayout: async function() {
            // SỬA LỖI: Cập nhật selectors để khớp với cấu trúc HTML hiện có
            const placeholders = {
                header: document.querySelector('.header'), // Tìm bằng class '.header'
                footer: document.querySelector('.footer'), // Tìm bằng class '.footer'
                sidebar: document.querySelector('.admin-sidebar') // Tìm bằng class '.admin-sidebar'
            };

            const partials = {
                header: './partials/header.html',
                footer: './partials/footer.html',
                sidebar: './partials/sidebar.html'
            };

            const fetchPromises = Object.keys(placeholders).map(async (key) => {
                // Chỉ fetch và chèn nếu placeholder tồn tại trên trang
                if (placeholders[key]) {
                    try {
                        const response = await fetch(partials[key]);
                        if (response.ok) {
                            placeholders[key].innerHTML = await response.text();
                        } else {
                           console.error(`Failed to load ${key} partial:`, response.statusText);
                        }
                    } catch (error) {
                        console.error(`Error fetching ${key} partial:`, error);
                    }
                }
            });

            await Promise.all(fetchPromises);
            
            // Các hàm này phải được gọi sau khi layout đã được tải hoàn toàn
            this.Auth.updateUIAfterLayoutLoad();
            this.setActiveNavLink();
        },
        setActiveNavLink: function() {
            const currentPage = window.location.pathname.split('/').pop() || 'home.html';
            document.querySelectorAll('.nav__menu a, .admin-sidebar__menu a').forEach(link => {
                const linkPage = (link.getAttribute('href') || '').split('/').pop();
                link.classList.toggle('active', linkPage === currentPage);
            });
        },
        
        initPageSpecificLogic: function() {
            const pageId = document.body.id;
            if (!pageId) return;

            if (pageId.startsWith('management-')) {
                if (!this.Auth.isLoggedIn()) {
                    window.location.href = 'login.html';
                    return;
                }
                this.Management.init(pageId);
            }

            switch (pageId) {
                case 'login-page':
                    this.handleAuthForm('login-form', 'login');
                    break;
                case 'register-page':
                    this.handleAuthForm('register-form', 'register');
                    break;
                case 'contact-page':
                    this.handleContactForm('contact-form');
                    break;
            }
        },
        
        Auth: {
            // ... (Auth logic remains the same)
            isLoggedIn: () => !!localStorage.getItem('currentUser'),
            login: (username, password) => {
                let users = JSON.parse(localStorage.getItem('users') || '[]');
                 if (users.length === 0) {
                    const adminUser = { id: 1, username: 'admin', password: 'password123', firstName: 'Admin', role: 'admin', lastName: 'User', email: 'admin@example.com', phone: '123456789', status: 'Active' };
                    users.push(adminUser);
                    localStorage.setItem('users', JSON.stringify(users));
                }
                const user = users.find(u => u.username === username && u.password === password);
                if (user) {
                    localStorage.setItem('currentUser', JSON.stringify(user));
                    return { success: true };
                }
                return { success: false, message: 'Invalid username or password.' };
            },
            register: (userData) => {
                let users = JSON.parse(localStorage.getItem('users') || '[]');
                if (users.some(u => u.username === userData.username)) {
                    return { success: false, message: 'Username already exists.' };
                }
                const newUser = { id: Date.now(), role: 'user', status: 'Active', ...userData };
                users.push(newUser);
                localStorage.setItem('users', JSON.stringify(users));
                return { success: true };
            },
            logout: () => {
                localStorage.removeItem('currentUser');
                window.location.href = 'home.html';
            },
            getCurrentUser: () => JSON.parse(localStorage.getItem('currentUser')),
            updateUIAfterLayoutLoad: function() {
                const guestView = document.getElementById('guest-view');
                const userView = document.getElementById('user-view');
                if (!guestView || !userView) return;

                if (this.isLoggedIn()) {
                    const user = this.getCurrentUser();
                    guestView.style.display = 'none';
                    userView.style.display = 'flex';
                    document.getElementById('profile-username').textContent = user.firstName || user.username;
                    const logoutBtn = document.getElementById('logout-btn');
                    if(logoutBtn) {
                        logoutBtn.addEventListener('click', e => {
                            e.preventDefault();
                            this.logout();
                        });
                    }
                } else {
                    guestView.style.display = 'flex';
                    userView.style.display = 'none';
                }
            }
        },
        
        handleAuthForm: function(formId, type) {
            const form = document.getElementById(formId);
            if (!form) return;
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const data = Object.fromEntries(new FormData(form).entries());
                
                // Simple validation
                for (const key in data) {
                    if (form.querySelector(`[name="${key}"]`) && form.querySelector(`[name="${key}"]`).hasAttribute('required') && !data[key]) {
                        alert(`Field "${key}" is required.`);
                        return;
                    }
                }
                if (data.password && data.password !== data['confirm-password']) {
                    alert("Passwords do not match.");
                    return;
                }

                const result = (type === 'login') ? App.Auth.login(data.username, data.password) : App.Auth.register(data);
                
                if (result.success) {
                    if (type === 'register') {
                        alert('Registration successful! Please log in.');
                        window.location.href = 'login.html';
                    } else {
                        window.location.href = 'home.html';
                    }
                } else {
                    alert(result.message);
                }
            });
        },
        
        handleContactForm: function(formId) {
             const form = document.getElementById(formId);
             if (!form) return;
             form.addEventListener('submit', (e) => {
                 e.preventDefault();
                 alert('Thank you for your message!');
                 form.reset();
             });
        },

        Management: {
            dataTableInstance: null,

            init: function(pageId) {
                const dataType = pageId.replace('management-', '').replace('-page', '');
                this.createDataTable(dataType);
                this.bindSearchEvent(dataType);
            },
            
            bindSearchEvent: function(dataType) {
                const searchInput = document.getElementById('search-name');
                if(searchInput && this.dataTableInstance) {
                    searchInput.addEventListener('input', (e) => {
                        this.dataTableInstance.search(e.target.value);
                    });
                }
            },

            createDataTable: function(dataType) {
                const tableContainer = document.querySelector('.table-container');
                if (!tableContainer) return;
                
                const config = this.getTableConfig(dataType);
                const data = JSON.parse(localStorage.getItem(dataType) || '[]');

                this.dataTableInstance = new DataTable(tableContainer, config, data);
            },
            
            getTableConfig: function(type) {
                const iconEdit = `<svg width="16" height="16" viewBox="0 0 512 512" fill="currentColor"><path d="M471.6 21.7c-21.9-21.9-57.3-21.9-79.2 0L362.3 51.7l97.9 97.9 30.1-30.1c21.9-21.9 21.9-57.3 0-79.2L471.6 21.7zm-299.2 220c-6.1 6.1-10.8 13.6-13.5 21.9l-29.6 88.8c-2.9 8.6-.6 18.1 5.8 24.6s15.9 8.7 24.6 5.8l88.8-29.6c8.2-2.7 15.7-7.4 21.9-13.5L437.7 172.3 339.7 74.3 172.4 241.7zM96 64C43 64 0 107 0 160V416c0 53 43 96 96 96H352c53 0 96-43 96-96V320c0-17.7-14.3-32-32-32s-32 14.3-32 32v96c0 17.7-14.3 32-32 32H96c-17.7 0-32-14.3-32-32V160c0-17.7 14.3-32 32-32h96c17.7 0 32-14.3 32-32s-14.3-32-32-32H96z"/></svg>`;
                const iconDelete = `<svg width="16" height="16" viewBox="0 0 448 512" fill="currentColor"><path d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z"/></svg>`;

                const configs = {
                    users: {
                        columns: [
                            { key: 'firstName', title: 'First Name' }, { key: 'lastName', title: 'Last Name' },
                            { key: 'email', title: 'Email' }, { key: 'username', title: 'User Name' },
                            { key: 'phone', title: 'Phone' }, { key: 'status', title: 'Status' }
                        ],
                        actions: [
                            { label: 'Edit', class: 'icon-button', icon: iconEdit, handler: (id) => alert(`Chức năng sửa người dùng ${id} sẽ được phát triển.`) }, 
                            { label: 'Delete', class: 'icon-button icon-button--danger', icon: iconDelete, handler: (id) => confirm(`Bạn có chắc muốn xóa người dùng ${id}?`) }
                        ]
                    },
                    quizzes: {
                        columns: [
                            { key: 'title', title: 'Header' }, { key: 'description', title: 'Description' },
                            { key: 'duration', title: 'Duration' }, { key: 'questions', title: 'Questions' },
                            { key: 'status', title: 'Status' },
                        ],
                         actions: [
                            { label: 'Edit', class: 'icon-button', icon: iconEdit, handler: (id) => alert(`Chức năng sửa bài quiz ${id} sẽ được phát triển.`) }, 
                            { label: 'Delete', class: 'icon-button icon-button--danger', icon: iconDelete, handler: (id) => confirm(`Bạn có chắc muốn xóa bài quiz ${id}?`) }
                        ]
                    },
                    questions: {
                         columns: [
                            { key: 'content', title: 'Content' }, { key: 'type', title: 'Type' },
                            { key: 'answers', title: 'Answers' }, { key: 'status', title: 'Status' },
                        ],
                         actions: [
                            { label: 'Edit', class: 'icon-button', icon: iconEdit, handler: (id) => alert(`Chức năng sửa câu hỏi ${id} sẽ được phát triển.`) }, 
                            { label: 'Delete', class: 'icon-button icon-button--danger', icon: iconDelete, handler: (id) => confirm(`Bạn có chắc muốn xóa câu hỏi ${id}?`) }
                        ]
                    },
                    roles: {
                        columns: [
                            { key: 'name', title: 'Name' }, { key: 'description', title: 'Description' },
                            { key: 'status', title: 'Status' },
                        ],
                         actions: [
                            { label: 'Edit', class: 'icon-button', icon: iconEdit, handler: (id) => alert(`Chức năng sửa vai trò ${id} sẽ được phát triển.`) }, 
                            { label: 'Delete', class: 'icon-button icon-button--danger', icon: iconDelete, handler: (id) => confirm(`Bạn có chắc muốn xóa vai trò ${id}?`) }
                        ]
                    }
                };
                return configs[type];
            }
        }
    };
    
    App.init();
});

