
// State aplikasi
const TASKS_PER_PAGE = 5;
let taskList = [];
let currentFilter = 'all';
let currentSearch = '';
let currentPage = 1;
let deletingTaskId = null;
let editingTaskId = null;
let notingTaskId = null;
let currentView = 'all-tasks';
let layoutMode = 'list';
let draggedTaskId = null;
let currentUser = null;
let authMode = 'login';

// State Timer Fokus (Pomodoro) & PWA Install
const FOCUS_DURATION_SECONDS = 25 * 60;
const BREAK_DURATION_SECONDS = 5 * 60;
let focusTimerMode = 'focus';
let focusTimerRemaining = FOCUS_DURATION_SECONDS;
let focusTimerRunning = false;
let focusTimerInterval = null;
let deferredPwaPrompt = null;

// State kalender
let calDisplayYear = new Date().getFullYear();
let calDisplayMonth = new Date().getMonth();
let calSelectedDate = null;

// Elemen DOM Form Tambah
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const deadlineInput = document.getElementById('deadlineInput');
const prioritySelect = document.getElementById('prioritySelect');
const statusSelect = document.getElementById('statusSelect');
const taskNotesInput = document.getElementById('taskNotesInput');
const validationMessage = document.getElementById('validationMessage');

// Elemen DOM Header dan Tema
const themeToggleButton = document.getElementById('themeToggleButton');
const currentDateBadge = document.getElementById('currentDateBadge');

// Elemen DOM Sidebar Navigasi
const sidebarOverlay = document.getElementById('sidebarOverlay');
const appSidebar = document.getElementById('appSidebar');
const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
const sidebarCloseBtn = document.getElementById('sidebarCloseBtn');
const sidebarNavBtns = document.querySelectorAll('.sidebar-nav-btn');
const navBadgeAll = document.getElementById('navBadgeAll');
const navBadgeArchive = document.getElementById('navBadgeArchive');

// Elemen DOM Kontrol Daftar
const taskListContainer = document.getElementById('taskList');
const kanbanBoard = document.getElementById('kanbanBoard');
const viewModeSwitch = document.getElementById('viewModeSwitch');
const viewModeBtns = document.querySelectorAll('.view-mode-btn');
const paginationContainer = document.getElementById('paginationContainer');
const emptyStateContainer = document.getElementById('emptyState');
const emptyStateDescription = document.getElementById('emptyStateDescription');
const searchInput = document.getElementById('searchInput');
const filterTabs = document.querySelectorAll('.filter-tab');
const filterTabsContainer = document.querySelector('.filter-tabs');
const archiveCompletedBtn = document.getElementById('archiveCompletedBtn');
const archiveBanner = document.getElementById('archiveBanner');
const restoreAllArchiveBtn = document.getElementById('restoreAllArchiveBtn');

// Elemen DOM Statistik
const totalTasksCount = document.getElementById('totalTasksCount');
const todoTasksCount = document.getElementById('todoTasksCount');
const inProgressTasksCount = document.getElementById('inProgressTasksCount');
const doneTasksCount = document.getElementById('doneTasksCount');
const progressFill = document.getElementById('progressFill');
const progressPercentage = document.getElementById('progressPercentage');
const filterBadgeAll = document.getElementById('filterBadgeAll');
const filterBadgeTodo = document.getElementById('filterBadgeTodo');
const filterBadgeProgress = document.getElementById('filterBadgeProgress');
const filterBadgeDone = document.getElementById('filterBadgeDone');

// Elemen DOM Modal Tambah Tugas (Pop Up)
const addTaskModal = document.getElementById('addTaskModal');
const openAddTaskModalButton = document.getElementById('openAddTaskModalButton');
const cancelAddTaskButton = document.getElementById('cancelAddTaskButton');
const emptyAddTaskButton = document.getElementById('emptyAddTaskButton');

// Elemen DOM Modal Hapus
const deleteModal = document.getElementById('deleteModal');
const deleteTargetPreview = document.getElementById('deleteTargetPreview');
const confirmDeleteButton = document.getElementById('confirmDeleteButton');
const cancelDeleteButton = document.getElementById('cancelDeleteButton');

// Elemen DOM Modal Edit
const editModal = document.getElementById('editModal');
const editTaskInput = document.getElementById('editTaskInput');
const editDeadlineInput = document.getElementById('editDeadlineInput');
const editPrioritySelect = document.getElementById('editPrioritySelect');
const editTaskNotesInput = document.getElementById('editTaskNotesInput');
const editValidationMessage = document.getElementById('editValidationMessage');
const saveEditButton = document.getElementById('saveEditButton');
const cancelEditButton = document.getElementById('cancelEditButton');

// Elemen DOM Modal Catatan (Quick Note)
const noteModal = document.getElementById('noteModal');
const noteTaskTitlePreview = document.getElementById('noteTaskTitlePreview');
const noteSyncHint = document.getElementById('noteSyncHint');
const noteModalInput = document.getElementById('noteModalInput');
const saveNoteButton = document.getElementById('saveNoteButton');
const cancelNoteButton = document.getElementById('cancelNoteButton');

// Elemen DOM Autentikasi & Sync Akun
const authModal = document.getElementById('authModal');
const authForm = document.getElementById('authForm');
const authTabLogin = document.getElementById('authTabLogin');
const authTabRegister = document.getElementById('authTabRegister');
const authNameGroup = document.getElementById('authNameGroup');
const authNameInput = document.getElementById('authNameInput');
const authEmailInput = document.getElementById('authEmailInput');
const authPasswordInput = document.getElementById('authPasswordInput');
const toggleAuthPasswordBtn = document.getElementById('toggleAuthPasswordBtn');
const authMessage = document.getElementById('authMessage');
const authSubmitButton = document.getElementById('authSubmitButton');
const googleSignInButton = document.getElementById('googleSignInButton');
const continueGuestButton = document.getElementById('continueGuestButton');
const installPwaBtn = document.getElementById('installPwaBtn');
const sidebarLoginBtn = document.getElementById('sidebarLoginBtn');
const sidebarLogoutBtn = document.getElementById('sidebarLogoutBtn');
const sidebarUserMeta = document.getElementById('sidebarUserMeta');
const syncStatusPill = document.getElementById('syncStatusPill');
const syncStatusText = document.getElementById('syncStatusText');

// ==========================================================================
// 1. MANAJEMEN TEMA (DARK / LIGHT MODE)
// ==========================================================================

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const isDark = theme === 'dark';
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', isDark ? '#09090b' : '#f4f4f5');
  }
  if (themeToggleButton) {
    themeToggleButton.setAttribute('aria-label', isDark ? 'Beralih ke Tema Terang' : 'Beralih ke Tema Gelap');
    themeToggleButton.setAttribute('title', isDark ? 'Beralih ke Tema Terang' : 'Beralih ke Tema Gelap');
  }

  // Sinkronkan segmented control switch di sidebar
  const themeSegLight = document.getElementById('themeSegLight');
  const themeSegDark = document.getElementById('themeSegDark');
  if (themeSegLight && themeSegDark) {
    themeSegDark.classList.toggle('active', isDark);
    themeSegLight.classList.toggle('active', !isDark);
  }
}

function setThemePreference(theme) {
  applyTheme(theme);
  try {
    localStorage.setItem('lokawork_theme_preference', theme);
  } catch {
    // Abaikan jika storage dinonaktifkan
  }
}

function handleToggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  setThemePreference(currentTheme === 'dark' ? 'light' : 'dark');
}

function initTheme() {
  let savedTheme;
  try {
    savedTheme = localStorage.getItem('lokawork_theme_preference') || localStorage.getItem('taskify_theme_preference');
  } catch {
    savedTheme = null;
  }

  if (savedTheme === 'dark' || savedTheme === 'light') {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  } else {
    applyTheme('light');
  }
}

// ==========================================================================
// 2. HELPER TANGGAL, JAM REAL-TIME & STATUS DEADLINE
// ==========================================================================

function renderRealtimeClock() {
  if (!currentDateBadge) return;
  const now = new Date();
  const dateOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  };
  const dateFormatted = now.toLocaleDateString('id-ID', dateOptions);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const timeFormatted = `${hours}:${minutes}`;

  currentDateBadge.innerHTML = `
    <span class="clock-date">${dateFormatted}</span>
    <span class="clock-separator">&bull;</span>
    <span class="clock-time">${timeFormatted}</span>
  `;
}

const USER_NAME_STORAGE_KEY = 'lokawork_user_name';

function applyUserProfile(name) {
  const cleanName = (name || '').trim() || 'Joe';
  const nameEl = document.getElementById('sidebarUserName');
  const avatarEl = document.getElementById('sidebarUserAvatar');
  if (nameEl) nameEl.textContent = cleanName;
  if (avatarEl) {
    const initial = cleanName.charAt(0).toUpperCase();
    avatarEl.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = initial;
    avatarEl.appendChild(span);
  }
  renderDynamicGreeting();
}

function initUserProfile() {
  if (currentUser) {
    const cloudName =
      currentUser.user_metadata?.display_name ||
      currentUser.user_metadata?.full_name ||
      currentUser.user_metadata?.name ||
      currentUser.email?.split('@')[0] ||
      'Pengguna';
    applyUserProfile(cloudName);
    return;
  }

  let savedName;
  try {
    savedName = localStorage.getItem(USER_NAME_STORAGE_KEY) || 'Joe';
  } catch {
    savedName = 'Joe';
  }
  applyUserProfile(savedName);
}

function updateAuthUi(isCloudConnected = false) {
  initUserProfile();

  if (currentUser) {
    if (sidebarUserMeta) sidebarUserMeta.textContent = currentUser.email || 'Akun Tersinkron';
    if (sidebarLoginBtn) sidebarLoginBtn.style.display = 'none';
    if (sidebarLogoutBtn) sidebarLogoutBtn.style.display = 'inline-flex';
    if (syncStatusPill) {
      syncStatusPill.classList.add('is-synced');
      syncStatusPill.title = isCloudConnected
        ? `Tersinkron real-time (${currentUser.email})`
        : `Masuk sebagai ${currentUser.email}`;
    }
    if (syncStatusText) syncStatusText.textContent = isCloudConnected ? 'Cloud Sync' : 'Menyinkron...';
  } else {
    if (sidebarUserMeta) sidebarUserMeta.textContent = 'Mode Lokal';
    if (sidebarLoginBtn) sidebarLoginBtn.style.display = 'inline-flex';
    if (sidebarLogoutBtn) sidebarLogoutBtn.style.display = 'none';
    if (syncStatusPill) {
      syncStatusPill.classList.remove('is-synced');
      syncStatusPill.title = 'Klik untuk masuk & sinkronkan ke HP/laptop';
    }
    if (syncStatusText) syncStatusText.textContent = 'Mode Lokal';
  }
}

const TOAST_ICONS = {
  success: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
  info: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>',
  danger: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>'
};

function showToast(message, type = 'success') {
  if (!message) return;

  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    container.setAttribute('aria-atomic', 'true');
    document.body.appendChild(container);
  }

  while (container.children.length >= 3) {
    container.removeChild(container.firstChild);
  }

  const toastType = TOAST_ICONS[type] ? type : 'success';
  const toast = document.createElement('div');
  toast.className = `toast-item toast-${toastType}`;
  toast.setAttribute('role', 'status');

  const iconWrap = document.createElement('span');
  iconWrap.className = 'toast-icon';
  iconWrap.innerHTML = TOAST_ICONS[toastType];

  const text = document.createElement('span');
  text.className = 'toast-text';
  text.textContent = message;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'toast-close';
  closeBtn.setAttribute('aria-label', 'Tutup notifikasi');
  closeBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';

  const progress = document.createElement('span');
  progress.className = 'toast-progress';

  toast.appendChild(iconWrap);
  toast.appendChild(text);
  toast.appendChild(closeBtn);
  toast.appendChild(progress);
  container.appendChild(toast);

  let timerId = null;
  const dismiss = () => {
    clearTimeout(timerId);
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 220);
  };

  const startTimer = () => {
    clearTimeout(timerId);
    timerId = setTimeout(dismiss, 2800);
  };

  closeBtn.addEventListener('click', dismiss);
  toast.addEventListener('mouseenter', () => clearTimeout(timerId));
  toast.addEventListener('mouseleave', startTimer);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.classList.add('show');
      startTimer();
    });
  });
}

function getUserName() {
  const sidebarUserName = document.getElementById('sidebarUserName') || document.querySelector('.sidebar-user-name');
  if (sidebarUserName && sidebarUserName.textContent.trim()) {
    return sidebarUserName.textContent.trim();
  }
  return 'Joe';
}

function renderDynamicGreeting() {
  const topbarGreeting = document.getElementById('topbarGreeting');
  const topbarSubtext = document.getElementById('topbarSubtext');
  const heroGreetingBadge = document.getElementById('heroGreetingBadge');
  const heroGreetingTitle = document.getElementById('heroGreetingTitle');
  const heroGreetingSubtitle = document.getElementById('heroGreetingSubtitle');

  const userName = getUserName();
  const hour = new Date().getHours();
  let greeting = `Selamat Pagi, ${userName}`;
  let subtext = 'Rencanakan prioritas dan fokus pada tugas penting hari ini.';
  let badgeText = 'Pagi';

  if (hour >= 11 && hour < 15) {
    greeting = `Selamat Siang, ${userName}`;
    subtext = 'Pantau progres kerja dan tuntaskan target siang ini.';
    badgeText = 'Siang';
  } else if (hour >= 15 && hour < 18) {
    greeting = `Selamat Sore, ${userName}`;
    subtext = 'Tinjau pencapaian tugas dan bersiap menutup hari.';
    badgeText = 'Sore';
  } else if (hour >= 18 || hour < 4) {
    greeting = `Selamat Malam, ${userName}`;
    subtext = 'Waktunya evaluasi hasil kerja dan istirahat yang cukup.';
    badgeText = 'Malam';
  }

  if (topbarGreeting) topbarGreeting.textContent = greeting;
  if (topbarSubtext) topbarSubtext.textContent = subtext;
  if (heroGreetingBadge) heroGreetingBadge.textContent = badgeText;
  if (heroGreetingTitle) heroGreetingTitle.textContent = 'Statistik Aktivitas';
  if (heroGreetingSubtitle) heroGreetingSubtitle.textContent = 'Pantau ritme kerja dan status penyelesaian tugasmu.';
}

///////
function getPriorityFromDeadline(dateString) {
  if (!dateString) return null;
  const parts = dateString.split('-');
  if (parts.length !== 3) return null;

  const deadlineDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  if (Number.isNaN(deadlineDate.getTime())) return null;

  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffDays = Math.round((deadlineDate.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24));

  //////
  if (diffDays <= 2) return 'Tinggi';
  if (diffDays <= 6) return 'Sedang';
  return 'Rendah';
}

function syncPriorityFromDeadline(dateString, targetSelect) {
  if (!targetSelect) return;
  const matchedPriority = getPriorityFromDeadline(dateString);
  if (!matchedPriority) return;
  targetSelect.value = matchedPriority;
  updateCustomSelect(targetSelect);
}

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatTaskDate(isoString) {
  if (!isoString) return 'Hari ini';
  const dateObj = new Date(isoString);
  if (Number.isNaN(dateObj.getTime())) return 'Hari ini';

  return dateObj.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatDeadlineDate(dateString) {
  if (!dateString) return '';
  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;

  const dateObj = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  if (Number.isNaN(dateObj.getTime())) return dateString;

  return dateObj.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function getDeadlineStatus(deadlineString, taskStatus) {
  if (!deadlineString) return null;

  const parts = deadlineString.split('-');
  if (parts.length !== 3) return null;

  const deadlineDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const formatted = formatDeadlineDate(deadlineString);

  if (taskStatus === 'Done') {
    return { label: `Tenggat: ${formatted}`, className: 'deadline-done' };
  }

  const diffDays = Math.round((deadlineDate.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { label: `Terlewat (${formatted})`, className: 'deadline-overdue' };
  }
  if (diffDays === 0) {
    return { label: 'Tenggat: Hari Ini', className: 'deadline-today' };
  }
  if (diffDays === 1) {
    return { label: 'Tenggat: Besok', className: 'deadline-tomorrow' };
  }
  return { label: `Tenggat: ${formatted}`, className: 'deadline-upcoming' };
}

// ==========================================================================
// 3. STATISTIK
// ==========================================================================

function calculateProgressPercentage(tasks) {
  if (!Array.isArray(tasks) || tasks.length === 0) return 0;
  let score = 0;
  tasks.forEach((task) => {
    if (task.status === 'Done') score += 1;
    else if (task.status === 'In Progress') score += 0.5;
  });
  return Math.round((score / tasks.length) * 100);
}

function renderStatistics() {
  const activeTasks = taskList.filter((t) => !t.isArchived);
  const archivedTasks = taskList.filter((t) => Boolean(t.isArchived));

  const total = activeTasks.length;
  let todoCount = 0;
  let inProgressCount = 0;
  let doneCount = 0;

  activeTasks.forEach((task) => {
    if (task.status === 'To Do') todoCount += 1;
    else if (task.status === 'In Progress') inProgressCount += 1;
    else if (task.status === 'Done') doneCount += 1;
  });

  const percentage = calculateProgressPercentage(activeTasks);

  if (totalTasksCount) totalTasksCount.textContent = total;
  if (todoTasksCount) todoTasksCount.textContent = todoCount;
  if (inProgressTasksCount) inProgressTasksCount.textContent = inProgressCount;
  if (doneTasksCount) doneTasksCount.textContent = doneCount;

  if (filterBadgeAll) filterBadgeAll.textContent = total;
  if (filterBadgeTodo) filterBadgeTodo.textContent = todoCount;
  if (filterBadgeProgress) filterBadgeProgress.textContent = inProgressCount;
  if (filterBadgeDone) filterBadgeDone.textContent = doneCount;

  if (navBadgeAll) navBadgeAll.textContent = total;
  if (navBadgeArchive) navBadgeArchive.textContent = archivedTasks.length;

  if (progressFill) progressFill.style.width = `${percentage}%`;
  if (progressPercentage) progressPercentage.textContent = `${percentage}%`;

  if (archiveCompletedBtn) {
    const showBulkArchive = currentView === 'all-tasks' && doneCount > 0;
    archiveCompletedBtn.style.display = showBulkArchive ? 'inline-flex' : 'none';
  }

  if (restoreAllArchiveBtn) {
    const showRestoreAll = currentView === 'archive-view' && archivedTasks.length > 0;
    restoreAllArchiveBtn.style.display = showRestoreAll ? 'inline-flex' : 'none';
  }
}

// ==========================================================================
// 4. RENDERING & PENGURUTAN BERTINGKAT (HIERARCHICAL SORTING)
// ==========================================================================

// Bobot nilai prioritas untuk kalkulasi komparasi
const PRIORITY_WEIGHTS = {
  Tinggi: 3,
  Sedang: 2,
  Rendah: 1
};

// Algoritma pengurutan bertingkat:
// 1. Tugas belum selesai di atas, tugas 'Done' di bawah
// 2. Prioritas utama: Level Prioritas (Tinggi > Sedang > Rendah)
// 3. Prioritas kedua: Deadline terdekat (Waktu paling mendesak)
function sortTasksHierarchical(tasks) {
  return [...tasks].sort((taskA, taskB) => {
    // Aturan 1: Tugas yang sudah Done otomatis diturunkan ke bawah
    const isDoneA = taskA.status === 'Done';
    const isDoneB = taskB.status === 'Done';
    if (isDoneA && !isDoneB) return 1;
    if (!isDoneA && isDoneB) return -1;

    // Aturan 2: Komparasi level prioritas (Tinggi selalu di atas Sedang & Rendah)
    const weightA = PRIORITY_WEIGHTS[taskA.priority] || 2;
    const weightB = PRIORITY_WEIGHTS[taskB.priority] || 2;
    if (weightA !== weightB) {
      return weightB - weightA;
    }

    // Aturan 3: Jika prioritas sama, urutkan berdasarkan deadline terdekat
    if (taskA.deadline && taskB.deadline) {
      if (taskA.deadline < taskB.deadline) return -1;
      if (taskA.deadline > taskB.deadline) return 1;
    } else if (taskA.deadline && !taskB.deadline) {
      return -1;
    } else if (!taskA.deadline && taskB.deadline) {
      return 1;
    }

    // Aturan 4: Jika waktu deadline sama, urutkan waktu pembuatan terbaru
    const dateA = new Date(taskA.createdAt || 0).getTime();
    const dateB = new Date(taskB.createdAt || 0).getTime();
    return dateB - dateA;
  });
}

function taskMatchesSearch(task, searchLower) {
  if (!searchLower) return true;
  const titleMatch = (task.title || '').toLowerCase().includes(searchLower);
  const noteMatch = (task.notes || '').toLowerCase().includes(searchLower);
  return titleMatch || noteMatch;
}

function getFilteredTasks() {
  const isArchiveMode = currentView === 'archive-view';
  const searchLower = currentSearch.toLowerCase();

  const filtered = taskList.filter((task) => {
    const isTaskArchived = Boolean(task.isArchived);
    if (isArchiveMode) {
      if (!isTaskArchived) return false;
      return taskMatchesSearch(task, searchLower);
    }

    if (isTaskArchived) return false;
    const matchesFilter = currentFilter === 'all' || task.status === currentFilter;
    return matchesFilter && taskMatchesSearch(task, searchLower);
  });

  return sortTasksHierarchical(filtered);
}

// ==========================================================================
// 3. HELPER CUSTOM DROPDOWN / SELECT (Modern Odama & Linear Style)
// ==========================================================================

function getSelectDotClass(value) {
  if (value === 'Tinggi') return 'dot-priority-high';
  if (value === 'Sedang') return 'dot-priority-medium';
  if (value === 'Rendah') return 'dot-priority-low';
  if (value === 'To Do') return 'dot-status-todo';
  if (value === 'In Progress') return 'dot-status-progress';
  if (value === 'Done') return 'dot-status-done';
  return '';
}

function updateCustomSelect(selectElement) {
  if (!selectElement) return;
  const wrapper = selectElement.closest('.custom-select-wrapper');
  if (!wrapper) return;

  const trigger = wrapper.querySelector('.custom-select-trigger');
  const triggerDot = wrapper.querySelector('.custom-select-dot-trigger');
  const triggerText = wrapper.querySelector('.custom-select-text');
  const menu = wrapper.querySelector('.custom-select-menu');
  if (!trigger || !menu) return;

  const currentVal = selectElement.value;
  const selectedOption = selectElement.querySelector(`option[value="${currentVal}"]`) || selectElement.options[0];

  if (selectedOption && triggerText) {
    triggerText.textContent = selectedOption.textContent;
  }

  if (triggerDot) {
    triggerDot.className = 'custom-select-dot custom-select-dot-trigger';
    const dotClass = getSelectDotClass(currentVal);
    if (dotClass) triggerDot.classList.add(dotClass);
  }

  if (wrapper.classList.contains('custom-select-status')) {
    trigger.classList.remove('status-todo', 'status-progress', 'status-done');
    if (currentVal === 'To Do') trigger.classList.add('status-todo');
    else if (currentVal === 'In Progress') trigger.classList.add('status-progress');
    else if (currentVal === 'Done') trigger.classList.add('status-done');
  }

  const optionEls = menu.querySelectorAll('.custom-select-option');
  optionEls.forEach((optEl) => {
    const isSelected = optEl.getAttribute('data-value') === currentVal;
    optEl.classList.toggle('is-selected', isSelected);
    optEl.setAttribute('aria-selected', isSelected ? 'true' : 'false');
  });
}

function closeAllCustomSelects(exceptWrapper = null) {
  const openWrappers = document.querySelectorAll('.custom-select-wrapper.is-open');
  openWrappers.forEach((w) => {
    if (w !== exceptWrapper) {
      w.classList.remove('is-open', 'open-upward');
      const trg = w.querySelector('.custom-select-trigger');
      if (trg) trg.setAttribute('aria-expanded', 'false');
      const parentTask = w.closest('.task-item');
      if (parentTask) parentTask.classList.remove('has-open-select');
    }
  });
}

function setupCustomSelect(selectElement) {
  if (!selectElement) return;
  if (selectElement.dataset.customSelectInitialized === 'true') {
    updateCustomSelect(selectElement);
    return;
  }

  const isStatus = selectElement.classList.contains('status-dropdown');
  const wrapper = document.createElement('div');
  wrapper.className = `custom-select-wrapper ${isStatus ? 'custom-select-status' : 'custom-select-form'}`;

  selectElement.parentNode.insertBefore(wrapper, selectElement);
  wrapper.appendChild(selectElement);
  selectElement.classList.add('custom-select-native');

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'custom-select-trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  if (selectElement.id) {
    trigger.id = `${selectElement.id}-trigger`;
    const labelFor = document.querySelector(`label[for="${selectElement.id}"]`);
    if (labelFor) {
      labelFor.addEventListener('click', (e) => {
        e.preventDefault();
        trigger.focus();
      });
    }
  }

  const triggerContent = document.createElement('span');
  triggerContent.className = 'custom-select-trigger-content';

  const dot = document.createElement('span');
  dot.className = 'custom-select-dot custom-select-dot-trigger';

  const label = document.createElement('span');
  label.className = 'custom-select-text';

  triggerContent.appendChild(dot);
  triggerContent.appendChild(label);
  trigger.appendChild(triggerContent);

  const arrowSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  arrowSvg.setAttribute('class', 'custom-select-arrow');
  arrowSvg.setAttribute('width', isStatus ? '12' : '15');
  arrowSvg.setAttribute('height', isStatus ? '12' : '15');
  arrowSvg.setAttribute('viewBox', '0 0 24 24');
  arrowSvg.setAttribute('fill', 'none');
  arrowSvg.setAttribute('stroke', 'currentColor');
  arrowSvg.setAttribute('stroke-width', '2');
  arrowSvg.setAttribute('stroke-linecap', 'round');
  arrowSvg.setAttribute('stroke-linejoin', 'round');
  const arrowPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  arrowPath.setAttribute('d', 'm6 9 6 6 6-6');
  arrowSvg.appendChild(arrowPath);
  trigger.appendChild(arrowSvg);

  wrapper.appendChild(trigger);

  const menu = document.createElement('div');
  menu.className = 'custom-select-menu';
  menu.setAttribute('role', 'listbox');

  Array.from(selectElement.options).forEach((opt) => {
    const optionEl = document.createElement('div');
    optionEl.className = 'custom-select-option';
    optionEl.setAttribute('role', 'option');
    optionEl.setAttribute('data-value', opt.value);

    const optDot = document.createElement('span');
    optDot.className = `custom-select-dot ${getSelectDotClass(opt.value)}`;

    const optText = document.createElement('span');
    optText.className = 'custom-option-label';
    optText.textContent = opt.textContent;

    const checkSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    checkSvg.setAttribute('class', 'custom-option-check');
    checkSvg.setAttribute('width', '14');
    checkSvg.setAttribute('height', '14');
    checkSvg.setAttribute('viewBox', '0 0 24 24');
    checkSvg.setAttribute('fill', 'none');
    checkSvg.setAttribute('stroke', 'currentColor');
    checkSvg.setAttribute('stroke-width', '2.5');
    checkSvg.setAttribute('stroke-linecap', 'round');
    checkSvg.setAttribute('stroke-linejoin', 'round');
    const checkPolyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    checkPolyline.setAttribute('points', '20 6 9 17 4 12');
    checkSvg.appendChild(checkPolyline);

    optionEl.appendChild(optDot);
    optionEl.appendChild(optText);
    optionEl.appendChild(checkSvg);

    optionEl.addEventListener('click', (e) => {
      e.stopPropagation();
      selectElement.value = opt.value;
      updateCustomSelect(selectElement);
      closeAllCustomSelects();
      selectElement.dispatchEvent(new Event('change', { bubbles: true }));
      trigger.focus();
    });

    menu.appendChild(optionEl);
  });

  wrapper.appendChild(menu);

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = wrapper.classList.contains('is-open');
    if (!isOpen) {
      const rect = wrapper.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      if (spaceBelow < 170 && rect.top > 170) {
        wrapper.classList.add('open-upward');
      } else {
        wrapper.classList.remove('open-upward');
      }
      closeAllCustomSelects(wrapper);
      wrapper.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      const parentTask = wrapper.closest('.task-item');
      if (parentTask) parentTask.classList.add('has-open-select');
    } else {
      wrapper.classList.remove('is-open', 'open-upward');
      trigger.setAttribute('aria-expanded', 'false');
      const parentTask = wrapper.closest('.task-item');
      if (parentTask) parentTask.classList.remove('has-open-select');
    }
  });

  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      closeAllCustomSelects(wrapper);
      wrapper.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      const parentTask = wrapper.closest('.task-item');
      if (parentTask) parentTask.classList.add('has-open-select');
    } else if (e.key === 'Escape') {
      closeAllCustomSelects();
    }
  });

  selectElement.addEventListener('change', () => {
    updateCustomSelect(selectElement);
  });

  selectElement.dataset.customSelectInitialized = 'true';
  updateCustomSelect(selectElement);
}

function createTaskItemElement(task) {
  const listItem = document.createElement('li');
  listItem.className = 'task-item';
  listItem.setAttribute('data-status', task.status);
  listItem.setAttribute('data-priority', task.priority || 'Sedang');
  listItem.setAttribute('data-id', task.id);

  let statusClass = 'status-todo';
  if (task.status === 'In Progress') statusClass = 'status-progress';
  else if (task.status === 'Done') statusClass = 'status-done';

  // Badge Prioritas
  const priority = task.priority || 'Sedang';
  let priorityClass = 'priority-badge-sedang';
  if (priority === 'Tinggi') priorityClass = 'priority-badge-tinggi';
  else if (priority === 'Rendah') priorityClass = 'priority-badge-rendah';

  const priorityHtml = `
    <span class="priority-badge ${priorityClass}" title="Tingkat Prioritas: ${priority}">
      ${priority}
    </span>
  `;

  // Badge Deadline
  let deadlineHtml = '';
  const deadlineStatus = getDeadlineStatus(task.deadline, task.status);
  if (deadlineStatus) {
    deadlineHtml = `
      <span class="deadline-badge ${deadlineStatus.className}">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
        ${deadlineStatus.label}
      </span>
    `;
  }

  const isArchived = Boolean(task.isArchived);
  const archiveBtnHtml = isArchived
    ? `
      <button type="button" class="btn-icon btn-icon-restore" data-action="unarchive-task" title="Pulihkan dari Arsip" aria-label="Pulihkan dari Arsip">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
          <path d="M3 3v5h5"></path>
        </svg>
      </button>
    `
    : `
      <button type="button" class="btn-icon btn-icon-archive" data-action="archive-task" title="Arsipkan Tugas" aria-label="Arsipkan Tugas">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="20" height="5" x="2" y="3" rx="1.5"></rect>
          <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"></path>
          <path d="M10 12h4"></path>
        </svg>
      </button>
    `;

  const archivedBadgeHtml = isArchived
    ? '<span class="archived-pill">Diarsipkan</span>'
    : '';

  const trimmedNotes = (task.notes || '').trim();
  const hasNote = trimmedNotes.length > 0;
  const noteBtnTitle = hasNote ? 'Lihat / Edit Catatan' : 'Tambah Catatan';
  const notePreviewHtml = hasNote
    ? `
      <button type="button" class="task-note-preview" data-action="open-note" title="Klik untuk lihat atau perbarui catatan">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"></path>
          <path d="M15 3v4a2 2 0 0 0 2 2h4"></path>
          <path d="M8 13h8"></path>
        </svg>
        <span class="task-note-preview-text"></span>
      </button>
    `
    : '';

  listItem.innerHTML = `
    <button type="button" class="btn-check-toggle ${task.status === 'Done' ? 'checked' : ''}" data-action="toggle-done" title="${task.status === 'Done' ? 'Tandai Belum Selesai' : 'Tandai Selesai'}" aria-label="Tandai Selesai">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    </button>
    <div class="task-content">
      <h3 class="task-title"></h3>
      ${notePreviewHtml}
      <div class="task-meta">
        ${archivedBadgeHtml}
        ${priorityHtml}
        ${deadlineHtml}
        <span class="task-date">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="18" height="18" x="3" y="4" rx="2"></rect>
            <path d="M16 2v4"></path>
            <path d="M8 2v4"></path>
            <path d="M3 10h18"></path>
          </svg>
          ${formatTaskDate(task.createdAt)}
        </span>
      </div>
    </div>
    <div class="task-actions">
      <select class="status-dropdown ${statusClass}" data-action="change-status" title="Ubah Status">
        <option value="To Do" ${task.status === 'To Do' ? 'selected' : ''}>Belum Selesai</option>
        <option value="In Progress" ${task.status === 'In Progress' ? 'selected' : ''}>Dalam Proses</option>
        <option value="Done" ${task.status === 'Done' ? 'selected' : ''}>Selesai</option>
      </select>
      <button type="button" class="btn-icon btn-icon-note ${hasNote ? 'has-note' : ''}" data-action="open-note" title="${noteBtnTitle}" aria-label="${noteBtnTitle}">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"></path>
          <path d="M15 3v4a2 2 0 0 0 2 2h4"></path>
          <path d="M8 13h8"></path>
          <path d="M8 17h5"></path>
        </svg>
      </button>
      ${archiveBtnHtml}
      <button type="button" class="btn-icon" data-action="edit-task" title="Edit Tugas" aria-label="Edit Tugas">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path>
          <path d="m15 5 4 4"></path>
        </svg>
      </button>
      <button type="button" class="btn-icon btn-icon-delete" data-action="delete-task" title="Hapus Tugas" aria-label="Hapus Tugas">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 6h18"></path>
          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
          <line x1="10" x2="10" y1="11" y2="17"></line>
          <line x1="14" x2="14" y1="11" y2="17"></line>
        </svg>
      </button>
    </div>
  `;

  listItem.querySelector('.task-title').textContent = task.title;
  if (hasNote) {
    const previewTextEl = listItem.querySelector('.task-note-preview-text');
    if (previewTextEl) previewTextEl.textContent = trimmedNotes;
  }
  return listItem;
}

function renderPagination(totalItems, totalPages, startIndex, shownCount) {
  if (!paginationContainer) return;
  if (currentView === 'calendar-view' || totalItems <= TASKS_PER_PAGE) {
    paginationContainer.style.display = 'none';
    paginationContainer.innerHTML = '';
    return;
  }

  paginationContainer.style.display = 'flex';
  const pageButtons = Array.from({ length: totalPages }, (_, i) => i + 1)
    .map((p) => `<button type="button" class="pagination-btn ${p === currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`)
    .join('');

  paginationContainer.innerHTML = `
    <span class="pagination-info">Menampilkan ${startIndex + 1}–${startIndex + shownCount} dari ${totalItems} tugas</span>
    <div class="pagination-controls">
      <button type="button" class="pagination-btn" data-page="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''}>&lsaquo;</button>
      ${pageButtons}
      <button type="button" class="pagination-btn" data-page="${currentPage + 1}" ${currentPage >= totalPages ? 'disabled' : ''}>&rsaquo;</button>
    </div>
  `;
}

const BOARD_COLUMNS = [
  { status: 'To Do', title: 'Belum Selesai', dotClass: 'dot-status-todo' },
  { status: 'In Progress', title: 'Dalam Proses', dotClass: 'dot-status-progress' },
  { status: 'Done', title: 'Selesai', dotClass: 'dot-status-done' }
];

function createBoardCardElement(task) {
  const card = document.createElement('div');
  card.className = 'board-card';
  card.setAttribute('draggable', 'true');
  card.setAttribute('data-id', task.id);
  card.setAttribute('data-status', task.status);
  card.setAttribute('data-priority', task.priority || 'Sedang');

  const priority = task.priority || 'Sedang';
  let priorityClass = 'priority-badge-sedang';
  if (priority === 'Tinggi') priorityClass = 'priority-badge-tinggi';
  else if (priority === 'Rendah') priorityClass = 'priority-badge-rendah';

  const deadlineStatus = getDeadlineStatus(task.deadline, task.status);
  const deadlineHtml = deadlineStatus
    ? `<span class="deadline-badge ${deadlineStatus.className}">${deadlineStatus.label}</span>`
    : '';

  const trimmedNotes = (task.notes || '').trim();
  const hasNote = trimmedNotes.length > 0;
  const noteBtnTitle = hasNote ? 'Lihat / Edit Catatan' : 'Tambah Catatan';
  const boardNoteHtml = hasNote
    ? `
      <button type="button" class="board-card-note" data-action="open-note" title="Klik untuk lihat atau perbarui catatan">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"></path>
          <path d="M15 3v4a2 2 0 0 0 2 2h4"></path>
        </svg>
        <span class="board-card-note-text"></span>
      </button>
    `
    : '';

  card.innerHTML = `
    <div class="board-card-top">
      <span class="priority-badge ${priorityClass}">${priority}</span>
      <div class="board-card-actions">
        <button type="button" class="btn-icon btn-icon-note ${hasNote ? 'has-note' : ''}" data-action="open-note" title="${noteBtnTitle}" aria-label="${noteBtnTitle}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"></path>
            <path d="M15 3v4a2 2 0 0 0 2 2h4"></path>
            <path d="M8 13h8"></path>
          </svg>
        </button>
        <button type="button" class="btn-icon btn-icon-archive" data-action="archive-task" title="Arsipkan Tugas" aria-label="Arsipkan Tugas">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="20" height="5" x="2" y="3" rx="1.5"></rect>
            <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"></path>
            <path d="M10 12h4"></path>
          </svg>
        </button>
        <button type="button" class="btn-icon" data-action="edit-task" title="Edit Tugas" aria-label="Edit Tugas">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path>
            <path d="m15 5 4 4"></path>
          </svg>
        </button>
        <button type="button" class="btn-icon btn-icon-delete" data-action="delete-task" title="Hapus Tugas" aria-label="Hapus Tugas">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 6h18"></path>
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    </div>
    <h4 class="board-card-title"></h4>
    ${boardNoteHtml}
    ${deadlineHtml ? `<div class="board-card-footer">${deadlineHtml}</div>` : ''}
  `;

  card.querySelector('.board-card-title').textContent = task.title;
  if (hasNote) {
    const noteTextEl = card.querySelector('.board-card-note-text');
    if (noteTextEl) noteTextEl.textContent = trimmedNotes;
  }

  card.addEventListener('dragstart', (e) => {
    draggedTaskId = task.id;
    card.classList.add('is-dragging');
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', task.id);
    }
  });

  card.addEventListener('dragend', () => {
    draggedTaskId = null;
    card.classList.remove('is-dragging');
    document.querySelectorAll('.kanban-col-body.is-drag-over').forEach((el) => el.classList.remove('is-drag-over'));
  });

  return card;
}

function renderBoard() {
  if (!kanbanBoard) return;
  const searchLower = currentSearch.toLowerCase();
  const activeFiltered = sortTasksHierarchical(
    taskList.filter((t) => !t.isArchived && taskMatchesSearch(t, searchLower))
  );

  kanbanBoard.innerHTML = '';

  BOARD_COLUMNS.forEach((col) => {
    const colTasks = activeFiltered.filter((t) => t.status === col.status);
    const columnEl = document.createElement('div');
    columnEl.className = 'kanban-column';
    columnEl.setAttribute('data-status', col.status);

    columnEl.innerHTML = `
      <div class="kanban-col-header">
        <div class="kanban-col-title-wrap">
          <span class="custom-select-dot ${col.dotClass}"></span>
          <h3 class="kanban-col-title">${col.title}</h3>
          <span class="kanban-col-count">${colTasks.length}</span>
        </div>
        <button type="button" class="kanban-col-add-btn" data-add-status="${col.status}" title="Tambah ke ${col.title}" aria-label="Tambah ke ${col.title}">+</button>
      </div>
    `;

    const colBody = document.createElement('div');
    colBody.className = 'kanban-col-body';

    if (colTasks.length === 0) {
      const emptyBox = document.createElement('div');
      emptyBox.className = 'kanban-col-empty';
      emptyBox.textContent = currentSearch ? 'Tidak ada hasil' : 'Seret tugas ke sini';
      colBody.appendChild(emptyBox);
    } else {
      colTasks.forEach((task) => colBody.appendChild(createBoardCardElement(task)));
    }

    colBody.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      colBody.classList.add('is-drag-over');
    });

    colBody.addEventListener('dragleave', (e) => {
      if (!colBody.contains(e.relatedTarget)) {
        colBody.classList.remove('is-drag-over');
      }
    });

    colBody.addEventListener('drop', (e) => {
      e.preventDefault();
      colBody.classList.remove('is-drag-over');
      const droppedId = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || draggedTaskId;
      if (!droppedId) return;
      const targetTask = taskList.find((t) => t.id === droppedId);
      if (targetTask && targetTask.status !== col.status) {
        handleStatusChange(droppedId, col.status);
      }
    });

    columnEl.appendChild(colBody);
    kanbanBoard.appendChild(columnEl);
  });
}

function renderTasks() {
  closeAllCustomSelects();
  const visible = getFilteredTasks();
  const isArchiveMode = currentView === 'archive-view';
  const isBoardMode = currentView === 'all-tasks' && layoutMode === 'board';
  const workspaceLayout = document.getElementById('workspaceLayout');
  const emptyTitleEl = emptyStateContainer ? emptyStateContainer.querySelector('.empty-title') : null;

  if (workspaceLayout) {
    workspaceLayout.setAttribute('data-layout-mode', isBoardMode ? 'board' : 'list');
  }

  taskListContainer.innerHTML = '';

  if (isBoardMode) {
    if (filterTabsContainer) filterTabsContainer.style.display = 'none';
    if (taskListContainer) taskListContainer.style.display = 'none';
    if (emptyStateContainer) emptyStateContainer.classList.remove('visible');
    renderPagination(0, 1, 0, 0);
    if (kanbanBoard) {
      kanbanBoard.style.display = 'grid';
      renderBoard();
    }
  } else {
    if (kanbanBoard) kanbanBoard.style.display = 'none';
    if (taskListContainer) taskListContainer.style.display = '';
    if (filterTabsContainer) filterTabsContainer.style.display = isArchiveMode ? 'none' : '';

    if (visible.length === 0) {
      emptyStateContainer.classList.add('visible');
      renderPagination(0, 1, 0, 0);
      if (isArchiveMode) {
        if (emptyTitleEl) emptyTitleEl.textContent = 'Gudang Arsip Kosong';
        if (emptyAddTaskButton) emptyAddTaskButton.style.display = 'none';
        if (currentSearch !== '') {
          emptyStateDescription.textContent = `Tidak ada tugas di arsip dengan kata kunci "${currentSearch}".`;
        } else {
          emptyStateDescription.textContent = 'Belum ada tugas yang diarsipkan. Klik ikon arsip pada kartu tugas untuk menyimpannya ke sini.';
        }
      } else {
        if (emptyTitleEl) emptyTitleEl.textContent = 'Tidak ada tugas';
        if (emptyAddTaskButton) emptyAddTaskButton.style.display = '';
        if (currentSearch !== '') {
          emptyStateDescription.textContent = `Tidak ada tugas dengan kata kunci "${currentSearch}".`;
        } else if (currentFilter !== 'all') {
          const filterName = currentFilter === 'To Do' ? 'Belum Selesai' : (currentFilter === 'In Progress' ? 'Dalam Proses' : 'Selesai');
          emptyStateDescription.textContent = `Belum ada tugas berstatus "${filterName}".`;
        } else {
          emptyStateDescription.textContent = 'Belum ada tugas. Yuk tambahkan tugas barumu di atas!';
        }
      }
    } else {
      emptyStateContainer.classList.remove('visible');
      const totalPages = Math.max(1, Math.ceil(visible.length / TASKS_PER_PAGE));
      if (currentPage > totalPages) currentPage = totalPages;
      if (currentPage < 1) currentPage = 1;
      const startIndex = (currentPage - 1) * TASKS_PER_PAGE;
      const tasksToRender = visible.slice(startIndex, startIndex + TASKS_PER_PAGE);

      tasksToRender.forEach((task) => taskListContainer.appendChild(createTaskItemElement(task)));
      taskListContainer.querySelectorAll('.status-dropdown').forEach((sel) => setupCustomSelect(sel));
      renderPagination(visible.length, totalPages, startIndex, tasksToRender.length);
    }
  }

  renderStatistics();
  renderSideFocus();
  renderMiniCalendar();

  if (currentView === 'calendar-view') {
    renderCalendar();
    if (calSelectedDate) renderDayInspector(calSelectedDate);
  }
}

// ==========================================================================
// 5. OPERASI CRUD DENGAN TASKDB
// ==========================================================================

function validateTaskTitle(title) {
  if (!title || title.trim() === '') {
    return { isValid: false, message: 'Judul tugas tidak boleh kosong!' };
  }
  if (title.trim().length < 3) {
    return { isValid: false, message: 'Judul tugas minimal 3 karakter.' };
  }
  return { isValid: true, message: '' };
}

function validateDeadline(deadlineString) {
  if (!deadlineString) return { isValid: true, message: '' };
  const todayYmd = getTodayDateString();
  if (deadlineString < todayYmd) {
    return {
      isValid: false,
      message: 'Tenggat waktu tidak boleh tanggal yang sudah lewat!'
    };
  }
  return { isValid: true, message: '' };
}

async function handleAddTask(event) {
  event.preventDefault();
  const title = taskInput.value;
  const initialStatus = statusSelect.value;
  const deadlineVal = deadlineInput.value ? deadlineInput.value : null;
  const priorityVal = prioritySelect.value ? prioritySelect.value : 'Sedang';
  const notesVal = taskNotesInput ? taskNotesInput.value.trim() : '';

  const titleValidation = validateTaskTitle(title);
  if (!titleValidation.isValid) {
    validationMessage.textContent = titleValidation.message;
    taskInput.classList.add('has-error');
    taskInput.focus();
    return;
  }

  const deadlineValidation = validateDeadline(deadlineVal);
  if (!deadlineValidation.isValid) {
    validationMessage.textContent = deadlineValidation.message;
    deadlineInput.classList.add('has-error');
    deadlineInput.focus();
    return;
  }

  validationMessage.textContent = '';
  taskInput.classList.remove('has-error');
  deadlineInput.classList.remove('has-error');

  const newTask = {
    id: `task_${Date.now()}`,
    title: title.trim(),
    notes: notesVal,
    status: initialStatus,
    deadline: deadlineVal,
    priority: priorityVal,
    isArchived: false,
    createdAt: new Date().toISOString()
  };

  taskList.unshift(newTask);
  taskDb.saveLocalTasks(taskList);
  renderTasks();

  taskInput.value = '';
  deadlineInput.value = '';
  if (taskNotesInput) taskNotesInput.value = '';
  prioritySelect.value = 'Sedang';
  statusSelect.value = 'To Do';
  updateCustomSelect(prioritySelect);
  updateCustomSelect(statusSelect);
  closeAddTaskModal();
  showToast('Tugas baru ditambahkan', 'success');

  await taskDb.addTask(newTask);
}

async function handleStatusChange(taskId, newStatus) {
  const index = taskList.findIndex((t) => t.id === taskId);
  if (index === -1) return;

  taskList[index].status = newStatus;
  taskDb.saveLocalTasks(taskList);
  renderTasks();
  showToast(newStatus === 'Done' ? 'Tugas ditandai selesai' : 'Status tugas diperbarui', newStatus === 'Done' ? 'success' : 'info');

  await taskDb.updateTaskStatus(taskId, newStatus);
}

async function handleConfirmDelete() {
  if (!deletingTaskId) return;
  const idToRemove = deletingTaskId;

  taskList = taskList.filter((t) => t.id !== idToRemove);
  taskDb.saveLocalTasks(taskList);
  closeDeleteModal();
  renderTasks();
  showToast('Tugas dihapus', 'danger');

  await taskDb.deleteTask(idToRemove);
}

async function handleToggleArchive(taskId, shouldArchive) {
  const index = taskList.findIndex((t) => t.id === taskId);
  if (index === -1) return;

  taskList[index].isArchived = Boolean(shouldArchive);
  taskDb.saveLocalTasks(taskList);
  renderTasks();
  showToast(shouldArchive ? 'Tugas dipindahkan ke Arsip' : 'Tugas dipulihkan dari Arsip', 'info');

  await taskDb.updateTaskArchive(taskId, Boolean(shouldArchive));
}

async function handleArchiveAllCompleted() {
  const targetIds = [];
  taskList.forEach((task) => {
    if (!task.isArchived && task.status === 'Done') {
      task.isArchived = true;
      targetIds.push(task.id);
    }
  });

  if (targetIds.length > 0) {
    taskDb.saveLocalTasks(taskList);
    renderTasks();
    showToast('Semua tugas selesai diarsipkan', 'info');
    await taskDb.updateTaskArchive(targetIds, true);
  }
}

async function handleRestoreAllArchived() {
  const targetIds = [];
  taskList.forEach((task) => {
    if (task.isArchived) {
      task.isArchived = false;
      targetIds.push(task.id);
    }
  });

  if (targetIds.length > 0) {
    taskDb.saveLocalTasks(taskList);
    renderTasks();
    showToast('Semua arsip berhasil dipulihkan', 'success');
    await taskDb.updateTaskArchive(targetIds, false);
  }
}

async function handleSaveEdit() {
  if (!editingTaskId) return;

  const idToUpdate = editingTaskId;
  const newTitle = editTaskInput.value;
  const newDeadline = editDeadlineInput.value ? editDeadlineInput.value : null;
  const newPriority = editPrioritySelect.value ? editPrioritySelect.value : 'Sedang';
  const newNotes = editTaskNotesInput ? editTaskNotesInput.value.trim() : '';

  const titleValidation = validateTaskTitle(newTitle);
  if (!titleValidation.isValid) {
    editValidationMessage.textContent = titleValidation.message;
    editTaskInput.classList.add('has-error');
    editTaskInput.focus();
    return;
  }

  const deadlineValidation = validateDeadline(newDeadline);
  if (!deadlineValidation.isValid) {
    editValidationMessage.textContent = deadlineValidation.message;
    editDeadlineInput.classList.add('has-error');
    editDeadlineInput.focus();
    return;
  }

  editValidationMessage.textContent = '';
  editTaskInput.classList.remove('has-error');
  editDeadlineInput.classList.remove('has-error');

  const index = taskList.findIndex((t) => t.id === idToUpdate);
  if (index !== -1) {
    taskList[index].title = newTitle.trim();
    taskList[index].deadline = newDeadline;
    taskList[index].priority = newPriority;
    taskList[index].notes = newNotes;
    taskDb.saveLocalTasks(taskList);
    closeEditModal();
    renderTasks();
    showToast('Perubahan tugas disimpan', 'success');

    await taskDb.updateTaskDetails(idToUpdate, newTitle.trim(), newDeadline, newPriority, newNotes);
  }
}

function openProfileModal() {
  const profileModal = document.getElementById('profileModal');
  const profileNameInput = document.getElementById('profileNameInput');
  const profileValidationMessage = document.getElementById('profileValidationMessage');
  if (!profileModal || !profileNameInput) return;

  profileNameInput.value = getUserName();
  profileNameInput.classList.remove('has-error');
  if (profileValidationMessage) profileValidationMessage.textContent = '';
  profileModal.classList.add('open');
  profileModal.setAttribute('aria-hidden', 'false');
  setTimeout(() => {
    profileNameInput.focus();
    profileNameInput.select();
  }, 50);
}

function closeProfileModal() {
  const profileModal = document.getElementById('profileModal');
  const profileNameInput = document.getElementById('profileNameInput');
  const profileValidationMessage = document.getElementById('profileValidationMessage');
  if (!profileModal) return;

  profileModal.classList.remove('open');
  profileModal.setAttribute('aria-hidden', 'true');
  if (profileNameInput) profileNameInput.classList.remove('has-error');
  if (profileValidationMessage) profileValidationMessage.textContent = '';
}

async function handleSaveProfile() {
  const profileNameInput = document.getElementById('profileNameInput');
  const profileValidationMessage = document.getElementById('profileValidationMessage');
  if (!profileNameInput) return;

  const trimmed = profileNameInput.value.trim();
  if (trimmed.length < 2) {
    if (profileValidationMessage) profileValidationMessage.textContent = 'Nama panggilan minimal 2 karakter.';
    profileNameInput.classList.add('has-error');
    profileNameInput.focus();
    return;
  }

  try {
    localStorage.setItem(USER_NAME_STORAGE_KEY, trimmed);
  } catch {
    // Abaikan jika storage dinonaktifkan
  }

  if (currentUser) {
    currentUser.user_metadata = {
      ...(currentUser.user_metadata || {}),
      display_name: trimmed,
      full_name: trimmed
    };
    applyUserProfile(trimmed);
    closeProfileModal();
    const synced = await taskDb.updateProfileName(trimmed);
    showToast(
      synced ? `Halo, ${trimmed}! Profil tersinkron ke akun` : `Halo, ${trimmed}! (Gagal sinkron ke cloud)`,
      synced ? 'success' : 'info'
    );
    return;
  }

  applyUserProfile(trimmed);
  closeProfileModal();
  showToast(`Halo, ${trimmed}! Profil diperbarui`, 'success');
}

// ==========================================================================
// 5b. CATATAN TUGAS (QUICK NOTE) & AUTENTIKASI AKUN + SYNC
// ==========================================================================

function openNoteModal(taskId) {
  if (!noteModal || !noteModalInput) return;
  const task = taskList.find((t) => t.id === taskId);
  if (!task) return;

  notingTaskId = taskId;
  if (noteTaskTitlePreview) noteTaskTitlePreview.textContent = task.title;
  if (noteSyncHint) {
    noteSyncHint.textContent = currentUser
      ? 'Terhubung ke Cloud Sync — perubahan otomatis tersinkron ke semua perangkat'
      : 'Mode Lokal — masuk ke akun agar catatan ikut tersinkron ke HP';
  }

  noteModalInput.value = task.notes || '';
  noteModal.classList.add('open');
  noteModal.setAttribute('aria-hidden', 'false');
  setTimeout(() => noteModalInput.focus(), 50);
}

function closeNoteModal() {
  notingTaskId = null;
  if (!noteModal) return;
  noteModal.classList.remove('open');
  noteModal.setAttribute('aria-hidden', 'true');
}

async function handleSaveNote() {
  if (!notingTaskId || !noteModalInput) return;
  const idToUpdate = notingTaskId;
  const newNotes = noteModalInput.value.trim();

  const index = taskList.findIndex((t) => t.id === idToUpdate);
  if (index === -1) {
    closeNoteModal();
    return;
  }

  taskList[index].notes = newNotes;
  taskList[index].updatedAt = new Date().toISOString();
  taskDb.saveLocalTasks(taskList);
  closeNoteModal();
  renderTasks();
  showToast(newNotes ? 'Catatan tugas disimpan' : 'Catatan tugas dihapus', newNotes ? 'success' : 'info');

  await taskDb.updateTaskNotes(idToUpdate, newNotes);
}

function setAuthMode(mode) {
  authMode = mode === 'register' ? 'register' : 'login';
  if (authTabLogin) {
    const active = authMode === 'login';
    authTabLogin.classList.toggle('active', active);
    authTabLogin.setAttribute('aria-selected', active ? 'true' : 'false');
  }
  if (authTabRegister) {
    const active = authMode === 'register';
    authTabRegister.classList.toggle('active', active);
    authTabRegister.setAttribute('aria-selected', active ? 'true' : 'false');
  }
  if (authNameGroup) {
    authNameGroup.style.display = authMode === 'register' ? 'block' : 'none';
  }
  if (authPasswordInput) {
    authPasswordInput.setAttribute('autocomplete', authMode === 'register' ? 'new-password' : 'current-password');
  }
  if (authSubmitButton) {
    authSubmitButton.textContent = authMode === 'register' ? 'Buat Akun & Sinkronkan' : 'Masuk & Sinkronkan';
  }
  if (authMessage) {
    authMessage.textContent = '';
    authMessage.classList.remove('is-success');
  }
}

function openAuthModal(defaultMode = 'login') {
  if (!authModal) return;
  setAuthMode(defaultMode);
  authModal.classList.add('open');
  authModal.setAttribute('aria-hidden', 'false');
  setTimeout(() => {
    const focusTarget = authMode === 'register' && authNameInput ? authNameInput : authEmailInput;
    if (focusTarget) focusTarget.focus();
  }, 50);
}

function closeAuthModal() {
  if (!authModal) return;
  authModal.classList.remove('open');
  authModal.setAttribute('aria-hidden', 'true');
  if (authMessage) {
    authMessage.textContent = '';
    authMessage.classList.remove('is-success');
  }
}

function translateAuthError(error) {
  const msg = (error?.message || '').toLowerCase();
  if (msg.includes('invalid login credentials')) return 'Email atau password salah. Coba periksa lagi.';
  if (msg.includes('email not confirmed')) return 'Email belum dikonfirmasi. Cek inbox atau matikan Confirm email di Supabase.';
  if (msg.includes('user already registered')) return 'Email ini sudah terdaftar. Silakan masuk di tab Masuk.';
  if (msg.includes('password should be at least')) return 'Password minimal 6 karakter.';
  if (msg.includes('unable to validate email')) return 'Format email tidak valid.';
  if (msg.includes('error sending confirmation email')) return 'Gagal mengirim email verifikasi. Periksa pengaturan SMTP atau Confirm email di Supabase.';
  if (msg.includes('provider is not enabled') || msg.includes('unsupported provider')) return 'Login Google belum diaktifkan di Supabase (Authentication -> Providers -> Google).';
  if (msg.includes('email rate limit')) return 'Batas kirim email bawaan Supabase tercapai (maks 2/jam). Tunggu 1 jam atau masuk dengan akun yang sudah ada.';
  if (msg.includes('rate limit')) return 'Terlalu banyak percobaan login. Tunggu 1–2 menit lalu coba lagi.';
  return error?.message || 'Gagal memproses autentikasi. Periksa koneksi internetmu.';
}

async function syncFromCloud() {
  if (!currentUser) return;
  const [result, freshUser] = await Promise.all([taskDb.fetchTasks(), taskDb.getFreshUser()]);
  if (freshUser) {
    currentUser = freshUser;
  }
  if (result.isCloud) {
    taskList = result.tasks;
    updateAuthUi(true);
    renderTasks();
  } else if (freshUser) {
    updateAuthUi(false);
  }
}

function applyRealtimeTaskChange(change) {
  if (!currentUser || !change) return;
  const { eventType, task, oldId, displayName } = change;

  if (eventType === 'PROFILE_UPDATED' && displayName) {
    currentUser.user_metadata = {
      ...(currentUser.user_metadata || {}),
      display_name: displayName,
      full_name: displayName
    };
    updateAuthUi(true);
    return;
  }

  if (eventType === 'DELETE' && oldId) {
    const beforeLen = taskList.length;
    taskList = taskList.filter((t) => t.id !== oldId);
    if (taskList.length !== beforeLen) {
      taskDb.saveLocalTasks(taskList);
      renderTasks();
    }
    return;
  }

  if ((eventType === 'INSERT' || eventType === 'UPDATE') && task) {
    const existingIndex = taskList.findIndex((t) => t.id === task.id);
    if (existingIndex === -1) {
      taskList.unshift(task);
    } else {
      taskList[existingIndex] = task;
    }
    taskDb.saveLocalTasks(taskList);
    renderTasks();
  }
}

async function handleUserAuthenticated(user) {
  if (!user) return;
  currentUser = user;
  taskDb.setCurrentUserId(user.id);
  updateAuthUi(false);

  // Tampilkan cache akun ini terlebih dahulu jika ada, lalu tarik data cloud terbaru
  taskList = taskDb.getLocalTasks();
  renderTasks();

  await syncFromCloud();
  taskDb.subscribeTasks(user.id, applyRealtimeTaskChange);
}

function handleUserSignedOut() {
  taskDb.unsubscribeTasks();
  currentUser = null;
  taskDb.setCurrentUserId(null);
  updateAuthUi(false);
  taskList = taskDb.getLocalTasks();
  renderTasks();
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  if (!authEmailInput || !authPasswordInput || !authMessage) return;

  const email = authEmailInput.value.trim();
  const password = authPasswordInput.value;
  const fullName = authNameInput ? authNameInput.value.trim() : '';

  authMessage.classList.remove('is-success');

  if (authMode === 'register' && fullName.length < 2) {
    authMessage.textContent = 'Nama panggilan minimal 2 karakter.';
    if (authNameInput) authNameInput.focus();
    return;
  }

  if (!email || !email.includes('@')) {
    authMessage.textContent = 'Masukkan alamat email yang valid.';
    authEmailInput.focus();
    return;
  }

  if (password.length < 6) {
    authMessage.textContent = 'Password minimal 6 karakter.';
    authPasswordInput.focus();
    return;
  }

  if (authSubmitButton) {
    authSubmitButton.disabled = true;
    authSubmitButton.textContent = 'Memproses...';
  }
  authMessage.textContent = '';

  let result;
  if (authMode === 'register') {
    result = await taskDb.signUp(email, password, fullName);
  } else {
    result = await taskDb.signIn(email, password);
  }

  if (authSubmitButton) {
    authSubmitButton.disabled = false;
    authSubmitButton.textContent = authMode === 'register' ? 'Buat Akun & Sinkronkan' : 'Masuk & Sinkronkan';
  }

  if (result.error) {
    authMessage.textContent = translateAuthError(result.error);
    return;
  }

  if (result.alreadyRegistered) {
    authMessage.classList.remove('is-success');
    authMessage.textContent = 'Email ini sudah terdaftar atau terhubung ke Google. Silakan langsung klik tab Masuk atau Lanjutkan dengan Google.';
    return;
  }

  if (result.needsEmailConfirm) {
    authMessage.classList.add('is-success');
    authMessage.textContent = `Akun dibuat! Cek Inbox/Spam ${email} dan klik link verifikasi untuk langsung masuk.`;
    showToast('Email verifikasi terkirim! Cek Gmail kamu', 'info');
    return;
  }

  if (result.user) {
    closeAuthModal();
    if (authForm) authForm.reset();
    await handleUserAuthenticated(result.user);
    showToast('Akun terhubung & tersinkron ke cloud', 'success');
  }
}

async function handleGoogleSignIn() {
  if (!authMessage) return;
  authMessage.classList.remove('is-success');
  authMessage.textContent = '';

  if (googleSignInButton) {
    googleSignInButton.disabled = true;
    const labelSpan = googleSignInButton.querySelector('span');
    if (labelSpan) labelSpan.textContent = 'Menghubungkan ke Google...';
  }

  const { error } = await taskDb.signInWithGoogle();
  if (error) {
    if (googleSignInButton) {
      googleSignInButton.disabled = false;
      const labelSpan = googleSignInButton.querySelector('span');
      if (labelSpan) labelSpan.textContent = 'Lanjutkan dengan Google';
    }
    authMessage.textContent = translateAuthError(error);
  }
}

async function handleLogout() {
  await taskDb.signOut();
  handleUserSignedOut();
  showToast('Kamu keluar dari akun', 'info');
}

// ==========================================================================
// 6. MODAL & EVENT DELEGATION
// ==========================================================================

function openAddTaskModal(defaultStatus = 'To Do') {
  if (!addTaskModal) return;
  const initialStatus = typeof defaultStatus === 'string' ? defaultStatus : 'To Do';
  taskForm.reset();
  validationMessage.textContent = '';
  taskInput.classList.remove('has-error');
  deadlineInput.classList.remove('has-error');
  deadlineInput.min = getTodayDateString();
  prioritySelect.value = 'Sedang';
  statusSelect.value = initialStatus;
  updateCustomSelect(prioritySelect);
  updateCustomSelect(statusSelect);
  addTaskModal.classList.add('open');
  addTaskModal.setAttribute('aria-hidden', 'false');
  setTimeout(() => taskInput.focus(), 50);
}

function closeAddTaskModal() {
  closeAllCustomSelects();
  if (!addTaskModal) return;
  addTaskModal.classList.remove('open');
  addTaskModal.setAttribute('aria-hidden', 'true');
  validationMessage.textContent = '';
  taskInput.classList.remove('has-error');
  deadlineInput.classList.remove('has-error');
}

function openDeleteModal(taskId) {
  const task = taskList.find((t) => t.id === taskId);
  if (!task) return;
  deletingTaskId = taskId;
  deleteTargetPreview.textContent = `"${task.title}"`;
  deleteModal.classList.add('open');
  deleteModal.setAttribute('aria-hidden', 'false');
  confirmDeleteButton.focus();
}

function closeDeleteModal() {
  deletingTaskId = null;
  deleteModal.classList.remove('open');
  deleteModal.setAttribute('aria-hidden', 'true');
}

function openEditModal(taskId) {
  const task = taskList.find((t) => t.id === taskId);
  if (!task) return;
  editingTaskId = taskId;
  editTaskInput.value = task.title;
  editDeadlineInput.value = task.deadline || '';
  editDeadlineInput.min = getTodayDateString();
  editPrioritySelect.value = task.priority || 'Sedang';
  if (editTaskNotesInput) editTaskNotesInput.value = task.notes || '';
  updateCustomSelect(editPrioritySelect);
  editValidationMessage.textContent = '';
  editTaskInput.classList.remove('has-error');
  editDeadlineInput.classList.remove('has-error');
  editModal.classList.add('open');
  editModal.setAttribute('aria-hidden', 'false');
  editTaskInput.focus();
}

function closeEditModal() {
  closeAllCustomSelects();
  editingTaskId = null;
  editModal.classList.remove('open');
  editModal.setAttribute('aria-hidden', 'true');
  editValidationMessage.textContent = '';
  editTaskInput.classList.remove('has-error');
  editDeadlineInput.classList.remove('has-error');
}

function handleTaskListClick(event) {
  const actionBtn = event.target.closest('[data-action]');
  if (!actionBtn) return;
  const taskItem = event.target.closest('.task-item, .board-card');
  if (!taskItem) return;

  const taskId = taskItem.getAttribute('data-id');
  const action = actionBtn.getAttribute('data-action');

  if (action === 'delete-task') openDeleteModal(taskId);
  else if (action === 'edit-task') openEditModal(taskId);
  else if (action === 'open-note') openNoteModal(taskId);
  else if (action === 'archive-task') handleToggleArchive(taskId, true);
  else if (action === 'unarchive-task') handleToggleArchive(taskId, false);
  else if (action === 'toggle-done') {
    const task = taskList.find((t) => t.id === taskId);
    if (!task) return;
    const newStatus = task.status === 'Done' ? 'To Do' : 'Done';
    handleStatusChange(taskId, newStatus);
  }
}

function handleTaskListChange(event) {
  if (event.target.matches('[data-action="change-status"]')) {
    const item = event.target.closest('.task-item');
    if (item) handleStatusChange(item.getAttribute('data-id'), event.target.value);
  }
}

function handleFilterClick(tabBtn) {
  currentFilter = tabBtn.getAttribute('data-filter');
  currentPage = 1;
  filterTabs.forEach((tab) => {
    const isSelected = tab === tabBtn;
    tab.classList.toggle('active', isSelected);
    tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
  });
  renderTasks();
}

// ==========================================================================
// 7. KALENDER: Hybrid Bento Calendar & Dynamic Day Inspector
// ==========================================================================

function getTasksForDate(dateString) {
  return taskList.filter((t) => !t.isArchived && t.deadline === dateString);
}

function renderCalendar() {
  const grid = document.getElementById('calDatesGrid');
  const titleEl = document.getElementById('calMonthTitle');
  if (!grid || !titleEl) return;

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  titleEl.textContent = `${monthNames[calDisplayMonth]} ${calDisplayYear}`;

  const firstDay = new Date(calDisplayYear, calDisplayMonth, 1);
  const lastDay = new Date(calDisplayYear, calDisplayMonth + 1, 0);

  // Senin = 0, Minggu = 6 (ISO week start)
  let startOffset = firstDay.getDay() - 1;
  if (startOffset < 0) startOffset = 6;

  const todayStr = getTodayDateString();
  const totalCells = startOffset + lastDay.getDate();
  const rows = Math.ceil(totalCells / 7);

  grid.innerHTML = '';

  for (let i = 0; i < rows * 7; i++) {
    const dayNum = i - startOffset + 1;
    const cell = document.createElement('div');
    cell.className = 'cal-date-cell';

    if (dayNum < 1 || dayNum > lastDay.getDate()) {
      cell.classList.add('is-other-month');
      // Tampilkan tanggal bulan sebelum/sesudahnya
      let otherDate;
      if (dayNum < 1) {
        otherDate = new Date(calDisplayYear, calDisplayMonth, dayNum);
      } else {
        otherDate = new Date(calDisplayYear, calDisplayMonth, dayNum);
      }
      const numEl = document.createElement('span');
      numEl.className = 'cal-date-num';
      numEl.textContent = otherDate.getDate();
      cell.appendChild(numEl);
      grid.appendChild(cell);
      continue;
    }

    const dateStr = `${calDisplayYear}-${String(calDisplayMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

    if (dateStr === todayStr) cell.classList.add('is-today');
    if (calSelectedDate === dateStr) cell.classList.add('is-selected');

    const numEl = document.createElement('span');
    numEl.className = 'cal-date-num';
    numEl.textContent = dayNum;
    cell.appendChild(numEl);

    // Render priority dots
    const tasksOnDate = getTasksForDate(dateStr);
    if (tasksOnDate.length > 0) {
      const dotsWrap = document.createElement('div');
      dotsWrap.className = 'cal-date-dots';

      // Show max 4 dots
      const shown = tasksOnDate.slice(0, 4);
      shown.forEach((t) => {
        const dot = document.createElement('span');
        dot.className = 'cal-dot';
        if (t.status === 'Done') {
          dot.classList.add('dot-done');
        } else if (t.priority === 'Tinggi') {
          dot.classList.add('dot-high');
        } else if (t.priority === 'Rendah') {
          dot.classList.add('dot-low');
        } else {
          dot.classList.add('dot-medium');
        }
        dotsWrap.appendChild(dot);
      });
      cell.appendChild(dotsWrap);

      if (tasksOnDate.length > 4) {
        const countEl = document.createElement('span');
        countEl.className = 'cal-task-count';
        countEl.textContent = `+${tasksOnDate.length - 4}`;
        cell.appendChild(countEl);
      }
    }

    cell.addEventListener('click', () => {
      calSelectedDate = dateStr;
      renderCalendar();
      renderDayInspector(dateStr);
    });

    grid.appendChild(cell);
  }
}

function renderDayInspector(dateString) {
  const titleEl = document.getElementById('calInspectorTitle');
  const subtitleEl = document.getElementById('calInspectorSubtitle');
  const tasksContainer = document.getElementById('calInspectorTasks');
  const emptyEl = document.getElementById('calInspectorEmpty');
  const progressWrap = document.getElementById('calInspectorProgress');
  const progressLabel = document.getElementById('calProgressLabel');
  const progressPercent = document.getElementById('calProgressPercent');
  const progressFill = document.getElementById('calProgressFill');
  const addBtn = document.getElementById('calAddTaskBtn');

  if (!titleEl || !tasksContainer) return;

  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const dateObj = new Date(dateString + 'T00:00:00');
  const dayName = dayNames[dateObj.getDay()];
  const dayNum = dateObj.getDate();
  const monthName = monthNames[dateObj.getMonth()];
  const year = dateObj.getFullYear();

  titleEl.textContent = `${dayName}, ${dayNum} ${monthName} ${year}`;

  const tasks = getTasksForDate(dateString);
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.status === 'Done').length;

  if (total === 0) {
    subtitleEl.textContent = 'Tidak ada tugas dengan tenggat di tanggal ini';
    if (progressWrap) progressWrap.style.display = 'none';

    tasksContainer.innerHTML = '';
    if (emptyEl) {
      tasksContainer.appendChild(emptyEl.cloneNode(true));
    }
  } else {
    subtitleEl.textContent = `${total} tugas dijadwalkan`;

    if (progressWrap) {
      progressWrap.style.display = 'block';
      const pct = calculateProgressPercentage(tasks);
      if (progressLabel) progressLabel.textContent = `${doneCount}/${total} Selesai`;
      if (progressPercent) progressPercent.textContent = `${pct}%`;
      if (progressFill) progressFill.style.width = `${pct}%`;
    }

    tasksContainer.innerHTML = '';
    tasks.forEach((task) => {
      const item = document.createElement('div');
      item.className = 'cal-task-item';

      const dot = document.createElement('span');
      dot.className = 'cal-task-dot';
      if (task.priority === 'Tinggi') {
        dot.style.backgroundColor = '#ef4444';
        dot.style.boxShadow = '0 0 6px rgba(239,68,68,0.5)';
      } else if (task.priority === 'Rendah') {
        dot.style.backgroundColor = '#3b82f6';
        dot.style.boxShadow = '0 0 6px rgba(59,130,246,0.5)';
      } else {
        dot.style.backgroundColor = '#f59e0b';
        dot.style.boxShadow = '0 0 6px rgba(245,158,11,0.5)';
      }

      const info = document.createElement('div');
      info.className = 'cal-task-info';
      const nameEl = document.createElement('span');
      nameEl.className = 'cal-task-name';
      if (task.status === 'Done') nameEl.classList.add('is-done');
      nameEl.textContent = task.title;
      info.appendChild(nameEl);

      const chip = document.createElement('span');
      chip.className = 'cal-task-status-chip';
      if (task.status === 'To Do') {
        chip.classList.add('chip-todo');
        chip.textContent = 'Belum Selesai';
      } else if (task.status === 'In Progress') {
        chip.classList.add('chip-progress');
        chip.textContent = 'Dalam Proses';
      } else {
        chip.classList.add('chip-done');
        chip.textContent = 'Selesai';
      }

      item.appendChild(dot);
      item.appendChild(info);
      item.appendChild(chip);
      tasksContainer.appendChild(item);
    });
  }

  if (addBtn) addBtn.style.display = 'flex';
}

function getFocusTotalSeconds(mode = focusTimerMode) {
  return mode === 'break' ? BREAK_DURATION_SECONDS : FOCUS_DURATION_SECONDS;
}

function formatTimerClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function playFocusChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime + idx * 0.14;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.14, startTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.38);
    });
  } catch {
    // Abaikan jika browser memblokir AudioContext
  }
}

function updateDocumentTitle() {
  if (focusTimerRunning) {
    const label = focusTimerMode === 'break' ? 'Istirahat' : 'Fokus';
    document.title = `${formatTimerClock(focusTimerRemaining)} (${label}) • Lokawork`;
  } else {
    document.title = 'Lokawork - Personal Task Manager';
  }
}

function stopFocusTimerInterval() {
  if (focusTimerInterval) {
    clearInterval(focusTimerInterval);
    focusTimerInterval = null;
  }
  focusTimerRunning = false;
  updateDocumentTitle();
}

function updateFocusTimerDom() {
  const clockEl = document.getElementById('focusTimerClock');
  const fillEl = document.getElementById('focusTimerProgressFill');
  const toggleBtn = document.getElementById('focusTimerToggleBtn');

  if (clockEl) clockEl.textContent = formatTimerClock(focusTimerRemaining);
  if (fillEl) {
    const total = getFocusTotalSeconds();
    const elapsedPct = Math.min(100, Math.max(0, Math.round(((total - focusTimerRemaining) / total) * 100)));
    fillEl.style.width = `${elapsedPct}%`;
  }
  if (toggleBtn) {
    toggleBtn.classList.toggle('is-running', focusTimerRunning);
    const labelEl = toggleBtn.querySelector('.focus-timer-btn-label');
    if (labelEl) {
      if (focusTimerRunning) labelEl.textContent = 'Jeda';
      else if (focusTimerRemaining < getFocusTotalSeconds()) labelEl.textContent = 'Lanjut';
      else labelEl.textContent = focusTimerMode === 'break' ? 'Istirahat 5m' : 'Fokus 25m';
    }
  }
  updateDocumentTitle();
}

function handleFocusTimerComplete() {
  stopFocusTimerInterval();
  playFocusChime();

  if (focusTimerMode === 'focus') {
    showToast('Sesi fokus 25 menit selesai! Waktunya istirahat 5 menit', 'success');
    focusTimerMode = 'break';
    focusTimerRemaining = BREAK_DURATION_SECONDS;
  } else {
    showToast('Waktu istirahat selesai! Siap lanjut fokus lagi', 'info');
    focusTimerMode = 'focus';
    focusTimerRemaining = FOCUS_DURATION_SECONDS;
  }
  renderSideFocus();
}

function toggleFocusTimer() {
  if (focusTimerRunning) {
    stopFocusTimerInterval();
    updateFocusTimerDom();
    return;
  }

  focusTimerRunning = true;
  renderSideFocus();
  updateDocumentTitle();

  focusTimerInterval = setInterval(() => {
    focusTimerRemaining -= 1;
    if (focusTimerRemaining <= 0) {
      handleFocusTimerComplete();
      return;
    }
    updateFocusTimerDom();
  }, 1000);
}

function resetFocusTimer(nextMode = focusTimerMode) {
  stopFocusTimerInterval();
  focusTimerMode = nextMode === 'break' ? 'break' : 'focus';
  focusTimerRemaining = getFocusTotalSeconds(focusTimerMode);
  renderSideFocus();
}

function renderSideFocus() {
  const focusPill = document.getElementById('focusPriorityPill');
  const focusContent = document.getElementById('sideFocusContent');
  if (!focusContent) return;

  const activeTasks = taskList.filter((t) => !t.isArchived && t.status !== 'Done');

  if (activeTasks.length === 0) {
    if (focusPill) {
      focusPill.textContent = 'Semua Tuntas';
      focusPill.className = 'side-widget-badge badge-done';
    }
    focusContent.innerHTML = `
      <div class="side-focus-empty">
        <div class="side-focus-empty-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <p class="side-focus-empty-title">Tidak ada prioritas mendesak</p>
        <span class="side-focus-empty-sub">Semua tugas tuntas atau ruang kerja sedang lengang.</span>
      </div>
    `;
    return;
  }

  const sorted = [...activeTasks].sort((a, b) => {
    const pDiff = (PRIORITY_WEIGHTS[b.priority] || 2) - (PRIORITY_WEIGHTS[a.priority] || 2);
    if (pDiff !== 0) return pDiff;
    if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return 0;
  });

  const focusTask = sorted[0];

  if (focusPill) {
    focusPill.textContent = focusTask.priority === 'Tinggi' ? 'Mendesak' : (focusTask.priority === 'Sedang' ? 'Normal' : 'Santai');
    focusPill.className = `side-widget-badge badge-prio-${focusTask.priority.toLowerCase()}`;
  }

  let deadlineLabel = 'Tanpa tenggat';
  let deadlineClass = '';
  if (focusTask.deadline) {
    const ds = getDeadlineStatus(focusTask.deadline, focusTask.status);
    if (ds) {
      deadlineLabel = ds.label;
      deadlineClass = ds.className;
    } else {
      deadlineLabel = `Tenggat: ${formatDeadlineDate(focusTask.deadline)}`;
    }
  }

  const card = document.createElement('div');
  card.className = 'side-focus-card';

  const header = document.createElement('div');
  header.className = 'side-focus-header';

  const titleEl = document.createElement('h4');
  titleEl.className = 'side-focus-task-title';
  titleEl.textContent = focusTask.title;
  titleEl.title = focusTask.title;
  header.appendChild(titleEl);

  const meta = document.createElement('div');
  meta.className = 'side-focus-meta';

  const deadlineSpan = document.createElement('span');
  deadlineSpan.className = `side-focus-deadline ${deadlineClass}`.trim();
  deadlineSpan.innerHTML = `
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
    <span>${deadlineLabel}</span>
  `;

  const statusTag = document.createElement('span');
  statusTag.className = 'side-focus-status-tag';
  statusTag.textContent = focusTask.status === 'In Progress' ? 'Dalam Proses' : 'Belum Selesai';

  meta.appendChild(deadlineSpan);
  meta.appendChild(statusTag);

  const isTimerExpanded =
    focusTimerRunning ||
    focusTimerMode === 'break' ||
    focusTimerRemaining < getFocusTotalSeconds();

  const actionsRow = document.createElement('div');
  actionsRow.className = 'side-focus-actions';

  const doneBtn = document.createElement('button');
  doneBtn.type = 'button';
  doneBtn.className = 'btn-side-focus-done';
  doneBtn.innerHTML = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
    <span>Tandai Selesai</span>
  `;
  doneBtn.addEventListener('click', async () => {
    doneBtn.disabled = true;
    await handleStatusChange(focusTask.id, 'Done');
  });

  const timerToggleBtn = document.createElement('button');
  timerToggleBtn.type = 'button';
  timerToggleBtn.id = 'focusTimerToggleBtn';
  timerToggleBtn.className = `btn-side-focus-timer${focusTimerRunning ? ' is-running' : ''}`;
  let timerBtnText = focusTimerMode === 'break' ? 'Istirahat 5m' : 'Fokus 25m';
  if (focusTimerRunning) timerBtnText = 'Jeda';
  else if (focusTimerRemaining < getFocusTotalSeconds()) timerBtnText = 'Lanjut';

  timerToggleBtn.innerHTML = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
    <span class="focus-timer-btn-label">${timerBtnText}</span>
  `;
  timerToggleBtn.addEventListener('click', toggleFocusTimer);

  actionsRow.appendChild(doneBtn);
  actionsRow.appendChild(timerToggleBtn);

  if (isTimerExpanded) {
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn-side-focus-reset';
    resetBtn.title = 'Reset Timer';
    resetBtn.setAttribute('aria-label', 'Reset Timer');
    resetBtn.innerHTML = `
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
        <path d="M3 3v5h5"></path>
      </svg>
    `;
    resetBtn.addEventListener('click', () => resetFocusTimer(focusTimerMode));
    actionsRow.appendChild(resetBtn);
  }

  card.appendChild(header);
  card.appendChild(meta);

  if (isTimerExpanded) {
    const timerPanel = document.createElement('div');
    timerPanel.className = 'side-focus-timer-panel';
    const totalSec = getFocusTotalSeconds();
    const pct = Math.min(100, Math.max(0, Math.round(((totalSec - focusTimerRemaining) / totalSec) * 100)));

    timerPanel.innerHTML = `
      <div class="side-focus-timer-row">
        <div class="side-focus-timer-modes">
          <button type="button" class="focus-mode-chip ${focusTimerMode === 'focus' ? 'active' : ''}" data-timer-mode="focus">Fokus 25m</button>
          <button type="button" class="focus-mode-chip ${focusTimerMode === 'break' ? 'active' : ''}" data-timer-mode="break">Istirahat 5m</button>
        </div>
        <span class="side-focus-timer-clock" id="focusTimerClock">${formatTimerClock(focusTimerRemaining)}</span>
      </div>
      <div class="side-focus-timer-track">
        <div class="side-focus-timer-fill" id="focusTimerProgressFill" style="width: ${pct}%;"></div>
      </div>
    `;

    timerPanel.querySelectorAll('[data-timer-mode]').forEach((modeBtn) => {
      modeBtn.addEventListener('click', () => {
        resetFocusTimer(modeBtn.getAttribute('data-timer-mode'));
      });
    });

    card.appendChild(timerPanel);
  }

  card.appendChild(actionsRow);

  focusContent.innerHTML = '';
  focusContent.appendChild(card);
}

function renderMiniCalendar() {
  const miniGrid = document.getElementById('miniCalGrid');
  const miniTitle = document.getElementById('miniCalTitle');
  if (!miniGrid || !miniTitle) return;

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  miniTitle.textContent = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  let startOffset = firstDay.getDay() - 1;
  if (startOffset < 0) startOffset = 6;

  const todayStr = getTodayDateString();
  const totalCells = startOffset + lastDay.getDate();
  const rows = Math.ceil(totalCells / 7);

  miniGrid.innerHTML = '';

  for (let i = 0; i < rows * 7; i++) {
    const dayNum = i - startOffset + 1;
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'mini-cal-cell';

    if (dayNum < 1 || dayNum > lastDay.getDate()) {
      cell.classList.add('is-other-month');
      cell.disabled = true;
      miniGrid.appendChild(cell);
      continue;
    }

    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    if (dateStr === todayStr) cell.classList.add('is-today');

    const numSpan = document.createElement('span');
    numSpan.className = 'mini-cal-num';
    numSpan.textContent = dayNum;
    cell.appendChild(numSpan);

    const tasksOnDate = getTasksForDate(dateStr);
    if (tasksOnDate.length > 0) {
      const dot = document.createElement('span');
      dot.className = 'mini-cal-dot';
      const hasPending = tasksOnDate.some((t) => t.status !== 'Done');
      if (!hasPending) {
        dot.classList.add('dot-done');
      } else {
        const hasHigh = tasksOnDate.some((t) => t.priority === 'Tinggi' && t.status !== 'Done');
        if (hasHigh) {
          dot.classList.add('dot-high');
        }
      }
      cell.appendChild(dot);
    }

    cell.addEventListener('click', () => {
      sidebarNavBtns.forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-view') === 'calendar-view');
      });
      calDisplayYear = year;
      calDisplayMonth = month;
      calSelectedDate = dateStr;
      switchView('calendar-view');
    });

    miniGrid.appendChild(cell);
  }
}

function switchView(viewName) {
  currentView = viewName;
  currentPage = 1;
  const workspaceLayout = document.getElementById('workspaceLayout');
  const calendarSection = document.getElementById('calendarViewSection');

  if (workspaceLayout) {
    workspaceLayout.setAttribute('data-view-mode', viewName);
  }

  if (viewName === 'calendar-view') {
    if (workspaceLayout) workspaceLayout.style.display = 'none';
    if (calendarSection) {
      calendarSection.style.display = 'block';
      renderCalendar();
      // Auto-select today if nothing selected
      if (!calSelectedDate) {
        calSelectedDate = getTodayDateString();
        renderCalendar();
      }
      renderDayInspector(calSelectedDate);
    }
  } else if (viewName === 'archive-view') {
    if (calendarSection) calendarSection.style.display = 'none';
    if (workspaceLayout) workspaceLayout.style.display = '';
    if (viewModeSwitch) viewModeSwitch.style.display = 'none';
    if (filterTabsContainer) filterTabsContainer.style.display = 'none';
    if (openAddTaskModalButton) openAddTaskModalButton.style.display = 'none';
    if (archiveBanner) archiveBanner.style.display = 'flex';
    if (searchInput) searchInput.placeholder = 'Cari di gudang arsip...';
    renderTasks();
  } else {
    // all-tasks
    if (calendarSection) calendarSection.style.display = 'none';
    if (workspaceLayout) workspaceLayout.style.display = '';
    if (viewModeSwitch) viewModeSwitch.style.display = '';
    if (filterTabsContainer) filterTabsContainer.style.display = '';
    if (openAddTaskModalButton) openAddTaskModalButton.style.display = '';
    if (archiveBanner) archiveBanner.style.display = 'none';
    if (searchInput) searchInput.placeholder = 'Cari tugas...';
    renderTasks();
  }
}

// ==========================================================================
// 8. SETUP EVENT LISTENERS & INISIALISASI
// ==========================================================================

function setupEventListeners() {
  if (themeToggleButton) {
    themeToggleButton.addEventListener('click', handleToggleTheme);
  }

  const themeSegLight = document.getElementById('themeSegLight');
  const themeSegDark = document.getElementById('themeSegDark');
  if (themeSegLight) themeSegLight.addEventListener('click', () => setThemePreference('light'));
  if (themeSegDark) themeSegDark.addEventListener('click', () => setThemePreference('dark'));

  // Sidebar Toggle & Interaksi Navigasi
  if (sidebarToggleBtn && appSidebar && sidebarOverlay) {
    const openSidebar = () => {
      appSidebar.classList.add('open');
      sidebarOverlay.classList.add('open');
    };

    const closeSidebar = () => {
      appSidebar.classList.remove('open');
      sidebarOverlay.classList.remove('open');
    };

    sidebarToggleBtn.addEventListener('click', openSidebar);
    if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', closeSidebar);
    sidebarOverlay.addEventListener('click', closeSidebar);

    sidebarNavBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        sidebarNavBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const viewName = btn.getAttribute('data-view');
        switchView(viewName);
        closeSidebar();
      });
    });
  }

  // Modal Tambah Tugas (Pop Up)
  if (openAddTaskModalButton) {
    openAddTaskModalButton.addEventListener('click', openAddTaskModal);
  }
  if (emptyAddTaskButton) {
    emptyAddTaskButton.addEventListener('click', openAddTaskModal);
  }
  if (cancelAddTaskButton) {
    cancelAddTaskButton.addEventListener('click', closeAddTaskModal);
  }
  if (addTaskModal) {
    addTaskModal.addEventListener('click', (e) => {
      if (e.target === addTaskModal) closeAddTaskModal();
    });
  }

  taskForm.addEventListener('submit', handleAddTask);
  taskInput.addEventListener('input', () => {
    if (validationMessage.textContent !== '') {
      validationMessage.textContent = '';
      taskInput.classList.remove('has-error');
    }
  });
  const handleDeadlineSync = (dateEl, prioEl, valMsgEl) => {
    if (dateEl.classList.contains('has-error')) {
      dateEl.classList.remove('has-error');
      valMsgEl.textContent = '';
    }
    syncPriorityFromDeadline(dateEl.value, prioEl);
  };

  deadlineInput.addEventListener('input', () => handleDeadlineSync(deadlineInput, prioritySelect, validationMessage));
  deadlineInput.addEventListener('change', () => handleDeadlineSync(deadlineInput, prioritySelect, validationMessage));

  editTaskInput.addEventListener('input', () => {
    if (editValidationMessage.textContent !== '') {
      editValidationMessage.textContent = '';
      editTaskInput.classList.remove('has-error');
    }
  });
  editDeadlineInput.addEventListener('input', () => handleDeadlineSync(editDeadlineInput, editPrioritySelect, editValidationMessage));
  editDeadlineInput.addEventListener('change', () => handleDeadlineSync(editDeadlineInput, editPrioritySelect, editValidationMessage));

  taskListContainer.addEventListener('click', handleTaskListClick);
  taskListContainer.addEventListener('change', handleTaskListChange);
  if (kanbanBoard) {
    kanbanBoard.addEventListener('click', (e) => {
      const addColBtn = e.target.closest('[data-add-status]');
      if (addColBtn) {
        openAddTaskModal(addColBtn.getAttribute('data-add-status'));
        return;
      }
      handleTaskListClick(e);
    });
  }
  viewModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      layoutMode = btn.getAttribute('data-layout') || 'list';
      viewModeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      currentPage = 1;
      renderTasks();
    });
  });
  if (paginationContainer) {
    paginationContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      currentPage = Number(btn.getAttribute('data-page'));
      renderTasks();
    });
  }

  filterTabs.forEach((tab) => tab.addEventListener('click', () => handleFilterClick(tab)));
  if (archiveCompletedBtn) {
    archiveCompletedBtn.addEventListener('click', handleArchiveAllCompleted);
  }
  if (restoreAllArchiveBtn) {
    restoreAllArchiveBtn.addEventListener('click', handleRestoreAllArchived);
  }
  searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value.trim();
    currentPage = 1;
    renderTasks();
  });

  confirmDeleteButton.addEventListener('click', handleConfirmDelete);
  cancelDeleteButton.addEventListener('click', closeDeleteModal);
  deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeDeleteModal();
  });

  saveEditButton.addEventListener('click', handleSaveEdit);
  cancelEditButton.addEventListener('click', closeEditModal);
  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) closeEditModal();
  });

  editTaskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      closeEditModal();
    }
  });

  // Tutup dropdown kustom jika klik di luar
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.custom-select-wrapper')) {
      closeAllCustomSelects();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllCustomSelects();
      if (addTaskModal && addTaskModal.classList.contains('open')) closeAddTaskModal();
      if (deleteModal.classList.contains('open')) closeDeleteModal();
      if (editModal.classList.contains('open')) closeEditModal();
      if (noteModal && noteModal.classList.contains('open')) closeNoteModal();
      if (authModal && authModal.classList.contains('open')) closeAuthModal();
      const profileModalEl = document.getElementById('profileModal');
      if (profileModalEl && profileModalEl.classList.contains('open')) closeProfileModal();
    }
  });

  // Modal Catatan Tugas (Quick Note)
  if (saveNoteButton) saveNoteButton.addEventListener('click', handleSaveNote);
  if (cancelNoteButton) cancelNoteButton.addEventListener('click', closeNoteModal);
  if (noteModal) {
    noteModal.addEventListener('click', (e) => {
      if (e.target === noteModal) closeNoteModal();
    });
  }
  if (noteModalInput) {
    noteModalInput.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleSaveNote();
      }
    });
  }

  // Modal Autentikasi & Sync Akun
  if (sidebarLoginBtn) sidebarLoginBtn.addEventListener('click', () => openAuthModal('login'));
  if (sidebarLogoutBtn) sidebarLogoutBtn.addEventListener('click', handleLogout);
  if (syncStatusPill) {
    syncStatusPill.addEventListener('click', () => {
      if (currentUser) {
        syncFromCloud();
        showToast('Sinkronisasi cloud diperbarui', 'info');
      } else {
        openAuthModal('login');
      }
    });
  }
  if (authTabLogin) authTabLogin.addEventListener('click', () => setAuthMode('login'));
  if (authTabRegister) authTabRegister.addEventListener('click', () => setAuthMode('register'));
  if (googleSignInButton) googleSignInButton.addEventListener('click', handleGoogleSignIn);
  if (authForm) authForm.addEventListener('submit', handleAuthSubmit);
  if (continueGuestButton) {
    continueGuestButton.addEventListener('click', () => {
      try {
        sessionStorage.setItem('lokawork_guest_dismissed', '1');
      } catch {
        // Abaikan jika sessionStorage diblokir
      }
      closeAuthModal();
    });
  }
  if (authModal) {
    authModal.addEventListener('click', (e) => {
      if (e.target === authModal) closeAuthModal();
    });
  }
  if (toggleAuthPasswordBtn && authPasswordInput) {
    toggleAuthPasswordBtn.addEventListener('click', () => {
      const isHidden = authPasswordInput.type === 'password';
      authPasswordInput.type = isHidden ? 'text' : 'password';
    });
  }

  // Sinkronkan ulang saat kembali membuka tab/aplikasi di HP atau browser kembali online
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && currentUser) {
      syncFromCloud();
    }
  });
  window.addEventListener('online', () => {
    if (currentUser) syncFromCloud();
  });

  // Modal Edit Profil Pengguna
  const sidebarUserCard = document.getElementById('sidebarUserCard');
  const profileModalEl = document.getElementById('profileModal');
  const profileNameInput = document.getElementById('profileNameInput');
  const profileValidationMessage = document.getElementById('profileValidationMessage');
  const saveProfileButton = document.getElementById('saveProfileButton');
  const cancelProfileButton = document.getElementById('cancelProfileButton');

  if (sidebarUserCard) sidebarUserCard.addEventListener('click', openProfileModal);
  if (saveProfileButton) saveProfileButton.addEventListener('click', handleSaveProfile);
  if (cancelProfileButton) cancelProfileButton.addEventListener('click', closeProfileModal);
  if (profileModalEl) {
    profileModalEl.addEventListener('click', (e) => {
      if (e.target === profileModalEl) closeProfileModal();
    });
  }
  if (profileNameInput) {
    profileNameInput.addEventListener('input', () => {
      profileNameInput.classList.remove('has-error');
      if (profileValidationMessage) profileValidationMessage.textContent = '';
    });
    profileNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSaveProfile();
      }
    });
  }

  // Kalender Navigasi & Interaksi
  const calPrevMonth = document.getElementById('calPrevMonth');
  const calNextMonth = document.getElementById('calNextMonth');
  const calTodayBtn = document.getElementById('calTodayBtn');
  const calAddTaskBtn = document.getElementById('calAddTaskBtn');

  if (calPrevMonth) {
    calPrevMonth.addEventListener('click', () => {
      calDisplayMonth--;
      if (calDisplayMonth < 0) {
        calDisplayMonth = 11;
        calDisplayYear--;
      }
      renderCalendar();
    });
  }

  if (calNextMonth) {
    calNextMonth.addEventListener('click', () => {
      calDisplayMonth++;
      if (calDisplayMonth > 11) {
        calDisplayMonth = 0;
        calDisplayYear++;
      }
      renderCalendar();
    });
  }

  if (calTodayBtn) {
    calTodayBtn.addEventListener('click', () => {
      const now = new Date();
      calDisplayYear = now.getFullYear();
      calDisplayMonth = now.getMonth();
      calSelectedDate = getTodayDateString();
      renderCalendar();
      renderDayInspector(calSelectedDate);
    });
  }

  if (calAddTaskBtn) {
    calAddTaskBtn.addEventListener('click', () => {
      openAddTaskModal();
      if (calSelectedDate && deadlineInput) {
        deadlineInput.value = calSelectedDate;
        syncPriorityFromDeadline(calSelectedDate, prioritySelect);
      }
    });
  }

  const miniCalExpandBtn = document.getElementById('miniCalExpandBtn');
  if (miniCalExpandBtn) {
    miniCalExpandBtn.addEventListener('click', () => {
      sidebarNavBtns.forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-view') === 'calendar-view');
      });
      const now = new Date();
      calDisplayYear = now.getFullYear();
      calDisplayMonth = now.getMonth();
      calSelectedDate = getTodayDateString();
      switchView('calendar-view');
    });
  }
}

function initPwa() {
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Abaikan jika browser membatasi service worker
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPwaPrompt = e;
    if (installPwaBtn) installPwaBtn.style.display = 'inline-flex';
  });

  if (installPwaBtn) {
    installPwaBtn.addEventListener('click', async () => {
      if (!deferredPwaPrompt) return;
      deferredPwaPrompt.prompt();
      const choice = await deferredPwaPrompt.userChoice;
      deferredPwaPrompt = null;
      if (choice?.outcome === 'accepted') {
        installPwaBtn.style.display = 'none';
      }
    });
  }

  window.addEventListener('appinstalled', () => {
    deferredPwaPrompt = null;
    if (installPwaBtn) installPwaBtn.style.display = 'none';
    showToast('Lokawork terpasang sebagai aplikasi!', 'success');
  });
}

async function initApp() {
  initTheme();
  initPwa();
  initUserProfile();
  renderRealtimeClock();
  renderDynamicGreeting();

  // Cek jika ada error redirect dari OAuth / konfirmasi email di URL
  const urlParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const callbackError = urlParams.get('error_description') || hashParams.get('error_description');
  if (callbackError) {
    window.history.replaceState(null, '', window.location.pathname);
    setTimeout(() => {
      openAuthModal('login');
      if (authMessage) authMessage.textContent = translateAuthError({ message: callbackError });
    }, 150);
  }

  // Jalankan jam real-time setiap detik dan evaluasi sapaan setiap menit
  setInterval(renderRealtimeClock, 1000);
  setInterval(renderDynamicGreeting, 60000);

  if (deadlineInput) deadlineInput.min = getTodayDateString();
  if (editDeadlineInput) editDeadlineInput.min = getTodayDateString();

  // Inisialisasi Custom Select pada dropdown modal
  if (prioritySelect) setupCustomSelect(prioritySelect);
  if (statusSelect) setupCustomSelect(statusSelect);
  if (editPrioritySelect) setupCustomSelect(editPrioritySelect);

  setupEventListeners();

  // 1. Cek sesi akun Supabase terlebih dahulu agar tiap akun terisolasi
  const session = await taskDb.getSession();
  if (session?.user) {
    await handleUserAuthenticated(session.user);
  } else {
    taskDb.setCurrentUserId(null);
    updateAuthUi(false);

    taskList = taskDb.getLocalTasks();
    renderTasks();

    // Tawarkan modal login sekali per sesi jika user belum login dan Supabase tersedia
    let guestDismissed = false;
    try {
      guestDismissed = sessionStorage.getItem('lokawork_guest_dismissed') === '1';
    } catch {
      // Abaikan jika sessionStorage diblokir
    }
    if (taskDb.isConfigured() && !guestDismissed) {
      setTimeout(() => {
        if (!currentUser) openAuthModal('login');
      }, 250);
    }
  }

  // 2. Dengarkan perubahan login/logout secara reaktif
  taskDb.onAuthStateChange(async (event, nextSession) => {
    if (event === 'SIGNED_IN' && nextSession?.user) {
      closeAuthModal();
      if (
        (window.location.hash && window.location.hash.includes('access_token=')) ||
        (window.location.search && window.location.search.includes('code='))
      ) {
        window.history.replaceState(null, '', window.location.pathname);
      }
      if (!currentUser || currentUser.id !== nextSession.user.id) {
        await handleUserAuthenticated(nextSession.user);
        showToast('Akun aktif & tersinkron ke cloud', 'success');
      }
    } else if (event === 'SIGNED_OUT') {
      if (currentUser) handleUserSignedOut();
    } else if (event === 'USER_UPDATED' && nextSession?.user) {
      currentUser = nextSession.user;
      updateAuthUi(true);
    }
  });
}

document.addEventListener('DOMContentLoaded', initApp);
