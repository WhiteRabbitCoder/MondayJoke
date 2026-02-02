/**
 * Statistic Card Component (Dashboard)
 * @param {string} label - Title (e.g. "Students")
 * @param {string|number} value - The big number
 * @param {string} icon - Emoji or Icon class
 * @param {string} colorClass - CSS class for accent color (accent-blue, accent-yellow, etc)
 */
export const StatCard = ({ label, value, icon, colorClass = "" }) => {
    return `
        <div class="stat-card ${colorClass}">
            <div class="stat-icon">${icon}</div>
            <div class="stat-title">${label}</div>
            <div class="stat-value">${value}</div>
        </div>
    `;
};
