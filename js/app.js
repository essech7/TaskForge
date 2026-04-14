// ===== TASKFORGE APP.JS =====

// ── State ──────────────────────────────────────────────────────────────────
let tasks = JSON.parse(localStorage.getItem('tf_tasks') || '[]');
let userXP  = parseInt(localStorage.getItem('tf_xp') || '0');
let earnedBadges = JSON.parse(localStorage.getItem('tf_badges') || '[]');
let activeProject  = 'all';
let activePriority = 'all';
let sortMode       = 'priority';

// ── Rank system ────────────────────────────────────────────────────────────
const RANKS = [
  { name: '🥉 Rookie',      min: 0   },
  { name: '🥈 Apprentice',  min: 100 },
  { name: '🥇 Specialist',  min: 250 },
  { name: '💎 Expert',      min: 500 },
  { name: '🏆 Master',      min: 800 },
  { name: '⚡ Legend',      min: 1200},
];

// ── Badge definitions ──────────────────────────────────────────────────────
const BADGES = [
  { id: 'first',   icon: '🏅', name: 'First Step',   desc: 'Complete your first task',       xp: 20,  condition: d => d >= 1  },
  { id: 'five',    icon: '🎯', name: 'Momentum',      desc: 'Complete 5 tasks',               xp: 40,  condition: d => d >= 5  },
  { id: 'ten',     icon: '🔥', name: 'On Fire',       desc: 'Complete 10 tasks',              xp: 80,  condition: d => d >= 10 },
  { id: 'twentyfive', icon: '⚡', name: 'Grinder',   desc: 'Complete 25 tasks',              xp: 150, condition: d => d >= 25 },
  { id: 'fifty',   icon: '👑', name: 'Legend',        desc: 'Complete 50 tasks',              xp: 250, condition: d => d >= 50 },
  { id: 'speed',   icon: '🚀', name: 'Speed Demon',   desc: 'Finish a task before its deadline', xp: 60, condition: () => false }, // triggered manually
];

const PRIORITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };
const PRIORITY_ICONS = { critical: '🔴', high: '🟠', medium: '🟡', low: '🟢' };
const PROJECT_ICONS  = { work: '💼', personal: '🏠', health: '💪', learning: '📚' };

// ── Init ───────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  applySavedTheme();
  renderAll();
  startReminderLoop();
  renderBadges();
  updateXPBar();

  // Auth form handling (SPA-style fallback)
  document.querySelectorAll('.auth-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const data  = new FormData(form);
      const action = data.get('action');
      // Demo mode: skip server, just set session via localStorage simulation
      demoAuth(action, Object.fromEntries(data));
    });
  });
});

// ── Demo Auth (no server required in demo mode) ───────────────────────────
function demoAuth(action, data) {
  const msgEl = document.getElementById('authMessage');
  const show = (msg, type) => {
    msgEl.textContent = msg; msgEl.className = `auth-message ${type}`; msgEl.style.display = 'block';
  };

  if (action === 'signup') {
    if (!data.username || !data.email || data.password.length < 6) {
      show('Please fill all fields (password min 6 chars)', 'error'); return;
    }
    const users = JSON.parse(localStorage.getItem('tf_users') || '[]');
    if (users.find(u => u.email === data.email)) { show('Email already exists', 'error'); return; }
    users.push({ username: data.username, email: data.email, password: data.password });
    localStorage.setItem('tf_users', JSON.stringify(users));
    show('Account created! Logging you in…', 'success');
    setTimeout(() => completeLogin({ username: data.username, email: data.email }), 800);
  } else {
    const users = JSON.parse(localStorage.getItem('tf_users') || '[]');
    const user = users.find(u => u.email === data.email && u.password === data.password);
    if (!user) { show('Invalid credentials. Try again or sign up.', 'error'); return; }
    completeLogin(user);
  }
}

function completeLogin(user) {
  localStorage.setItem('tf_session', JSON.stringify(user));
  document.getElementById('authOverlay').style.opacity = '0';
  document.getElementById('authOverlay').style.transition = 'opacity 0.4s';
  setTimeout(() => {
    document.getElementById('authOverlay').style.display = 'none';
    document.getElementById('mainApp').classList.remove('blurred');
    // Update header user display without reload
    document.querySelectorAll('.user-pill span:last-child').forEach(el => el.textContent = user.username);
    document.querySelectorAll('.user-avatar').forEach(el => el.textContent = user.username[0].toUpperCase());
  }, 400);
}

function switchTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(f => f.classList.add('hidden'));
  document.querySelector(`[onclick="switchTab('${tab}')"]`).classList.add('active');
  document.getElementById(`${tab}Form`).classList.remove('hidden');
  document.getElementById('authMessage').style.display = 'none';
}

// ── Theme ──────────────────────────────────────────────────────────────────
function applySavedTheme() {
  const saved = localStorage.getItem('tf_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  document.getElementById('themeToggle').textContent = saved === 'dark' ? '🌙' : '☀️';
}

function toggleTheme() {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('tf_theme', next);
  document.getElementById('themeToggle').textContent = next === 'dark' ? '🌙' : '☀️';
}

// ── Add Task ───────────────────────────────────────────────────────────────
function addTask() {
  const title    = document.getElementById('taskTitle').value.trim();
  const project  = document.getElementById('taskProject').value;
  const priority = document.getElementById('taskPriority').value;
  const deadline = document.getElementById('taskDeadline').value;

  if (!title) { showToast('Please enter a task title', 'warning'); return; }

  const task = {
    id: Date.now().toString(),
    title, project, priority, deadline,
    done: false,
    created: new Date().toISOString()
  };

  tasks.unshift(task);
  saveTasks();
  renderAll();
  document.getElementById('taskTitle').value = '';
  document.getElementById('taskDeadline').value = '';
}

// ── Toggle Done ────────────────────────────────────────────────────────────
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  task.done = !task.done;

  if (task.done) {
    // Speed Demon check
    if (task.deadline && new Date(task.deadline) > new Date()) {
      awardBadge('speed');
    }
    const doneCount = tasks.filter(t => t.done).length;
    gainXP(15);
    checkBadges(doneCount);
  } else {
    gainXP(-15);
  }

  saveTasks();
  renderAll();
}

// ── Delete Task ────────────────────────────────────────────────────────────
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderAll();
}

// ── Filters & Sort ─────────────────────────────────────────────────────────
function filterProject(proj, el) {
  activeProject = proj;
  document.querySelectorAll('.project-item').forEach(i => i.classList.remove('active'));
  el.classList.add('active');
  renderTaskList();
}

function filterPriority(pri, el) {
  activePriority = pri;
  document.querySelectorAll('.filter-item').forEach(i => i.classList.remove('active'));
  el.classList.add('active');
  renderTaskList();
}

function sortTasks(mode, el) {
  sortMode = mode;
  document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  renderTaskList();
}

function getFilteredSorted() {
  let list = [...tasks];
  if (activeProject !== 'all')  list = list.filter(t => t.project === activeProject);
  if (activePriority !== 'all') list = list.filter(t => t.priority === activePriority);

  list.sort((a, b) => {
    if (sortMode === 'priority') return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    if (sortMode === 'deadline') {
      if (!a.deadline) return 1; if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    }
    return new Date(b.created) - new Date(a.created);
  });

  // Done items go to bottom
  list.sort((a, b) => (a.done === b.done ? 0 : a.done ? 1 : -1));
  return list;
}

// ── Render ──────────────────────────────────────────────────────────────────
function renderAll() {
  renderStats();
  renderTaskList();
  renderProgress();
}

function renderStats() {
  const total   = tasks.length;
  const done    = tasks.filter(t => t.done).length;
  const left    = total - done;
  const now     = new Date();
  const overdue = tasks.filter(t => !t.done && t.deadline && new Date(t.deadline) < now).length;

  document.getElementById('statTotal').textContent   = total;
  document.getElementById('statDone').textContent    = done;
  document.getElementById('statLeft').textContent    = left;
  document.getElementById('statOverdue').textContent = overdue;
}

function renderProgress() {
  const total = tasks.length;
  const done  = tasks.filter(t => t.done).length;
  const pct   = total === 0 ? 0 : Math.round((done / total) * 100);
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('progressPercent').textContent = pct + '%';
}

function renderTaskList() {
  const container = document.getElementById('taskList');
  const list = getFilteredSorted();

  if (list.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">🚀</div><p>No tasks here yet!</p></div>`;
    return;
  }

  container.innerHTML = list.map(task => {
    const deadlineHTML = formatDeadline(task.deadline);
    const projIcon = PROJECT_ICONS[task.project] || '📁';
    const priIcon  = PRIORITY_ICONS[task.priority] || '';

    return `
      <div class="task-card priority-${task.priority} ${task.done ? 'done' : ''}">
        <div class="task-check" onclick="toggleTask('${task.id}')">
          ${task.done ? '✓' : ''}
        </div>
        <div class="task-body">
          <div class="task-title">${escHtml(task.title)}</div>
          <div class="task-meta">
            <span class="task-project">${projIcon} ${task.project}</span>
            <span class="priority-tag">${priIcon} ${task.priority}</span>
            ${deadlineHTML}
          </div>
        </div>
        <div class="task-actions">
          <button class="task-btn delete" onclick="deleteTask('${task.id}')" title="Delete">🗑</button>
        </div>
      </div>`;
  }).join('');
}

function formatDeadline(deadline) {
  if (!deadline) return '';
  const d = new Date(deadline);
  const now = new Date();
  const diff = d - now;
  const hours = diff / 3600000;

  let cls = '';
  let label = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  if (diff < 0) { cls = 'overdue'; label = '⚠ Overdue: ' + label; }
  else if (hours < 24) { cls = 'soon'; label = '⏰ Due soon: ' + label; }

  return `<span class="task-deadline ${cls}">${label}</span>`;
}

function escHtml(str) {
  const d = document.createElement('div'); d.textContent = str; return d.innerHTML;
}

// ── XP & Ranks ─────────────────────────────────────────────────────────────
function gainXP(amount) {
  userXP = Math.max(0, userXP + amount);
  localStorage.setItem('tf_xp', userXP);
  updateXPBar();
}

function updateXPBar() {
  const rank = RANKS.slice().reverse().find(r => userXP >= r.min) || RANKS[0];
  const nextRank = RANKS[RANKS.indexOf(RANKS.find(r => r.name === rank.name)) + 1];

  document.getElementById('rankBadge').textContent = rank.name;

  if (nextRank) {
    const pct = ((userXP - rank.min) / (nextRank.min - rank.min)) * 100;
    document.getElementById('xpFill').style.width = Math.min(100, pct) + '%';
    document.getElementById('xpLabel').textContent = `${userXP} / ${nextRank.min} XP`;
  } else {
    document.getElementById('xpFill').style.width = '100%';
    document.getElementById('xpLabel').textContent = `${userXP} XP · MAX`;
  }
}

// ── Badges ─────────────────────────────────────────────────────────────────
function checkBadges(doneCount) {
  BADGES.forEach(badge => {
    if (badge.id === 'speed') return; // triggered manually
    if (!earnedBadges.includes(badge.id) && badge.condition(doneCount)) {
      awardBadge(badge.id);
    }
  });
}

function awardBadge(id) {
  if (earnedBadges.includes(id)) return;
  const badge = BADGES.find(b => b.id === id);
  if (!badge) return;

  earnedBadges.push(id);
  localStorage.setItem('tf_badges', JSON.stringify(earnedBadges));
  gainXP(badge.xp);
  renderBadges();
  showBadgePopup(badge);
}

function renderBadges() {
  const grid = document.getElementById('badgesGrid');
  if (!grid) return;
  grid.innerHTML = BADGES.map(b => `
    <div class="badge-slot ${earnedBadges.includes(b.id) ? 'earned' : 'locked'}" title="${b.name}: ${b.desc}">
      ${b.icon}
    </div>`).join('');
}

function showBadgePopup(badge) {
  document.getElementById('badgePopupIcon').textContent = badge.icon;
  document.getElementById('badgePopupName').textContent = badge.name;
  document.getElementById('badgePopupXP').textContent   = `+${badge.xp} XP`;
  const popup = document.getElementById('badgePopup');
  popup.classList.add('show');
  showToast(`🏅 Badge unlocked: ${badge.name}!`, 'success');
  setTimeout(() => popup.classList.remove('show'), 4000);
}

// ── Toasts ─────────────────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  const c = document.getElementById('toastContainer');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => t.remove(), 4500);
}

// ── Deadline Reminders ─────────────────────────────────────────────────────
function startReminderLoop() {
  checkReminders();
  setInterval(checkReminders, 60000); // every minute
}

const notifiedTasks = new Set(JSON.parse(localStorage.getItem('tf_notified') || '[]'));

function checkReminders() {
  const now = new Date();
  tasks.forEach(task => {
    if (task.done || !task.deadline || notifiedTasks.has(task.id)) return;
    const d = new Date(task.deadline);
    const diffMin = (d - now) / 60000;

    if (diffMin < 0) {
      showToast(`⚠ Overdue: "${task.title}"`, 'danger');
      notifiedTasks.add(task.id);
    } else if (diffMin < 60) {
      showToast(`⏰ Due in ${Math.round(diffMin)} min: "${task.title}"`, 'warning');
      notifiedTasks.add(task.id);
    } else if (diffMin < 24 * 60) {
      showToast(`📅 Due today: "${task.title}"`, 'warning');
      notifiedTasks.add(task.id);
    }
  });
  localStorage.setItem('tf_notified', JSON.stringify([...notifiedTasks]));
}

// ── Projects ───────────────────────────────────────────────────────────────
function addProject() {
  const name = prompt('Enter project name:');
  if (!name || !name.trim()) return;
  const slug = name.trim().toLowerCase().replace(/\s+/g, '_');
  const list = document.getElementById('projectList');
  const li = document.createElement('li');
  li.className = 'project-item';
  li.setAttribute('data-project', slug);
  li.onclick = function() { filterProject(slug, this); };
  li.innerHTML = `<span class="proj-icon">📁</span> ${escHtml(name.trim())}`;
  list.appendChild(li);

  // Also add to project select
  const sel = document.getElementById('taskProject');
  const opt = document.createElement('option');
  opt.value = slug; opt.textContent = `📁 ${name.trim()}`;
  sel.appendChild(opt);
  showToast(`Project "${name.trim()}" added!`, 'success');
}

// ── Persistence ────────────────────────────────────────────────────────────
function saveTasks() {
  localStorage.setItem('tf_tasks', JSON.stringify(tasks));
}

// ── Auto-check auth from localStorage (demo mode) ─────────────────────────
(function checkDemoSession() {
  const session = localStorage.getItem('tf_session');
  if (session) {
    const u = JSON.parse(session);
    const overlay = document.getElementById('authOverlay');
    if (overlay) {
      overlay.style.display = 'none';
      document.getElementById('mainApp')?.classList.remove('blurred');
    }
  }
})();
