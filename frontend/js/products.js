/* ==========================================================================
   CampusLoop — Explore Items & Product Details Controller
   ========================================================================== */

(function () {
  'use strict';

  const SS = window.CampusLoop;
  let signedInUserId = null;

  function buildProductCardHtml(p) {
    return (
      '<article class="product-card">' +
        '<div class="product-media">' +
          '<img src="' + SS.escapeHtml(p.image) + '" alt="' + SS.escapeHtml(p.name) + '">' +
          '<span class="' + SS.badgeClass(p.availability) + '">' + SS.escapeHtml(p.availability) + '</span>' +
        '</div>' +
        '<div class="product-body">' +
          '<div class="product-meta-top">' +
            '<span class="category-pill">' + SS.escapeHtml(p.category) + '</span>' +
            '<span class="product-location"><i data-lucide="map-pin"></i>' + SS.escapeHtml(p.location) + '</span>' +
          '</div>' +
          '<h3 class="product-title">' + SS.escapeHtml(p.name) + '</h3>' +
          '<div class="product-owner">Listed by ' + SS.escapeHtml(p.ownerName) +
            (String(p.ownerId) === String(signedInUserId) ? ' (You)' : '') + '</div>' +
          '<div class="product-footer">' +
            '<div class="product-price">' + SS.formatCurrency(p.pricePerDay) + ' <span>/ day</span></div>' +
            '<a href="product-details.html?id=' + encodeURIComponent(p.id) + '" class="btn btn-sm btn-primary">' +
              'View Details' +
            '</a>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  /* ------------------------------------------------------------------------
     Page 2: Explore Items (products.html)
     ------------------------------------------------------------------------ */

  function initExplorePage() {
    const searchEl = document.getElementById('filterSearch');
    const categoryEl = document.getElementById('filterCategory');
    const priceEl = document.getElementById('filterPrice');
    const availEl = document.getElementById('filterAvailability');
    const sortEl = document.getElementById('filterSort');
    const gridEl = document.getElementById('productsGrid');
    const countEl = document.getElementById('resultsCount');
    let products = [];
    async function loadProducts() {
    try {
        const results = await Promise.all([
          window.CampusLoopAPI.getProducts(),
          window.CampusLoopAPI.getCurrentUser()
        ]);
        const apiProducts = results[0];
        signedInUserId = results[1].id;

        products = apiProducts.map(function (p) {
            return {
                id: p.id,
                name: p.name,
                category: p.category ? p.category.name : '',
                description: p.description || '',
                pricePerDay: Number(p.pricePerDay || 0),
                deposit: Number(p.deposit || 0),
                availability: p.availability,
                location: p.location || '',
                image: p.imageUrl || '',
                ownerId: p.owner ? p.owner.id : '',
                ownerName: p.owner ? p.owner.fullName : '',
                ownerCollege: p.owner ? p.owner.college : '',
                createdAt: p.createdAt || ''
            };
        });
        console.log('Products loaded from backend:', products);

        renderCatalog();

    } catch (error) {
        console.error('Product loading error:', error);
        gridEl.innerHTML = '<p>Unable to load products. Please check the backend.</p>';
    }
}

    const urlQuery = new URLSearchParams(window.location.search).get('q') || '';
    if (urlQuery) {
      searchEl.value = urlQuery;
    }

    SS.initShell({
      activePage: 'products',
      pageTitle: 'Explore Items',
      onSearch: function (q) {
        searchEl.value = q;
        renderCatalog();
      }
    });

    function matchesPrice(price, range) {
      if (range === 'under500') return price < 500;
      if (range === '500to1000') return price >= 500 && price <= 1000;
      if (range === 'over1000') return price > 1000;
      return true;
    }

    function renderCatalog() {
      const q = searchEl.value.trim().toLowerCase();
      const cat = categoryEl.value;
      const priceRange = priceEl.value;
      const avail = availEl.value;
      const sortBy = sortEl.value;

      let list = products.filter(function (p) {
        const textMatch = !q ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.ownerName.toLowerCase().includes(q);
        const catMatch = cat === 'all' || p.category === cat;
        const priceMatch = matchesPrice(Number(p.pricePerDay), priceRange);
        const availMatch = avail === 'all' || p.availability === avail;
        return textMatch && catMatch && priceMatch && availMatch;
      });

      list.sort(function (a, b) {
        if (sortBy === 'price-asc') return a.pricePerDay - b.pricePerDay;
        if (sortBy === 'price-desc') return b.pricePerDay - a.pricePerDay;
        if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
        return String(b.createdAt).localeCompare(String(a.createdAt));
      });

      countEl.textContent = list.length + (list.length === 1 ? ' item' : ' items');

      if (!list.length) {
        gridEl.innerHTML =
          '<div class="card empty-state" style="grid-column:1 / -1;">' +
            '<div class="empty-icon"><i data-lucide="search-x"></i></div>' +
            '<h3>No matching items found</h3>' +
            '<p>Try clearing your search keyword or adjusting the category and price filters.</p>' +
            '<button type="button" class="btn btn-outline" id="resetFiltersBtn">Reset Filters</button>' +
          '</div>';
        SS.refreshIcons();
        const resetBtn = document.getElementById('resetFiltersBtn');
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            searchEl.value = '';
            categoryEl.value = 'all';
            priceEl.value = 'all';
            availEl.value = 'all';
            sortEl.value = 'newest';
            renderCatalog();
          });
        }
        return;
      }

      gridEl.innerHTML = list.map(buildProductCardHtml).join('');
      SS.refreshIcons();
    }

    [searchEl, categoryEl, priceEl, availEl, sortEl].forEach(function (el) {
      el.addEventListener('input', renderCatalog);
      el.addEventListener('change', renderCatalog);
    });

    loadProducts();
  }

  /* ------------------------------------------------------------------------
     Page 3: Product Details (product-details.html)
     ------------------------------------------------------------------------ */

  function toIsoDate(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

    async function initDetailsPage() {
    SS.initShell({ activePage: 'products', pageTitle: 'Product Details' });

    const rootEl = document.getElementById('productDetailRoot');
    const relatedEl = document.getElementById('relatedItemsGrid');
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    const results = await Promise.all([
      window.CampusLoopAPI.getProducts(),
      window.CampusLoopAPI.getCurrentUser()
    ]);
    const apiProducts = results[0];
    signedInUserId = results[1].id;

const products = apiProducts.map(function (p) {
    return {
        id: p.id,
        name: p.name,
        category: p.category ? p.category.name : '',
        description: p.description || '',
        pricePerDay: Number(p.pricePerDay || 0),
        deposit: Number(p.deposit || 0),
        availability: p.availability,
        location: p.location || '',
        image: p.imageUrl || '',
        ownerId: p.owner ? p.owner.id : '',
        ownerName: p.owner ? p.owner.fullName : '',
        ownerCollege: p.owner ? p.owner.college : '',
        createdAt: p.createdAt || ''
    };
});

const product = (id && products.find(function (p) {
    return String(p.id) === id;
})) || products[0];
    if (!product) {
      rootEl.innerHTML =
        '<div class="card empty-state">' +
          '<div class="empty-icon"><i data-lucide="package-x"></i></div>' +
          '<h3>Product not found</h3>' +
          '<p>This item may have been removed from the marketplace.</p>' +
          '<a href="products.html" class="btn btn-primary">Explore Items</a>' +
        '</div>';
      SS.refreshIcons();
      return;
    }

    const isOwner = String(product.ownerId) === String(signedInUserId);
    const isAvailable = product.availability === 'Available';
    const defaultStart = toIsoDate(1);
    const defaultEnd = toIsoDate(4);

    rootEl.innerHTML =
      '<div class="details-layout">' +
        '<div class="details-gallery">' +
          '<div class="details-image-frame">' +
            '<img src="' + SS.escapeHtml(product.image) + '" alt="' + SS.escapeHtml(product.name) + '">' +
          '</div>' +
          '<div class="details-specs">' +
            '<div class="spec-box">' +
              '<span class="spec-label">Daily Rate</span>' +
              '<span class="spec-val">' + SS.formatCurrency(product.pricePerDay) + ' / day</span>' +
            '</div>' +
            '<div class="spec-box">' +
              '<span class="spec-label">Security Deposit</span>' +
              '<span class="spec-val">' + SS.formatCurrency(product.deposit) + '</span>' +
            '</div>' +
            '<div class="spec-box">' +
              '<span class="spec-label">Pickup Location</span>' +
              '<span class="spec-val">' + SS.escapeHtml(product.location) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-body" style="display:flex;flex-direction:column;gap:18px;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
              '<span class="category-pill">' + SS.escapeHtml(product.category) + '</span>' +
              '<span class="' + SS.badgeClass(product.availability) + '">' + SS.escapeHtml(product.availability) + '</span>' +
            '</div>' +

            '<div>' +
              '<h2 style="margin:0 0 8px;font-size:1.38rem;font-weight:700;color:var(--primary);line-height:1.3;">' + SS.escapeHtml(product.name) + '</h2>' +
              '<p style="margin:0;font-size:0.9rem;color:var(--text);line-height:1.6;">' + SS.escapeHtml(product.description) + '</p>' +
            '</div>' +

            '<div class="owner-box">' +
              '<div class="owner-avatar">' + SS.escapeHtml(SS.getInitials(product.ownerName)) + '</div>' +
              '<div style="min-width:0;flex:1;">' +
                '<div style="font-weight:600;color:var(--primary);font-size:0.9rem;">' +
                  SS.escapeHtml(product.ownerName) + (isOwner ? ' (Your Listing)' : '') +
                '</div>' +
                '<div style="font-size:0.78rem;color:var(--muted);">' +
                  SS.escapeHtml(product.ownerCollege || 'Campus Student') +
                '</div>' +
              '</div>' +
            '</div>' +

            '<form id="rentalBookingForm" style="display:flex;flex-direction:column;gap:14px;">' +
              '<div class="form-grid-2">' +
                '<div class="form-group">' +
                  '<label for="rentStartDate" class="form-label">Start Date</label>' +
                  '<input type="date" id="rentStartDate" class="form-control" value="' + defaultStart + '" min="' + toIsoDate(0) + '" required>' +
                '</div>' +
                '<div class="form-group">' +
                  '<label for="rentEndDate" class="form-label">End Date</label>' +
                  '<input type="date" id="rentEndDate" class="form-control" value="' + defaultEnd + '" min="' + toIsoDate(1) + '" required>' +
                '</div>' +
              '</div>' +

              '<div class="cost-summary">' +
                '<div class="cost-row">' +
                  '<span id="costBreakdownLabel">Rental fee (3 days × ' + SS.formatCurrency(product.pricePerDay) + ')</span>' +
                  '<strong id="costSubtotal">' + SS.formatCurrency(product.pricePerDay * 3) + '</strong>' +
                '</div>' +
                '<div class="cost-row">' +
                  '<span>Refundable security deposit</span>' +
                  '<span>' + SS.formatCurrency(product.deposit) + '</span>' +
                '</div>' +
                '<div class="cost-row total">' +
                  '<span>Estimated Total (incl. deposit)</span>' +
                  '<span id="costTotal">' + SS.formatCurrency(product.pricePerDay * 3 + Number(product.deposit)) + '</span>' +
                '</div>' +
              '</div>' +

              '<div id="bookingError" class="form-error"></div>' +

              (isOwner
                ? '<a href="my-listings.html" class="btn btn-outline" style="width:100%;"><i data-lucide="pencil"></i> Manage in My Listings</a>'
                : '<button type="submit" id="requestRentalBtn" class="btn btn-primary" style="width:100%;height:42px;" ' + (!isAvailable ? 'disabled' : '') + '>' +
                    '<i data-lucide="send"></i> ' + (isAvailable ? 'Request Rental' : 'Currently ' + SS.escapeHtml(product.availability)) +
                  '</button>'
              ) +
            '</form>' +
          '</div>' +
        '</div>' +
      '</div>';

    const startInput = document.getElementById('rentStartDate');
    const endInput = document.getElementById('rentEndDate');
    const breakdownLabel = document.getElementById('costBreakdownLabel');
    const subtotalEl = document.getElementById('costSubtotal');
    const totalEl = document.getElementById('costTotal');
    const errorEl = document.getElementById('bookingError');
    const formEl = document.getElementById('rentalBookingForm');

    function updateCostEstimate() {
      const days = SS.daysBetween(startInput.value, endInput.value);
      if (days <= 0) {
        breakdownLabel.textContent = 'Select a valid end date after start date';
        subtotalEl.textContent = SS.formatCurrency(0);
        totalEl.textContent = SS.formatCurrency(product.deposit);
        return 0;
      }
      const rentalFee = days * Number(product.pricePerDay);
      const total = rentalFee + Number(product.deposit);
      breakdownLabel.textContent = 'Rental fee (' + days + (days === 1 ? ' day' : ' days') + ' × ' + SS.formatCurrency(product.pricePerDay) + ')';
      subtotalEl.textContent = SS.formatCurrency(rentalFee);
      totalEl.textContent = SS.formatCurrency(total);
      errorEl.textContent = '';
      return days;
    }

    startInput.addEventListener('change', updateCostEstimate);
    endInput.addEventListener('change', updateCostEstimate);

    if (formEl && !isOwner) {
      formEl.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!isAvailable) return;
        const days = updateCostEstimate();
        if (days <= 0) {
          errorEl.textContent = 'End date must be at least 1 day after start date.';
          return;
        }

        const btn = document.getElementById('requestRentalBtn');
        if (btn) btn.disabled = true;
        try {
          await window.CampusLoopAPI.createRequest({
            product: { id: product.id },
            startDate: startInput.value,
            endDate: endInput.value
          });
          SS.showToast('Rental request sent to the listing owner.');
          if (btn) {
            btn.innerHTML = '<i data-lucide="check"></i> Request Sent';
            SS.refreshIcons();
          }
        } catch (error) {
          console.error('Rental request submission error:', error);
          errorEl.textContent = error.message || 'Unable to send your rental request.';
          if (btn) btn.disabled = false;
        }
      });
    }

    // Related Items
    let related = products.filter(function (p) {
      return p.id !== product.id && p.category === product.category;
    });
    if (related.length < 3) {
      const others = products.filter(function (p) {
        return p.id !== product.id && p.category !== product.category;
      });
      related = related.concat(others);
    }
    relatedEl.innerHTML = related.slice(0, 3).map(buildProductCardHtml).join('');
    SS.refreshIcons();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const page = document.body.getAttribute('data-page');
    if (page === 'product-details') {
      initDetailsPage();
    } else {
      initExplorePage();
    }
  });
})();
