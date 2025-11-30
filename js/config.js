
const CONFIG = {
    API_BASE_URL: 'http://localhost:8000',
    STORAGE_KEYS: {
        USER: 'ems_user',
        TOKEN: 'ems_token'
    }
};

// Get stored user data
function getUser() {
    const userStr = localStorage.getItem(CONFIG.STORAGE_KEYS.USER);
    return userStr ? JSON.parse(userStr) : null;
}

// Save user data
function saveUser(user) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.USER, JSON.stringify(user));
}

// Clear user data
function clearUser() {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
}

// Check if user is logged in
function isLoggedIn() {
    return getUser() !== null;
}

// Redirect based on role
function redirectToDashboard(role) {
    switch(role) {
        case 'student':
            window.location.href = 'student-dashboard.html';
            break;
        case 'faculty':
            window.location.href = 'faculty-dashboard.html';
            break;
        case 'organiser':
            window.location.href = 'organiser-dashboard.html';
            break;
        default:
            window.location.href = 'login.html';
    }
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Show error
function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('show');
        setTimeout(() => errorEl.classList.remove('show'), 5000);
    }
}