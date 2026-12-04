/* ==========================================================================
   CampusLoop — Add New Item & My Listings Controller
   ========================================================================== */

(function () {
  'use strict';

  const SS = window.CampusLoop;

  const CATEGORY_FALLBACK_IMAGES = {
    Electronics: 'assets/images/laptop.jpg',
    Books: 'assets/images/books.jpg',
    Bicycles: 'assets/images/bicycle.jpg',
    Calculators: 'assets/images/calculator.jpg',
    Photography: 'assets/images/camera.jpg',
    Audio: 'assets/images/headphones.jpg'
  };

  /* ------------------------------------------------------------------------
     Page 4: Add New Item (add-product.html)
     ------------------------------------------------------------------------ */

  function initAddProductPage() {
    SS.initShell({ activePage: 'add-product', pageTitle: 'Add New Item' });

    const form = document.getElementById('addItemForm');
    const nameEl = document.getElementById('itemName');
    const catEl = document.getElementById('itemCategory');
    const availEl = document.getElementById('itemAvailability');
    const descEl = document.getElementById('itemDescription');
    const priceEl = document.getElementById('itemPrice');
    const depositEl = document.getElementById('itemDeposit');
    const locEl = document.getElementById('itemLocation');
    const fileInput = document.getElementById('itemImageInput');
    const dropzone = document.getElementById('uploadDropzone');
    const previewBox = document.getElementById('imagePreviewBox');
    const resetBtn = document.getElementById('resetAddFormBtn');

    const profile = SS.Store.getProfile();
    if (profile && profile.location) {
      locEl.value = profile.location;
    }

    let uploadedDataUrl = '';

    function renderPreview(src, label) {
      if (!src) {
        previewBox.innerHTML =
          '<div style="text-align:center;color:var(--muted);padding:20px;">' +
            '<i data-lucide="image-plus" style="width:36px;height:36px;margin:0 auto 8px;display:block;color:var(--secondary);"></i>' +
            '<div style="font-size:0.86rem;font-weight:600;color:var(--primary);">Image Preview</div>' +
            '<div style="font-size:0.78rem;margin-top:4px;">Upload a photo or select a category to preview</div>' +
          '</div>';
        SS.refreshIcons();
        return;
      }
      previewBox.innerHTML = '<img src="' + src + '" alt="' + SS.escapeHtml(label || 'Item preview') + '">';
    }

    function handleImageFile(file) {
      const errImg = document.getElementById('errItemImage');
      errImg.textContent = '';
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        errImg.textContent = 'Please select a valid PNG or JPG image file.';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        errImg.textContent = 'Image must be smaller than 5MB.';
        return;
      }
      const reader = new FileReader();
      reader.onload = function (evt) {
        uploadedDataUrl = evt.target.result;
        renderPreview(uploadedDataUrl, nameEl.value || 'Uploaded item image');
      };
      reader.readAsDataURL(file);
    }

    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files[0]) {
        handleImageFile(fileInput.files[0]);
      }
    });

    dropzone.addEventListener('dragover', function (e) {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', function () {
      dropzone.classList.remove('dragover');
    });
    dropzone.addEventListener('drop', function (e) {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleImageFile(e.dataTransfer.files[0]);
      }
    });

    catEl.addEventListener('change', function () {
      if (!uploadedDataUrl && catEl.value && CATEGORY_FALLBACK_IMAGES[catEl.value]) {
        renderPreview(CATEGORY_FALLBACK_IMAGES[catEl.value], catEl.value);
      }
    });

    resetBtn.addEventListener('click', function () {
      uploadedDataUrl = '';
      renderPreview('');
      document.querySelectorAll('.form-error').forEach(function (el) { el.textContent = ''; });
      document.querySelectorAll('.is-invalid').forEach(function (el) { el.classList.remove('is-invalid'); });
    });

    function setError(input, errId, msg) {
      const errEl = document.getElementById(errId);
      if (msg) {
        input.classList.add('is-invalid');
        if (errEl) errEl.textContent = msg;
        return false;
      }
      input.classList.remove('is-invalid');
      if (errEl) errEl.textContent = '';
      return true;
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      const validName = setError(nameEl, 'errItemName', nameEl.value.trim().length >= 3 ? '' : 'Enter an item name (at least 3 characters).');
      const validCat = setError(catEl, 'errItemCategory', catEl.value ? '' : 'Please select a category.');
      const validDesc = setError(descEl, 'errItemDescription', descEl.value.trim().length >= 12 ? '' : 'Provide a short description (at least 12 characters).');
      const priceVal = Number(priceEl.value);
      const validPrice = setError(priceEl, 'errItemPrice', priceEl.value !== '' && priceVal > 0 ? '' : 'Enter a valid daily rental price greater than $0.');
      const depVal = Number(depositEl.value);
      const validDeposit = setError(depositEl, 'errItemDeposit', depositEl.value !== '' && depVal >= 0 ? '' : 'Enter a valid security deposit ($0 or higher).');
      const validLoc = setError(locEl, 'errItemLocation', locEl.value.trim().length >= 3 ? '' : 'Enter a campus pickup location.');

      if (!validName || !validCat || !validDesc || !validPrice || !validDeposit || !validLoc) {
        SS.showToast('Please fix the highlighted form errors.', 'error');
        return;
      }

      const finalImage = uploadedDataUrl || CATEGORY_FALLBACK_IMAGES[catEl.value] || 'assets/images/laptop.jpg';

      try {
    const productData = {
        name: nameEl.value.trim(),
        category: {
            id: Number({
                Electronics: 1,
                Books: 2,
                Bicycles: 3,
                Calculators: 4,
                Photography: 5,
                Audio: 6
            }[catEl.value])
        },
        description: descEl.value.trim(),
        pricePerDay: priceVal,
        deposit: depVal,
        availability: availEl.value,
        location: locEl.value.trim(),
        imageUrl: ''
        ,
        owner: {
            id: 1
        }
    };

    await window.CampusLoopAPI.createProduct(productData);

} catch (error) {
    console.error('Product saving error:', error);
    SS.showToast('Unable to publish listing. Please try again.', 'error');
    return;
}

      SS.showToast('Listing published to CampusLoop!');
      setTimeout(function () {
        window.location.href = 'my-listings.html';
      }, 650);
    });
  }

  /* ------------------------------------------------------------------------
     Page 5: My Listings (my-listings.html)
     ------------------------------------------------------------------------ */

  function initMyListingsPage() {
    SS.initShell({ activePage: 'my-listings', pageTitle: 'My Listings' });

    const tbody = document.getElementById('myListingsBody');
    const countBadge = document.getElementById('listingsCountBadge');
    const searchInput = document.getElementById('listingSearch');
    const catFilter = document.getElementById('listingCategoryFilter');
    const statusFilter = document.getElementById('listingStatusFilter');

    const editModal = document.getElementById('editListingModal');
    const editForm = document.getElementById('editListingForm');
    const deleteModal = document.getElementById('deleteListingModal');
    let pendingDeleteId = null;
    let products = [];

async function loadMyListings() {
    try {
        const apiProducts = await window.CampusLoopAPI.getProducts();

        products = apiProducts
            .filter(function (p) {
                return p.owner && p.owner.id === 1;
            })
            .map(function (p) {
                return {
                    id: p.id,
                    name: p.name,
                    category: p.category ? p.category.name : '',
                    description: p.description || '',
                    pricePerDay: Number(p.pricePerDay || 0),
                    deposit: Number(p.deposit || 0),
                    availability: p.availability,
                    location: p.location || '',
                    image: p.imageUrl || ''
                };
            });

        renderListings();

    } catch (error) {
        console.error('My Listings loading error:', error);
        tbody.innerHTML = '<tr><td colspan="6">Unable to load listings. Please check the backend.</td></tr>';
    }
}

    function closeEditModal() { editModal.classList.remove('open'); }
    function closeDeleteModal() {
      deleteModal.classList.remove('open');
      pendingDeleteId = null;
    }

    document.getElementById('closeEditModal').addEventListener('click', closeEditModal);
    document.getElementById('cancelEditModal').addEventListener('click', closeEditModal);
    document.getElementById('closeDeleteModal').addEventListener('click', closeDeleteModal);
    document.getElementById('cancelDeleteModal').addEventListener('click', closeDeleteModal);

    function openEditModal(product) {
      document.getElementById('editItemId').value = product.id;
      document.getElementById('editItemName').value = product.name;
      document.getElementById('editItemCategory').value = product.category;
      document.getElementById('editItemAvailability').value = product.availability;
      document.getElementById('editItemPrice').value = product.pricePerDay;
      document.getElementById('editItemDeposit').value = product.deposit;
      document.getElementById('editItemLocation').value = product.location;
      document.getElementById('editItemDescription').value = product.description;
      editModal.classList.add('open');
    }

    editForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const id = document.getElementById('editItemId').value;
      try {
    const currentProduct = products.find(function (p) {
        return String(p.id) === String(id);
    });

    const categoryIds = {
        Electronics: 1,
        Books: 2,
        Bicycles: 3,
        Calculators: 4,
        Photography: 5,
        Audio: 6
    };

    const productData = {
        name: document.getElementById('editItemName').value.trim(),
        category: {
            id: categoryIds[document.getElementById('editItemCategory').value]
        },
        availability: document.getElementById('editItemAvailability').value,
        pricePerDay: Number(document.getElementById('editItemPrice').value),
        deposit: Number(document.getElementById('editItemDeposit').value),
        location: document.getElementById('editItemLocation').value.trim(),
        description: document.getElementById('editItemDescription').value.trim(),
        owner: { id: 1 },
        imageUrl: currentProduct ? currentProduct.image : ''
    };

    await window.CampusLoopAPI.updateProduct(id, productData);

    closeEditModal();
    SS.showToast('Listing updated successfully!');
    await loadMyListings();

} catch (error) {
    console.error('Product update error:', error);
    SS.showToast('Unable to update listing.', 'error');
}
      closeEditModal();
      SS.showToast('Listing updated.');
      renderListings();
    });

    document.getElementById('confirmDeleteBtn').addEventListener('click', async function () {
    if (!pendingDeleteId) return;

    try {
        await window.CampusLoopAPI.deleteProduct(pendingDeleteId);

        closeDeleteModal();
        SS.showToast('Listing deleted successfully!');
        await loadMyListings();

    } catch (error) {
        console.error('Product deletion error:', error);
        SS.showToast('Unable to delete listing.', 'error');
    }
});

    function renderListings() {
      const q = searchInput.value.trim().toLowerCase();
      const cat = catFilter.value;
      const status = statusFilter.value;

      const items = products.filter(function (p) {
        const matchQ = !q || p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q);
        const matchCat = cat === 'all' || p.category === cat;
        const matchStatus = status === 'all' || p.availability === status;
        return matchQ && matchCat && matchStatus;
      });

      countBadge.textContent = items.length + (items.length === 1 ? ' item' : ' items');

      if (!items.length) {
        tbody.innerHTML =
          '<tr><td colspan="6">' +
            '<div class="empty-state">' +
              '<div class="empty-icon"><i data-lucide="package-open"></i></div>' +
              '<h3>No listings match your filter</h3>' +
              '<p>Add a new item or clear your filters to view your listings.</p>' +
              '<a href="add-product.html" class="btn btn-primary">Add New Item</a>' +
            '</div>' +
          '</td></tr>';
        SS.refreshIcons();
        return;
      }

      tbody.innerHTML = items.map(function (p) {
        return (
          '<tr>' +
            '<td>' +
              '<div class="item-cell">' +
                '<img class="item-thumb" src="' + SS.escapeHtml(p.image) + '" alt="' + SS.escapeHtml(p.name) + '">' +
                '<div>' +
                  '<a href="product-details.html?id=' + encodeURIComponent(p.id) + '" class="item-cell-title">' + SS.escapeHtml(p.name) + '</a>' +
                  '<span class="item-cell-sub">' + SS.escapeHtml(p.location) + '</span>' +
                '</div>' +
              '</div>' +
            '</td>' +
            '<td><span class="category-pill">' + SS.escapeHtml(p.category) + '</span></td>' +
            '<td class="num-cell">' + SS.formatCurrency(p.pricePerDay) + '/day</td>' +
            '<td class="num-cell">' + SS.formatCurrency(p.deposit) + '</td>' +
            '<td><span class="' + SS.badgeClass(p.availability) + '">' + SS.escapeHtml(p.availability) + '</span></td>' +
            '<td style="text-align:right;white-space:nowrap;">' +
              '<button type="button" class="btn btn-sm btn-outline" data-edit="' + SS.escapeHtml(p.id) + '" style="margin-right:6px;">' +
                '<i data-lucide="pencil"></i> Edit' +
              '</button>' +
              '<button type="button" class="btn btn-sm btn-danger-outline" data-delete="' + SS.escapeHtml(p.id) + '">' +
                '<i data-lucide="trash-2"></i> Delete' +
              '</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('');

      tbody.querySelectorAll('button[data-edit]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const item = products.find(function (p) {
    return String(p.id) === btn.getAttribute('data-edit');
});

if (item) openEditModal(item);
        });
      });

      tbody.querySelectorAll('button[data-delete]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const item = products.find(function (p) {
    return String(p.id) === btn.getAttribute('data-delete');
});

if (!item) return;

pendingDeleteId = item.id;
document.getElementById('deleteItemNameLabel').textContent = item.name;
deleteModal.classList.add('open');
        });
      });

      SS.refreshIcons();
    }

    [searchInput, catFilter, statusFilter].forEach(function (el) {
      el.addEventListener('input', renderListings);
      el.addEventListener('change', renderListings);
    });

    loadMyListings();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const page = document.body.getAttribute('data-page');
    if (page === 'add-product') {
      initAddProductPage();
    } else {
      initMyListingsPage();
    }
  });
})();
