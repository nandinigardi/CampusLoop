/* ==========================================================================
   CampusLoop — Core Application Shell, Store & Shared Utilities
   Works cleanly on both HTTP servers and file:// URLs (no ES module CORS issues)
   ========================================================================== */

(function (window) {
  'use strict';

  const STORAGE_KEYS = {
    products: 'campusloop_v1_products',
    requests: 'campusloop_v1_requests',
    rentals: 'campusloop_v1_rentals',
    profile: 'campusloop_v1_profile',
    sidebarCollapsed: 'campusloop_v1_sidebar_collapsed'
  };

  const DEFAULT_PROFILE = {
    id: 'user_me',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@campus.edu',
    college: 'State Institute of Technology',
    phone: '+91 98765 43210',
    location: 'North Campus, Hostel Block B',
    department: 'B.Tech Computer Science · Year 3',
    memberSince: 'August 2025'
  };

  const DEFAULT_PRODUCTS = [
    {
      id: 'p-101',
      name: 'MacBook Air M2 (13-inch, 16GB)',
      category: 'Electronics',
      description: 'Lightweight M2 ultrabook in pristine condition with 16GB unified memory and 512GB SSD. Ideal for coding sprints, hackathons, video editing, or thesis compilation. Includes 67W USB-C charger and protective sleeve.',
      pricePerDay: 14,
      deposit: 150,
      availability: 'Available',
      location: 'Engineering Block C',
      image: 'assets/images/laptop.jpg',
      ownerId: 'u-priya',
      ownerName: 'Priya Nair',
      ownerCollege: 'Dept. of Computer Science',
      ownerRating: 4.9,
      ownerRentals: 18,
      createdAt: '2026-11-24'
    },
    {
      id: 'p-102',
      name: 'Canon EOS R50 Mirrorless Camera + 50mm Lens',
      category: 'Photography',
      description: '24.2MP APS-C mirrorless camera paired with a bright RF 50mm f/1.8 prime lens. Great for student film projects, campus event coverage, and portfolio shoots. Comes with 64GB SD card, spare battery, and camera bag.',
      pricePerDay: 18,
      deposit: 200,
      availability: 'Available',
      location: 'Main Library Annex',
      image: 'assets/images/camera.jpg',
      ownerId: 'u-rohan',
      ownerName: 'Rohan Kulkarni',
      ownerCollege: 'Media & Design Club',
      ownerRating: 4.8,
      ownerRentals: 14,
      createdAt: '2026-11-23'
    },
    {
      id: 'p-103',
      name: 'Trek FX 2 Commuter Campus Bicycle',
      category: 'Bicycles',
      description: 'Lightweight aluminum frame hybrid bike with 18-speed Shimano drivetrain and hydraulic disc brakes. Well maintained and fitted with a U-lock and front LED headlight for evening campus commutes.',
      pricePerDay: 9,
      deposit: 80,
      availability: 'Available',
      location: 'West Gate Bike Stand',
      image: 'assets/images/bicycle.jpg',
      ownerId: 'u-maya',
      ownerName: 'Maya Lin',
      ownerCollege: 'Civil Engineering',
      ownerRating: 4.9,
      ownerRentals: 22,
      createdAt: '2026-11-22'
    },
    {
      id: 'p-104',
      name: 'Sony WH-1000XM5 Noise-Canceling Headphones',
      category: 'Audio',
      description: 'Industry-leading active noise cancelation headphones with 30-hour battery life and carrying case. Clean earpads sanitized before every handover. Perfect for deep focus study sessions in busy dorms.',
      pricePerDay: 7,
      deposit: 60,
      availability: 'Available',
      location: 'South Dormitory',
      image: 'assets/images/headphones.jpg',
      ownerId: 'u-daniel',
      ownerName: 'Daniel Cho',
      ownerCollege: 'Electrical Engineering',
      ownerRating: 4.7,
      ownerRentals: 11,
      createdAt: '2026-11-21'
    },
    {
      id: 'p-105',
      name: 'TI-84 Plus CE Graphing Calculator',
      category: 'Calculators',
      description: 'Full-color backlit graphing calculator approved for engineering, calculus, and statistics exams. Freshly charged USB battery with slide cover included.',
      pricePerDay: 4,
      deposit: 35,
      availability: 'Available',
      location: 'Science Wing',
      image: 'assets/images/calculator.jpg',
      ownerId: 'u-sneha',
      ownerName: 'Sneha Patel',
      ownerCollege: 'Applied Mathematics',
      ownerRating: 5.0,
      ownerRentals: 27,
      createdAt: '2026-11-20'
    },
    {
      id: 'p-106',
      name: 'CS & Systems Engineering Textbook Bundle (4 Vols)',
      category: 'Books',
      description: 'Complete semester reference set covering Operating Systems, Computer Networks, Database Internals, and Algorithms. Clean margins with zero missing pages.',
      pricePerDay: 3,
      deposit: 25,
      availability: 'Rented',
      location: 'Central Library',
      image: 'assets/images/books.jpg',
      ownerId: 'u-kabir',
      ownerName: 'Kabir Verma',
      ownerCollege: 'Information Technology',
      ownerRating: 4.8,
      ownerRentals: 16,
      createdAt: '2026-11-18'
    },
    {
      id: 'p-107',
      name: 'Apple iPad Air 5 + Apple Pencil (Study Kit)',
      category: 'Electronics',
      description: '10.9-inch iPad Air with M1 chip and 2nd-gen Pencil, pre-fitted with a paper-feel matte screen protector for digital note-taking and CAD sketching.',
      pricePerDay: 11,
      deposit: 120,
      availability: 'Available',
      location: 'North Campus, Hostel Block B',
      image: 'assets/images/tablet.jpg',
      ownerId: 'user_me',
      ownerName: 'Aarav Mehta',
      ownerCollege: 'State Institute of Technology',
      ownerRating: 4.9,
      ownerRentals: 9,
      createdAt: '2026-11-25'
    },
    {
      id: 'p-108',
      name: 'Keychron K2 Wireless Mechanical Keyboard',
      category: 'Electronics',
      description: '75% compact tactile mechanical keyboard with multi-device Bluetooth pairing and USB-C cable. Great ergonomic upgrade for lab setups and dorm desks.',
      pricePerDay: 5,
      deposit: 45,
      availability: 'Rented',
      location: 'North Campus, Hostel Block B',
      image: 'assets/images/keyboard.jpg',
      ownerId: 'user_me',
      ownerName: 'Aarav Mehta',
      ownerCollege: 'State Institute of Technology',
      ownerRating: 4.9,
      ownerRentals: 7,
      createdAt: '2026-11-19'
    },
    {
      id: 'p-109',
      name: 'Casio fx-991EX ClassWiz Scientific Calculator',
      category: 'Calculators',
      description: 'High-resolution natural textbook display scientific calculator with 552 functions, solar + battery dual power, ideal for mechanics and circuit analysis.',
      pricePerDay: 3,
      deposit: 20,
      availability: 'Unavailable',
      location: 'North Campus, Hostel Block B',
      image: 'assets/images/calculator.jpg',
      ownerId: 'user_me',
      ownerName: 'Aarav Mehta',
      ownerCollege: 'State Institute of Technology',
      ownerRating: 4.9,
      ownerRentals: 12,
      createdAt: '2026-11-15'
    }
  ];

  const DEFAULT_REQUESTS = [
    {
      id: 'req-201',
      productId: 'p-107',
      productName: 'Apple iPad Air 5 + Apple Pencil (Study Kit)',
      productImage: 'assets/images/tablet.jpg',
      requesterName: 'Ananya Rao',
      requesterEmail: 'ananya.rao@campus.edu',
      requesterCollege: 'Architecture · Year 2',
      startDate: '2026-11-29',
      endDate: '2026-12-03',
      days: 4,
      amount: 44,
      note: 'Need it for studio floor-plan critiques this week.',
      status: 'Pending',
      createdAt: '2026-11-27'
    },
    {
      id: 'req-202',
      productId: 'p-107',
      productName: 'Apple iPad Air 5 + Apple Pencil (Study Kit)',
      productImage: 'assets/images/tablet.jpg',
      requesterName: 'Siddharth Joshi',
      requesterEmail: 's.joshi@campus.edu',
      requesterCollege: 'Mechanical Engg · Year 3',
      startDate: '2026-12-05',
      endDate: '2026-12-08',
      days: 3,
      amount: 33,
      note: 'Annotating thermodynamics past papers before finals.',
      status: 'Pending',
      createdAt: '2026-11-26'
    },
    {
      id: 'req-203',
      productId: 'p-108',
      productName: 'Keychron K2 Wireless Mechanical Keyboard',
      productImage: 'assets/images/keyboard.jpg',
      requesterName: 'Ishaan Verma',
      requesterEmail: 'ishaan.v@campus.edu',
      requesterCollege: 'Computer Science · Year 4',
      startDate: '2026-11-25',
      endDate: '2026-11-30',
      days: 5,
      amount: 25,
      note: 'Working on capstone project sprint in hostel.',
      status: 'Accepted',
      createdAt: '2026-11-24'
    },
    {
      id: 'req-204',
      productId: 'p-109',
      productName: 'Casio fx-991EX ClassWiz Scientific Calculator',
      productImage: 'assets/images/calculator.jpg',
      requesterName: 'Neha Deshmukh',
      requesterEmail: 'neha.d@campus.edu',
      requesterCollege: 'Biotech · Year 1',
      startDate: '2026-11-20',
      endDate: '2026-11-22',
      days: 2,
      amount: 6,
      note: 'Lab quiz preparation.',
      status: 'Rejected',
      createdAt: '2026-11-19'
    }
  ];

  const DEFAULT_RENTALS = [
    {
      id: 'ren-301',
      productId: 'p-102',
      productName: 'Canon EOS R50 Mirrorless Camera + 50mm Lens',
      productImage: 'assets/images/camera.png',
      category: 'Photography',
      ownerName: 'Rohan Kulkarni',
      location: 'Main Library Annex',
      startDate: '2026-11-25',
      endDate: '2026-11-29',
      days: 4,
      pricePerDay: 18,
      totalCost: 72,
      deposit: 200,
      status: 'Active'
    },
    {
      id: 'ren-302',
      productId: 'p-104',
      productName: 'Sony WH-1000XM5 Noise-Canceling Headphones',
      productImage: 'assets/images/headphones.png',
      category: 'Audio',
      ownerName: 'Daniel Cho',
      location: 'South Dormitory',
      startDate: '2026-11-26',
      endDate: '2026-11-30',
      days: 4,
      pricePerDay: 7,
      totalCost: 28,
      deposit: 60,
      status: 'Active'
    },
    {
      id: 'ren-303',
      productId: 'p-103',
      productName: 'Trek FX 2 Commuter Campus Bicycle',
      productImage: 'assets/images/bicycle.png',
      category: 'Bicycles',
      ownerName: 'Maya Lin',
      location: 'West Gate Bike Stand',
      startDate: '2026-12-02',
      endDate: '2026-12-06',
      days: 4,
      pricePerDay: 9,
      totalCost: 36,
      deposit: 80,
      status: 'Upcoming'
    },
    {
      id: 'ren-304',
      productId: 'p-105',
      productName: 'TI-84 Plus CE Graphing Calculator',
      productImage: 'assets/images/calculator.jpg',
      category: 'Calculators',
      ownerName: 'Sneha Patel',
      location: 'Science Wing',
      startDate: '2026-11-10',
      endDate: '2026-11-14',
      days: 4,
      pricePerDay: 4,
      totalCost: 16,
      deposit: 35,
      status: 'Completed'
    },
    {
      id: 'ren-305',
      productId: 'p-101',
      productName: 'MacBook Air M2 (13-inch, 16GB)',
      productImage: 'assets/images/laptop.png',
      category: 'Electronics',
      ownerName: 'Priya Nair',
      location: 'Engineering Block C',
      startDate: '2026-10-28',
      endDate: '2026-11-01',
      days: 4,
      pricePerDay: 14,
      totalCost: 56,
      deposit: 150,
      status: 'Completed'
    }
  ];

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        const clone = JSON.parse(JSON.stringify(fallback));
        localStorage.setItem(key, JSON.stringify(clone));
        return clone;
      }
      return JSON.parse(raw);
    } catch (e) {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Ignore quota errors in restricted preview modes
    }
  }

  const Store = {
    getProfile() {
      return readStorage(STORAGE_KEYS.profile, DEFAULT_PROFILE);
    },
    saveProfile(profile) {
      const updated = Object.assign({}, this.getProfile(), profile);
      writeStorage(STORAGE_KEYS.profile, updated);
      return updated;
    },
    getProducts() {
      return readStorage(STORAGE_KEYS.products, DEFAULT_PRODUCTS);
    },
    saveProducts(products) {
      writeStorage(STORAGE_KEYS.products, products);
      return products;
    },
    getProductById(id) {
      return this.getProducts().find(function (p) { return p.id === id; }) || null;
    },
    getMyListings() {
      return this.getProducts().filter(function (p) { return p.ownerId === 'user_me'; });
    },
    addProduct(data) {
      const profile = this.getProfile();
      const products = this.getProducts();
      const newProduct = Object.assign({}, data, {
        id: 'p-' + Date.now(),
        ownerId: 'user_me',
        ownerName: profile.name,
        ownerCollege: profile.college,
        ownerRating: 4.9,
        ownerRentals: 0,
        createdAt: new Date().toISOString().slice(0, 10)
      });
      products.unshift(newProduct);
      this.saveProducts(products);
      return newProduct;
    },
    updateProduct(id, patch) {
      const products = this.getProducts();
      const idx = products.findIndex(function (p) { return p.id === id; });
      if (idx === -1) return null;
      products[idx] = Object.assign({}, products[idx], patch);
      this.saveProducts(products);
      return products[idx];
    },
    deleteProduct(id) {
      const products = this.getProducts().filter(function (p) { return p.id !== id; });
      this.saveProducts(products);
      return products;
    },
    getRequests() {
      return readStorage(STORAGE_KEYS.requests, DEFAULT_REQUESTS);
    },
    saveRequests(requests) {
      writeStorage(STORAGE_KEYS.requests, requests);
      return requests;
    },
    updateRequestStatus(id, status) {
      const requests = this.getRequests();
      const idx = requests.findIndex(function (r) { return r.id === id; });
      if (idx === -1) return null;
      requests[idx].status = status;
      this.saveRequests(requests);

      if (status === 'Accepted') {
        this.updateProduct(requests[idx].productId, { availability: 'Rented' });
      }
      return requests[idx];
    },
    getRentals() {
      return readStorage(STORAGE_KEYS.rentals, DEFAULT_RENTALS);
    },
    saveRentals(rentals) {
      writeStorage(STORAGE_KEYS.rentals, rentals);
      return rentals;
    },
    addRental(rental) {
      const rentals = this.getRentals();
      const entry = Object.assign({}, rental, { id: 'ren-' + Date.now() });
      rentals.unshift(entry);
      this.saveRentals(rentals);
      return entry;
    },
    getStats() {
      const myListings = this.getMyListings();
      const rentals = this.getRentals();
      const requests = this.getRequests();

      const totalListed = myListings.length;
      const activeRentals = rentals.filter(function (r) { return r.status === 'Active'; }).length;
      const pendingRequests = requests.filter(function (r) { return r.status === 'Pending'; }).length;

      // Base historical earnings + accepted incoming requests
      const acceptedEarnings = requests
        .filter(function (r) { return r.status === 'Accepted'; })
        .reduce(function (sum, r) { return sum + Number(r.amount || 0); }, 0);
      const totalEarnings = 315 + acceptedEarnings;

      return {
        totalListed: totalListed,
        activeRentals: activeRentals,
        pendingRequests: pendingRequests,
        totalEarnings: totalEarnings
      };
    },
    resetDemo() {
      Object.keys(STORAGE_KEYS).forEach(function (k) {
        if (k !== 'sidebarCollapsed') {
          localStorage.removeItem(STORAGE_KEYS[k]);
        }
      });
    }
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    return String(name || 'SS')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(function (part) { return part.charAt(0).toUpperCase(); })
      .join('');
  }

  function formatCurrency(val) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(Number(val || 0));
  }

  function formatDate(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr + 'T00:00:00');
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function daysBetween(startStr, endStr) {
    if (!startStr || !endStr) return 0;
    const s = new Date(startStr + 'T00:00:00');
    const e = new Date(endStr + 'T00:00:00');
    const diff = Math.round((e - s) / 86400000);
    return diff > 0 ? diff : 0;
  }

  function badgeClass(status) {
    const normalized = String(status || '').toLowerCase();
    return 'badge badge-' + normalized;
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function showToast(message, type) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast' + (type === 'error' ? ' error' : '');
    toast.innerHTML =
      '<i data-lucide="' + (type === 'error' ? 'alert-circle' : 'check-circle-2') + '" style="width:18px;height:18px;flex-shrink:0;"></i>' +
      '<span>' + escapeHtml(message) + '</span>';

    container.appendChild(toast);
    refreshIcons();

    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 200ms ease';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 220);
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     Shared Shell Rendering (Sidebar + Topbar)
     ------------------------------------------------------------------------ */

  const NAV_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', href: 'index.html', icon: 'layout-dashboard' },
    { key: 'products', label: 'Explore Items', href: 'products.html', icon: 'compass' },
    { key: 'my-listings', label: 'My Listings', href: 'my-listings.html', icon: 'package' },
    { key: 'requests', label: 'Rental Requests', href: 'requests.html', icon: 'inbox', badgeKey: 'pendingRequests' },
    { key: 'my-rentals', label: 'My Rentals', href: 'my-rentals.html', icon: 'calendar-check' },
    { key: 'add-product', label: 'Add New Item', href: 'add-product.html', icon: 'plus-circle' },
    { key: 'profile', label: 'My Profile', href: 'profile.html', icon: 'user' }
  ];

  let currentUser = null;

  function renderNotifications(requests) {
    const pending = requests.filter(function (request) {
      return request.status === 'Pending';
    });
    const count = pending.length;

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
      ? pending.slice(0, 5).map(function (request) {
          const product = request.product || {};
          const requester = request.requester || {};
          return (
            '<a href="requests.html" class="notif-item">' +
              '<div class="notif-icon teal"><i data-lucide="inbox" style="width:15px;height:15px;"></i></div>' +
              '<div class="notif-text">' +
                '<strong>' + escapeHtml(requester.fullName || 'A student') +
                '</strong> requested <strong>' + escapeHtml(product.name || 'an item') + '</strong>' +
                '<span class="notif-time">' + formatDate(request.startDate) + ' · ' +
                formatCurrency(request.amount) + '</span>' +
              '</div>' +
            '</a>'
          );
        }).join('')
      : '<div class="notif-item"><div class="notif-text" style="color:var(--muted);">No pending requests right now.</div></div>';

    refreshIcons();
  }

  async function refreshNotifications() {
    const list = document.querySelector('#notifMenu .dropdown-list');
    if (!list) return;

    try {
      const requests = await window.CampusLoopAPI.getRequestsByOwner();
      if (!Array.isArray(requests)) {
        throw new Error('Notifications API returned an invalid response.');
      }
      renderNotifications(requests);
    } catch (error) {
      console.error('Notification loading error:', error);
      ['sidebarPendingBadge', 'topbarNotifCount'].forEach(function (id) {
        const badge = document.getElementById(id);
        if (badge) badge.style.display = 'none';
      });
      list.innerHTML =
        '<div class="notif-item"><div class="notif-text" style="color:var(--muted);">' +
        'Unable to load notifications. Check the backend connection.</div></div>';
    }
  }

  function updateSidebarBadges() {
    refreshNotifications();
  }

  function renderShell(options, profile) {
    const opts = options || {};
    const initials = getInitials(profile.name);

    // Restore sidebar collapsed state
    if (localStorage.getItem(STORAGE_KEYS.sidebarCollapsed) === '1') {
      document.body.classList.add('sidebar-collapsed');
    }

    const sidebarEl = document.getElementById('appSidebar');
    if (sidebarEl) {
      const navHtml = NAV_ITEMS.map(function (item) {
        const activeClass = opts.activePage === item.key ? ' active' : '';
        let badgeHtml = '';
        if (item.badgeKey === 'pendingRequests') {
          badgeHtml = '<span id="sidebarPendingBadge" class="nav-badge" style="display:none;">0</span>';
        }
        return (
          '<a href="' + item.href + '" class="nav-link' + activeClass + '" title="' + item.label + '">' +
            '<i data-lucide="' + item.icon + '"></i>' +
            '<span class="nav-label">' + item.label + '</span>' +
            badgeHtml +
          '</a>'
        );
      }).join('');

      sidebarEl.innerHTML =
        '<div class="sidebar-brand">' +
          '<img src="assets/icons/logo.svg" alt="CampusLoop" class="brand-logo">' +
          '<div class="brand-text">' +
            '<span class="brand-name">CampusLoop</span>' +
            '<span class="brand-sub">Student Marketplace</span>' +
          '</div>' +
        '</div>' +
        '<nav class="sidebar-nav" aria-label="Main Navigation">' +
          '<div class="nav-section-label">Menu</div>' +
          navHtml +
        '</nav>' +
        '<div class="sidebar-footer">' +
          '<div class="sidebar-user-avatar">' + escapeHtml(initials) + '</div>' +
          '<div class="sidebar-user-info">' +
            '<span class="sidebar-user-name">' + escapeHtml(profile.name) + '</span>' +
            '<span class="sidebar-user-role">' + escapeHtml(profile.college || profile.email || 'CampusLoop Student') + '</span>' +
          '</div>' +
        '</div>';
    }

    // Ensure backdrop exists for mobile drawer
    let backdrop = document.getElementById('sidebarBackdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'sidebarBackdrop';
      backdrop.className = 'sidebar-backdrop';
      document.body.appendChild(backdrop);
    }
    backdrop.onclick = function () {
      document.body.classList.remove('sidebar-open');
    };

    const topbarEl = document.getElementById('appTopbar');
    if (topbarEl) {
      const currentQuery = new URLSearchParams(window.location.search).get('q') || '';

      topbarEl.innerHTML =
        '<div class="topbar-left">' +
          '<button type="button" class="icon-btn mobile-menu-btn" id="mobileMenuBtn" aria-label="Open menu">' +
            '<i data-lucide="menu"></i>' +
          '</button>' +
          '<button type="button" class="icon-btn desktop-collapse-btn" id="desktopCollapseBtn" aria-label="Toggle sidebar">' +
            '<i data-lucide="panel-left"></i>' +
          '</button>' +
          '<div class="topbar-title-group">' +
            '<h1 class="topbar-title">' + escapeHtml(opts.pageTitle || 'Dashboard') + '</h1>' +
          '</div>' +
        '</div>' +
        '<div class="topbar-right">' +
          '<form class="topbar-search" id="topbarSearchForm" role="search">' +
            '<i data-lucide="search" class="topbar-search-icon"></i>' +
            '<input type="search" id="topbarSearchInput" placeholder="Search items..." value="' + escapeHtml(currentQuery) + '" aria-label="Search marketplace items">' +
          '</form>' +
          '<div class="dropdown-wrap">' +
            '<button type="button" class="icon-btn" id="notifTrigger" aria-label="Notifications">' +
              '<i data-lucide="bell"></i>' +
              '<span id="topbarNotifCount" class="notif-dot" style="display:none;">0</span>' +
            '</button>' +
            '<div class="dropdown-menu notif-menu" id="notifMenu">' +
              '<div class="dropdown-header">' +
                '<span>Notifications</span>' +
                '<a href="requests.html" style="font-size:0.76rem;color:var(--secondary);">View all</a>' +
              '</div>' +
              '<div class="dropdown-list"><div class="notif-item"><div class="notif-text" style="color:var(--muted);">Loading notifications...</div></div></div>' +
            '</div>' +
          '</div>' +
          '<div class="dropdown-wrap">' +
            '<button type="button" class="profile-trigger" id="profileTrigger" aria-label="Profile menu">' +
              '<span class="avatar-sm">' + escapeHtml(initials) + '</span>' +
              '<span class="profile-trigger-meta">' +
                '<span class="profile-trigger-name">' + escapeHtml(profile.name) + '</span>' +
                '<span class="profile-trigger-sub">' + escapeHtml(profile.college || profile.email || 'CampusLoop Student') + '</span>' +
              '</span>' +
              '<i data-lucide="chevron-down" style="width:14px;height:14px;color:var(--muted);"></i>' +
            '</button>' +
            '<div class="dropdown-menu" id="profileMenu">' +
              '<a href="profile.html" class="dropdown-item"><i data-lucide="user"></i> My Profile</a>' +
              '<a href="my-listings.html" class="dropdown-item"><i data-lucide="package"></i> My Listings</a>' +
              '<a href="my-rentals.html" class="dropdown-item"><i data-lucide="calendar-check"></i> My Rentals</a>' +
              '<div class="dropdown-divider"></div>' +
              '<a href="add-product.html" class="dropdown-item"><i data-lucide="plus-circle"></i> Add New Item</a>' +
              '<button type="button" class="dropdown-item auth-logout-button" id="logoutButton"><i data-lucide="log-out"></i> Sign out</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      // Wire sidebar toggle buttons
      const mobileBtn = document.getElementById('mobileMenuBtn');
      if (mobileBtn) {
        mobileBtn.addEventListener('click', function () {
          document.body.classList.toggle('sidebar-open');
        });
      }

      const collapseBtn = document.getElementById('desktopCollapseBtn');
      if (collapseBtn) {
        collapseBtn.addEventListener('click', function () {
          document.body.classList.toggle('sidebar-collapsed');
          localStorage.setItem(
            STORAGE_KEYS.sidebarCollapsed,
            document.body.classList.contains('sidebar-collapsed') ? '1' : '0'
          );
        });
      }

      // Wire topbar search
      const searchForm = document.getElementById('topbarSearchForm');
      const searchInput = document.getElementById('topbarSearchInput');
      if (searchForm && searchInput) {
        searchForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const q = searchInput.value.trim();
          if (opts.activePage === 'products' && typeof opts.onSearch === 'function') {
            opts.onSearch(q);
          } else {
            window.location.href = 'products.html' + (q ? '?q=' + encodeURIComponent(q) : '');
          }
        });
      }

      // Wire dropdown toggles
      const notifTrigger = document.getElementById('notifTrigger');
      const notifMenu = document.getElementById('notifMenu');
      const profileTrigger = document.getElementById('profileTrigger');
      const profileMenu = document.getElementById('profileMenu');

      function closeMenus() {
        if (notifMenu) notifMenu.classList.remove('open');
        if (profileMenu) profileMenu.classList.remove('open');
      }

      if (notifTrigger && notifMenu) {
        notifTrigger.addEventListener('click', function (e) {
          e.stopPropagation();
          const willOpen = !notifMenu.classList.contains('open');
          closeMenus();
          if (willOpen) notifMenu.classList.add('open');
        });
      }

      if (profileTrigger && profileMenu) {
        profileTrigger.addEventListener('click', function (e) {
          e.stopPropagation();
          const willOpen = !profileMenu.classList.contains('open');
          closeMenus();
          if (willOpen) profileMenu.classList.add('open');
        });
      }

      const logoutButton = document.getElementById('logoutButton');
      if (logoutButton) {
        logoutButton.addEventListener('click', async function () {
          logoutButton.disabled = true;
          try {
            await window.CampusLoopAPI.logout();
            window.location.replace('auth.html');
          } catch (error) {
            console.error('Sign-out error:', error);
            showToast('Unable to sign out. Please try again.', 'error');
            logoutButton.disabled = false;
          }
        });
      }

      document.addEventListener('click', function () {
        closeMenus();
      });
    }

    if (opts.activePage === 'dashboard') {
      const welcome = document.querySelector('.page-heading');
      if (welcome) {
        welcome.textContent = 'Welcome, ' + String(profile.name).trim().split(/\s+/)[0];
      }
    }

    refreshIcons();
    refreshNotifications();
  }

  function initShell(options) {
    document.body.classList.add('auth-checking');
    window.CampusLoopAPI.getCurrentUser().then(function (user) {
      currentUser = user;
      const createdAt = user.createdAt ? new Date(user.createdAt) : null;
      const profile = {
        id: user.id,
        name: user.fullName || 'CampusLoop Student',
        email: user.email || '',
        college: user.college || '',
        phone: user.phone || '',
        location: user.location || '',
        memberSince: createdAt && !isNaN(createdAt.getTime())
          ? createdAt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
          : ''
      };
      document.body.classList.remove('auth-checking');
      renderShell(options, profile);
    }).catch(function (error) {
      console.error('Authentication check failed:', error);
      window.location.replace('auth.html');
    });
  }

  window.CampusLoop = {
    Store: Store,
    initShell: initShell,
    getCurrentUser: function () { return currentUser; },
    updateSidebarBadges: updateSidebarBadges,
    escapeHtml: escapeHtml,
    getInitials: getInitials,
    formatCurrency: formatCurrency,
    formatDate: formatDate,
    daysBetween: daysBetween,
    badgeClass: badgeClass,
    refreshIcons: refreshIcons,
    showToast: showToast
  };
})(window);
