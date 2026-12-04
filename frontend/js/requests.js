/* ==========================================================================
   CampusLoop — Rental Requests Page Controller
   ========================================================================== */

(function () {
  'use strict';

  const SS = window.CampusLoop;
  let currentFilter = 'all';
  let allRequests = [];

async function loadRequests() {
    try {
        const apiRequests = await window.CampusLoopAPI.getRequestsByOwner(1);

        allRequests = apiRequests.map(function (r) {
            return {
                id: r.id,
                productId: r.product.id,
                productName: r.product.name,
                productImage: r.product.imageUrl || '',
                requesterName: r.requester.fullName,
                requesterCollege: r.requester.college,
                requesterEmail: r.requester.email,
                startDate: r.startDate,
                endDate: r.endDate,
                days: r.days,
                amount: Number(r.amount),
                note: r.note || '',
                status: r.status
            };
        });

        renderRequests();

    } catch (error) {
        console.error('Rental requests loading error:', error);
        document.getElementById('requestsTableBody').innerHTML =
            '<tr><td colspan="6">Unable to load rental requests.</td></tr>';
    }
}

  function updateTabCounts(requests) {
    document.getElementById('countReqAll').textContent = requests.length;
    document.getElementById('countReqPending').textContent = requests.filter(function (r) { return r.status === 'Pending'; }).length;
    document.getElementById('countReqAccepted').textContent = requests.filter(function (r) { return r.status === 'Accepted'; }).length;
    document.getElementById('countReqRejected').textContent = requests.filter(function (r) { return r.status === 'Rejected'; }).length;
  }

  function renderRequests() {
    // Use rental requests loaded from MySQL
    updateTabCounts(allRequests);

    const list = currentFilter === 'all'
      ? allRequests
      : allRequests.filter(function (r) { return r.status === currentFilter; });

    const tbody = document.getElementById('requestsTableBody');

    if (!list.length) {
      tbody.innerHTML =
        '<tr><td colspan="6">' +
          '<div class="empty-state">' +
            '<div class="empty-icon"><i data-lucide="inbox"></i></div>' +
            '<h3>No ' + (currentFilter === 'all' ? '' : currentFilter.toLowerCase() + ' ') + 'requests</h3>' +
            '<p style="margin-bottom:0;">Incoming requests for your listed items will appear here.</p>' +
          '</div>' +
        '</td></tr>';
      SS.refreshIcons();
      return;
    }

    tbody.innerHTML = list.map(function (req) {
      const actionsHtml = req.status === 'Pending'
        ? '<button type="button" class="btn btn-sm btn-success-soft" data-action="accept" data-id="' + SS.escapeHtml(req.id) + '" style="margin-right:6px;">' +
            '<i data-lucide="check"></i> Accept' +
          '</button>' +
          '<button type="button" class="btn btn-sm btn-danger-soft" data-action="reject" data-id="' + SS.escapeHtml(req.id) + '">' +
            '<i data-lucide="x"></i> Reject' +
          '</button>'
        : '<span style="font-size:0.8rem;color:var(--muted);">Processed</span>';

      return (
        '<tr>' +
          '<td>' +
            '<div class="item-cell">' +
              '<img class="item-thumb" src="' + SS.escapeHtml(req.productImage) + '" alt="' + SS.escapeHtml(req.productName) + '">' +
              '<div>' +
                '<a href="product-details.html?id=' + encodeURIComponent(req.productId) + '" class="item-cell-title">' + SS.escapeHtml(req.productName) + '</a>' +
                '<span class="item-cell-sub">' + SS.escapeHtml(req.note || 'Standard campus pickup') + '</span>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td>' +
            '<div style="font-weight:600;color:var(--primary);">' + SS.escapeHtml(req.requesterName) + '</div>' +
            '<div style="font-size:0.77rem;color:var(--muted);">' + SS.escapeHtml(req.requesterCollege) + '</div>' +
            '<div style="font-size:0.75rem;color:var(--muted);">' + SS.escapeHtml(req.requesterEmail) + '</div>' +
          '</td>' +
          '<td style="white-space:nowrap;">' +
            '<div style="font-weight:500;">' + SS.formatDate(req.startDate) + '</div>' +
            '<div style="font-size:0.76rem;color:var(--muted);">to ' + SS.formatDate(req.endDate) + ' (' + req.days + 'd)</div>' +
          '</td>' +
          '<td class="num-cell">' + SS.formatCurrency(req.amount) + '</td>' +
          '<td><span class="' + SS.badgeClass(req.status) + '">' + SS.escapeHtml(req.status) + '</span></td>' +
          '<td style="text-align:right;white-space:nowrap;">' + actionsHtml + '</td>' +
        '</tr>'
      );
    }).join('');

    tbody.querySelectorAll('button[data-action]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
    const id = btn.getAttribute('data-id');
    const nextStatus = btn.getAttribute('data-action') === 'accept' ? 'Accepted' : 'Rejected';

    try {
        await window.CampusLoopAPI.updateRequestStatus(id, nextStatus);

        SS.updateSidebarBadges();
        SS.showToast('Request marked as ' + nextStatus + '.');

        await loadRequests();

    } catch (error) {
        console.error('Request status update error:', error);
        SS.showToast('Unable to update request status.', 'error');
    }
});
    });

    SS.refreshIcons();
  }

  document.addEventListener('DOMContentLoaded', function () {
    SS.initShell({ activePage: 'requests', pageTitle: 'Rental Requests' });

    document.querySelectorAll('#requestsTabs .tab-btn').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('#requestsTabs .tab-btn').forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        currentFilter = tab.getAttribute('data-status');
        renderRequests();
      });
    });

    loadRequests();
  });
})();
