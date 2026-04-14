# ⚡ TaskForge — Level Up Your Productivity

> A gamified task management web app with XP, ranks, badges, deadlines, and project categories.

![TaskForge Preview](https://img.shields.io/badge/status-active-brightgreen)
![PHP](https://img.shields.io/badge/PHP-8.0+-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 🚀 Features

| Feature | Description |
|---|---|
| ✅ **Task Management** | Create, complete, and delete tasks with full CRUD |
| 📊 **Progress Bar** | Visual overall completion tracking with shimmer animation |
| 📁 **Projects** | Organize tasks into Work, Personal, Health, Learning, or custom projects |
| 🔴 **Priority System** | Critical / High / Medium / Low with color-coded left borders |
| 📅 **Deadlines & Reminders** | Set deadlines with automatic toast reminders (overdue, due today, due in 1hr) |
| 📈 **Live Statistics** | Total / Completed / Remaining / Overdue counter cards |
| 🌙 **Dark / Light Mode** | One-click theme toggle, persisted via localStorage |
| 🔐 **Auth System** | Sign up & login with PHP sessions + bcrypt password hashing |
| 🏅 **Badge System** | 6 unlockable badges triggered by milestones |
| ⚡ **XP & Rank System** | Earn XP per task, unlock ranks from Rookie → Legend |
| 🔔 **Deadline Reminders** | Background loop every 60 seconds, toast notifications |
| 📱 **Responsive** | Mobile-friendly layout |

---

## 🏅 Badges & Ranks

### Badges
| Badge | Icon | Condition | XP Reward |
|---|---|---|---|
| First Step | 🏅 | Complete 1 task | +20 XP |
| Momentum | 🎯 | Complete 5 tasks | +40 XP |
| On Fire | 🔥 | Complete 10 tasks | +80 XP |
| Grinder | ⚡ | Complete 25 tasks | +150 XP |
| Legend | 👑 | Complete 50 tasks | +250 XP |
| Speed Demon | 🚀 | Finish a task before its deadline | +60 XP |

### Ranks
| Rank | XP Required |
|---|---|
| 🥉 Rookie | 0 XP |
| 🥈 Apprentice | 100 XP |
| 🥇 Specialist | 250 XP |
| 💎 Expert | 500 XP |
| 🏆 Master | 800 XP |
| ⚡ Legend | 1200 XP |

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3 (custom properties, animations), Vanilla JavaScript
- **Backend:** PHP 8.0+ (sessions, bcrypt, flat-file JSON storage)
- **Storage:** `localStorage` (client-side XP/tasks), JSON files per user (server-side)
- **Server:** Apache with `.htaccess` (or Nginx with equivalent config)
- **Fonts:** Syne (headings), DM Sans (body) — via Google Fonts

---

## 📁 Project Structure

```
taskforge/
├── index.php              # Main app entry point (PHP + HTML shell)
├── .htaccess              # Apache routing + security rules
├── css/
│   └── style.css          # All styles with CSS variables for theming
├── js/
│   └── app.js             # Full app logic (tasks, XP, badges, reminders)
├── php/
│   ├── auth.php           # Login / Signup / Logout handler
│   ├── tasks.php          # Tasks REST API (GET / POST)
│   └── progress.php       # XP + Badge persistence API
└── data/                  # Auto-created, gitignored
    ├── users.json         # User accounts (bcrypt passwords)
    └── tasks/
        └── {user_id}.json # Per-user task storage
```

---

## ⚙️ Installation

### Requirements
- PHP 8.0+
- Apache (with `mod_rewrite`) or Nginx
- Any web hosting (shared hosting works fine)

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/taskforge.git
   cd taskforge
   ```

2. **Deploy to your server**
   - Upload all files to your web server's public directory (e.g., `public_html/`)
   - Ensure Apache `mod_rewrite` is enabled

3. **Set permissions**
   ```bash
   mkdir -p data/tasks
   chmod 755 data data/tasks
   ```

4. **Open in browser**
   ```
   http://your-domain.com/
   ```

That's it! No database setup required — the app auto-creates the `data/` directory.

### Local Development (PHP built-in server)
```bash
cd taskforge
php -S localhost:8000
# Open http://localhost:8000
```

---

## 🔒 Security Notes

- Passwords are hashed with `password_hash()` using `PASSWORD_BCRYPT`
- The `data/` directory is blocked from direct HTTP access via `.htaccess`
- All user input is sanitized with `htmlspecialchars()`
- Sessions use PHP's default secure session handling

> **For production:** Replace flat JSON storage with MySQL/PostgreSQL and add CSRF tokens.

---

## 🗃️ Upgrading to a Real Database

The app is structured so you can swap `php/auth.php`, `php/tasks.php`, and `php/progress.php` to use PDO/MySQL without touching the frontend. Example schema:

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(100),
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
  xp INT DEFAULT 0,
  badges JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tasks (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36),
  title VARCHAR(500),
  project VARCHAR(100),
  priority ENUM('critical','high','medium','low'),
  deadline DATETIME,
  done BOOLEAN DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

## 🤝 Contributing

Pull requests are welcome! For major changes, open an issue first to discuss what you'd like to change.

1. Fork the repo
2. Create your branch: `git checkout -b feature/amazing-feature`
3. Commit: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — feel free to use, modify, and distribute.

---

## 👤 Author

Built with ⚡ by **[Chaouch Esse]**  
[GitHub](https://github.com/essech7) · [LinkedIn](https://linkedin.com/in/esse-ch-22860b316)
