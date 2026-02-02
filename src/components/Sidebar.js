/**
 * Sidebar Navigation Component
 * Replaces the traditional Navbar.
 * @param {object|null} user - Current user object
 * @param {string} currentHash - Current router hash (e.g. '#/admin')
 */
export const Sidebar = (user, currentHash) => {
    // If not logged in, we probably don't show the sidebar, or show a simplified one
    // But typically for this design, Login is a full page without sidebar.
    // We will handle that in the Layout wrapper.

    if (!user) return ''; // No sidebar for guests (Login view handles layout)

    const isActive = (path) => currentHash === path ? 'active' : '';

    return `
        <aside class="sidebar">
            <div class="brand">CRUD OPERATIONS</div>

            <div class="profile-snippet">
                <img src="https://cdn-icons-png.flaticon.com/512/1077/1077114.png" class="profile-avatar" alt="Profile">
                <div class="profile-name">${user.firstName || 'Admin'}</div>
                <div class="profile-role">${user.role.toUpperCase()}</div>
            </div>

            <nav class="nav-links">
                <a href="#/" class="nav-item ${isActive('#/')}">
                    <span>🏠</span> Home
                </a>

                <a href="#/books" class="nav-item ${isActive('#/books')}">
                    <span>📚</span> Libros
                </a>
                
                ${user.role === 'admin' ? `
                    <a href="#/admin/stock" class="nav-item ${isActive('#/admin/stock')} ${isActive('#/admin') ? 'active' : ''}">
                         <span>⚙️</span> Stock / Products
                    </a>
                    <a href="#/users" class="nav-item ${isActive('#/users')}">
                         <span>👥</span> Users
                    </a>
                    <a href="#/orders" class="nav-item ${isActive('#/orders')}">
                         <span>📦</span> Manage Orders
                    </a>
                ` : `
                   <a href="#/orders" class="nav-item ${isActive('#/orders')}">
                         <span>🛍️</span> My Orders
                   </a>
                `}
                
            </nav>

            <div class="nav-footer">
                <div class="nav-item" id="logout-btn" style="cursor: pointer;">
                    <span>➡️</span> Logout
                </div>
            </div>
        </aside>
    `;
};
