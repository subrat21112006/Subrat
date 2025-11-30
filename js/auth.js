// Toggle password visibility
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eyeIcon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        eyeIcon.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
        `;
    } else {
        passwordInput.type = 'password';
        eyeIcon.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
        `;
    }
}

// Handle Login
async function handleLogin() {
    const rollNo = document.getElementById('rollNo').value.trim();
    const password = document.getElementById('password').value;
    
    if (!rollNo || !password) {
        showError('errorMessage', 'Please fill in all fields');
        return;
    }
    
    const btnText = document.getElementById('btnText');
    const btnSpinner = document.getElementById('btnSpinner');
    const submitBtn = document.querySelector('.btn-primary');
    
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnSpinner.style.display = 'block';
    
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ roll_no: rollNo, password: password })
        });
        
        if (!response.ok) {
            throw new Error('Invalid credentials');
        }
        
        const data = await response.json();
        
        // Fetch user details
        const userResponse = await fetch(`${CONFIG.API_BASE_URL}/auth/me?roll_no=${rollNo}`);
        const userData = await userResponse.json();
        
        saveUser(userData);
        localStorage.setItem(CONFIG.STORAGE_KEYS.TOKEN, data.access_token);
        
        redirectToDashboard(userData.role);
        
    } catch (error) {
        showError('errorMessage', error.message || 'Login failed. Please try again.');
        btnText.style.display = 'block';
        btnSpinner.style.display = 'none';
        submitBtn.disabled = false;
    }
}

// Handle Register
async function handleRegister() {
    const name = document.getElementById('name').value.trim();
    const rollNo = document.getElementById('rollNo').value.trim();
    const email = document.getElementById('email').value.trim();
    const role = document.getElementById('role').value;
    const password = document.getElementById('password').value;
    
    if (!name || !rollNo || !email || !role || !password) {
        showError('errorMessage', 'Please fill in all fields');
        return;
    }
    
    const btnText = document.getElementById('btnText');
    const btnSpinner = document.getElementById('btnSpinner');
    const submitBtn = document.querySelector('.btn-primary');
    
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnSpinner.style.display = 'block';
    
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: name,
                roll_no: rollNo,
                email: email,
                role: role,
                password: password
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Registration failed');
        }
        
        alert('Registration successful! Please login.');
        window.location.href = 'login.html';
        
    } catch (error) {
        showError('errorMessage', error.message);
        btnText.style.display = 'block';
        btnSpinner.style.display = 'none';
        submitBtn.disabled = false;
    }
}

// Logout
function handleLogout() {
    clearUser();
    window.location.href = 'login.html';
}

// Check if already logged in
if (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html')) {
    if (isLoggedIn()) {
        const user = getUser();
        redirectToDashboard(user.role);
    }
}