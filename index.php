<?php
session_start();
$isLoggedIn = isset($_SESSION['user_id']);
$user = $isLoggedIn ? $_SESSION['user'] : null;
?>
<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>TaskForge — Level Up Your Productivity</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/style.css">
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚡</text></svg>">
</head>
<body>

<?php if (!$isLoggedIn): ?>
<!-- AUTH SCREEN -->
<div class="auth-overlay" id="authOverlay">
  <div class="auth-card">
    <div class="auth-logo">⚡ TaskForge</div>
    <p class="auth-tagline">Level up your productivity</p>
    <div class="auth-tabs">
      <button class="auth-tab active" onclick="switchTab('login')">Login</button>
      <button class="auth-tab" onclick="switchTab('signup')">Sign Up</button>
    </div>
    <div id="authMessage" class="auth-message" style="display:none"></div>

    <form id="loginForm" class="auth-form" action="php/auth.php" method="POST">
      <input type="hidden" name="action" value="login">
      <div class="input-group">
        <label>Email</label>
        <input type="email" name="email" placeholder="you@example.com" required>
      </div>
      <div class="input-group">
        <label>Password</label>
        <input type="password" name="password" placeholder="••••••••" required>
      </div>
      <button type="submit" class="btn-primary">Login →</button>
    </form>

    <form id="signupForm" class="auth-form hidden" action="php/auth.php" method="POST">
      <input type="hidden" name="action" value="signup">
      <div class="input-group">
        <label>Username</label>
        <input type="text" name="username" placeholder="Your name" required>
      </div>
      <div class="input-group">
        <label>Email</label>
        <input type="email" name="email" placeholder="you@example.com" required>
      </div>
      <div class="input-group">
        <label>Password</label>
        <input type="password" name="password" placeholder="Min 6 characters" required minlength="6">
      </div>
      <button type="submit" class="btn-primary">Create Account →</button>
    </form>

    <p class="demo-note">💡 Demo: use any email/password to try it out</p>
  </div>
</div>
<?php endif; ?>

<!-- MAIN APP -->
<div class="app <?= $isLoggedIn ? '' : 'blurred' ?>" id="mainApp">

  <!-- HEADER -->
  <header class="header">
    <div class="header-left">
      <span class="logo">⚡ TaskForge</span>
    </div>
    <div class="header-center">
      <div class="xp-bar-wrap">
        <div class="rank-badge" id="rankBadge">🥉 Rookie</div>
        <div class="xp-track">
          <div class="xp-fill" id="xpFill" style="width:0%"></div>
        </div>
        <span class="xp-label" id="xpLabel">0 / 100 XP</span>
      </div>
    </div>
    <div class="header-right">
      <button class="theme-toggle" id="themeToggle" onclick="toggleTheme()">🌙</button>
      <?php if ($isLoggedIn): ?>
        <div class="user-pill">
          <span class="user-avatar"><?= strtoupper(substr($user['username'],0,1)) ?></span>
          <span><?= htmlspecialchars($user['username']) ?></span>
        </div>
        <a href="php/auth.php?action=logout" class="btn-logout">Logout</a>
      <?php endif; ?>
    </div>
  </header>

  <div class="layout">

    <!-- SIDEBAR -->
    <aside class="sidebar">
      <div class="sidebar-section">
        <h3 class="sidebar-heading">Projects</h3>
        <ul class="project-list" id="projectList">
          <li class="project-item active" data-project="all" onclick="filterProject('all',this)">
            <span class="proj-icon">📋</span> All Tasks
          </li>
          <li class="project-item" data-project="work" onclick="filterProject('work',this)">
            <span class="proj-icon">💼</span> Work
          </li>
          <li class="project-item" data-project="personal" onclick="filterProject('personal',this)">
            <span class="proj-icon">🏠</span> Personal
          </li>
          <li class="project-item" data-project="health" onclick="filterProject('health',this)">
            <span class="proj-icon">💪</span> Health
          </li>
          <li class="project-item" data-project="learning" onclick="filterProject('learning',this)">
            <span class="proj-icon">📚</span> Learning
          </li>
        </ul>
        <button class="add-project-btn" onclick="addProject()">+ Add Project</button>
      </div>

      <div class="sidebar-section">
        <h3 class="sidebar-heading">Filter by Priority</h3>
        <ul class="filter-list">
          <li onclick="filterPriority('all',this)" class="filter-item active">All</li>
          <li onclick="filterPriority('critical',this)" class="filter-item critical">🔴 Critical</li>
          <li onclick="filterPriority('high',this)" class="filter-item high">🟠 High</li>
          <li onclick="filterPriority('medium',this)" class="filter-item medium">🟡 Medium</li>
          <li onclick="filterPriority('low',this)" class="filter-item low">🟢 Low</li>
        </ul>
      </div>

      <div class="sidebar-section">
        <h3 class="sidebar-heading">Badges Earned</h3>
        <div class="badges-grid" id="badgesGrid">
          <div class="badge-slot locked" title="First Step: Complete 1 task">🏅</div>
          <div class="badge-slot locked" title="Momentum: Complete 5 tasks">🎯</div>
          <div class="badge-slot locked" title="On Fire: Complete 10 tasks">🔥</div>
          <div class="badge-slot locked" title="Grinder: Complete 25 tasks">⚡</div>
          <div class="badge-slot locked" title="Legend: Complete 50 tasks">👑</div>
          <div class="badge-slot locked" title="Speed Demon: Complete task before deadline">🚀</div>
        </div>
      </div>
    </aside>

    <!-- MAIN CONTENT -->
    <main class="main-content">

      <!-- STATS ROW -->
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-number" id="statTotal">0</div>
          <div class="stat-label">Total Tasks</div>
        </div>
        <div class="stat-card accent">
          <div class="stat-number" id="statDone">0</div>
          <div class="stat-label">Completed</div>
        </div>
        <div class="stat-card">
          <div class="stat-number" id="statLeft">0</div>
          <div class="stat-label">Remaining</div>
        </div>
        <div class="stat-card warn">
          <div class="stat-number" id="statOverdue">0</div>
          <div class="stat-label">Overdue</div>
        </div>
      </div>

      <!-- PROGRESS BAR -->
      <div class="progress-section">
        <div class="progress-header">
          <span>Overall Progress</span>
          <span id="progressPercent">0%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" id="progressFill"></div>
        </div>
      </div>

      <!-- ADD TASK -->
      <div class="add-task-section">
        <h2 class="section-title">Add New Task</h2>
        <div class="add-task-form">
          <div class="form-row">
            <input type="text" id="taskTitle" class="task-input" placeholder="What needs to be done?" />
            <select id="taskProject" class="task-select">
              <option value="work">💼 Work</option>
              <option value="personal">🏠 Personal</option>
              <option value="health">💪 Health</option>
              <option value="learning">📚 Learning</option>
            </select>
          </div>
          <div class="form-row">
            <select id="taskPriority" class="task-select">
              <option value="critical">🔴 Critical</option>
              <option value="high">🟠 High</option>
              <option value="medium" selected>🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
            <input type="datetime-local" id="taskDeadline" class="task-input" />
            <button class="btn-add" onclick="addTask()">+ Add Task</button>
          </div>
        </div>
      </div>

      <!-- TASK LIST -->
      <div class="task-section">
        <div class="task-section-header">
          <h2 class="section-title">Tasks</h2>
          <div class="sort-controls">
            <button class="sort-btn active" onclick="sortTasks('priority',this)">Priority</button>
            <button class="sort-btn" onclick="sortTasks('deadline',this)">Deadline</button>
            <button class="sort-btn" onclick="sortTasks('created',this)">Date Added</button>
          </div>
        </div>
        <div id="taskList" class="task-list">
          <div class="empty-state">
            <div class="empty-icon">🚀</div>
            <p>No tasks yet. Add your first task above!</p>
          </div>
        </div>
      </div>

    </main>
  </div>
</div>

<!-- BADGE POPUP -->
<div class="badge-popup" id="badgePopup">
  <div class="badge-popup-inner">
    <div class="badge-popup-icon" id="badgePopupIcon">🏅</div>
    <div class="badge-popup-title">Badge Unlocked!</div>
    <div class="badge-popup-name" id="badgePopupName"></div>
    <div class="badge-popup-xp" id="badgePopupXP"></div>
  </div>
</div>

<!-- DEADLINE REMINDER TOAST -->
<div class="toast-container" id="toastContainer"></div>

<script src="js/app.js"></script>
</body>
</html>
