import { store } from '../state/store.js';
import { Sidebar } from '../components/Sidebar.js';
import { StatCard } from '../components/StatCard.js';
import userService from '../services/userService.js';
import bookService from '../services/bookService.js';
import orderService from '../services/orderService.js';

export const HomeView = async () => {
    const user = store.getUser();

    // Fetch data for dashboard stats
    // We do parallel fetching for performance
    const [users, books, orders] = await Promise.all([
        userService.getUsers(),
        bookService.getBooks(),
        orderService.getOrders()
    ]);

    // Calculate total payments (Paid orders only)
    const totalPayments = orders
        .filter(o => o.status === 'paid')
        .reduce((sum, order) => sum + (order.summary?.total || 0), 0);

    // Determine stats based on role
    const stats = [
        { label: 'Users', value: users.length, icon: '👤', color: 'primary' }, // Yellow card in design
        { label: 'Books/Items', value: books.length, icon: '📚', color: 'accent-pink' },
        { label: 'Total Orders', value: orders.length, icon: '🛒', color: 'accent-blue' },
        { label: 'Payments', value: `$${totalPayments}`, icon: '💲', color: 'accent-yellow' },
    ];

    return `
        <header class="top-bar">
            <div class="page-title">Dashboard</div>
            <div style="display: flex; gap: 15px; align-items: center;">
                 <input type="text" placeholder="Search..." style="padding: 8px; border-radius: 20px; border: 1px solid #ddd; padding-left: 15px;">
                 <span>🔔</span>
            </div>
        </header>

        <div class="content-scrollable">
            <div class="stats-grid">
                ${stats.map(s => StatCard({
        label: s.label,
        value: s.value,
        icon: s.icon,
        colorClass: s.color === 'primary' ? 'stat-card primary' : `stat-card ${s.color}`
    })).join('')}
            </div>

            <div style="background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.05);">
                <h3 style="margin-bottom: 15px;">Recent Activity</h3>
                <p style="color: var(--text-muted);">Welcome back, ${user?.firstName || user?.email || 'Guest'}! Use the sidebar to manage your application.</p>
            </div>
        </div>
    `;
};
