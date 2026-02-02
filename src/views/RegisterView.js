import { register } from '../services/authService.js';
import { navigate } from '../router/router.js';

export const RegisterView = async () => {
    window.handleRegister = async (e) => {
        e.preventDefault();
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const firstName = document.getElementById('reg-name').value;

        const errorMsg = document.getElementById('reg-error-msg');
        const btn = e.target.querySelector('button');

        btn.disabled = true;

        const result = await register({ email, password, firstName });

        if (result.success) {
            navigate('#/');
        } else {
            errorMsg.textContent = result.error;
            errorMsg.style.display = 'block';
            btn.disabled = false;
        }
    };

    return `
        <div class="login-layout">
            <div class="login-card">
                 <div style="border-left: 4px solid var(--primary-color); padding-left: 10px; display: inline-block; margin-bottom: 20px;">
                    <h2 style="font-weight: 800; text-transform: uppercase; margin: 0;">CRUD Operations</h2>
                </div>
                
                <h3 style="margin-bottom: 20px;">REGISTER A NEW ACCOUNT</h3>

                <form onsubmit="handleRegister(event)">
                     <label class="form-label" for="reg-name">Full Name</label>
                    <input type="text" id="reg-name" class="form-input" placeholder="Your Name" required />

                    <label class="form-label" for="reg-email">Email</label>
                    <input type="email" id="reg-email" class="form-input" placeholder="Enter your email" required />

                    <label class="form-label" for="reg-password">Password</label>
                    <input type="password" id="reg-password" class="form-input" placeholder="Enter your password" required />

                    <p id="reg-error-msg" style="color: var(--danger-color); font-size: 0.9rem; display: none; margin-bottom: 15px;"></p>

                    <button type="submit" class="btn btn-block">REGISTER</button>
                    
                     <div style="margin-top: 15px;">
                        <a href="#/login" style="color: var(--text-muted); font-size: 0.85rem;">Already have an account? Sign In</a>
                    </div>
                </form>
            </div>
        </div>
    `;
};
