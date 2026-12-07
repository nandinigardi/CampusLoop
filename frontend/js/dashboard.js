/* ==========================================================================
   CampusLoop — Dashboard Page Controller
   ========================================================================== */

(function () {
  'use strict';

  const SS = window.CampusLoop;
  let activityChartInstance = null;
  let dashboardData = null;

  async function getDashboardData() {
    const results = await Promise.all([
      window.CampusLoopAPI.getMyProducts(),
      window.CampusLoopAPI.getRequestsByOwner(),
      window.CampusLoopAPI.getRentalsByOwner()
    ]);
    if (!results.every(Array.isArray)) {
      throw new Error('Dashboard API returned an invalid response.');
    }

    return {
      products: results[0],
      requests: results[1],
      rentals: results[2]
    };
  }

  function getProductName(product) {
    return product.name || product.productName || '';
  }

  function getProductImage(product) {
    return product.imageUrl || product.image || product.productImage || '';
  }

  function getProductCategory(product) {
    return typeof product.category === 'string'
      ? product.category
      : product.category && product.category.name || '';
  }

  function getRequestDetails(request) {
    const product = request.product || {};
    const requester = request.requester || {};

    return {
      id: request.id,
      productId: product.id || request.productId,
      productName: product.name || request.productName || '',
      productImage: getProductImage(product) || request.productImage || '',
      requesterName: requester.fullName || request.requesterName || '',
      startDate: request.startDate,
      endDate: request.endDate,
      days: request.days || SS.daysBetween(request.startDate, request.endDate),
      amount: Number(request.amount || 0),
      status: request.status
    };
  }

  function getRentalDetails(rental) {
    const product = rental.product || {};
    const owner = rental.owner || {};

    return {
      id: rental.id,
      productId: product.id || rental.productId,
      productName: product.name || rental.productName || '',
      productImage: getProductImage(product) || rental.productImage || '',
      ownerName: owner.fullName || rental.ownerName || '',
      startDate: rental.startDate,
      endDate: rental.endDate,
      totalCost: Number(rental.totalCost || 0),
      status: rental.status
    };
  }

  function setDataSource() {
    const source = document.getElementById('dashboardDataSource');
    if (source) source.textContent = 'Live account data';
  }

  function renderSummary() {
    const myListings = dashboardData.products;
    const availableCount = myListings.filter(function (product) {
      return product.availability === 'Available';
    }).length;
    const activeRentals = dashboardData.rentals.filter(function (rental) {
      return rental.status === 'Active';
    }).length;
    const pendingRequests = dashboardData.requests.filter(function (request) {
      return request.status === 'Pending';
    });
    const completedEarnings = dashboardData.rentals
      .filter(function (rental) {
        return rental.status === 'Completed';
      })
      .reduce(function (total, rental) {
        return total + Number(rental.totalCost || 0);
      }, 0);
    document.getElementById('statListed').textContent = myListings.length;
    document.getElementById('statListedMeta').textContent =
      availableCount + ' currently available';
    document.getElementById('statActive').textContent = activeRentals;
    document.getElementById('statPending').textContent = pendingRequests.length;
    document.getElementById('statEarnings').textContent = SS.formatCurrency(completedEarnings);

  }

  function renderPendingRequests() {
    const container = document.getElementById('dashboardPendingList');
    const pending = dashboardData.requests
      .filter(function (request) {
        return request.status === 'Pending';
      })
      .slice(0, 4)
      .map(getRequestDetails);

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

    container.innerHTML = pending.map(function (request) {
      return (
        '<div class="mini-item">' +
          '<img src="' + SS.escapeHtml(request.productImage) + '" alt="' + SS.escapeHtml(request.productName) + '">' +
          '<div class="mini-item-body">' +
            '<div class="mini-item-title">' + SS.escapeHtml(request.productName) + '</div>' +
            '<div class="mini-item-meta">' + SS.escapeHtml(request.requesterName) + ' · ' +
              SS.formatDate(request.startDate) + ' (' + request.days + 'd)</div>' +
          '</div>' +
          '<div class="mini-item-right" style="display:flex;align-items:center;gap:6px;">' +
            '<span class="mini-item-price" style="margin-right:4px;">' + SS.formatCurrency(request.amount) + '</span>' +
            '<button type="button" class="btn btn-sm btn-success-soft" data-action="accept" data-id="' +
              SS.escapeHtml(request.id) + '" title="Accept request"><i data-lucide="check"></i></button>' +
            '<button type="button" class="btn btn-sm btn-danger-soft" data-action="reject" data-id="' +
              SS.escapeHtml(request.id) + '" title="Reject request"><i data-lucide="x"></i></button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    container.querySelectorAll('button[data-action]').forEach(function (button) {
      button.addEventListener('click', async function () {
        const id = button.getAttribute('data-id');
        const action = button.getAttribute('data-action');
        const status = action === 'accept' ? 'Accepted' : 'Rejected';

        try {
          await window.CampusLoopAPI.updateRequestStatus(id, status);

          SS.showToast('Rental request ' + status.toLowerCase() + '.');
          SS.updateSidebarBadges();
          await refreshDashboard();
        } catch (error) {
          console.error('Dashboard request update error:', error);
          SS.showToast('Unable to update rental request.', 'error');
        }
      });
    });

    SS.refreshIcons();
  }

  function renderRecentActivity() {
    const tbody = document.getElementById('recentActivityBody');
    const recentRentals = dashboardData.rentals
      .map(getRentalDetails)
      .sort(function (a, b) {
        return new Date(b.startDate) - new Date(a.startDate);
      })
      .slice(0, 5);

    if (!recentRentals.length) {
      tbody.innerHTML =
        '<tr><td colspan="4" style="text-align:center;padding:24px;">No rental activity recorded yet.</td></tr>';
      return;
    }

    tbody.innerHTML = recentRentals.map(function (rental) {
      return (
        '<tr>' +
          '<td>' +
            '<div class="item-cell">' +
              '<img class="item-thumb" src="' + SS.escapeHtml(rental.productImage) +
                '" alt="' + SS.escapeHtml(rental.productName) + '">' +
              '<div>' +
                '<a href="product-details.html?id=' + encodeURIComponent(rental.productId) +
                  '" class="item-cell-title">' + SS.escapeHtml(rental.productName) + '</a>' +
                '<span class="item-cell-sub">Owner: ' + SS.escapeHtml(rental.ownerName) + '</span>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td>' + SS.formatDate(rental.startDate) + ' – ' + SS.formatDate(rental.endDate) + '</td>' +
          '<td class="num-cell">' + SS.formatCurrency(rental.totalCost) + '</td>' +
          '<td><span class="' + SS.badgeClass(rental.status) + '">' +
            SS.escapeHtml(rental.status) + '</span></td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderRecentProducts() {
    const container = document.getElementById('recentProductsList');
    const products = dashboardData.products
      .sort(function (a, b) {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      })
      .slice(0, 4);

    if (!products.length) {
      container.innerHTML = '<p>No products listed yet.</p>';
      return;
    }

    container.innerHTML = products.map(function (product) {
      return (
        '<a href="product-details.html?id=' + encodeURIComponent(product.id) + '" class="mini-item">' +
          '<img src="' + SS.escapeHtml(getProductImage(product)) + '" alt="' +
            SS.escapeHtml(getProductName(product)) + '">' +
          '<div class="mini-item-body">' +
            '<div class="mini-item-title">' + SS.escapeHtml(getProductName(product)) + '</div>' +
            '<div class="mini-item-meta">' + SS.escapeHtml(getProductCategory(product)) + ' · ' +
              SS.escapeHtml(product.location) + '</div>' +
          '</div>' +
          '<div class="mini-item-right">' +
            '<div class="mini-item-price">' + SS.formatCurrency(product.pricePerDay) + '/day</div>' +
            '<span class="' + SS.badgeClass(product.availability) + '">' +
              SS.escapeHtml(product.availability) + '</span>' +
          '</div>' +
        '</a>'
      );
    }).join('');
  }

  function renderChart() {
    const canvas = document.getElementById('activityChart');
    if (!canvas || typeof window.Chart !== 'function') return;

    const now = new Date();
    const months = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      months.push(new Date(now.getFullYear(), now.getMonth() - offset, 1));
    }

    const completedRentals = dashboardData.rentals
      .filter(function (rental) {
        return rental.status === 'Completed';
      })
      .map(getRentalDetails);
    const earnings = months.map(function (month) {
      return completedRentals.reduce(function (total, rental) {
        const endDate = new Date(rental.endDate);
        return endDate.getFullYear() === month.getFullYear() &&
          endDate.getMonth() === month.getMonth()
          ? total + rental.totalCost
          : total;
      }, 0);
    });
    const rentalCounts = months.map(function (month) {
      return completedRentals.filter(function (rental) {
        const endDate = new Date(rental.endDate);
        return endDate.getFullYear() === month.getFullYear() &&
          endDate.getMonth() === month.getMonth();
      }).length;
    });

    if (activityChartInstance) {
      activityChartInstance.destroy();
    }

    activityChartInstance = new window.Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: months.map(function (month) {
          return month.toLocaleDateString('en-US', { month: 'short' });
        }),
        datasets: [
          {
            label: 'Earnings',
            data: earnings,
            backgroundColor: '#356AE6',
            borderRadius: 6,
            yAxisID: 'y'
          },
          {
            label: 'Completed Rentals',
            type: 'line',
            data: rentalCounts,
            borderColor: '#16A6A1',
            backgroundColor: '#16A6A1',
            tension: 0.35,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function (value) {
                return SS.formatCurrency(value);
              }
            }
          },
          y1: {
            beginAtZero: true,
            position: 'right',
            grid: {
              drawOnChartArea: false
            }
          }
        }
      }
    });
  }

  async function refreshDashboard() {
    try {
      dashboardData = await getDashboardData();
      setDataSource();
      renderSummary();
      renderPendingRequests();
      renderRecentActivity();
      renderRecentProducts();
      renderChart();
    } catch (error) {
      console.error('Dashboard loading error:', error);
      SS.showToast('Unable to load your dashboard. Check the backend connection.', 'error');
      document.getElementById('dashboardPendingList').innerHTML =
        '<div class="empty-state"><h3>Dashboard unavailable</h3><p>We could not load your account data. Please refresh and try again.</p></div>';
      document.getElementById('recentActivityBody').innerHTML =
        '<tr><td colspan="4" style="text-align:center;padding:24px;">Unable to load account activity.</td></tr>';
      document.getElementById('recentProductsList').innerHTML =
        '<p>Unable to load your listings.</p>';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    SS.initShell({ activePage: 'dashboard', pageTitle: 'Dashboard' });
    refreshDashboard();
  });
})();
