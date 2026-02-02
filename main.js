/* main.js */
import { store } from './src/state/store.js';
import userService from './src/services/userService.js';
import { initRouter, addRoute } from './src/router/router.js';

// Import Views
import { HomeView } from './src/views/HomeView.js';
import { LoginView } from './src/views/LoginView.js';
import { RegisterView } from './src/views/RegisterView.js';
import { AdminStockView } from './src/views/AdminStockView.js';
import { AdminUsersView } from './src/views/AdminUsersView.js';
import { StoreView } from './src/views/StoreView.js';
import { UserOrdersView } from './src/views/UserOrdersView.js';

// --- App Initialization ---

const initApp = async () => {
    console.log('Iniciando App...');

    // 1. Restore Session
    const currentUser = await userService.getCurrentUser();
    if (currentUser) {
        store.setUser(currentUser);
    } else {
        store.logout();
    }

    // 2. Define Routes
    // Public (or semi-public)
    addRoute('#/', HomeView, { requiresAuth: true }); // Dashboard requires auth now

    // Auth flows (Public Only)
    addRoute('#/login', LoginView, { publicOnly: true });
    addRoute('#/register', RegisterView, { publicOnly: true });

    // Admin Routes
    addRoute('#/admin', AdminStockView, { // Alias for stock
        requiresAuth: true,
        allowedRoles: ['admin']
    });

    addRoute('#/admin/stock', AdminStockView, {
        requiresAuth: true,
        allowedRoles: ['admin']
    });

    addRoute('#/users', AdminUsersView, {
        requiresAuth: true,
        allowedRoles: ['admin']
    });

    // Client/Shared Routes
    addRoute('#/books', StoreView, { // Replaced Settings with Store as requested
        requiresAuth: true
    });

    addRoute('#/orders', UserOrdersView, {
        requiresAuth: true
    });

    // 3. Start Router
    initRouter();
};

document.addEventListener('DOMContentLoaded', initApp);
