(function () {
    'use strict';

    const API_BASE_URL = 'http://localhost:8080/api';

    window.CampusLoopAPI = {

        // Fetch all products
        async getProducts() {
            const response = await fetch(API_BASE_URL + '/products');

            if (!response.ok) {
                throw new Error('Unable to fetch products');
            }

            return await response.json();
        },

        // Save a new product
        async createProduct(productData) {
            const response = await fetch(API_BASE_URL + '/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(productData)
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || 'Unable to create product');
            }

            return await response.json();
       },

        // Update an existing product
        async updateProduct(id, productData) {
            const response = await fetch(API_BASE_URL + '/products/' + id, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(productData)
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || 'Unable to update product');
            }

            return await response.json();
        },
        
// Delete an existing product
async deleteProduct(id) {
    const response = await fetch(API_BASE_URL + '/products/' + id, {
        method: 'DELETE'
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || 'Unable to delete product');
    }

    return await response.text();
},
// Fetch requests received by an owner
async getRequestsByOwner(ownerId) {
    const response = await fetch(
        API_BASE_URL + '/requests/owner/' + ownerId
    );

    if (!response.ok) {
        throw new Error('Unable to fetch rental requests');
    }

    return await response.json();
},

// Update rental request status
async updateRequestStatus(id, status) {
    const response = await fetch(
        API_BASE_URL + '/requests/' + id + '/status?status=' + status,
        {
            method: 'PUT'
        }
    );

    if (!response.ok) {
        throw new Error('Unable to update request status');
    }

    return await response.json();
},
// Fetch rentals of a student
async getRentalsByRenter(renterId) {
    const response = await fetch(
        API_BASE_URL + '/rentals/renter/' + renterId
    );

    if (!response.ok) {
        throw new Error('Unable to fetch rentals');
    }

    return await response.json();
},

// Update rental status
async updateRentalStatus(id, status) {
    const response = await fetch(
        API_BASE_URL + '/rentals/' + id + '/status?status=' + status,
        {
            method: 'PUT'
        }
    );

    if (!response.ok) {
        throw new Error('Unable to update rental status');
    }

    return await response.json();
},
// Fetch student details
async getStudentById(id) {
    const response = await fetch(
        API_BASE_URL + '/students/' + id
    );

    if (!response.ok) {
        throw new Error('Unable to fetch student details');
    }

    return await response.json();
},
// Update student profile
async updateStudent(id, studentData) {
    const response = await fetch(
        API_BASE_URL + '/students/' + id,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(studentData)
        }
    );

    if (!response.ok) {
        throw new Error('Unable to update student profile');
    }

    return await response.json();
},
// Fetch rentals by owner
async getRentalsByOwner(ownerId) {
    const response = await fetch(
        API_BASE_URL + '/rentals/owner/' + ownerId
    );

    if (!response.ok) {
        throw new Error('Unable to fetch owner rentals');
    }

    return await response.json();
},
    };

})();