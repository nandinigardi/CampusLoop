/* ==========================================================================
   CampusLoop — Dashboard Page Controller
   ========================================================================== */

(function () {
  'use strict';

  const SS = window.CampusLoop;
  let activityChartInstance = null;

  function renderSummary() {
    const stats = SS.Store.getStats();
    const myListings = SS.Store.getMyListings();
    const availableCount = myListings.filter(function (p) { return p.availability === 'Available'; }).length;

    document.getElementById('statListed').textContent = stats.totalListed;
    document.getElementById('statListedMeta').textContent = availableCount + ' currently available';
    document.getElementById('statActive').textContent = stats.activeRentals;
    document.getElementById('statPending').textContent = stats.pendingRequests;
    document.getElementById('statEarnings').textContent = SS.formatCurrency(stats.totalEarnings);
  }

  function renderPendingRequests() {
    const container = document.getElementById('dashboardPendingList');
    const pending = SS.Store.getRequests().filter(function (r) { return r.status === 'Pending'; });

    if (!pending.length) {
      container.innerHTML =
        '<div class="empty-state" style="padding:28px 12px;">' +
          '<div class="empty-icon"><i data-lucide="check-circle-2"></i></div>' +
          '<h3>All caught up</h3>' +
          '<p style="margin-bottom:0;">No pending rental requests right now.</p>' +
        '</div>';
      SS.refreshIcons();
      return;
    }

    container.innerHTML = pending.slice(0, 4).map(function (req) {
      return (
        '<div class="mini-item">' +
          '<img src="' + SS.escapeHtml(req.productImage) + '" alt="' + SS.escapeHtml(req.productName) + '">' +
          '<div class="mini-item-body">' +
            '<div class="mini-item-title">' + SS.escapeHtml(req.productName) + '</div>' +
            '<div class="mini-item-meta">' +
              SS.escapeHtml(req.requesterName) + ' · ' + SS.formatDate(req.startDate) + ' (' + req.days + 'd)' +
            '</div>' +
          '</div>' +
          '<div class="mini-item-right" style="display:flex;align-items:center;gap:6px;">' +
            '<span class="mini-item-price" style="margin-right:4px;">' + SS.formatCurrency(req.amount) + '</span>' +
            '<button type="button" class="btn btn-sm btn-success-soft" data-action="accept" data-id="' + SS.escapeHtml(req.id) + '" title="Accept request">' +
              '<i data-lucide="check"></i>' +
            '</button>' +
            '<button type="button" class="btn btn-sm btn-danger-soft" data-action="reject" data-id="' + SS.escapeHtml(req.id) + '" title="Reject request">' +
              '<i data-lucide="x"></i>' +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    container.querySelectorAll('button[data-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');
        const nextStatus = action === 'accept' ? 'Accepted' : 'Rejected';
        SS.Store.updateRequestStatus(id, nextStatus);
        SS.showToast('Rental request ' + nextStatus.toLowerCase() + '.');
        renderSummary();
        renderPendingRequests();
        SS.updateSidebarBadges();
      });
    });

    SS.refreshIcons();
  }

  function renderRecentActivity() {
    const tbody = document.getElementById('recentActivityBody');
    const rentals = SS.Store.getRentals().slice(0, 5);

    if (!rentals.length) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:24px;">No rental activity recorded yet.</td></tr>';
      return;
    }

    tbody.innerHTML = rentals.map(function (r) {
      return (
        '<tr>' +
          '<td>' +
            '<div class="item-cell">' +
              '<img class="item-thumb" src="' + SS.escapeHtml(r.productImage) + '" alt="' + SS.escapeHtml(r.productName) + '">' +
              '<div>' +
                '<a href="product-details.html?id=' + encodeURIComponent(r.productId) + '" class="item-cell-title">' + SS.escapeHtml(r.productName) + '</a>' +
                '<span class="item-cell-sub">Owner: ' + SS.escapeHtml(r.ownerName) + '</span>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td style="white-space:nowrap;font-size:0.82rem;color:var(--muted);">' +
            SS.formatDate(r.startDate) + ' – ' + SS.formatDate(r.endDate) +
          '</td>' +
          '<td class="num-cell">' + SS.formatCurrency(r.totalCost) + '</td>' +
          '<td><span class="' + SS.badgeClass(r.status) + '">' + SS.escapeHtml(r.status) + '</span></td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderRecentProducts() {
    const container = document.getElementById('recentProductsList');
    const products = SS.Store.getProducts().slice(0, 4);

    container.innerHTML = products.map(function (p) {
      return (
        '<a href="product-details.html?id=' + encodeURIComponent(p.id) + '" class="mini-item">' +
          '<img src="' + SS.escapeHtml(p.image) + '" alt="' + SS.escapeHtml(p.name) + '">' +
          '<div class="mini-item-body">' +
            '<div class="mini-item-title">' + SS.escapeHtml(p.name) + '</div>' +
            '<div class="mini-item-meta">' + SS.escapeHtml(p.category) + ' · ' + SS.escapeHtml(p.location) + '</div>' +
          '</div>' +
          '<div class="mini-item-right">' +
            '<div class="mini-item-price">' + SS.formatCurrency(p.pricePerDay) + '<span style="font-weight:400;color:var(--muted);font-size:0.74rem;">/day</span></div>' +
            '<span class="' + SS.badgeClass(p.availability) + '" style="margin-top:4px;">' + SS.escapeHtml(p.availability) + '</span>' +
          '</div>' +
        '</a>'
      );
    }).join('');
  }

  function renderChart() {
    const canvas = document.getElementById('activityChart');
    if (!canvas || typeof window.Chart !== 'function') return;

    if (activityChartInstance) {
      activityChartInstance.destroy();
    }

    const ctx = canvas.getContext('2d');
    activityChartInstance = new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
        datasets: [
          {
            label: 'Earnings ($)',
            data: [42, 58, 76, 64, 92, 108],
            backgroundColor: '#356AE6',
            borderRadius: 6,
            barPercentage: 0.55,
            yAxisID: 'y'
          },
          {
            label: 'Completed Rentals',
            type: 'line',
            data: [3, 4, 6, 5, 7, 8],
            borderColor: '#16A6A1',
            backgroundColor: '#16A6A1',
            borderWidth: 2.5,
            tension: 0.35,
            pointRadius: 3.5,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              boxWidth: 10,
              boxHeight: 10,
              usePointStyle: true,
              color: '#718096',
              font: { family: 'Inter, sans-serif', size: 12, weight: '500' }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#718096', font: { size: 12 } }
          },
          y: {
            position: 'left',
            beginAtZero: true,
            grid: { color: '#EDF2F7' },
            ticks: {
              color: '#718096',
              font: { size: 11 },
              callback: function (v) { return '$' + v; }
            }
          },
          y1: {
            position: 'right',
            beginAtZero: true,
            grid: { drawOnChartArea: false },
            ticks: { color: '#16A6A1', stepSize: 2, font: { size: 11 } }
          }
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    SS.initShell({ activePage: 'dashboard', pageTitle: 'Dashboard' });
    renderSummary();
    renderPendingRequests();
    renderRecentActivity();
    renderRecentProducts();
    renderChart();
  });
})();
