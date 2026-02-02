/* test-runner.js */
import { store } from './src/state/store.js';
import * as authService from './src/services/authService.js';
import userService from './src/services/userService.js';
import bookService from './src/services/bookService.js';
import orderService from './src/services/orderService.js';

const log = (msg, type = 'info') => {
    const styles = {
        info: 'color: #00bcd4; font-weight: bold;',
        success: 'color: #4caf50; font-weight: bold; font-size: 1.1em;',
        error: 'color: #f44336; font-weight: bold; font-size: 1.2em;',
        step: 'color: #ff9800; font-weight: bold;'
    };
    console.log(`%c${msg}`, styles[type] || styles.info);
};

export async function runSystemCheck() {
    console.clear();
    log('🚀 INICIANDO PRUEBA DE SISTEMA AUTOMATIZADA...', 'step');

    const timestamp = Date.now();
    const testUser = {
        name: `Tester ${timestamp}`,
        email: `test_${timestamp}@scriptstore.com`,
        password: 'password123'
    };

    try {
        // -----------------------------------------------------------------------
        // 1. PRUEBA DE REGISTRO E INICIO DE SESIÓN
        // -----------------------------------------------------------------------
        log('\n1️⃣ Comprobando Auth (Registro/Login)...', 'step');

        // Registro
        const regResult = await authService.register(testUser);
        if (!regResult.success) throw new Error(`Fallo en registro: ${regResult.error}`);
        console.log('   ✅ Usuario registrado en BD.');

        // Simulación: Al registrarse, obtenemos token, pero necesitamos "cargar" al usuario en el Store (como hace main.js)
        const currentUserData = await userService.getCurrentUser();
        store.setUser(currentUserData);

        if (store.getUser()?.email !== testUser.email) throw new Error("El usuario no se cargó en el Store");
        console.log('   ✅ Usuario autenticado y cargado en memoria RAM.');


        // -----------------------------------------------------------------------
        // 2. PREPARACIÓN DE DATOS (LIBROS)
        // -----------------------------------------------------------------------
        log('\n2️⃣ Verificando Inventario...', 'step');

        let books = await bookService.getBooks();
        // Si no hay libros, creamos uno de prueba para poder seguir
        if (books.length === 0) {
            console.log('   ⚠️ No hay libros. Creando libro de prueba...');
            await bookService.createBook({
                title: "Libro Test Automático",
                author: "Bot",
                price: 15.50,
                stock: 10,
                status: "active"
            });
            books = await bookService.getBooks();
        }

        const targetBook = books[0];
        console.log(`   ✅ Inventario disponible. Usando libro: "${targetBook.title}" (ID: ${targetBook.id})`);


        // -----------------------------------------------------------------------
        // 3. PRUEBA DEL CARRITO (LOCALSTORAGE/STORE)
        // -----------------------------------------------------------------------
        log('\n3️⃣ Probando Carrito de Compras...', 'step');

        store.addToCart(targetBook);
        store.addToCart(targetBook); // Cantidad 2

        if (store.getCartCount() !== 2) throw new Error("El contador del carrito falló");
        if (localStorage.getItem('cart') === null) throw new Error("El carrito no se guardó en LocalStorage");

        console.log(`   ✅ Carrito funcional. Items: ${store.getCartCount()}. Subtotal: $${store.getCartSubtotal()}`);


        // -----------------------------------------------------------------------
        // 4. PRUEBA DE CREACIÓN DE ORDEN (DB)
        // -----------------------------------------------------------------------
        log('\n4️⃣ Finalizando Compra (Crear Orden)...', 'step');

        const order = await store.createOrder();

        if (!order || !order.id) throw new Error("La orden no devolvió un ID válido");
        if (store.getCartCount() !== 0) throw new Error("El carrito no se vació después de la compra");

        // Verificar que persiste en BD
        const dbOrder = await orderService.getOrder(order.id);
        if (!dbOrder) throw new Error("La orden no se encontró en la base de datos (db.json)");

        console.log(`   ✅ Orden #${order.id} creada correctamente en DB.`);
        console.log(`   ✅ Carrito vaciado automáticamente.`);


        // -----------------------------------------------------------------------
        // 5. PRUEBA DE "SOFT DELETE" (ANULACIÓN)
        // -----------------------------------------------------------------------
        log('\n5️⃣ Probando Seguridad (Soft Delete)...', 'step');

        // Paso A: Logout
        store.logout();
        authService.logout();
        console.log('   ℹ️ Sesión cerrada.');

        // Paso B: Anular usuario manualmente (Simulando admin)
        // Obtenemos el ID del usuario que acabamos de crear
        const users = await userService.getUsers();
        const userFound = users.find(u => u.email === testUser.email);

        if (userFound) {
            await userService.deleteUser(userFound.id); // Esto pone status: "annulled"
            console.log('   ☠️ Usuario marcado como "annulled" en DB.');

            // Paso C: Intentar loguear con usuario "muerto"
            const loginAttempt = await authService.login(testUser.email, testUser.password);

            if (loginAttempt.success) {
                throw new Error("❌ SEGURIDAD CRÍTICA: Se permitió el ingreso a un usuario anulado.");
            } else {
                console.log(`   ✅ Bloqueo Exitoso: El sistema rechazó el login. Mensaje: "${loginAttempt.error}"`);
            }
        }

        // -----------------------------------------------------------------------
        // RESULTADO FINAL
        // -----------------------------------------------------------------------
        log('\n🏁 PRUEBA COMPLETADA CON ÉXITO 🏁', 'success');
        console.log('El sistema backend es funcional, seguro y persistente.');

    } catch (error) {
        log('\n❌ ERROR FATAL EN LA PRUEBA', 'error');
        console.error(error);
    }
}

// Exponer en ventana para ejecutar manualmente si se desea
window.runTest = runSystemCheck;
