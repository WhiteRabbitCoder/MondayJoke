/* main.js */
import { store } from './src/state/store.js';
import userService from './src/services/userService.js';
import { initRouter, addRoute } from './src/router/router.js';

// --- Vistas Temporales (Placeholders) ---

const HomeView = async () => `
    <div class="view-home">
        <h1>Bienvenido a ScriptStore</h1>
        <p>Tu librería de confianza.</p>
        <div>
            <a href="#/login">Iniciar Sesión</a> | 
            <a href="#/register">Registrarse</a> |
            <a href="#/admin/stock">Gestión Stock (Admin)</a>
        </div>
    </div>
`;

const LoginView = async () => `
    <div class="view-login">
        <h1>Iniciar Sesión</h1>
        <p>Formulario de login aquí...</p>
    </div>
`;

const RegisterView = async () => `
    <div class="view-register">
        <h1>Registro de Cliente</h1>
        <p>Formulario de registro aquí...</p>
    </div>
`;

// --- Vistas de Administrador ---

const CreateAdminView = async () => `
    <div class="view-admin-create">
        <h1 style="color: darkred;">Panel Admin: Crear Administrador</h1>
        <p>Solo un admin puede ver esto.</p>
        <form id="create-admin-form">
            <!-- Inputs placeholder -->
            <input type="email" placeholder="Email nuevo admin" />
            <button>Crear Admin</button>
        </form>
    </div>
`;

const AddStockView = async () => `
    <div class="view-admin-stock">
        <h1 style="color: darkred;">Panel Admin: Gestión de Stock</h1>
        <p>Añadir nuevos libros al inventario.</p>
    </div>
`;

// --- Inicialización de la Aplicación ---

const initApp = async () => {
    console.log('Iniciando App...');

    // 1. Restaurar Sesión
    // Intentamos obtener el usuario actual si existe un token
    const currentUser = await userService.getCurrentUser();
    if (currentUser) {
        store.setUser(currentUser);
        console.log(`Sesión restaurada como: ${currentUser.role}`);
    } else {
        store.logout();
    }

    // 2. Definición de Rutas

    // Públicas
    addRoute('#/', HomeView);

    // Solo para usuarios NO logueados
    addRoute('#/login', LoginView, { publicOnly: true });
    addRoute('#/register', RegisterView, { publicOnly: true });

    // Rutas Protegidas (Requieren ser Administrador)
    addRoute('#/admin/create-admin', CreateAdminView, {
        requiresAuth: true,
        allowedRoles: ['admin']
    });

    addRoute('#/admin/stock', AddStockView, {
        requiresAuth: true,
        allowedRoles: ['admin']
    });

    // 3. Arrancar Router
    initRouter();
};

document.addEventListener('DOMContentLoaded', initApp);
