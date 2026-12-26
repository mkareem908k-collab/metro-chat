const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// كلمة السر الخاصة بدخول الموظفين (غيّرها للي يعجبك)
const EMPLOYEE_ACCESS_CODE = 'METRO2026';

// ملف حفظ الرسائل
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

// دالة لقراءة الرسائل المحفوظة
function loadMessages() {
  try {
    if (fs.existsSync(MESSAGES_FILE)) {
      const data = fs.readFileSync(MESSAGES_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('خطأ في قراءة ملف الرسائل:', err);
  }
  return {}; // { "helwan": [ { user, text, time }, ... ] }
}

// دالة لحفظ الرسائل
function saveMessages(messages) {
  try {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
  } catch (err) {
    console.error('خطأ في حفظ الرسائل:', err);
  }
}

let allMessages = loadMessages();

app.use(express.static('public'));

io.on('connection', (socket) => {
  console.log('اتصال جديد:', socket.id);

  // التحقق من دخول الموظف للغرفة
  socket.on('joinRoom', ({ username, station, accessCode }) => {
    // 1. فحص كود الموظفين
    if (!accessCode || accessCode.trim() !== EMPLOYEE_ACCESS_CODE) {
      socket.emit('authError', 'كود الدخول غير صحيح! غير مسموح لغير الموظفين بالدخول.');
      return;
    }

    // 2. إدخال الموظف للغرفة
    socket.join(station);
    socket.data.username = username;
    socket.data.station = station;

    // 3. إرسال جميع الرسائل السابقة الثابتة لهذه المحطة
    const roomHistory = allMessages[station] || [];
    socket.emit('joinSuccess', { station, username, history: roomHistory });
  });

  // استقبال رسالة جديدة وحفظها
  socket.on('chatMessage', (text) => {
    const username = socket.data.username;
    const station = socket.data.station;
    if (!username || !station || !text.trim()) return;

    const now = new Date();
    const time = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

    const msgObj = {
      user: username,
      text: text.trim(),
      time: time
    };

    // حفظ الرسالة في مصفوفة المحطة وفي الملف
    if (!allMessages[station]) {
      allMessages[station] = [];
    }
    allMessages[station].push(msgObj);

    // الاحتفاظ بآخر 200 رسالة لكل محطة عشان الملف ميكبرش زيادة
    if (allMessages[station].length > 200) {
      allMessages[station].shift();
    }

    saveMessages(allMessages);

    // إرسال الرسالة لكل الموجودين في الغرفة حالياً
    io.to(station).emit('message', msgObj);
  });

  socket.on('disconnect', () => {
    console.log('تم فصل الاتصال:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});