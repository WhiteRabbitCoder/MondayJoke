export const Nav = (user) => {
    // If user is logged in
    const authLinks = user ? `
        <span>${user.email} (${user.role})</span>
        ${user.role === 'admin' ? '<a href="#/admin" class="btn btn-outline" style="margin-left: 10px;">Dashboard</a>' : ''}
        <button id="logout-btn" class="btn btn-danger" style="margin-left: 10px;">Logout</button>
        <button id="cart-btn" class="btn" style="margin-left: 10px;">Cart <span id="cart-count">0</span></button>
    ` : `
        <a href="#/login" class="btn btn-outline">Login</a>
        <a href="#/register" class="btn">Register</a>
    `;

    return `
        <nav class="navbar">
            <div class="container nav-container">
                <a href="#/" style="font-size: 1.5rem; font-weight: bold; color: var(--primary-color);">
                    ScriptStore
                </a>
                <div class="nav-links">
                    ${authLinks}
                </div>
            </div>
        </nav>
    `;
};
