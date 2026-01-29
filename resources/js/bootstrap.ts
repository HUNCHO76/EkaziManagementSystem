import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// Set up CSRF token for axios
function setCsrfToken() {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (token) {
        window.axios.defaults.headers.common['X-CSRF-TOKEN'] = token;
    }
}

// Try to set CSRF token immediately
setCsrfToken();

// Also set it when DOM is ready in case meta tag wasn't there yet
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setCsrfToken);
}
