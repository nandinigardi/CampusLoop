(function () {
    'use strict';

    const API_BASE_URL = 'http://localhost:8080/api';
    let csrfToken = null;

    async function getCsrfToken() {
        const response = await fetch(API_BASE_URL + '/auth/csrf', {
            credentials: 'include',
            cache: 'no-store'
        });
        if (!response.ok) {
            throw new Error('Unable to initialize a secure session.');
        }
        const data = await response.json();
        csrfToken = data.token;
        return csrfToken;
    }

    async function request(path, options) {
        const settings = Object.assign({}, options || {});
        const method = (settings.method || 'GET').toUpperCase();
        const headers = new Headers(settings.headers || {});
        settings.credentials = 'include';
        settings.cache = 'no-store';

        if (settings.body && !(settings.body instanceof FormData)) {
            headers.set('Content-Type', 'application/json');
        }
        if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
            headers.set('X-XSRF-TOKEN', await getCsrfToken());
        }

        settings.headers = headers;
        const response = await fetch(API_BASE_URL + path, settings);
        if (!response.ok) {
            const body = await response.text();
            let message = 'Request failed.';
            if (body) {
                try {
                    const errorBody = JSON.parse(body);
                    message = errorBody.message || errorBody.detail ||
                        errorBody.title || message;
                } catch (error) {
                    message = body;
                }
            }
            const requestError = new Error(message);
            requestError.status = response.status;
            throw requestError;
        }

        if (response.status === 204) return null;
        const contentType = response.headers.get('content-type') || '';
        return contentType.includes('application/json')
            ? response.json()
            : response.text();
    }

    window.CampusLoopAPI = {
        register(data) {
            return request('/auth/register', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        },

        login(email, password) {
            return request('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email: email, password: password })
            });
        },

        getCurrentUser() {
            return request('/auth/me');
        },

        logout() {
            return request('/auth/logout', { method: 'POST' });
        },

        changePassword(currentPassword, newPassword) {
            return request('/auth/password', {
                method: 'PUT',
                body: JSON.stringify({
                    currentPassword: currentPassword,
                    newPassword: newPassword
                })
            });
        },

        getProducts() {
            return request('/products');
        },

        getMyProducts() {
            return request('/products/mine');
        },

        createProduct(data) {
            return request('/products', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        },

        updateProduct(id, data) {
            return request('/products/' + encodeURIComponent(id), {
                method: 'PUT',
                body: JSON.stringify(data)
            });
        },

        deleteProduct(id) {
            return request('/products/' + encodeURIComponent(id), {
                method: 'DELETE'
            });
        },

        getRequestsByOwner() {
            return request('/requests/owner');
        },

        getRequestsByRequester() {
            return request('/requests/requester');
        },

        createRequest(data) {
            return request('/requests', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        },

        updateRequestStatus(id, status) {
            return request(
                '/requests/' + encodeURIComponent(id) + '/status?status=' +
                    encodeURIComponent(status),
                { method: 'PUT' }
            );
        },

        getRentalsByRenter() {
            return request('/rentals/renter');
        },

        getRentalsByOwner() {
            return request('/rentals/owner');
        },

        updateRentalStatus(id, status) {
            return request(
                '/rentals/' + encodeURIComponent(id) + '/status?status=' +
                    encodeURIComponent(status),
                { method: 'PUT' }
            );
        },

        getStudent() {
            return request('/students/me');
        },

        updateStudent(data) {
            return request('/students/me', {
                method: 'PUT',
                body: JSON.stringify(data)
            });
        }
    };
})();
