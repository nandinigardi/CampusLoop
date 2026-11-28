/* ==========================================================================
   CampusLoop — Profile Page Controller (Demo Mode Only)
   ========================================================================== */

(function () {
  'use strict';

  const SS = window.CampusLoop;
  let isEditing = false;

  function populateProfile() {
    const profile = SS.Store.getProfile();
    const initials = SS.getInitials(profile.name);

    document.getElementById('profileAvatarLg').textContent = initials;
    document.getElementById('summaryName').textContent = profile.name;
    document.getElementById('summaryCollege').textContent = profile.college;
    document.getElementById('summaryEmail').textContent = profile.email;
    document.getElementById('summaryPhone').textContent = profile.phone;
    document.getElementById('summaryLocation').textContent = profile.location;
    document.getElementById('summaryMemberSince').textContent = 'Member since ' + (profile.memberSince || 'August 2025');

    document.getElementById('profName').value = profile.name;
    document.getElementById('profEmail').value = profile.email;
    document.getElementById('profCollege').value = profile.college;
    document.getElementById('profPhone').value = profile.phone;
    document.getElementById('profLocation').value = profile.location;
  }

  function setEditMode(editing) {
    isEditing = editing;
    const fields = ['profName', 'profEmail', 'profCollege', 'profPhone', 'profLocation'];
    fields.forEach(function (id) {
      document.getElementById(id).disabled = !editing;
    });

    document.getElementById('profileEditActions').style.display = editing ? 'flex' : 'none';
    document.getElementById('profileModeBadge').textContent = editing ? 'Editing' : 'View Mode';

    const toggleBtn = document.getElementById('editProfileToggleBtn');
    toggleBtn.innerHTML = editing
      ? '<i data-lucide="x"></i> Cancel Edit'
      : '<i data-lucide="pencil"></i> Edit Profile';
    SS.refreshIcons();

    if (editing) {
      document.getElementById('profName').focus();
    } else {
      document.querySelectorAll('.form-error').forEach(function (el) { el.textContent = ''; });
      populateProfile();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    SS.initShell({ activePage: 'profile', pageTitle: 'My Profile' });
    populateProfile();

    const toggleBtn = document.getElementById('editProfileToggleBtn');
    const cancelBtn = document.getElementById('cancelProfileBtn');
    const form = document.getElementById('profileForm');

    toggleBtn.addEventListener('click', function () {
      setEditMode(!isEditing);
    });

    cancelBtn.addEventListener('click', function () {
      setEditMode(false);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = document.getElementById('profName').value.trim();
      const email = document.getElementById('profEmail').value.trim();
      const college = document.getElementById('profCollege').value.trim();
      const phone = document.getElementById('profPhone').value.trim();
      const location = document.getElementById('profLocation').value.trim();

      let valid = true;
      function check(errId, cond, msg) {
        const el = document.getElementById(errId);
        if (!cond) {
          el.textContent = msg;
          valid = false;
        } else {
          el.textContent = '';
        }
      }

      check('errProfName', name.length >= 2, 'Enter your full name.');
      check('errProfEmail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Enter a valid email address.');
      check('errProfCollege', college.length >= 2, 'Enter your college or university.');
      check('errProfPhone', phone.length >= 7, 'Enter a valid phone number.');
      check('errProfLocation', location.length >= 3, 'Enter your campus location.');

      if (!valid) {
        SS.showToast('Please review the highlighted profile fields.', 'error');
        return;
      }

      SS.Store.saveProfile({
        name: name,
        email: email,
        college: college,
        phone: phone,
        location: location
      });

      setEditMode(false);
      populateProfile();
      SS.initShell({ activePage: 'profile', pageTitle: 'My Profile' });
      SS.showToast('Profile information updated.');
    });
  });
})();
