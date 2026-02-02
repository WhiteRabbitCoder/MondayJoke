/* src/components/Modal.js */

/**
 * Generic Modal Component.
 * @param {object} props
 * @param {string} props.id - Modal ID
 * @param {string} props.title - Modal Title
 * @param {string} props.content - HTML Content
 * @param {string} props.actionBtnText - Text for primary button
 * @param {Function} props.onAction - Callback when primary button is clicked
 */
export const Modal = ({ id, title, content, actionBtnText = 'Save', onAction }) => {
    // Sanitize ID for function name (replace dashes with underscores)
    const safeId = id.replace(/-/g, '_');

    // We attach the action handler to window for simplicity in this vanilla setup
    const actionHandlerName = `handleModalAction_${safeId}`;
    window[actionHandlerName] = async (e) => {
        const modal = document.getElementById(id);
        const btn = e.target;
        btn.disabled = true;
        btn.textContent = 'Processing...';

        try {
            await onAction(e); // Pass event to callback
            // Close modal on success
            modal.style.display = 'none';
        } catch (error) {
            console.error(error);
            alert('Error: ' + error.message);
        } finally {
            btn.disabled = false;
            btn.textContent = actionBtnText;
        }
    };

    // Close handler
    const closeHandlerName = `closeModal_${safeId}`;
    window[closeHandlerName] = () => {
        document.getElementById(id).style.display = 'none';
    };

    return `
        <div id="${id}" class="modal-overlay" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; justify-content: center; align-items: center;">
            <div class="modal-content" style="background: white; padding: 25px; border-radius: 8px; width: 100%; max-width: 500px; position: relative;">
                <span onclick="${closeHandlerName}()" style="position: absolute; top: 15px; right: 20px; font-size: 1.5rem; cursor: pointer;">&times;</span>
                <h2 style="margin-bottom: 20px;">${title}</h2>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer" style="margin-top: 25px; text-align: right;">
                    <button class="btn btn-secondary" onclick="${closeHandlerName}()" style="margin-right: 10px; background: #ddd; color: #333;">Cancel</button>
                    <button class="btn" onclick="${actionHandlerName}(event)">${actionBtnText}</button>
                </div>
            </div>
        </div>
    `;
};
