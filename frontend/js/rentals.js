/* ==========================================================================
   CampusLoop — My Rentals Page Controller
   ========================================================================== */

(function () {
  'use strict';

  const SS = window.CampusLoop;
  let currentTab = 'all';
  let rentals= [];
  async function loadRentals() {
    try {
        const apiRentals = await window.CampusLoopAPI.getRentalsByRenter(2);

        rentals = apiRentals.map(function (r) {
            return {
                id: r.id,
                productId: r.product.id,
                productName: r.product.name,
                productImage: r.product.imageUrl || '',
                category: r.product.category ? r.product.category.name : '',
                ownerName: r.owner.fullName,
                location: r.product.location || '',
                startDate: r.startDate,
                endDate: r.endDate,
                days: r.days,
                totalCost: Number(r.totalCost),
                status: r.status
            };
        });

        renderRentals();

    } catch (error) {
        console.error('Rentals loading error:', error);
        document.getElementById('rentalsTableBody').innerHTML =
            '<tr><td colspan="7">Unable to load rentals. Please check the backend.</td></tr>';
    }
}
 

  function updateSummaryAndCounts(rentals) {
    const active = rentals.filter(function (r) { return r.status === 'Active'; }).length;
    const upcoming = rentals.filter(function (r) { return r.status === 'Upcoming'; }).length;
    const completed = rentals.filter(function (r) { return r.status === 'Completed'; }).length;

    document.getElementById('rentalStatActive').textContent = active;
    document.getElementById('rentalStatUpcoming').textContent = upcoming;
    document.getElementById('rentalStatCompleted').textContent = completed;

    document.getElementById('countRentAll').textContent = rentals.length;
    document.getElementById('countRentActive').textContent = active;
    document.getElementById('countRentUpcoming').textContent = upcoming;
    document.getElementById('countRentCompleted').textContent = completed;
  }

  function renderRentals() {
    const allRentals = rentals;
    updateSummaryAndCounts(allRentals);

    const list = currentTab === 'all'
      ? allRentals
      : allRentals.filter(function (r) { return r.status === currentTab; });

    const tbody = document.getElementById('rentalsTableBody');

    if (!list.length) {
      tbody.innerHTML =
        '<tr><td colspan="7">' +
          '<div class="empty-state">' +
            '<div class="empty-icon"><i data-lucide="calendar-x"></i></div>' +
            '<h3>No rentals in this category</h3>' +
            '<p>Browse available campus gear to book your next rental.</p>' +
            '<a href="products.html" class="btn btn-primary">Explore Items</a>' +
          '</div>' +
        '</td></tr>';
      SS.refreshIcons();
      return;
    }

    tbody.innerHTML = list.map(function (r) {
      const actionBtn = r.status === 'Active'
        ? '<button type="button" class="btn btn-sm btn-outline" data-complete="' + SS.escapeHtml(r.id) + '">Mark Returned</button>'
        : '<a href="product-details.html?id=' + encodeURIComponent(r.productId) + '" class="btn btn-sm btn-outline">View Item</a>';

      return (
        '<tr>' +
          '<td>' +
            '<div class="item-cell">' +
              '<img class="item-thumb" src="' + SS.escapeHtml(r.productImage) + '" alt="' + SS.escapeHtml(r.productName) + '">' +
              '<div>' +
                '<a href="product-details.html?id=' + encodeURIComponent(r.productId) + '" class="item-cell-title">' + SS.escapeHtml(r.productName) + '</a>' +
                '<span class="item-cell-sub">' + SS.escapeHtml(r.category) + ' · ' + r.days + ' days</span>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td>' +
            '<div style="font-weight:600;color:var(--primary);">' + SS.escapeHtml(r.ownerName) + '</div>' +
            '<div style="font-size:0.76rem;color:var(--muted);">' + SS.escapeHtml(r.location) + '</div>' +
          '</td>' +
          '<td style="white-space:nowrap;font-size:0.84rem;">' + SS.formatDate(r.startDate) + '</td>' +
          '<td style="white-space:nowrap;font-size:0.84rem;">' + SS.formatDate(r.endDate) + '</td>' +
          '<td class="num-cell">' + SS.formatCurrency(r.totalCost) + '</td>' +
          '<td><span class="' + SS.badgeClass(r.status) + '">' + SS.escapeHtml(r.status) + '</span></td>' +
          '<td style="text-align:right;white-space:nowrap;">' + actionBtn + '</td>' +
        '</tr>'
      );
    }).join('');

    tbody.querySelectorAll('button[data-complete]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
        const id = btn.getAttribute('data-complete');

        try {
            await window.CampusLoopAPI.updateRentalStatus(id, 'Completed');

            SS.showToast('Rental marked as returned and moved to history.');

            await loadRentals();

        } catch (error) {
            console.error('Rental status update error:', error);
            SS.showToast('Unable to update rental status.', 'error');
        }
    });
});
    SS.refreshIcons();
  }

  document.addEventListener('DOMContentLoaded', function () {
    SS.initShell({ activePage: 'my-rentals', pageTitle: 'My Rentals' });

    document.querySelectorAll('#rentalsTabs .tab-btn').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('#rentalsTabs .tab-btn').forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        currentTab = tab.getAttribute('data-status');
        renderRentals();
      });
    });

    loadRentals();
  });
})();
