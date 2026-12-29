const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 1e7 // 10MB للصور والفويس نوت
});

// أسرار الأمان (يمكن تعديلها من Railway Variables)
const JWT_SECRET = process.env.JWT_SECRET || 'metro_super_secret_jwt_key_2026_!@#';
const EMPLOYEE_CODE = process.env.EMPLOYEE_CODE || 'METRO2026';
const ADMIN_CODE = process.env.ADMIN_CODE || 'ADMIN2026';

// شرط كلمة المرور القوية: 8 أحرف على الأقل + حرف كبير + حرف صغير + رقم
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'allow' }));

// حماية من الـ Brute Force
const authLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 15,
  message: { error: 'تم حظر المحاولات مؤقتاً بسبب التكرار. حاول بعد 5 دقائق.' }
});

// دالة تنظيف النصوص لمنع ثغرة XSS
function sanitizeText(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, ''');
}

// إعداد قاعدة البيانات SQLite
const dbPath = process.env.DB_PATH || path.join(__dirname, 'metro.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('Database error:', err);
  else console.log('Connected to SQLite database at:', dbPath);
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    phone TEXT UNIQUE,
    employeeId TEXT UNIQUE,
    idImage TEXT,
    password TEXT NOT NULL,
    homeStation TEXT NOT NULL,
    jobTitle TEXT DEFAULT 'cashier',
    role TEXT DEFAULT 'employee',
    isActive INTEGER DEFAULT 1,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`ALTER TABLE users ADD COLUMN phone TEXT UNIQUE`, () => {});
  db.run(`ALTER TABLE users ADD COLUMN employeeId TEXT UNIQUE`, () => {});
  db.run(`ALTER TABLE users ADD COLUMN idImage TEXT`, () => {});
  db.run(`ALTER TABLE users ADD COLUMN jobTitle TEXT DEFAULT 'cashier'`, () => {});

  db.run(`CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    station TEXT NOT NULL,
    username TEXT NOT NULL,
    senderName TEXT NOT NULL,
    senderRole TEXT DEFAULT 'employee',
    senderJobTitle TEXT DEFAULT 'cashier',
    text TEXT,
    mediaType TEXT,
    mediaData TEXT,
    type TEXT DEFAULT 'normal',
    status TEXT DEFAULT 'pending',
    replyToId INTEGER,
    replyToSender TEXT,
    replyToText TEXT,
    timestamp TEXT NOT NULL,
    dateISO TEXT NOT NULL
  )`);

  db.run(`ALTER TABLE messages ADD COLUMN senderJobTitle TEXT DEFAULT 'cashier'`, () => {});

  db.run(`CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    actor TEXT NOT NULL,
    details TEXT,
    timestamp TEXT NOT NULL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS line_status (
    lineId INTEGER PRIMARY KEY,
    lineName TEXT NOT NULL,
    status TEXT DEFAULT 'normal',
    note TEXT DEFAULT '',
    updatedAt TEXT
  )`, () => {
    const defaultLines = [
      [1, 'الخط الأول', 'normal', 'يعمل بانتظام'],
      [2, 'الخط الثاني', 'normal', 'يعمل بانتظام'],
      [3, 'الخط الثالث', 'normal', 'يعمل بانتظام']
    ];
    defaultLines.forEach(([id, name, status, note]) => {
      db.run(
        `INSERT OR IGNORE INTO line_status (lineId, lineName, status, note, updatedAt) VALUES (?, ?, ?, ?, ?)`,
        [id, name, status, note, new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })]
      );
    });
  });
});

function logAudit(action, actor, details = '') {
  const timestamp = new Date().toLocaleString('ar-EG');
  db.run(
    `INSERT INTO audit_logs (action, actor, details, timestamp) VALUES (?, ?, ?, ?)`,
    [action, actor, details, timestamp]
  );
}

// Middleware للتحقق من JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'غير مصرح بالدخول' });

  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) return res.status(403).json({ error: 'جلسة الدخول منتهية، يرجى تسجيل الدخول مجدداً' });
    db.get(`SELECT id, name, username, phone, employeeId, homeStation, jobTitle, role, isActive FROM users WHERE id = ?`, [payload.id], (e, user) => {
      if (e || !user || !user.isActive) {
        return res.status(403).json({ error: 'هذا الحساب غير متاح أو في انتظار مراجعة المشرف' });
      }
      req.user = user;
      next();
    });
  });
}

// ==================== APIs المصادقة ====================

app.post('/api/register', authLimiter, async (req, res) => {
  const { name, username, phone, employeeId, idImage, password, homeStation, jobTitle = 'cashier', accessCode } = req.body;
  if (!name || !username || !phone || !employeeId || !password || !homeStation || !accessCode) {
    return res.status(400).json({ error: 'يرجى ملء جميع الحقول بما في ذلك رقم الموبايل ورقم الكارنيه الوظيفي' });
  }
  if (!idImage) {
    return res.status(400).json({ error: 'يرجى إرفاق صورة كارنيه العمل أو البطاقة ليتم مراجعتها من المشرف' });
  }
  if (!STRONG_PASSWORD_REGEX.test(password)) {
    return res.status(400).json({ error: 'كلمة المرور ضعيفة! يجب أن تكون 8 أحرف على الأقل وتحتوي على حرف كبير (A-Z)، حرف صغير (a-z)، ورقم (0-9).' });
  }

  let role = 'employee';
  if (accessCode.trim() === ADMIN_CODE) {
    role = 'admin';
  } else if (accessCode.trim() !== EMPLOYEE_CODE) {
    return res.status(403).json({ error: 'كود التفعيل غير صحيح' });
  }

  try {
    const cleanName = sanitizeText(name.trim());
    const cleanUsername = username.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const cleanEmployeeId = sanitizeText(employeeId.trim());
    const hashed = await bcrypt.hash(password, 10);

    // الموظف العادي بيسجل بحالة isActive = 0 (انتظار مراجعة المشرف للكارنيه)
    // المشرف بيدخل مباشرة isActive = 1
    const isActive = role === 'admin' ? 1 : 0;

    db.run(
      `INSERT INTO users (name, username, phone, employeeId, idImage, password, homeStation, jobTitle, role, isActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [cleanName, cleanUsername, cleanPhone, cleanEmployeeId, idImage, hashed, homeStation, jobTitle, role, isActive],
      function (err) {
        if (err) {
          if (err.message.includes('users.username')) {
            return res.status(400).json({ error: 'اسم المستخدم مسجل بالفعل، اختر اسماً آخر' });
          }
          if (err.message.includes('users.employeeId')) {
            return res.status(400).json({ error: 'رقم الكارنيه الوظيفي أو الرقم القومي مسجل بالفعل' });
          }
          if (err.message.includes('users.phone') || err.message.includes('UNIQUE')) {
            return res.status(400).json({ error: 'رقم الموبايل أو اسم المستخدم أو الكارنيه مسجل بالفعل' });
          }
          return res.status(500).json({ error: 'حدث خطأ في السيرفر' });
        }

        const user = { id: this.lastID, name: cleanName, username: cleanUsername, phone: cleanPhone, employeeId: cleanEmployeeId, homeStation, jobTitle, role, isActive };
        logAudit('REGISTER', cleanUsername, `طلب تسجيل جديد (${jobTitle} / ${role}) - كارنيه: ${cleanEmployeeId} - محطة: ${homeStation} - الحالة: ${isActive ? 'مفعل' : 'بانتظار مراجعة الكارنيه'}`);

        if (!isActive) {
          return res.json({
            pending: true,
            message: 'تم إرسال طلبك وصورة الكارنيه للمشرف بنجاح! برجاء الانتظار حتى يقبل المشرف حسابك وتقدر تدخل.'
          });
        }

        const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ user, token });
      }
    );
  } catch (e) {
    res.status(500).json({ error: 'خطأ في تشفير كلمة المرور' });
  }
});

app.post('/api/login', authLimiter, (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'يرجى إدخال اسم المستخدم وكلمة المرور' });
  }

  const identifier = username.trim().toLowerCase();
  db.get(`SELECT * FROM users WHERE username = ? OR phone = ? OR employeeId = ?`, [identifier, username.trim(), username.trim()], async (err, user) => {
    if (err) return res.status(500).json({ error: 'حدث خطأ في السيرفر' });
    if (!user) return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
    if (!user.isActive) return res.status(403).json({ error: 'حسابك قيد المراجعة من المشرف (أو موقوف). تواصل مع المشرف لتفعيل الكارنيه.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });

    const safeUser = {
      id: user.id,
      name: user.name,
      username: user.username,
      phone: user.phone,
      employeeId: user.employeeId,
      homeStation: user.homeStation,
      jobTitle: user.jobTitle || 'cashier',
      role: user.role
    };
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    logAudit('LOGIN', user.username, `تسجيل دخول ناجح`);
    res.json({ user: safeUser, token });
  });
});

// استعادة كلمة المرور (برقم الموبايل + الكارنيه الوظيفي + كلمة مرور قوية)
app.post('/api/reset-password', authLimiter, async (req, res) => {
  const { phone, employeeId, newPassword } = req.body;
  if (!phone || !employeeId || !newPassword) {
    return res.status(400).json({ error: 'يرجى إدخال رقم الموبايل ورقم الكارنيه الوظيفي وكلمة المرور الجديدة' });
  }
  if (!STRONG_PASSWORD_REGEX.test(newPassword)) {
    return res.status(400).json({ error: 'كلمة المرور ضعيفة! يجب أن تكون 8 أحرف على الأقل وتحتوي على حرف كبير (A-Z)، حرف صغير (a-z)، ورقم (0-9).' });
  }

  try {
    const cleanPhone = phone.trim();
    const cleanEmpId = sanitizeText(employeeId.trim());
    const hashed = await bcrypt.hash(newPassword, 10);

    db.run(
      `UPDATE users SET password = ? WHERE phone = ? AND employeeId = ?`,
      [hashed, cleanPhone, cleanEmpId],
      function (err) {
        if (err) return res.status(500).json({ error: 'حدث خطأ في السيرفر' });
        if (this.changes === 0) {
          return res.status(404).json({ error: 'رقم الموبايل أو رقم الكارنيه الوظيفي غير متطابقين' });
        }
        logAudit('PASSWORD_RESET', cleanPhone, `إعادة تعيين كلمة المرور بالكارنيه: ${cleanEmpId}`);
        res.json({ success: true, message: 'تم التحقق وتغيير كلمة المرور بنجاح! يمكنك تسجيل الدخول الآن.' });
      }
    );
  } catch (e) {
    res.status(500).json({ error: 'خطأ في تشفير كلمة المرور' });
  }
});

app.get('/api/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

// ==================== APIs المشرف (Admin Dashboard) ====================

app.get('/api/admin/stats', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'للمشرفين فقط' });

  const todayISO = new Date().toISOString().split('T')[0];
  db.get(`SELECT COUNT(*) as totalUsers FROM users`, (e1, r1) => {
    db.get(`SELECT COUNT(*) as pendingUsers FROM users WHERE isActive = 0`, (eP, rP) => {
      db.get(`SELECT COUNT(*) as todayMsgs FROM messages WHERE dateISO = ?`, [todayISO], (e2, r2) => {
        db.get(`SELECT COUNT(*) as emergencies FROM messages WHERE type = 'emergency'`, (e3, r3) => {
          res.json({
            totalUsers: r1 ? r1.totalUsers : 0,
            pendingUsers: rP ? rP.pendingUsers : 0,
            todayMsgs: r2 ? r2.todayMsgs : 0,
            emergencies: r3 ? r3.emergencies : 0,
            onlineTotal: Object.keys(onlineUsers).length
          });
        });
      });
    });
  });
});

app.get('/api/admin/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'للمشرفين فقط' });
  db.all(`SELECT id, name, username, phone, employeeId, idImage, homeStation, jobTitle, role, isActive, createdAt FROM users ORDER BY isActive ASC, id DESC`, (err, rows) => {
    if (err) return res.status(500).json({ error: 'خطأ في قراءة المستخدمين' });
    res.json({ users: rows });
  });
});

app.post('/api/admin/toggle-user', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'للمشرفين فقط' });
  const { userId, isActive } = req.body;
  if (userId === req.user.id) return res.status(400).json({ error: 'لا يمكنك إيقاف حسابك الحالي' });

  db.run(`UPDATE users SET isActive = ? WHERE id = ?`, [isActive ? 1 : 0, userId], () => {
    logAudit(isActive ? 'USER_APPROVED' : 'USER_DISABLED', req.user.username, `معرف الموظف: ${userId}`);
    res.json({ success: true });
  });
});

// إعادة تعيين كلمة مرور موظف من قِبل المشرف مباشرة
app.post('/api/admin/reset-user-password', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'للمشرفين فقط' });
  const { userId, newPassword } = req.body;
  if (!userId || !newPassword) return res.status(400).json({ error: 'بيانات ناقصة' });
  if (!STRONG_PASSWORD_REGEX.test(newPassword)) {
    return res.status(400).json({ error: 'كلمة المرور الجديدة ضعيفة! يجب أن تكون 8 أحرف على الأقل (حرف كبير + صغير + رقم).' });
  }
  try {
    const hashed = await bcrypt.hash(newPassword, 10);
    db.run(`UPDATE users SET password = ? WHERE id = ?`, [hashed, userId], (err) => {
      if (err) return res.status(500).json({ error: 'خطأ في تحديث كلمة المرور' });
      logAudit('ADMIN_PASSWORD_RESET', req.user.username, `إعادة تعيين كلمة المرور للموظف #${userId}`);
      res.json({ success: true });
    });
  } catch (e) {
    res.status(500).json({ error: 'خطأ في تشفير كلمة المرور' });
  }
});

app.get('/api/admin/audit', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'للمشرفين فقط' });
  db.all(`SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100`, (err, rows) => {
    if (err) return res.status(500).json({ error: 'خطأ في قراءة السجل' });
    res.json({ logs: rows });
  });
});

app.get('/api/admin/export-csv', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'للمشرفين فقط' });
  const stationFilter = req.query.station;
  const query = stationFilter && stationFilter !== 'ALL'
    ? `SELECT id, station, senderName, senderRole, senderJobTitle, type, status, text, timestamp, dateISO FROM messages WHERE station = ? ORDER BY id DESC`
    : `SELECT id, station, senderName, senderRole, senderJobTitle, type, status, text, timestamp, dateISO FROM messages ORDER BY id DESC`;
  const params = stationFilter && stationFilter !== 'ALL' ? [stationFilter] : [];

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).send('Error generating CSV');
    let csv = '\uFEFFID,المحطة,المرسل,الدور,الوظيفة,النوع,الحالة,الرسالة,الوقت,التاريخ\n';
    rows.forEach((r) => {
      const cleanMsg = (r.text || '').replace(/"/g, '""').replace(/\n/g, ' ');
      csv += `${r.id},"${r.station}","${r.senderName}","${r.senderRole}","${r.senderJobTitle || ''}","${r.type}","${r.status}","${cleanMsg}","${r.timestamp}","${r.dateISO}"\n`;
    });
    logAudit('EXPORT_CSV', req.user.username, `تصدير تقرير المحطة: ${stationFilter || 'الكل'}`);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="metro-chat-report.csv"');
    res.send(csv);
  });
});

// ==================== Socket.io + حماية JWT ====================

const onlineUsers = {};
const messageTimestamps = {};

io.use((socket, next) => {
  const token = socket.handshake.auth && socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication error'));
  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) return next(new Error('Authentication error'));
    db.get(`SELECT id, name, username, phone, employeeId, homeStation, jobTitle, role, isActive FROM users WHERE id = ?`, [payload.id], (e, user) => {
      if (e || !user || !user.isActive) return next(new Error('Account disabled'));
      socket.user = user;
      next();
    });
  });
});

function broadcastOnlineCount(station) {
  const usersInStation = Object.values(onlineUsers).filter((u) => u.station === station);
  io.to(station).emit('online_users', {
    count: usersInStation.length,
    users: usersInStation.map((u) => ({ name: u.name, role: u.role, jobTitle: u.jobTitle || 'cashier' }))
  });
}

function sendLineStatuses(target = io) {
  db.all(`SELECT * FROM line_status ORDER BY lineId ASC`, (err, rows) => {
    if (!err && rows) {
      target.emit('line_statuses', rows);
    }
  });
}

io.on('connection', (socket) => {
  const user = socket.user;
  sendLineStatuses(socket);

  socket.on('join_station', ({ station }) => {
    if (socket.currentStation) {
      socket.leave(socket.currentStation);
      const oldStation = socket.currentStation;
      if (onlineUsers[socket.id]) onlineUsers[socket.id].station = station;
      broadcastOnlineCount(oldStation);
    }

    socket.currentStation = station;
    onlineUsers[socket.id] = { ...user, station };
    socket.join(station);

    db.all(
      `SELECT * FROM messages WHERE station = ? OR type = 'broadcast' OR type = 'emergency' ORDER BY id ASC LIMIT 250`,
      [station],
      (err, rows) => {
        if (!err && rows) {
          socket.emit('load_messages', rows);
        }
      }
    );

    broadcastOnlineCount(station);
  });

  socket.on('update_line_status', ({ lineId, status, note = '' }) => {
    if (user.role !== 'admin') return;
    if (![1, 2, 3].includes(Number(lineId))) return;
    if (!['normal', 'slow', 'emergency'].includes(status)) return;

    const cleanNote = sanitizeText(note).slice(0, 80);
    const updatedAt = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

    db.run(
      `UPDATE line_status SET status = ?, note = ?, updatedAt = ? WHERE lineId = ?`,
      [status, cleanNote, updatedAt, Number(lineId)],
      () => {
        logAudit('LINE_STATUS_UPDATE', user.username, `الخط ${lineId} -> ${status} (${cleanNote})`);
        sendLineStatuses(io);
      }
    );
  });

  socket.on('send_message', (data) => {
    const now = Date.now();
    if (!messageTimestamps[socket.id]) messageTimestamps[socket.id] = [];
    messageTimestamps[socket.id] = messageTimestamps[socket.id].filter((t) => now - t < 5000);
    if (messageTimestamps[socket.id].length >= 5) {
      return socket.emit('error_notice', 'تم إرسال رسائل بسرعة كبيرة، انتظر قليلاً.');
    }
    messageTimestamps[socket.id].push(now);

    const { station, text, mediaType = null, mediaData = null, type = 'normal', replyToId = null, replyToSender = null, replyToText = null } = data;
    if (!station) return;
    if (type === 'broadcast' && user.role !== 'admin') return;

    const cleanText = sanitizeText(text || '');
    const senderJobTitle = user.jobTitle || 'cashier';
    const timestamp = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    const dateISO = new Date().toISOString().split('T')[0];

    db.run(
      `INSERT INTO messages (station, username, senderName, senderRole, senderJobTitle, text, mediaType, mediaData, type, status, replyToId, replyToSender, replyToText, timestamp, dateISO)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [station, user.username, user.name, user.role, senderJobTitle, cleanText, mediaType, mediaData, type, type === 'emergency' ? 'pending' : 'normal', replyToId, replyToSender, replyToText ? sanitizeText(replyToText) : null, timestamp, dateISO],
      function (err) {
        if (err) return console.error(err);
        const msg = {
          id: this.lastID,
          station,
          username: user.username,
          senderName: user.name,
          senderRole: user.role,
          senderJobTitle,
          text: cleanText,
          mediaType,
          mediaData,
          type,
          status: type === 'emergency' ? 'pending' : 'normal',
          replyToId,
          replyToSender,
          replyToText: replyToText ? sanitizeText(replyToText) : null,
          timestamp,
          dateISO
        };

        if (type === 'emergency') logAudit('EMERGENCY_ALERT', user.username, `محطة ${station}: ${cleanText}`);
        if (type === 'broadcast') logAudit('BROADCAST', user.username, cleanText);

        io.emit('new_message', msg);
      }
    );
  });

  socket.on('update_alert_status', ({ messageId, status }) => {
    if (user.role !== 'admin') return;
    if (!['pending', 'in_progress', 'resolved'].includes(status)) return;
    db.run(`UPDATE messages SET status = ? WHERE id = ?`, [status, messageId], () => {
      logAudit('ALERT_STATUS_CHANGE', user.username, `بلاغ #${messageId} -> ${status}`);
      io.emit('alert_status_updated', { messageId, status });
    });
  });

  socket.on('delete_message', ({ messageId }) => {
    db.get(`SELECT * FROM messages WHERE id = ?`, [messageId], (err, row) => {
      if (err || !row) return;
      if (row.username === user.username || user.role === 'admin') {
        db.run(`DELETE FROM messages WHERE id = ?`, [messageId], () => {
          logAudit('DELETE_MESSAGE', user.username, `مسح رسالة #${messageId} من ${row.station}`);
          io.emit('message_deleted', { messageId });
        });
      }
    });
  });

  socket.on('typing', ({ station, isTyping }) => {
    socket.to(station).emit('user_typing', {
      name: user.name,
      username: user.username,
      isTyping
    });
  });

  socket.on('disconnect', () => {
    const u = onlineUsers[socket.id];
    if (u) {
      const oldStation = u.station;
      delete onlineUsers[socket.id];
      delete messageTimestamps[socket.id];
      broadcastOnlineCount(oldStation);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Metro Chat Enterprise v3.0 running on port ${PORT}`);
});
