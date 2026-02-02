/**
 * Generic Table Component for List Views
 * @param {Array<string>} headers - Array of column titles
 * @param {Array<object>} data - Array of row data
 * @param {Function} rowRenderer - Function that takes a row item and returns HTML <td> strings
 * @param {string} title - Table Title
 * @param {string} actionBtnText - Text for CTA button
 */
export const Table = ({ headers, data, rowRenderer, title, actionBtnText, onAddClick, onEdit, onDelete }) => {
    return `
        <div class="table-container">
            <div class="table-header">
                <h2>${title}</h2>
                ${actionBtnText ? `<button class="btn API_add_action" onclick="${onAddClick}">${actionBtnText}</button>` : ''}
            </div>
            <table>
                <thead>
                    <tr>
                        ${headers.map(h => `<th>${h}</th>`).join('')}
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(item => `
                        <tr>
                            ${rowRenderer(item)}
                            <td>
                                <span class="action-icon API_edit_action" onclick="${onEdit ? `${onEdit}('${item.id}')` : ''}" style="cursor: pointer;">✏️</span>
                                <span class="action-icon API_delete_action" onclick="${onDelete ? `${onDelete}('${item.id}')` : ''}" style="cursor: pointer;">🗑️</span>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
};
