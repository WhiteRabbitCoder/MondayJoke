import {API_URLS} from "../utils/constants.js";

class OrderService {
    /**
     * Retrieves all orders from the database.
     * @returns {Promise<Array>} Array of order objects
     * @throws {Error} If the request fails
     */
    async getOrders() {
        try {
            const response = await fetch(`${API_URLS.base}/orders`);

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error("Error fetching orders:", error);
            throw error;
        }
    }

    /**
     * Retrieves a single order by its ID.
     * @param {number} id - The order ID
     * @returns {Promise<object>} Order object
     * @throws {Error} If the request fails or order not found
     */
    async getOrder(id) {
        try {
            const response = await fetch(`${API_URLS.base}/orders/${id}`);

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`Error fetching order ${id}:`, error);
            throw error;
        }
    }

    /**
     * Retrieves all orders for a specific user.
     * @param {number} userId - The user ID
     * @returns {Promise<Array>} Array of user's orders
     * @throws {Error} If the request fails
     */
    async getUserOrders(userId) {
        try {
            const response = await fetch(`${API_URLS.base}/orders?userId=${userId}`);

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`Error fetching orders for user ${userId}:`, error);
            throw error;
        }
    }

    /**
     * Creates a new order in the database.
     * Automatically adds creation and update timestamps.
     * @param {object} order - Order data (userId, items, total, status, etc.)
     * @returns {Promise<object>} Created order object with ID and timestamps
     * @throws {Error} If the request fails or data is invalid
     */
    async createOrder(order) {
        try {
            const response = await fetch(`${API_URLS.base}/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...order,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error("Error creating order:", error);
            throw error;
        }
    }

    /**
     * Updates an existing order by ID.
     * Only updates the provided fields (partial update).
     * @param {number} id - The order ID to update
     * @param {object} order - Order data to update (can be partial)
     * @returns {Promise<object>} Updated order object
     * @throws {Error} If the request fails or order not found
     */
    async updateOrder(id, order) {
        try {
            const response = await fetch(`${API_URLS.base}/orders/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...order,
                    updatedAt: new Date().toISOString()
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`Error updating order ${id}:`, error);
            throw error;
        }
    }

    /**
     * Annul an order from the database by ID.
     * @param {number} id - The order ID to delete
     * @returns {Promise<object>} Deleted order object (confirmation)
     * @throws {Error} If the request fails or order not found
     */
    async deleteOrder(id) {
        try {
            const response = await fetch(`${API_URLS.base}/orders/${id}`, {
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
            console.error(`Error deleting order ${id}:`, error);
            throw error;
        }
    }
}

export default new OrderService();
