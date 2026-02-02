import {API_URLS} from "../utils/constants.js";

class BookService {
    /**
     * Retrieves all books from the database.
     * @returns {Promise<Array>} Array of book objects
     * @throws {Error} If the request fails
     */
    async getBooks() {
        try {
            const response = await fetch(`${API_URLS.base}/books`);

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error("Error fetching books:", error);
            throw error;
        }
    }

    /**
     * Retrieves a single book by its ID.
     * @param {number} id - The book ID
     * @returns {Promise<object>} Book object
     * @throws {Error} If the request fails or book not found
     */
    async getBook(id) {
        try {
            const response = await fetch(`${API_URLS.base}/books/${id}`);

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`Error fetching book ${id}:`, error);
            throw error;
        }
    }

    /**
     * Creates a new book in the database.
     * Automatically adds a creation timestamp.
     * @param {object} book - Book data (title, author, price, etc.)
     * @returns {Promise<object>} Created book object with ID and timestamp
     * @throws {Error} If the request fails or data is invalid
     */
    async createBook(book) {
        try {
            const response = await fetch(`${API_URLS.base}/books`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...book,
                    createdAt: new Date().toISOString()
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error("Error creating book:", error);
            throw error;
        }
    }

    /**
     * Updates an existing book by ID.
     * Only updates the provided fields (partial update).
     * @param {number} id - The book ID to update
     * @param {object} book - Book data to update (can be partial)
     * @returns {Promise<object>} Updated book object
     * @throws {Error} If the request fails or book not found
     */
    async updateBook(id, book) {
        try {
            const response = await fetch(`${API_URLS.base}/books/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...book,
                    updatedAt: new Date().toISOString()
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error(`Error updating book ${id}:`, error);
            throw error;
        }
    }


    /**
     * Annul a book from the database by ID.
     * @param {number} id - The book ID to delete
     * @returns {Promise<object>} "Deleted" book object (confirmation)
     * @throws {Error} If the request fails or book not found
     */
    async deleteBook(id) {
        try {
            const response = await fetch(`${API_URLS.base}/books/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    updatedAt: new Date().toISOString(),
                    status: "annulled"
                })

            });

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`Error deleting book ${id}:`, error);
            throw error;
        }
    }

    /**
     * Searches books by title or author.
     * @param {string} query - Search query
     * @returns {Promise<Array>} Matching books
     */
    async searchBooks(query) {
        try {
            const response = await fetch(`${API_URLS.base}/books?q=${encodeURIComponent(query)}`);

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error("Error searching books:", error);
            throw error;
        }
    }

}

export default new BookService();
