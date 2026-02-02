import { store } from '../state/store.js';
import { Sidebar } from '../components/Sidebar.js';
import { Card } from '../components/Card.js';
import { Modal } from '../components/Modal.js';
import bookService from '../services/bookService.js';
import orderService from '../services/orderService.js';

export const StoreView = async () => {
    const user = store.getUser();

    // Admin Guard
    if (user.role === 'admin') {
        alert('Admins cannot access the Store.');
        window.location.hash = '#/admin/stock';
        return '';
    }

    const books = await bookService.getBooks();
    const activeBooks = books.filter(b => b.status !== 'annulled');

    // --- Helpers ---
    const updateCartBadge = () => {
        const count = store.getCartCount();
        const badge = document.getElementById('cart-badge');
        if (badge) badge.textContent = count;
    };

    // --- Global Handlers ---
    window.addToCart = (bookId) => {
        const book = activeBooks.find(b => b.id === bookId);
        if (book) {
            store.addToCart(book);
            updateCartBadge();
            alert(`${book.title} added to cart!`);
        }
    };

    window.handleOpenCart = () => {
        const cartState = store.getState().cart;

        if (cartState.length === 0) {
            return alert('Your cart is empty!');
        }

        const total = cartState.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        const cartItemsHtml = cartState.map(item => `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 5px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-weight: bold;">${item.title}</span>
                    <span style="font-size: 0.9rem; color: #666;">x${item.quantity}</span>
                </div>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('');

        const content = `
            <div id="cart-items">
                ${cartItemsHtml}
                <div style="text-align: right; font-weight: bold; margin-top: 15px; font-size: 1.2rem; border-top: 2px solid #ddd; padding-top: 10px;">
                    Total: $${total.toFixed(2)}
                </div>
            </div>
        `;

        const modalHtml = Modal({
            id: 'cart-modal',
            title: 'Your Shopping Cart',
            content: content,
            actionBtnText: 'Checkout & Pay',
            onAction: async (e) => {
                const cart = store.getState().cart;

                // 1. Deduct Stock (Client-side orchestration due to Store constraints)
                try {
                    await Promise.all(cart.map(item => {
                        // Calculate new stock, ensure it doesn't go below 0
                        const newStock = Math.max(0, item.stock - item.quantity);
                        return bookService.updateBook(item.id, { stock: newStock });
                    }));
                } catch (err) {
                    console.error("Error updating stock:", err);
                    alert("Error updating stock availability. Please try again.");
                    return; // Stop if stock update fails
                }

                // 2. Create Order
                await store.createOrder();
                alert('Order placed successfully!');
                window.location.hash = '#/orders';
                location.reload();
            }
        });

        let modalContainer = document.getElementById('modal-container');
        if (!modalContainer) {
            modalContainer = document.createElement('div');
            modalContainer.id = 'modal-container';
            document.body.appendChild(modalContainer);
        }
        modalContainer.innerHTML = modalHtml;
        document.getElementById('cart-modal').style.display = 'flex';
    };

    window.handleSearch = (query) => {
        const grid = document.getElementById('books-grid');
        const searchTerm = query.toLowerCase();

        const filtered = activeBooks.filter(b =>
            b.title.toLowerCase().includes(searchTerm) ||
            b.author.toLowerCase().includes(searchTerm)
        );

        if (grid) {
            if (filtered.length === 0) {
                grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">No books found matching your search.</p>';
            } else {
                grid.innerHTML = filtered.map(book => Card({
                    id: book.id,
                    title: book.title,
                    description: book.author,
                    price: book.price,
                    image: book.image || 'https://via.placeholder.com/300x400?text=No+Cover',
                    buttonText: 'Add to Cart',
                    onAction: 'addToCart'
                })).join('');
            }
        }
    };

    // Initial Badge Count
    setTimeout(updateCartBadge, 0);

    return `
        <header class="top-bar">
            <div class="page-title">Book Store</div>
            <div style="display: flex; gap: 15px; align-items: center;">
                 <input type="text" placeholder="Search books..." oninput="handleSearch(this.value)" style="padding: 8px; border-radius: 20px; border: 1px solid #ddd; padding-left: 15px;">
                 <div style="position: relative; cursor: pointer;" onclick="handleOpenCart()">
                    <span style="font-size: 1.2rem;">🛒</span>
                    <span id="cart-badge" style="position: absolute; top: -5px; right: -5px; background: red; color: white; border-radius: 50%; font-size: 0.7rem; width: 15px; height: 15px; display: flex; justify-content: center; align-items: center;">0</span>
                 </div>
            </div>
        </header>

        <div class="content-scrollable">
            <div id="books-grid" class="cards-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px;">
                ${activeBooks.map(book => Card({
        id: book.id,
        title: book.title,
        description: book.author,
        price: book.price,
        image: book.image || 'https://via.placeholder.com/300x400?text=No+Cover',
        buttonText: 'Add to Cart',
        onAction: 'addToCart'
    })).join('')}
            </div>
        </div>
    `;
};
