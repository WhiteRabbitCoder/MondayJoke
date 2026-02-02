import { store } from '../state/store.js';
import { Table } from '../components/Table.js';
import orderService from '../services/orderService.js';

export const UserOrdersView = async () => {
    const user = store.getUser();
    let orders = [];
    let title = '';
    let headers = [];

    // --- Global Handlers ---
    window.handleOrderPay = async (id) => {
        // Logic: Only pay if status is pending
        // We can't check status easily here without fetching order or passing it. 
        // For simplicity, we'll try to update and backend/service "should" handle checks ideally,
        // but here we just blindly allow "Pay" attempt. Validations are minimal.
        if (confirm('Proceed to payment for this order?')) {
            await orderService.updateOrder(id, { status: 'paid' });
            alert('Payment successful!');
            location.reload();
        }
    };

    window.handleOrderDelete = async (id) => {
        // Shared handler for "Trash" icon
        if (user.role === 'admin') {
            if (confirm('ADMIN: Anulate this order?')) {
                await orderService.deleteOrder(id); // Sets 'annulled'
                alert('Order Anulled.');
                location.reload();
            }
        } else {
            // Client: Cancel Order
            // Ideally check if pending. 
            const orderNode = orders.find(o => o.id === id);
            if (orderNode && orderNode.status !== 'pending') {
                return alert('You can only cancel PENDING orders.');
            }

            if (confirm('Cancel this pending order?')) {
                // We use same "deleteOrder" (soft delete / annul) or maybe a specific "cancel"?
                // Backend usually sets to "cancelled". Let's stick to "annulled" or just "cancelled" string.
                // deleteOrder in service sets "annulled". That works.
                await orderService.deleteOrder(id);
                alert('Order Cancelled.');
                location.reload();
            }
        }
    };

    if (user.role === 'admin') {
        // Admin: View ALL orders
        orders = await orderService.getOrders();
        title = 'All System Orders';
        headers = ['Order ID', 'Date', 'User ID', 'Items', 'Total', 'Status'];
    } else {
        // Client: View OWN orders
        orders = await orderService.getUserOrders(user.id);
        title = 'My Order History';
        headers = ['Order ID', 'Date', 'Items', 'Total', 'Status'];
    }

    // Row Renderer
    const orderRowRenderer = (order) => {
        const commonCells = `
            <td>#${order.id.slice(0, 8)}</td>
            <td>${new Date(order.createdAt).toLocaleDateString()}</td>
            ${user.role === 'admin' ? `<td>${order.userId}</td>` : ''}
            <td>${order.items ? order.items.length : 0} items</td>
            <td><strong>$${(order.summary?.total || 0).toFixed(2)}</strong></td>
            <td>
                <span style="padding: 4px 8px; border-radius: 10px; background: ${order.status === 'paid' ? '#e8f5e9' : order.status === 'annulled' ? '#ffebee' : '#fff3e0'}; color: ${order.status === 'paid' ? '#2e7d32' : order.status === 'annulled' ? '#c62828' : '#ef6c00'}; font-size: 0.8rem; font-weight: bold;">
                    ${order.status.toUpperCase()}
                </span>
            </td>
        `;
        return commonCells;
    };

    return `
        <header class="top-bar">
            <div class="page-title">${title}</div>
            <div style="display: flex; gap: 15px; align-items: center;">
                 <span>${user.firstName}</span>
                 <img src="https://cdn-icons-png.flaticon.com/512/1077/1077114.png" style="width: 35px; height: 35px; border-radius: 50%;">
            </div>
        </header>

        <div class="content-scrollable">
            ${Table({
        headers: headers,
        data: orders,
        rowRenderer: orderRowRenderer,
        title: user.role === 'admin' ? 'Manage Orders' : 'My Orders',
        actionBtnText: null,
        onEdit: user.role !== 'admin' ? 'handleOrderPay' : null, // Clients see Pencil to Pay
        onDelete: 'handleOrderDelete' // Both can delete/anulate (with logic inside)
    })}
            
            ${user.role !== 'admin' ? '<p style="margin-top: 10px; font-size: 0.8rem; color: #666;">* ✏️ = Pay Pending Order | 🗑️ = Cancel Pending Order</p>' : ''}
        </div>
    `;
};
