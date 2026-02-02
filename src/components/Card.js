/**
 * Generic Card Component
 * @param {object} props - title, description, image, price, buttonText, id
 */
export const Card = ({ title, description, image, price, buttonText = "Add to Cart", id, onAction }) => {
    // Create a safe unique ID for event delegation if needed
    const cardId = `card-${id}`;

    // Fallback image
    const bgImage = image || 'https://via.placeholder.com/300x200?text=No+Image';

    return `
        <div class="card" id="${cardId}">
            <img src="${bgImage}" alt="${title}" class="card-img" />
            <div class="card-body">
                <h3>${title}</h3>
                <p style="color: var(--text-light); margin-bottom: 10px;">${description}</p>
                <div style="font-weight: bold; font-size: 1.25rem;">$${price}</div>
            </div>
            <div class="card-footer">
                <button class="btn add-to-cart-btn API_action" data-id="${id}" onclick="${onAction}('${id}')">${buttonText}</button>
            </div>
        </div>
    `;
};
