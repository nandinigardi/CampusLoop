/* ==========================================================================
   CampusLoop — Profile Page Controller (Demo Mode Only)
   ========================================================================== */

(function () {
  'use strict';

  const SS = window.CampusLoop;
  let isEditing = false;
  let currentProfile = null;

  async function populateProfile() {
    const profile = currentProfile;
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
  async function loadProfile() {
    try {
        const student = await window.CampusLoopAPI.getStudentById(1);

        currentProfile = {
            name: student.fullName,
            email: student.email,
            college: student.college,
            phone: student.phone,
            location: student.location,
            memberSince: student.createdAt
        };

        populateProfile();

    } catch (error) {
        console.error('Profile loading error:', error);
        SS.showToast('Unable to load profile.', 'error');
    }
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
    loadProfile();

    const toggleBtn = document.getElementById('editProfileToggleBtn');
    const cancelBtn = document.getElementById('cancelProfileBtn');
    const form = document.getElementById('profileForm');

    toggleBtn.addEventListener('click', function () {
      setEditMode(!isEditing);
    });

    cancelBtn.addEventListener('click', function () {
      setEditMode(false);
    });

    form.addEventListener('submit', async function (e) {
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

      try {
    await window.CampusLoopAPI.updateStudent(1, {
        fullName: name,
        email: email,
        college: college,
        phone: phone,
        location: location
    });

    currentProfile = {
        ...currentProfile,
        name: name,
        email: email,
        college: college,
        phone: phone,
        location: location
    };

} catch (error) {
    console.error('Profile update error:', error);
    SS.showToast('Unable to update profile.', 'error');
    return;
}

      setEditMode(false);
      populateProfile();
      SS.initShell({ activePage: 'profile', pageTitle: 'My Profile' });
      SS.showToast('Profile information updated.');
    });
  });
})();
