const toggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const year = document.getElementById('year');
const openStudentBtn = document.getElementById('openStudentBtn');
const openLecturerBtn = document.getElementById('openLecturerBtn');
const logoutBtn = document.getElementById('logoutBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const projectModal = document.getElementById('projectModal');
const modalTitle = document.getElementById('modalTitle');
const tabButtons = document.querySelectorAll('.tab-btn');
const formPanels = document.querySelectorAll('.form-panel');
const entryList = document.getElementById('entryList');
const entrySummary = document.getElementById('entrySummary');
const entryTabs = document.querySelectorAll('.entry-tab');
const entrySearch = document.getElementById('entrySearch');
const pagination = document.getElementById('pagination');
const loginScreen = document.getElementById('loginScreen');
const appShell = document.getElementById('appShell');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const userPill = document.getElementById('userPill');
const storageKey = 'graduatehubEntries';
const authStorageKey = 'graduatehubAuth';
const demoAccounts = [
  { username: 'admin', password: '123456', role: 'Quản trị', displayName: 'Quản trị viên', avatar: 'AD' },
  { username: 'giangvien', password: '123456', role: 'Giảng viên', displayName: 'Giảng viên', avatar: 'GV' },
  { username: 'sinhvien', password: '123456', role: 'Sinh viên', displayName: 'Sinh viên', avatar: 'SV' },
];
let entries = JSON.parse(localStorage.getItem(storageKey) || '[]');
let activeEntryType = 'student';
let currentPage = 1;
let sortField = 'name';
let sortDirection = 'asc';
const pageSize = 5;

if (year) {
  year.textContent = new Date().getFullYear();
}

function getStoredAuthState() {
  const localState = localStorage.getItem(authStorageKey);
  const sessionState = sessionStorage.getItem(authStorageKey);

  const storedState = localState || sessionState;
  if (!storedState) return null;

  try {
    return JSON.parse(storedState);
  } catch (error) {
    return null;
  }
}

function setUserBadge(authState) {
  if (!userPill) return;

  if (!authState) {
    userPill.textContent = 'GV';
    return;
  }

  const initials = authState.avatar ||
    (authState.role || authState.username || 'GV')
      .split(' ')
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');

  userPill.textContent = initials || 'GV';
  const userNameEl = document.getElementById('userName');
  const userRoleEl = document.getElementById('userRole');
  if (userNameEl) userNameEl.textContent = authState.displayName || authState.username || 'Khách';
  if (userRoleEl) userRoleEl.textContent = authState.role || '—';
}

function persistAuthState(username, rememberMe) {
  const account = demoAccounts.find((item) => item.username === username);
  const authState = {
    username,
    role: account?.role || 'Người dùng',
    displayName: account?.displayName || account?.username || username,
    avatar: account?.avatar || username.slice(0,2).toUpperCase(),
    remember: Boolean(rememberMe),
  };

  if (rememberMe) {
    localStorage.setItem(authStorageKey, JSON.stringify(authState));
    sessionStorage.removeItem(authStorageKey);
  } else {
    sessionStorage.setItem(authStorageKey, JSON.stringify(authState));
    localStorage.removeItem(authStorageKey);
  }

  setUserBadge(authState);
}

function clearAuthState() {
  localStorage.removeItem(authStorageKey);
  sessionStorage.removeItem(authStorageKey);
  setUserBadge(null);
}

function showLoginScreen() {
  loginScreen?.classList.remove('hidden');
  appShell?.classList.add('hidden');
  setUserBadge(null);
}

function showAppScreen() {
  loginScreen?.classList.add('hidden');
  appShell?.classList.remove('hidden');
  setUserBadge(getStoredAuthState());
}

function handleLogin(event) {
  event.preventDefault();

  const username = document.getElementById('username')?.value.trim().toLowerCase();
  const password = document.getElementById('password')?.value;
  const rememberMe = document.getElementById('rememberMe')?.checked || false;
  const account = demoAccounts.find((item) => item.username === username);

  if (account && account.password === password) {
    persistAuthState(username, rememberMe);
    showAppScreen();
    loginForm?.reset();
    if (loginError) loginError.textContent = '';
  } else {
    if (loginError) {
      loginError.textContent = 'Tên đăng nhập hoặc mật khẩu không đúng.';
    }
  }
}

function handleLogout() {
  clearAuthState();
  showLoginScreen();
  document.getElementById('password')?.focus();
}

const savedAuthState = getStoredAuthState();
if (savedAuthState) {
  showAppScreen();
} else {
  showLoginScreen();
}

loginForm?.addEventListener('submit', handleLogin);
logoutBtn?.addEventListener('click', handleLogout);

document.querySelectorAll('.account-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const username = chip.dataset.username || '';
    const password = chip.dataset.password || '';
    const avatar = chip.dataset.avatar || '';
    const display = chip.dataset.display || '';
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');

    if (usernameInput) usernameInput.value = username;
    if (passwordInput) passwordInput.value = password;

    // also show quick preview of selected account in the form
    if (display) {
      const previewName = document.getElementById('userName');
      if (previewName) previewName.textContent = display;
    }

    if (avatar && userPill) userPill.textContent = avatar;

    document.querySelectorAll('.account-chip').forEach((item) => {
      item.classList.toggle('active', item === chip);
    });
  });
});

function applyRolePermissions() {
  const auth = getStoredAuthState();
  const role = auth?.role || '';
  const addStudentBtn = document.getElementById('openStudentBtn');
  const addLecturerBtn = document.getElementById('openLecturerBtn');

  if (role === 'Sinh viên') {
    if (addStudentBtn) addStudentBtn.style.display = 'none';
    if (addLecturerBtn) addLecturerBtn.style.display = 'none';
  } else if (role === 'Giảng viên') {
    if (addStudentBtn) addStudentBtn.style.display = '';
    if (addLecturerBtn) addLecturerBtn.style.display = 'none';
  } else {
    if (addStudentBtn) addStudentBtn.style.display = '';
    if (addLecturerBtn) addLecturerBtn.style.display = '';
  }
}

// ensure permissions are applied when showing app
const originalShowApp = showAppScreen;
showAppScreen = function() {
  originalShowApp();
  applyRolePermissions();
};

// apply permissions on load if already logged in
if (getStoredAuthState()) applyRolePermissions();

if (toggle && navLinks) {
  toggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

function openModal(targetType = 'studentForm', entryToEdit = null) {
  projectModal?.classList.add('open');
  switchForm(targetType);

  const form = document.getElementById(targetType);
  if (!form) return;

  form.reset();
  form.querySelector('input[name="entryId"]').value = '';
  form.querySelector('.submit-btn').textContent = 'Lưu';

  if (modalTitle) {
    modalTitle.textContent = entryToEdit ? 'Cập nhật người dùng' : 'Tạo mới người dùng';
  }

  if (entryToEdit) {
    populateForm(entryToEdit);
  }
}

function closeModal() {
  projectModal?.classList.remove('open');
}

function getEntryLabel(type) {
  return type === 'student' ? 'sinh viên' : 'giảng viên';
}

function getEntryDetail(entry) {
  if (entry.type === 'student') {
    return `${entry.className || '-'} • ${entry.major || '-'}`;
  }
  return `${entry.department || '-'} • ${entry.specialty || '-'}`;
}

function populateForm(entry) {
  const form = document.getElementById(entry.type === 'student' ? 'studentForm' : 'lecturerForm');
  if (!form) return;

  switchForm(form.id);
  form.querySelector('input[name="entryId"]').value = entry.id;
  form.querySelector('.submit-btn').textContent = 'Cập nhật';

  if (entry.type === 'student') {
    form.querySelector('input[name="studentId"]').value = entry.code || '';
    form.querySelector('input[name="fullName"]').value = entry.name || '';
    form.querySelector('input[name="email"]').value = entry.email || '';
    form.querySelector('input[name="className"]').value = entry.className || '';
    form.querySelector('input[name="major"]').value = entry.major || '';
  } else {
    form.querySelector('input[name="lecturerId"]').value = entry.code || '';
    form.querySelector('input[name="fullName"]').value = entry.name || '';
    form.querySelector('input[name="email"]').value = entry.email || '';
    form.querySelector('input[name="department"]').value = entry.department || '';
    form.querySelector('input[name="specialty"]').value = entry.specialty || '';
  }

  form.querySelector('select[name="status"]').value = entry.status || 'Đang hoạt động';
}

function renderPagination(totalItems) {
  if (!pagination) return;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  currentPage = Math.min(currentPage, totalPages);

  const buttons = [];
  for (let page = 1; page <= totalPages; page += 1) {
    buttons.push(`<button class="${page === currentPage ? 'active' : ''}" data-page="${page}" type="button">${page}</button>`);
  }

  pagination.innerHTML = buttons.join('');
}

function getSortedEntries() {
  const filtered = entries.filter((entry) => entry.type === activeEntryType);
  const query = (entrySearch?.value || '').trim().toLowerCase();

  const searched = query
    ? filtered.filter((entry) => {
        const haystack = `${entry.name} ${entry.code} ${entry.status} ${entry.detail || ''} ${entry.email || ''}`.toLowerCase();
        return haystack.includes(query);
      })
    : filtered;

  return searched.sort((a, b) => {
    const first = (a[sortField] || '').toString().toLowerCase();
    const second = (b[sortField] || '').toString().toLowerCase();
    if (first < second) return sortDirection === 'asc' ? -1 : 1;
    if (first > second) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });
}

function renderEntries() {
  if (!entryList || !entrySummary) return;

  const filtered = getSortedEntries();
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  currentPage = Math.min(currentPage, totalPages);
  const start = (currentPage - 1) * pageSize;
  const pageItems = filtered.slice(start, start + pageSize);

  entryList.innerHTML = pageItems.length
    ? pageItems
        .map(
          (entry) => `
            <tr>
              <td>
                <strong>${entry.name}</strong>
                <div class="muted">${entry.email || '—'}</div>
              </td>
              <td>${entry.code || '—'}</td>
              <td>${entry.type === 'student' ? 'Sinh viên' : 'Giảng viên'}</td>
              <td>${entry.detail || getEntryDetail(entry)}</td>
              <td>${entry.status}</td>
              <td>
                <div class="entry-actions">
                  <button class="action-btn edit" data-action="edit" data-id="${entry.id}" type="button">Sửa</button>
                  <button class="action-btn delete" data-action="delete" data-id="${entry.id}" type="button">Xóa</button>
                </div>
              </td>
            </tr>
          `
        )
        .join('')
    : `<tr><td colspan="6"><p class="empty-state">Chưa có ${getEntryLabel(activeEntryType)} nào được thêm.</p></td></tr>`;

  entrySummary.textContent = `${filtered.length} ${getEntryLabel(activeEntryType)}`;
  renderPagination(filtered.length);
}

function addEntry(entryData) {
  entries.unshift({
    id: entryData.id || `${Date.now()}`,
    type: entryData.type,
    name: entryData.name,
    code: entryData.code,
    email: entryData.email,
    className: entryData.className,
    major: entryData.major,
    department: entryData.department,
    specialty: entryData.specialty,
    detail: entryData.detail,
    status: entryData.status,
  });

  localStorage.setItem(storageKey, JSON.stringify(entries));
  renderEntries();
}

function updateEntry(entryData) {
  entries = entries.map((entry) => (entry.id === entryData.id ? { ...entry, ...entryData } : entry));
  localStorage.setItem(storageKey, JSON.stringify(entries));
  renderEntries();
}

function deleteEntry(entryId) {
  const entry = entries.find((item) => item.id === entryId);
  if (!entry) return;

  const confirmed = window.confirm(`Bạn có chắc muốn xóa ${entry.name}?`);
  if (!confirmed) return;

  entries = entries.filter((item) => item.id !== entryId);
  localStorage.setItem(storageKey, JSON.stringify(entries));
  if (currentPage > 1 && entries.filter((item) => item.type === activeEntryType).length <= (currentPage - 1) * pageSize) {
    currentPage -= 1;
  }
  renderEntries();
}

function editEntry(entryId) {
  const entry = entries.find((item) => item.id === entryId);
  if (!entry) return;
  openModal(entry.type === 'student' ? 'studentForm' : 'lecturerForm', entry);
}

function switchForm(targetId) {
  tabButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.target === targetId);
  });

  formPanels.forEach((panel) => {
    panel.classList.toggle('active', panel.id === targetId);
  });
}

openStudentBtn?.addEventListener('click', () => openModal('studentForm'));
openLecturerBtn?.addEventListener('click', () => openModal('lecturerForm'));
closeModalBtn?.addEventListener('click', closeModal);
projectModal?.addEventListener('click', (event) => {
  if (event.target === projectModal) {
    closeModal();
  }
});

document.querySelectorAll('.cancel-modal-btn').forEach((button) => {
  button.addEventListener('click', closeModal);
});

tabButtons.forEach((button) => {
  button.addEventListener('click', () => switchForm(button.dataset.target));
});

entryTabs.forEach((button) => {
  button.addEventListener('click', () => {
    activeEntryType = button.dataset.entryType;
    currentPage = 1;
    entryTabs.forEach((tab) => tab.classList.toggle('active', tab === button));
    renderEntries();
  });
});

document.querySelectorAll('.sort-btn').forEach((button) => {
  button.addEventListener('click', () => {
    const field = button.dataset.sort;
    if (sortField === field) {
      sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      sortField = field;
      sortDirection = 'asc';
    }
    currentPage = 1;
    renderEntries();
  });
});

entrySearch?.addEventListener('input', () => {
  currentPage = 1;
  renderEntries();
});

pagination?.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-page]');
  if (!button) return;
  currentPage = Number(button.dataset.page);
  renderEntries();
});

entryList?.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const entryId = button.dataset.id;
  if (button.dataset.action === 'delete') {
    deleteEntry(entryId);
  } else if (button.dataset.action === 'edit') {
    editEntry(entryId);
  }
});

document.querySelectorAll('.modal-form').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const entryId = formData.get('entryId');
    const payload = {
      id: entryId || `${Date.now()}`,
      type: form.dataset.entryType,
      name: formData.get('fullName') || 'Không có tên',
      code: formData.get('studentId') || formData.get('lecturerId') || 'N/A',
      email: formData.get('email') || '',
      className: formData.get('className') || '',
      major: formData.get('major') || '',
      department: formData.get('department') || '',
      specialty: formData.get('specialty') || '',
      detail:
        form.dataset.entryType === 'student'
          ? `${formData.get('className') || '-'} • ${formData.get('major') || '-'}`
          : `${formData.get('department') || '-'} • ${formData.get('specialty') || '-'}`,
      status: formData.get('status') || 'Đang hoạt động',
    };

    if (entryId) {
      updateEntry(payload);
    } else {
      addEntry(payload);
    }

    form.reset();
    closeModal();
  });
});

renderEntries();
