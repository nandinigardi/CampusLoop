/* ==========================================================================
   CampusLoop — Dashboard Page Controller
   ========================================================================== */

(function () {
  'use strict';

  const SS = window.CampusLoop;
  const OWNER_ID = 1;
  let activityChartInstance = null;
  let dashboardData = null;

  function getDashboardData() {
    return Promise.all([
      window.CampusLoopAPI.getProducts(),
      window.CampusLoopAPI.getRequestsByOwner(OWNER_ID),
      window.CampusLoopAPI.getRentalsByOwner(OWNER_ID)
    ]).then(function (results) {
      if (!results.every(Array.isArray)) {
        throw new Error('Dashboard API returned an invalid response.');
      }

      return {
        source: 'live',
        products: results[0],
        requests: results[1],
        rentals: results[2]
      };
    }).catch(function (error) {
      console.error('Dashboard API unavailable; using demo data:', error);
      SS.showToast(
        'Backend unavailable — showing demo data. Start the CampusLoop backend on port 8080 for live data.',
        'error'
      );

      return {
        source: 'demo',
        products: SS.Store.getProducts(),
        requests: SS.Store.getRequests(),
        rentals: SS.Store.getRentals()
      };
    });
  }

  function isCurrentOwner(product) {
    if (dashboardData.source === 'demo') {
      return product.ownerId === 'user_me';
    }

    return product.owner && String(product.owner.id) === String(OWNER_ID);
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
    if (source) {
      source.textContent = dashboardData.source === 'live'
        ? 'Live database data'
        : 'Demo data · backend unavailable';
    }
  }

  function updateShellNotifications(pendingRequests) {
    const count = pendingRequests.length;
    ['sidebarPendingBadge', 'topbarNotifCount'].forEach(function (id) {
      const badge = document.getElementById(id);
      if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0
          ? (id === 'sidebarPendingBadge' ? 'inline-block' : 'grid')
          : 'none';
      }
    });

    const list = document.querySelector('#notifMenu .dropdown-list');
    if (!list) return;

    list.innerHTML = count
      ? pendingRequests.slice(0, 5).map(function (request) {
          return (
            '<a href="requests.html" class="notif-item">' +
              '<div class="notif-icon teal"><i data-lucide="inbox" style="width:15px;height:15px;"></i></div>' +
              '<div class="notif-text">' +
                '<strong>' + SS.escapeHtml(request.requesterName) + '</strong> requested <strong>' +
                SS.escapeHtml(request.productName) + '</strong>' +
                '<span class="notif-time">' + SS.formatDate(request.startDate) + ' · ' +
                SS.formatCurrency(request.amount) + '</span>' +
              '</div>' +
            '</a>'
          );
        }).join('')
      : '<div class="notif-item"><div class="notif-text" style="color:var(--muted);">No pending requests right now.</div></div>';

    SS.refreshIcons();
  }

  function renderSummary() {
    const myListings = dashboardData.products.filter(isCurrentOwner);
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
    const totalEarnings = dashboardData.source === 'demo'
      ? SS.Store.getStats().totalEarnings
      : completedEarnings;

    document.getElementById('statListed').textContent = myListings.length;
    document.getElementById('statListedMeta').textContent =
      availableCount + ' currently available';
    document.getElementById('statActive').textContent = activeRentals;
    document.getElementById('statPending').textContent = pendingRequests.length;
    document.getElementById('statEarnings').textContent = SS.formatCurrency(totalEarnings);

    updateShellNotifications(pendingRequests.map(getRequestDetails));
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
          if (dashboardData.source === 'demo') {
            SS.Store.updateRequestStatus(id, status);
          } else {
            await window.CampusLoopAPI.updateRequestStatus(id, status);
          }

          SS.showToast('Rental request ' + status.toLowerCase() + '.');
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
      .filter(isCurrentOwner)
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
    dashboardData = await getDashboardData();
    setDataSource();
    renderSummary();
    renderPendingRequests();
    renderRecentActivity();
    renderRecentProducts();
    renderChart();
  }

  document.addEventListener('DOMContentLoaded', function () {
    SS.initShell({ activePage: 'dashboard', pageTitle: 'Dashboard' });
    refreshDashboard();
  });
})();
