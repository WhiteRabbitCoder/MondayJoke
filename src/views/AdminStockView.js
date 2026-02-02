import { store } from '../state/store.js';
import { Table } from '../components/Table.js';
import { Modal } from '../components/Modal.js';
import bookService from '../services/bookService.js';

export const AdminStockView = async () => {
    const user = store.getUser();
    const books = await bookService.getBooks();

    // --- Global Handlers (attached to window for HTML string onclick access) ---

    window.handleStockOpenAdd = () => {
        const content = `
            <form id="add-book-form">
                <div class="form-group">
                    <label>Title</label>
                    <input type="text" name="title" required class="form-control">
                </div>
                <div class="form-group">
                    <label>Author</label>
                    <input type="text" name="author" required class="form-control">
                </div>
                <div class="form-group">
                    <label>Price</label>
                    <input type="number" name="price" step="0.01" required class="form-control">
                </div>
                 <div class="form-group">
                    <label>Stock</label>
                    <input type="number" name="stock" required class="form-control">
                </div>
                <!-- Add other fields as needed -->
            </form>
        `;

        const modalHtml = Modal({
            id: 'add-book-modal',
            title: 'Add New Book',
            content: content,
            actionBtnText: 'Create Book',
            onAction: async (e) => {
                const form = document.querySelector('#add-book-form');
                const formData = new FormData(form);
                const newBook = {
                    title: form.querySelector('[name="title"]').value,
                    author: form.querySelector('[name="author"]').value,
                    price: parseFloat(form.querySelector('[name="price"]').value),
                    stock: parseInt(form.querySelector('[name="stock"]').value),
                    status: 'active',
                    createdAt: new Date().toISOString()
                };

                await bookService.createBook(newBook);
                alert('Book created successfully!');
                location.reload(); // Simple reload to refresh table
            }
        });

        // Append modal to body if not exists, or replace
        let modalContainer = document.getElementById('modal-container');
        if (!modalContainer) {
            modalContainer = document.createElement('div');
            modalContainer.id = 'modal-container';
            document.body.appendChild(modalContainer);
        }
        modalContainer.innerHTML = modalHtml;
        document.getElementById('add-book-modal').style.display = 'flex';
    };

    window.handleStockEdit = async (id) => {
        const book = await bookService.getBook(id);
        if (!book) return alert('Book not found');

        const content = `
             <form id="edit-book-form">
                <div class="form-group">
                    <label>Title</label>
                    <input type="text" name="title" value="${book.title}" required class="form-control">
                </div>
                <div class="form-group">
                    <label>Author</label>
                    <input type="text" name="author" value="${book.author}" required class="form-control">
                </div>
                <div class="form-group">
                    <label>Price</label>
                    <input type="number" name="price" value="${book.price}" step="0.01" required class="form-control">
                </div>
                 <div class="form-group">
                    <label>Stock</label>
                    <input type="number" name="stock" value="${book.stock}" required class="form-control">
                </div>
                <div class="form-group">
                    <label>Status: <strong>${book.status.toUpperCase()}</strong></label>
                </div>
            </form>
        `;

        const modalHtml = Modal({
            id: 'edit-book-modal',
            title: `Edit: ${book.title}`,
            content: content,
            actionBtnText: 'Update Book',
            onAction: async (e) => {
                const form = document.querySelector('#edit-book-form');
                const updatedData = {
                    title: form.querySelector('[name="title"]').value,
                    author: form.querySelector('[name="author"]').value,
                    price: parseFloat(form.querySelector('[name="price"]').value),
                    stock: parseInt(form.querySelector('[name="stock"]').value)
                };
                await bookService.updateBook(id, updatedData);
                alert('Book updated!');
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
        document.getElementById('edit-book-modal').style.display = 'flex';
    };

    window.handleStockDelete = async (id) => {
        if (confirm('Are you sure you want to ANULATE/DELETE this book?')) {
            await bookService.deleteBook(id);
            alert('Book annulled/deleted.');
            location.reload();
        }
    };

    // Row Renderer
    const bookRowRenderer = (book) => `
        <td>
            <div style="display: flex; align-items: center; gap: 10px; opacity: ${book.status === 'active' ? 1 : 0.5}">
                <img src="${book.image || 'https://via.placeholder.com/40'}" style="width: 40px; height: 40px; border-radius: 5px; object-fit: cover;">
                <span style="font-weight: 600;">${book.title} ${book.status !== 'active' ? '(ANULADO)' : ''}</span>
            </div>
        </td>
        <td>${book.author || 'Unknown'}</td>
        <td>$${book.price}</td>
        <td>${book.stock}</td>
        <td>${new Date(book.createdAt).toLocaleDateString()}</td>
    `;

    return `
        <header class="top-bar">
            <div class="page-title">Stock Management</div>
            <div style="display: flex; gap: 15px; align-items: center;">
                 <span>Admin Settings</span>
                 <img src="https://cdn-icons-png.flaticon.com/512/1077/1077114.png" style="width: 35px; height: 35px; border-radius: 50%;">
            </div>
        </header>

        <div class="content-scrollable">
            ${Table({
        headers: ['Book/Item', 'Author/Description', 'Price', 'Stock', 'Date Added'],
        data: books, // SHOW ALL BOOKS (Admin)
        rowRenderer: bookRowRenderer,
        title: 'Inventory List',
        actionBtnText: 'ADD NEW ITEM',
        onAddClick: 'handleStockOpenAdd()',
        onEdit: 'handleStockEdit',
        onDelete: 'handleStockDelete'
    })}
        </div>
    `;
};
