import { login } from '../services/authService.js';
import { navigate } from '../router/router.js';
import { store } from '../state/store.js';

export const LoginView = async () => {
    // Logic to handle form submission
    window.handleLogin = async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorMsg = document.getElementById('error-msg');
        const btn = e.target.querySelector('button');

        btn.disabled = true;
        btn.textContent = "Checking...";
        errorMsg.style.display = 'none';

        const result = await login(email, password);

        if (result.success) {
            store.setUser(result.user);
            navigate('#/');
        } else {
            errorMsg.textContent = result.error;
            errorMsg.style.display = 'block';
            btn.disabled = false;
            btn.textContent = "SIGN IN";
        }
    };

    return `
        <div class="login-layout">
            <div class="login-card">
                <div style="border-left: 4px solid var(--primary-color); padding-left: 10px; display: inline-block; margin-bottom: 20px;">
                    <h2 style="font-weight: 800; text-transform: uppercase; margin: 0;">CRUD Operations</h2>
                </div>
                
                <h3 style="margin-bottom: 10px;">SIGN IN</h3>
                <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 30px;">
                    Enter your credentials to access your account
                </p>

                <form onsubmit="handleLogin(event)">
                    <label class="form-label" for="email">Email</label>
                    <input type="email" id="email" class="form-input" placeholder="Enter your email" required />

                    <label class="form-label" for="password">Password</label>
                    <input type="password" id="password" class="form-input" placeholder="Enter your password" required />

                    <p id="error-msg" style="color: var(--danger-color); font-size: 0.9rem; display: none; margin-bottom: 15px;"></p>

                    <button type="submit" class="btn btn-block">SIGN IN</button>
                    
                    <div style="margin-top: 20px;">
                        <a href="#" style="color: var(--primary-color); font-size: 0.85rem; text-decoration: underline;">Forgot your password? Reset Password</a>
                    </div>
                     <div style="margin-top: 10px;">
                        <a href="#/register" style="color: var(--text-muted); font-size: 0.85rem;">No account? Register here</a>
                    </div>
                </form>
            </div>
        </div>
    `;
};
