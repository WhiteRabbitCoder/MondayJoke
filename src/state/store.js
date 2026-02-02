/**
 * Global store to manage application state
 * Pattern: Observer/Publisher-Subscriber
 */
import {
    calculateSubtotal,
    calculateDiscount,
    generateOrderSummary,
    validateItems
} from '../utils/orderHelper.js';
import orderService from '../services/orderService.js'; // Importamos el servicio

class Store {
    constructor() {
        this.state = {
            books: [],
            cart: [],
            orders: [], // Source of truth: Database (via API)
            orderSummary: null,
            user: null, // Only exists in memory (RAM)
            loading: false,
            error: null,
            discountPercent: 0,
            tax: 0
        };

        this.subscribers = [];
        this.loadPersistentData(); // Loads ONLY cart
    }

    /**
     * Gets the current state
     */
    getState() {
        return { ...this.state };
    }

    /**
     * Updates the state and notifies subscribers
     */
    setState(newState) {
        this.state = { ...this.state, ...newState };
        this.notify();
    }

    /**
     * Subscribes a component to state changes
     */
    subscribe(callback) {
        this.subscribers.push(callback);
        return () => {
            this.subscribers = this.subscribers.filter(sub => sub !== callback);
        };
    }

    notify() {
        this.subscribers.forEach(callback => callback(this.state));
    }

    // ============================================
    // CART METHODS (Local Only)
    // ============================================

    addToCart(book) {
        const existingItem = this.state.cart.find(item => item.id === book.id);

        if (existingItem) {
            existingItem.quantity += 1;
            // CORRECCIÓN: Autocompletar bookId si venía de un estado antiguo inválido
            if (!existingItem.bookId) {
                existingItem.bookId = existingItem.id;
            }
        } else {
            // CORRECCIÓN PRINCIPAL: Mapear 'id' a 'bookId' explícitamente
            // Esto satisface el requisito de validateItems en orderHelper.js
            this.state.cart.push({ ...book, bookId: book.id, quantity: 1 });
        }

        this.setState({ cart: this.state.cart });
        this.updateOrderSummary();
        this.saveCartToLocalStorage();
    }

    removeFromCart(bookId) {
        this.setState({
            cart: this.state.cart.filter(item => item.id !== bookId)
        });
        this.updateOrderSummary();
        this.saveCartToLocalStorage();
    }

    updateCartItem(bookId, quantity) {
        const item = this.state.cart.find(i => i.id === bookId);
        if (item) {
            item.quantity = Math.max(1, quantity);
            this.setState({ cart: this.state.cart });
            this.updateOrderSummary();
            this.saveCartToLocalStorage();
        }
    }

    clearCart() {
        this.setState({ cart: [], orderSummary: null });
        this.saveCartToLocalStorage();
    }

    getCartCount() {
        return this.state.cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    getCartSubtotal() {
        return calculateSubtotal(this.state.cart);
    }

    // ============================================
    // DISCOUNTS AND TAXES METHODS
    // ============================================

    setDiscountPercent(discountPercent) {
        this.setState({ discountPercent });
        this.updateOrderSummary();
    }

    setTax(tax) {
        this.setState({ tax });
        this.updateOrderSummary();
    }

    getDiscountAmount() {
        const subtotal = calculateSubtotal(this.state.cart);
        return calculateDiscount(subtotal, this.state.discountPercent);
    }

    // ============================================
    // ORDER SUMMARY METHODS
    // ============================================

    updateOrderSummary() {
        if (this.state.cart.length === 0) {
            this.setState({ orderSummary: null });
            return;
        }

        try {
            const summary = generateOrderSummary({
                userId: this.state.user?.id,
                items: this.state.cart,
                discountPercent: this.state.discountPercent,
                tax: this.state.tax
            });

            this.setState({ orderSummary: summary, error: null });
        } catch (error) {
            this.setState({ error: error.message });
        }
    }

    getOrderSummary() {
        return this.state.orderSummary;
    }

    // ============================================
    // ORDERS METHODS (Async - Database Connected)
    // ============================================

    /**
     * Creates an order in the database
     * Now ASYNC because it calls the API
     */
    async createOrder() {
        try {
            this.setLoading(true);
            validateItems(this.state.cart);

            if (!this.state.user) {
                throw new Error("User must be logged in to create an order");
            }

            // Prepare payload for API (ID is generated by DB)
            const orderPayload = {
                userId: this.state.user.id,
                items: [...this.state.cart],
                summary: this.state.orderSummary,
                status: 'pending' // Default status
            };

            // 1. Send to Database
            const createdOrder = await orderService.createOrder(orderPayload);

            // 2. Update Local State
            this.setState({
                orders: [...this.state.orders, createdOrder],
                cart: [],
                orderSummary: null,
                discountPercent: 0,
                tax: 0,
                error: null,
                loading: false
            });

            // 3. Clear Cart Storage
            this.saveCartToLocalStorage();

            return createdOrder;
        } catch (error) {
            this.setState({ error: error.message, loading: false });
            throw error;
        }
    }

    /**
     * Fetches orders from the API for the current user
     * Should be called when viewing the order history page
     */
    async fetchUserOrders() {
        if (!this.state.user) return;

        try {
            this.setLoading(true);
            const orders = await orderService.getUserOrders(this.state.user.id);
            this.setState({ orders, loading: false });
        } catch (error) {
            this.setState({ error: "Failed to load orders", loading: false });
            console.error(error);
        }
    }

    getOrders() {
        return this.state.orders;
    }

    getOrderById(orderId) {
        return this.state.orders.find(order => order.id === orderId);
    }

    /**
     * Cancels (deletes) an order via API
     */
    async cancelOrder(orderId) {
        try {
            this.setLoading(true);
            await orderService.deleteOrder(orderId);

            this.setState({
                orders: this.state.orders.filter(order => order.id !== orderId),
                loading: false
            });
        } catch (error) {
            this.setState({ error: error.message, loading: false });
            throw error;
        }
    }

    // ============================================
    // USER METHODS
    // ============================================

    setUser(user) {
        this.setState({ user });
        // Optional: Auto-fetch orders when user logs in?
        this.fetchUserOrders();
    }

    getUser() {
        return this.state.user;
    }

    logout() {
        this.setState({
            user: null,
            cart: [],
            orderSummary: null,
            orders: [] // Clear sensitive order data from memory
        });
        localStorage.removeItem('cart');
    }

    /**
     * Loads local persistent data (Cart only)
     * Orders are no longer loaded from localStorage
     */
    loadPersistentData() {
        const cart = localStorage.getItem('cart');

        if (cart) {
            this.state.cart = JSON.parse(cart);
            if (this.state.cart.length > 0) {
                this.updateOrderSummary();
            }
        }
    }

    // -----PERSISTENCE METHODS-----

    saveCartToLocalStorage() {
        localStorage.setItem('cart', JSON.stringify(this.state.cart));
    }

    // ============================================
    // GENERAL STATE METHODS
    // ============================================

    setLoading(loading) {
        this.setState({ loading });
    }

    setError(error) {
        this.setState({ error });
    }

    clearError() {
        this.setState({ error: null });
    }
}

export const store = new Store();
