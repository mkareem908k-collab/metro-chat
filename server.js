<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#00a884" />
  <link rel="manifest" href="/manifest.json" />
  <link rel="icon" type="image/jpeg" href="/METRO%20logo.jpg" />
  <link rel="apple-touch-icon" href="/METRO%20logo.jpg" />
  <title>Metro Chat Enterprise v3.0</title>
  <script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
  <style>
    :root {
      --bg: #0b141a;
      --sidebar-bg: #111b21;
      --header-bg: #202c33;
      --input-bg: #2a3942;
      --hover-bg: #202c33;
      --active-chat: #2a3942;
      --text: #e9edef;
      --muted: #8696a0;
      --border: #222e35;
      --primary: #00a884;
      --primary-hover: #029071;
      --danger: #ea0038;
      --warning: #fb8c00;
      --info: #53bdeb;
      --msg-me: #005c4b;
      --msg-other: #202c33;
    }
    body.light-mode {
      --bg: #efeae2;
      --sidebar-bg: #ffffff;
      --header-bg: #f0f2f5;
      --input-bg: #ffffff;
      --hover-bg: #f5f6f6;
      --active-chat: #f0f2f5;
      --text: #111b21;
      --muted: #667781;
      --border: #d1d7db;
      --msg-me: #d9fdd3;
      --msg-other: #ffffff;
    }
    * { box-sizing: border-box; font-family: 'Segoe UI', Tahoma, sans-serif; }
    body { background: #0c1317; color: var(--text); margin: 0; padding: 0; height: 100vh; width: 100vw; overflow: hidden; display: flex; }
    .hidden { display: none !important; }

    /* Auth Screen */
    .auth-container { width: 100%; max-width: 440px; margin: auto; background: var(--header-bg); padding: 24px; border-radius: 16px; border: 1px solid var(--border); box-shadow: 0 8px 30px rgba(0,0,0,0.5); max-height: 95vh; overflow-y: auto; }
    .logo-box { text-align: center; margin-bottom: 18px; }
    .logo-icon { display: inline-flex; align-items: center; justify-content: center; width: 68px; height: 68px; border-radius: 50%; overflow: hidden; margin-bottom: 8px; border: 2px solid var(--primary); }
    .logo-icon img { width: 100%; height: 100%; object-fit: cover; }
    .auth-tabs { display: flex; gap: 8px; margin-bottom: 14px; }
    .auth-tabs button { flex: 1; background: var(--input-bg); color: var(--text); border: none; padding: 10px; border-radius: 8px; cursor: pointer; font-weight: bold; }
    .auth-tabs button.active { background: var(--primary); color: #fff; }
    input, select, textarea, button { width: 100%; padding: 11px; margin: 6px 0; border-radius: 8px; border: 1px solid var(--border); background: var(--input-bg); color: var(--text); font-size: 14px; outline: none; }
    button.btn-primary { background: var(--primary); color: #fff; border: none; font-weight: bold; cursor: pointer; }
    button.btn-primary:hover { background: var(--primary-hover); }
    button.btn-info { background: var(--info); color: #0b141a; border: none; font-weight: bold; cursor: pointer; }
    button.btn-danger { background: var(--danger); color: #fff; border: none; font-weight: bold; cursor: pointer; }
    button.btn-link { background: transparent; border: none; color: var(--primary); font-size: 13px; cursor: pointer; text-align: center; padding: 6px; margin: 2px 0; }
    .error-msg { color: #ff5252; font-size: 13px; text-align: center; margin: 6px 0; font-weight: bold; }
    .success-msg { color: var(--primary); font-size: 13px; text-align: center; margin: 6px 0; font-weight: bold; }
    .id-upload-box { background: rgba(0, 168, 132, 0.08); border: 1px dashed var(--primary); padding: 10px; border-radius: 10px; margin: 6px 0; font-size: 12px; color: var(--muted); }
    .id-preview { max-width: 100%; max-height: 120px; border-radius: 8px; margin-top: 6px; display: block; }

    /* WhatsApp Web Full-Screen Split Layout */
    .wa-wrapper { display: flex; width: 100vw; height: 100vh; background: var(--bg); overflow: hidden; }

    /* Sidebar (Stations List like WhatsApp Chats) */
    .wa-sidebar { width: 340px; min-width: 280px; background: var(--sidebar-bg); border-left: 1px solid var(--border); display: flex; flex-direction: column; height: 100%; flex-shrink: 0; }
    .sidebar-header { background: var(--header-bg); padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); min-height: 60px; }
    .sidebar-user { display: flex; align-items: center; gap: 10px; }
    .sidebar-avatar { width: 40px; height: 40px; border-radius: 50%; overflow: hidden; border: 1.5px solid var(--primary); flex-shrink: 0; }
    .sidebar-avatar img { width: 100%; height: 100%; object-fit: cover; }
    .sidebar-actions { display: flex; gap: 4px; align-items: center; }
    .sidebar-search { padding: 8px 10px; background: var(--sidebar-bg); border-bottom: 1px solid var(--border); }
    .sidebar-search input { margin: 0; padding: 8px 14px; border-radius: 20px; border: none; background: var(--header-bg); font-size: 13px; }
    .stations-list { flex: 1; overflow-y: auto; }
    .station-group-title { padding: 8px 14px 4px; font-size: 11px; color: var(--primary); font-weight: bold; background: rgba(0,168,132,0.06); border-bottom: 1px solid var(--border); }
    .station-item { display: flex; align-items: center; gap: 12px; padding: 11px 14px; cursor: pointer; border-bottom: 1px solid rgba(255,255,255,0.04); transition: 0.15s; }
    .station-item:hover { background: var(--hover-bg); }
    .station-item.active { background: var(--active-chat); }
    .station-icon { width: 42px; height: 42px; border-radius: 50%; background: var(--header-bg); display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; color: var(--primary); flex-shrink: 0; border: 1px solid var(--border); }
    .station-info { flex: 1; min-width: 0; }
    .station-name { font-size: 14.5px; font-weight: 500; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .station-sub { font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    /* Chat Area */
    .wa-chat { flex: 1; display: flex; flex-direction: column; height: 100%; background: var(--bg); min-width: 0; }
    .top-bar { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; background: var(--header-bg); gap: 8px; border-bottom: 1px solid var(--border); min-height: 60px; }
    .brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .back-btn { display: none; width: auto; padding: 4px 10px; margin: 0; background: transparent; border: none; color: var(--text); font-size: 20px; cursor: pointer; }
    .top-actions { display: flex; gap: 6px; align-items: center; flex-shrink: 0; }
    .icon-btn { width: auto; padding: 6px 10px; margin: 0; font-size: 12.5px; cursor: pointer; background: transparent; color: var(--text); border: 1px solid var(--border); border-radius: 20px; transition: 0.15s; white-space: nowrap; }
    .icon-btn:hover { background: var(--input-bg); }
    .icon-btn.info { background: var(--primary); color: #fff; border: none; }

    /* Line Status Ticker */
    .status-ticker { display: flex; gap: 6px; padding: 6px 12px; background: var(--sidebar-bg); border-bottom: 1px solid var(--border); overflow-x: auto; align-items: center; }
    .line-pill { flex: 1; min-width: 115px; display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 4px 10px; border-radius: 16px; font-size: 11px; border: 1px solid var(--border); background: var(--header-bg); cursor: default; white-space: nowrap; }
    .line-pill.admin-clickable { cursor: pointer; }
    .line-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .line-normal .line-dot { background: #00a884; box-shadow: 0 0 6px #00a884; }
    .line-slow .line-dot { background: #fb8c00; box-shadow: 0 0 6px #fb8c00; }
    .line-emergency .line-dot { background: #ea0038; box-shadow: 0 0 6px #ea0038; }
    .line-pill-text { overflow: hidden; text-overflow: ellipsis; }

    /* Filters + In-chat search */
    .filters { display: flex; gap: 6px; padding: 6px 12px; background: var(--sidebar-bg); border-bottom: 1px solid var(--border); overflow-x: auto; align-items: center; }
    .chip { width: auto; margin: 0; padding: 4px 12px; border-radius: 20px; font-size: 12px; cursor: pointer; background: var(--header-bg); border: none; white-space: nowrap; color: var(--muted); }
    .chip.active { background: rgba(0, 168, 132, 0.2); color: var(--primary); font-weight: bold; }
    .chat-search { margin: 0; padding: 4px 12px; font-size: 12px; border-radius: 20px; border: none; background: var(--input-bg); width: 140px; flex-shrink: 0; margin-right: auto; }

    /* Messages Area with WhatsApp Wallpaper */
    .messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px 24px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      background-color: var(--bg);
      background-image: radial-gradient(rgba(255,255,255,0.035) 1px, transparent 0);
      background-size: 20px 20px;
    }

    /* WhatsApp Chat Bubbles */
    .msg {
      max-width: 72%;
      padding: 7px 10px 6px 10px;
      border-radius: 8px 8px 0px 8px;
      background: var(--msg-other);
      align-self: flex-start;
      position: relative;
      box-shadow: 0 1px 1px rgba(0,0,0,0.25);
    }
    .msg.me {
      background: var(--msg-me);
      align-self: flex-end;
      border-radius: 8px 8px 8px 0px;
    }
    .msg.me::before {
      content: "";
      position: absolute;
      bottom: 0;
      right: -7px;
      width: 0; height: 0;
      border-style: solid;
      border-width: 10px 0 0 8px;
      border-color: transparent transparent transparent var(--msg-me);
    }
    .msg:not(.me):not(.emergency):not(.broadcast)::before {
      content: "";
      position: absolute;
      bottom: 0;
      left: -7px;
      width: 0; height: 0;
      border-style: solid;
      border-width: 10px 8px 0 0;
      border-color: transparent var(--msg-other) transparent transparent;
    }
    .msg.emergency { border: 1.5px solid var(--danger); background: rgba(234, 0, 56, 0.18); max-width: 92%; align-self: stretch; border-radius: 10px; }
    .msg.broadcast { border: 1.5px solid var(--info); background: rgba(83, 189, 235, 0.15); max-width: 92%; align-self: stretch; border-radius: 10px; }

    .msg-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 11px; margin-bottom: 3px; color: var(--muted); flex-wrap: wrap; }
    .sender-name { font-weight: bold; color: #53bdeb; font-size: 12px; }
    .msg.me .sender-name { color: #b7f2e5; }
    .role-badge { color: #fff; padding: 1px 6px; border-radius: 10px; font-size: 10px; margin-right: 4px; display: inline-block; }
    .job-badge { color: #fff; padding: 1px 6px; border-radius: 10px; font-size: 10px; margin-right: 4px; display: inline-block; font-weight: 600; }
    .reply-quote { background: rgba(0,0,0,0.22); border-right: 4px solid var(--primary); padding: 5px 8px; font-size: 12px; border-radius: 6px; margin-bottom: 5px; }
    .msg-text { font-size: 14.2px; line-height: 1.45; word-wrap: break-word; white-space: pre-wrap; color: var(--text); }
    .msg-media img { max-width: 100%; border-radius: 6px; margin-top: 4px; cursor: pointer; }
    .msg-media audio { width: 100%; margin-top: 4px; height: 34px; }
    .msg-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 4px; font-size: 10.5px; color: rgba(233,237,239,0.65); gap: 8px; }
    .msg.me .msg-footer::after { content: " ✓✓"; color: #53bdeb; font-size: 11px; font-weight: bold; margin-right: 4px; }
    body.light-mode .msg-footer { color: var(--muted); }
    .msg-actions button { width: auto; padding: 1px 6px; margin: 0 2px; font-size: 10.5px; border-radius: 10px; cursor: pointer; background: rgba(0,0,0,0.15); border: none; color: var(--muted); }
    .msg-actions button:hover { color: var(--text); }
    .status-tag { padding: 2px 7px; border-radius: 10px; font-size: 10px; font-weight: bold; color: #fff; }
    .status-pending { background: var(--danger); }
    .status-in_progress { background: var(--warning); }
    .status-resolved { background: var(--primary); }

    /* Quick Support Bar */
    .quick-bar { display: flex; gap: 6px; padding: 5px 12px; background: var(--sidebar-bg); border-top: 1px solid var(--border); overflow-x: auto; }
    .quick-btn { width: auto; margin: 0; padding: 4px 10px; font-size: 11px; border-radius: 16px; background: var(--header-bg); border: 1px solid var(--border); color: var(--text); cursor: pointer; white-space: nowrap; }
    .quick-btn:hover { border-color: var(--primary); color: var(--primary); }

    /* Typing & Reply Bar */
    .typing-bar { font-size: 12px; color: var(--primary); padding: 2px 14px; min-height: 18px; background: var(--bg); }
    .reply-bar { display: flex; justify-content: space-between; align-items: center; padding: 8px 14px; background: var(--header-bg); border-top: 1px solid var(--border); font-size: 12px; border-right: 4px solid var(--primary); }

    /* WhatsApp Composer Bar */
    .composer { display: flex; gap: 8px; padding: 8px 12px; background: var(--header-bg); align-items: center; }
    .composer input[type="text"] {
      flex: 1;
      margin: 0;
      border-radius: 24px;
      border: none;
      padding: 11px 16px;
      background: var(--input-bg);
      color: var(--text);
      font-size: 14.5px;
    }
    .composer button {
      width: auto;
      margin: 0;
      padding: 0;
      min-width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border-radius: 50%;
      border: none;
      background: transparent;
      color: var(--muted);
      font-size: 18px;
    }
    .composer button:hover { background: rgba(255,255,255,0.08); color: var(--text); }
    .composer button.btn-primary {
      background: var(--primary);
      color: #fff;
      padding: 0 18px;
      border-radius: 24px;
      font-size: 14px;
      font-weight: bold;
    }
    .composer button.danger {
      background: var(--danger);
      color: #fff;
      font-size: 16px;
    }

    /* Mobile Responsive */
    @media (max-width: 768px) {
      .wa-sidebar { width: 100%; border-left: none; }
      .wa-chat { width: 100%; display: none; }
      .wa-wrapper.chat-open .wa-sidebar { display: none; }
      .wa-wrapper.chat-open .wa-chat { display: flex; }
      .back-btn { display: inline-flex; }
      .messages { padding: 12px 10px; }
      .msg { max-width: 85%; }
    }

    /* Modals */
    .modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.75); display: flex; justify-content: center; align-items: center; padding: 12px; z-index: 99; }
    .modal { width: 100%; max-width: 720px; max-height: 90vh; overflow-y: auto; background: var(--header-bg); border: 1px solid var(--border); border-radius: 14px; padding: 18px; }
    .modal.small-modal { max-width: 420px; }
    .form-label { font-size: 12px; color: var(--muted); display: block; margin-top: 6px; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; margin: 12px 0; }
    .stat-card { background: var(--input-bg); padding: 12px; border-radius: 10px; text-align: center; border: 1px solid var(--border); }
    .stat-num { font-size: 22px; font-weight: bold; color: var(--primary); }
    .table-wrap { overflow-x: auto; margin-top: 10px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid var(--border); padding: 6px; text-align: right; }
  </style>
</head>
<body>

  <!-- شاشة تسجيل الدخول / إنشاء حساب -->
  <div id="authScreen" class="auth-container">
    <div class="logo-box">
      <div class="logo-icon">
        <img src="/METRO%20logo.jpg" alt="Metro Chat Pro Logo" />
      </div>
      <h2 style="margin:0; color:var(--primary)">Metro Chat Pro</h2>
      <div style="font-size:12px; color:var(--muted); margin-top:4px;">منظومة تشغيل وتواصل محطات مترو الأنفاق v3.0</div>
    </div>

    <div class="auth-tabs">
      <button id="tabLogin" class="active" onclick="switchAuthTab('login')">تسجيل الدخول</button>
      <button id="tabRegister" onclick="switchAuthTab('register')">حساب موظف جديد</button>
    </div>

    <div id="loginForm">
      <input id="loginUsername" type="text" placeholder="اسم المستخدم أو رقم الموبايل" />
      <input id="loginPassword" type="password" placeholder="كلمة المرور" />
      <button class="btn-primary" onclick="doLogin()">دخول</button>
      <button class="btn-link" onclick="openResetModal()">نسيت كلمة المرور؟</button>
    </div>

    <div id="registerForm" class="hidden">
      <input id="regName" type="text" placeholder="الاسم بالكامل" />
      <input id="regUsername" type="text" placeholder="اسم المستخدم (بالإنجليزية - غير مكرر)" />
      <input id="regPhone" type="tel" placeholder="رقم الموبايل المصري (مثال: 01012345678)" />
      <input id="regEmpId" type="text" placeholder="رقم الكارنيه الوظيفي أو الرقم القومي (لإثبات الهوية)" />
      <input id="regPassword" type="password" placeholder="كلمة المرور (4 أحرف فأكثر)" />
      <select id="regJobTitle">
        <optgroup label="التذاكر والشباك">
          <option value="cashier">صراف تذاكر</option>
          <option value="senior_cashier">صراف أول / سينيور</option>
          <option value="ticket_supervisor">رئيس صرافين / مشرف شباك</option>
        </optgroup>
        <optgroup label="إدارة المحطة والتشغيل">
          <option value="station_master">ناظر محطة</option>
          <option value="assistant_master">معاون ناظر محطة / ناوبجي</option>
          <option value="supervisor">سوبر فايزر تشغيل</option>
          <option value="driver">قائد قطار (سائق)</option>
          <option value="platform_controller">مراقب رصيف</option>
          <option value="ticket_inspector">محصل / مفتش تذاكر</option>
        </optgroup>
        <optgroup label="الصيانة والدعم الفني والاتصالات">
          <option value="it_support">دعم فني ماكينات (TVM / بوابات)</option>
          <option value="maintenance">مهندس / فني صيانة</option>
          <option value="signals_tech">فني إشارات واتصالات</option>
          <option value="electrical_tech">مهندس / فني كهرباء وطاقة</option>
        </optgroup>
        <optgroup label="الأمن والسلامة والخدمات">
          <option value="security">أمن المحطة</option>
          <option value="safety">سلامة وصحة مهنية / دفاع مدني</option>
          <option value="customer_service">خدمة عملاء واستعلامات</option>
          <option value="medical">إسعاف / طوارئ طبية</option>
        </optgroup>
        <optgroup label="الإدارة المركزية والتحكم">
          <option value="occ_controller">مراقب تحكم مركزي (OCC)</option>
          <option value="management">مدير محطة / إدارة عليا</option>
        </optgroup>
      </select>
      <select id="regStation"></select>

      <div class="id-upload-box">
        <div>🪪 <b>إثبات الهوية (لمنع انتحال الشخصية):</b> أرفق صورة كارنيه العمل أو البطاقة</div>
        <input id="regIdImage" type="file" accept="image/*" onchange="previewIdImage(event)" style="margin:6px 0 0 0; padding:6px;" />
        <img id="regIdPreview" class="id-preview hidden" alt="معاينة إثبات الهوية" />
        <div id="ocrStatus" style="margin-top:6px; font-weight:bold;"></div>
      </div>

      <input id="regCode" type="password" placeholder="كود التفعيل" />

      <button class="btn-primary" onclick="doDirectRegister()">إنشاء الحساب والدخول</button>
    </div>

    <div id="authError" class="error-msg"></div>
    <div id="authSuccess" class="success-msg"></div>
  </div>

  <!-- الواجهة الرئيسية بنظام واتساب ويب -->
  <div id="appShell" class="wa-wrapper hidden">

    <!-- القائمة الجانبية للمحطات -->
    <aside class="wa-sidebar">
      <div class="sidebar-header">
        <div class="sidebar-user">
          <div class="sidebar-avatar"><img src="/METRO%20logo.jpg" alt="Metro" /></div>
          <div>
            <div style="font-weight:bold; font-size:14px;">Metro Chat</div>
            <div style="font-size:11px; color:var(--primary);" id="userRoleLabel"></div>
          </div>
        </div>
        <div class="sidebar-actions">
          <button id="adminBtn" class="icon-btn info hidden" onclick="openAdminModal()" title="لوحة المشرف">⚙️</button>
          <button class="icon-btn" onclick="toggleTheme()" title="الوضع الليلي/النهاري">🌓</button>
          <button class="icon-btn" onclick="logout()" title="تسجيل الخروج">خروج</button>
        </div>
      </div>

      <div class="sidebar-search">
        <input id="stationSearch" type="text" placeholder="🔍 ابحث عن محطة..." oninput="renderStationsSidebar()" />
      </div>

      <div id="stationsSidebarList" class="stations-list"></div>
    </aside>

    <!-- منطقة الشات -->
    <main class="wa-chat">
      <div class="top-bar">
        <div class="brand">
          <button class="back-btn" onclick="closeMobileChat()">→</button>
          <div class="station-icon" id="activeStationIcon">م</div>
          <div>
            <div style="font-weight:bold; font-size:15px;" id="activeStationTitle">حلوان</div>
            <div style="font-size:11.5px; color:var(--primary);">🟢 متصل الآن: <span id="onlineCount">0</span> • محطتك: <span id="myHomeStationLabel"></span></div>
          </div>
        </div>
        <div class="top-actions">
          <button class="icon-btn hidden" id="broadcastBtn" style="background:var(--info); color:#0b141a; border:none;" onclick="sendBroadcast()">📢 إعلان عام</button>
        </div>
      </div>

      <div id="lineStatusTicker" class="status-ticker">
        <div class="line-pill line-normal">جاري تحميل حالة الخطوط...</div>
      </div>

      <div class="filters">
        <button class="chip active" onclick="setFilter('all', this)">الكل</button>
        <button class="chip" onclick="setFilter('emergency', this)">🚨 الطوارئ</button>
        <button class="chip" onclick="setFilter('today', this)">📅 اليوم</button>
        <button class="chip" onclick="setFilter('media', this)">📷 الصور</button>
        <input id="searchInput" class="chat-search" type="text" placeholder="🔍 بحث في الشات..." oninput="renderMessages()" />
      </div>

      <div id="messagesList" class="messages"></div>

      <div id="typingBar" class="typing-bar"></div>
      <div id="replyBar" class="reply-bar hidden">
        <span>رداً على <b id="replyToName"></b>: <span id="replyToPreview"></span></span>
        <button class="icon-btn" onclick="cancelReply()">✕</button>
      </div>

      <div class="quick-bar">
        <button class="quick-btn" onclick="sendQuickMsg('🛠️ محتاج دعم فني لماكينة التذاكر (TVM) / البوابات')">🛠️ عطل ماكينة / بوابة</button>
        <button class="quick-btn" onclick="sendQuickMsg('💵 مطلوب توفير فكة عاجل بالشباك')">💵 نقص فكة</button>
        <button class="quick-btn" onclick="openSupportModal()">🆘 محتاج دعم</button>
      </div>

      <div class="composer">
        <button class="danger" title="بلاغ عطل / طوارئ جاهز" onclick="openEmergencyModal()">🚨</button>
        <button title="إرفاق صورة" onclick="document.getElementById('imageInput').click()">📷</button>
        <input id="imageInput" type="file" accept="image/*" class="hidden" onchange="handleImageUpload(event)" />
        <button id="voiceBtn" title="تسجيل صوتي" onclick="toggleVoiceRecord()">🎤</button>
        <input id="msgInput" type="text" placeholder="اكتب رسالتك..." onkeydown="handleTypingKey(event)" />
        <button class="btn-primary" onclick="sendNormalMessage()">إرسال</button>
      </div>
    </main>
  </div>

  <!-- نافذة طلب دعم محدد لوظيفة -->
  <div id="supportModal" class="modal-backdrop hidden">
    <div class="modal small-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <h3 style="margin:0; color:var(--primary)">🆘 طلب دعم موجه</h3>
        <button class="icon-btn" onclick="closeSupportModal()">✕</button>
      </div>
      <label class="form-label">اختر الوظيفة المطلوب منها الدعم:</label>
      <select id="supportTargetJob"></select>
      <label class="form-label">تفاصيل إضافية (اختياري):</label>
      <input id="supportNote" type="text" placeholder="مثال: تعال عند شباك 2 أو رصيف 1..." />
      <button class="btn-primary" onclick="submitSupportRequest()">إرسال طلب الدعم فوراً</button>
    </div>
  </div>

  <!-- نافذة استعادة كلمة المرور (برقم الموبايل + رقم الكارنيه الوظيفي) -->
  <div id="resetModal" class="modal-backdrop hidden">
    <div class="modal small-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <h3 style="margin:0; color:var(--primary)">🔑 استعادة كلمة المرور</h3>
        <button class="icon-btn" onclick="closeResetModal()">✕</button>
      </div>
      <label class="form-label">رقم الموبايل المسجل</label>
      <input id="resetPhone" type="tel" placeholder="مثال: 01012345678" />
      <label class="form-label">رقم الكارنيه الوظيفي أو الرقم القومي</label>
      <input id="resetEmpId" type="text" placeholder="نفس الرقم المسجل عند إنشاء الحساب" />
      <label class="form-label">كلمة المرور الجديدة</label>
      <input id="resetNewPassword" type="password" placeholder="4 أحرف فأكثر" />
      <button class="btn-primary" onclick="doDirectReset()">تحقق وتغيير كلمة المرور</button>
      <div id="resetMsg" class="error-msg"></div>
    </div>
  </div>

  <!-- نافذة بلاغ عطل / طوارئ جاهز -->
  <div id="emergencyModal" class="modal-backdrop hidden">
    <div class="modal small-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <h3 style="margin:0; color:var(--danger)">🚨 إرسال بلاغ عطل / طوارئ</h3>
        <button class="icon-btn" onclick="closeEmergencyModal()">✕</button>
      </div>
      <label class="form-label">رقم القطار (اختياري)</label>
      <input id="emgTrain" type="text" placeholder="مثال: 104 أو M2-15" />
      <label class="form-label">الاتجاه / الرصيف</label>
      <select id="emgDirection">
        <option value="رصيف 1 (الذهاب)">رصيف 1 (الذهاب)</option>
        <option value="رصيف 2 (العودة)">رصيف 2 (العودة)</option>
        <option value="صالة التذاكر / البوابات">صالة التذاكر / البوابات</option>
        <option value="داخل النفق / المسار">داخل النفق / المسار</option>
        <option value="السلالم الكهربائية / المصعد">السلالم الكهربائية / المصعد</option>
      </select>
      <label class="form-label">نوع العطل أو الحالة</label>
      <select id="emgType">
        <option value="عطل فني بالقطار">عطل فني بالقطار</option>
        <option value="توقف مفاجئ / تأخير">توقف مفاجئ / تأخير</option>
        <option value="عطل بالأبواب">عطل بالأبواب</option>
        <option value="انقطاع تيار كهربائي">انقطاع تيار كهربائي</option>
        <option value="حالة طبية طارئة لراكب">حالة طبية طارئة لراكب</option>
        <option value="ازدحام شديد على الرصيف">ازدحام شديد على الرصيف</option>
        <option value="حالة أمنية / طوارئ أخرى">حالة أمنية / طوارئ أخرى</option>
      </select>
      <label class="form-label">تفاصيل إضافية</label>
      <textarea id="emgDetails" rows="2" placeholder="اكتب أي تفاصيل تساعد غرفة العمليات..."></textarea>
      <button class="btn-danger" onclick="submitEmergencyReport()">إرسال البلاغ الرسمي فوراً</button>
    </div>
  </div>

  <!-- نافذة تحديث حالة الخط -->
  <div id="lineStatusModal" class="modal-backdrop hidden">
    <div class="modal small-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <h3 style="margin:0; color:var(--info)">🚦 تحديث حالة <span id="lsLineName"></span></h3>
        <button class="icon-btn" onclick="closeLineStatusModal()">✕</button>
      </div>
      <input type="hidden" id="lsLineId" />
      <label class="form-label">حالة التشغيل</label>
      <select id="lsStatus">
        <option value="normal">🟢 يعمل بانتظام</option>
        <option value="slow">🟡 بطء / تهدئة</option>
        <option value="emergency">🔴 عطل طارئ</option>
      </select>
      <label class="form-label">ملاحظة قصيرة للـ Ticker</label>
      <input id="lsNote" type="text" maxlength="80" placeholder="مثال: تهدئة بين السادات والشهداء" />
      <button class="btn-primary" onclick="saveLineStatus()">حفظ وتعميم فوراً</button>
    </div>
  </div>

  <!-- نافذة لوحة تحكم المشرف -->
  <div id="adminModal" class="modal-backdrop hidden">
    <div class="modal">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h3 style="margin:0; color:var(--info)">⚙️ لوحة تحكم المشرف والأمان</h3>
        <button class="icon-btn" onclick="closeAdminModal()">إغلاق ✕</button>
      </div>
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-num" id="statUsers">0</div><div>إجمالي الموظفين</div></div>
        <div class="stat-card"><div class="stat-num" id="statToday">0</div><div>رسائل اليوم</div></div>
        <div class="stat-card"><div class="stat-num" id="statEmerg">0</div><div>بلاغات الطوارئ</div></div>
        <div class="stat-card"><div class="stat-num" id="statOnline">0</div><div>متصلون الآن</div></div>
      </div>
      <div style="display:flex; gap:8px; margin-bottom:10px;">
        <button class="icon-btn info" onclick="exportCSV()">📥 تصدير تقرير المحطة (CSV/Excel)</button>
        <button class="icon-btn" onclick="window.print()">🖨️ طباعة / PDF</button>
      </div>
      <h4>إدارة الموظفين والتحقق من الهوية</h4>
      <div class="table-wrap"><table id="usersTable"><thead><tr><th>الاسم</th><th>الموبايل</th><th>الوظيفة</th><th>المحطة</th><th>الحالة</th><th>إجراء</th></tr></thead><tbody></tbody></table></div>
      <h4 style="margin-top:16px;">سجل الأحداث الأمني (Audit Log)</h4>
      <div class="table-wrap"><table id="auditTable"><thead><tr><th>الحدث</th><th>المستخدم</th><th>التفاصيل</th><th>الوقت</th></tr></thead><tbody></tbody></table></div>
    </div>
  </div>

  <script src="/socket.io/socket.io.js"></script>
  <script>
    const JOB_TITLES = {
      cashier:             { label: 'صراف تذاكر', color: '#0288d1' },
      senior_cashier:      { label: 'صراف أول / سينيور', color: '#1565c0' },
      ticket_supervisor:   { label: 'رئيس صرافين', color: '#283593' },
      station_master:      { label: 'ناظر محطة', color: '#ef6c00' },
      assistant_master:    { label: 'معاون ناظر', color: '#fb8c00' },
      supervisor:          { label: 'سوبر فايزر', color: '#7b1fa2' },
      driver:              { label: 'قائد قطار', color: '#2e7d32' },
      platform_controller: { label: 'مراقب رصيف', color: '#00897b' },
      ticket_inspector:    { label: 'مفتش تذاكر', color: '#546e7a' },
      it_support:          { label: 'دعم فني', color: '#00acc1' },
      maintenance:         { label: 'صيانة', color: '#6d4c41' },
      signals_tech:        { label: 'إشارات واتصالات', color: '#c2185b' },
      electrical_tech:     { label: 'كهرباء وطاقة', color: '#f9a825' },
      security:            { label: 'أمن المحطة', color: '#37474f' },
      safety:              { label: 'سلامة وصحة مهنية', color: '#c62828' },
      customer_service:    { label: 'خدمة عملاء', color: '#d81b60' },
      medical:             { label: 'إسعاف / طوارئ', color: '#e53935' },
      occ_controller:      { label: 'تحكم مركزي OCC', color: '#4a148c' },
      management:          { label: 'إدارة عليا', color: '#ff8f00' }
    };

    const STATIONS = [
      {
        group: 'الخط الأول (حلوان - المرج الجديدة)',
        short: 'خ1',
        items: [
          'حلوان', 'عين حلوان', 'جامعة حلوان', 'وادي حوف', 'حدائق حلوان', 'المعصرة', 'طرة الأسمنت',
          'كوتسيكا', 'طرة البلد', 'ثكنات المعادي', 'المعادي', 'حدائق المعادي', 'دار السلام',
          'الزهراء', 'مار جرجس', 'الملك الصالح', 'السيدة زينب', 'سعد زغلول', 'السادات',
          'جمال عبد الناصر', 'أحمد عرابي', 'الشهداء', 'غمرة', 'الدمرداش', 'منشية الصدر',
          'كوبري القبة', 'حمامات القبة', 'سراي القبة', 'حدائق الزيتون', 'حلمية الزيتون',
          'المطرية', 'عين شمس', 'عزبة النخل', 'المرج', 'المرج الجديدة'
        ]
      },
      {
        group: 'الخط الثاني (شبرا الخيمة - المنيب)',
        short: 'خ2',
        items: [
          'شبرا الخيمة', 'كلية الزراعة', 'المظلات', 'الخلفاوي', 'سانت تريزا', 'روض الفرج',
          'مسرة', 'الشهداء', 'العتبة', 'محمد نجيب', 'السادات', 'الأوبرا', 'الدقي',
          'البحوث', 'جامعة القاهرة', 'فيصل', 'الجيزة', 'ضواحي الجيزة (أم المصريين)', 'ساقية مكي', 'المنيب'
        ]
      },
      {
        group: 'الخط الثالث (عدلي منصور - محور روض الفرج / جامعة القاهرة)',
        short: 'خ3',
        items: [
          'عدلي منصور', 'الهايكستب', 'عمر بن الخطاب', 'قباء', 'هشام بركات', 'النزهة',
          'نادي الشمس', 'ألف مسكن', 'ميدان هليوبوليس', 'هارون', 'الأهرام', 'كلية البنات',
          'الاستاد', 'أرض المعارض', 'العباسية', 'عبده باشا', 'الجيش', 'باب الشعرية',
          'العتبة', 'جمال عبد الناصر', 'ماسبيرو', 'صفاء حجازي (الزمالك)', 'الكيت كات',
          'السودان', 'إمبابة', 'البوهي', 'القومية العربية', 'الطريق الدائري', 'محور روض الفرج',
          'التوفيقية', 'وادي النيل', 'جامعة الدول العربية', 'بولاق الدكرور', 'جامعة القاهرة'
        ]
      }
    ];

    let token = localStorage.getItem('metro_token') || null;
    let currentUser = null;
    let currentStation = 'حلوان';
    let socket = null;
    let allMessages = [];
    let currentLineStatuses = [];
    let currentFilter = 'all';
    let replyTo = null;
    let typingTimeout = null;
    let mediaRecorder = null;
    let audioChunks = [];
    let isRecording = false;
    let regIdImageData = '';

    function previewIdImage(e) {
      const file = e.target.files[0];
      const prev = document.getElementById('regIdPreview');
      const ocrStatus = document.getElementById('ocrStatus');
      ocrStatus.textContent = '';
      if (!file) { regIdImageData = ''; prev.classList.add('hidden'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        regIdImageData = reader.result;
        prev.src = regIdImageData;
        prev.classList.remove('hidden');
      };
      reader.readAsDataURL(file);
    }

    function populateRegStations() {
      const sel = document.getElementById('regStation');
      sel.innerHTML = '';
      STATIONS.forEach(g => {
        const og = document.createElement('optgroup');
        og.label = g.group;
        g.items.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s;
          opt.textContent = s;
          og.appendChild(opt);
        });
        sel.appendChild(og);
      });
    }
    populateRegStations();

    function renderStationsSidebar() {
      const q = (document.getElementById('stationSearch')?.value || '').trim().toLowerCase();
      const box = document.getElementById('stationsSidebarList');
      if (!box) return;
      box.innerHTML = '';
      STATIONS.forEach(g => {
        const filtered = g.items.filter(s => s.toLowerCase().includes(q));
        if (filtered.length === 0) return;
        const header = document.createElement('div');
        header.className = 'station-group-title';
        header.textContent = g.group;
        box.appendChild(header);
        filtered.forEach(s => {
          const item = document.createElement('div');
          item.className = 'station-item' + (s === currentStation ? ' active' : '');
          item.onclick = () => selectStation(s);
          const isHome = currentUser && s === currentUser.homeStation;
          item.innerHTML = `
            <div class="station-icon">${g.short}</div>
            <div class="station-info">
              <div class="station-name">${s} ${isHome ? '⭐' : ''}</div>
              <div class="station-sub">${isHome ? 'محطتك الأساسية' : 'اضغط للدخول إلى الغرفة'}</div>
            </div>
          `;
          box.appendChild(item);
        });
      });
    }

    function selectStation(station) {
      currentStation = station;
      document.getElementById('activeStationTitle').textContent = station;
      document.getElementById('activeStationIcon').textContent = station.charAt(0);
      document.getElementById('appShell').classList.add('chat-open');
      renderStationsSidebar();
      if (socket) socket.emit('join_station', { station: currentStation });
    }

    function closeMobileChat() {
      document.getElementById('appShell').classList.remove('chat-open');
    }

    function playBeep(isEmergency = false) {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = isEmergency ? 'sawtooth' : 'sine';
        osc.frequency.value = isEmergency ? 880 : 520;
        gain.gain.value = 0.08;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        setTimeout(() => { osc.stop(); ctx.close(); }, isEmergency ? 450 : 180);
      } catch (e) {}
    }

    function switchAuthTab(tab) {
      document.getElementById('tabLogin').classList.toggle('active', tab === 'login');
      document.getElementById('tabRegister').classList.toggle('active', tab === 'register');
      document.getElementById('loginForm').classList.toggle('hidden', tab !== 'login');
      document.getElementById('registerForm').classList.toggle('hidden', tab !== 'register');
      document.getElementById('authError').textContent = '';
      document.getElementById('authSuccess').textContent = '';
    }

    async function doLogin() {
      const username = document.getElementById('loginUsername').value.trim();
      const password = document.getElementById('loginPassword').value;
      const res = await fetch('/api/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) return document.getElementById('authError').textContent = data.error;
      token = data.token;
      localStorage.setItem('metro_token', token);
      initApp(data.user);
    }

    // دالة لتحويل الأرقام العربية الهندية إلى أرقام إنجليزية
    function normalizeArabicNumbers(str) {
      return (str || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    }

    // دالة لتنظيف النص العربي لتسهيل المطابقة (توحيد الألف والياء والتاء المربوطة)
    function normalizeArabicText(str) {
      return normalizeArabicNumbers(str)
        .replace(/[إأآا]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/[^\u0600-\u06FFa-zA-Z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
    }

    async function doDirectRegister() {
      const errEl = document.getElementById('authError');
      const okEl = document.getElementById('authSuccess');
      const ocrStatus = document.getElementById('ocrStatus');
      errEl.textContent = '';
      okEl.textContent = '';

      const body = {
        name: document.getElementById('regName').value.trim(),
        username: document.getElementById('regUsername').value.trim(),
        phone: document.getElementById('regPhone').value.trim(),
        employeeId: document.getElementById('regEmpId').value.trim(),
        idImage: regIdImageData,
        jobTitle: document.getElementById('regJobTitle').value,
        password: document.getElementById('regPassword').value,
        homeStation: document.getElementById('regStation').value,
        accessCode: document.getElementById('regCode').value.trim()
      };

      if (!body.name || !body.username || !body.phone || !body.employeeId || !body.password || !body.accessCode) {
        return errEl.textContent = 'يرجى ملء جميع الحقول بما فيها رقم الكارنيه الوظيفي/القومي';
      }
      if (!body.idImage) {
        return errEl.textContent = 'يرجى إرفاق صورة كارنيه العمل أو البطاقة لإثبات الهوية';
      }

      // ========== فحص ومطابقة الصورة تلقائياً بـ Tesseract.js ==========
      ocrStatus.style.color = '#53bdeb';
      ocrStatus.textContent = '⏳ جاري قراءة ومطابقة بيانات الكارنيه/البطاقة... انتظر ثواني';

      try {
        const result = await Tesseract.recognize(body.idImage, 'ara+eng');
        const rawText = result.data.text || '';
        const cleanOcr = normalizeArabicText(rawText);
        const ocrDigitsOnly = normalizeArabicNumbers(rawText).replace(/\D/g, '');
        const targetIdDigits = normalizeArabicNumbers(body.employeeId).replace(/\D/g, '');

        // 1) التحقق من رقم الكارنيه أو الرقم القومي
        const isIdMatch = targetIdDigits.length >= 4 && ocrDigitsOnly.includes(targetIdDigits);

        // 2) التحقق من الاسم (نشوف كام كلمة من الاسم المكتوب موجودة في الصورة)
        const nameParts = normalizeArabicText(body.name).split(' ').filter(w => w.length >= 2);
        let matchedNameWords = 0;
        nameParts.forEach(part => {
          if (cleanOcr.includes(part)) matchedNameWords++;
        });
        const isNameMatch = nameParts.length > 0 && matchedNameWords >= 1;

        if (!isIdMatch) {
          ocrStatus.style.color = '#ff5252';
          ocrStatus.textContent = '❌ رقم الكارنيه/البطاقة غير ظاهر أو غير مطابق للصورة. برجاء رفع صورة أوضح.';
          return errEl.textContent = 'فشل التحقق: تأكد أن رقم الكارنيه/الرقم القومي في الصورة مطابق للرقم الذي كتبته.';
        }

        if (!isNameMatch) {
          ocrStatus.style.color = '#fb8c00';
          ocrStatus.textContent = '⚠️ تم مطابقة الرقم، لكن الاسم غير واضح في الصورة.';
          return errEl.textContent = 'فشل التحقق: الاسم المكتوب غير مطابق أو غير واضح في الصورة. برجاء تصوير الكارنيه بإضاءة جيدة.';
        }

        ocrStatus.style.color = '#00a884';
        ocrStatus.textContent = '✅ تم التحقق بنجاح! الصورة مطابقة للاسم ورقم الكارنيه.';
      } catch (e) {
        console.error('OCR Error:', e);
        ocrStatus.style.color = '#ff5252';
        ocrStatus.textContent = '❌ حدث خطأ أثناء قراءة الصورة.';
        return errEl.textContent = 'تعذر فحص الصورة، تأكد من اتصالك بالإنترنت وجرب صورة أوضح.';
      }

      // ========== إرسال البيانات للسيرفر بعد نجاح المطابقة ==========
      const res = await fetch('/api/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) return errEl.textContent = data.error;
      token = data.token;
      localStorage.setItem('metro_token', token);
      initApp(data.user);
    }

    function openResetModal() {
      document.getElementById('resetMsg').textContent = '';
      document.getElementById('resetModal').classList.remove('hidden');
    }
    function closeResetModal() { document.getElementById('resetModal').classList.add('hidden'); }

    async function doDirectReset() {
      const phone = document.getElementById('resetPhone').value.trim();
      const employeeId = document.getElementById('resetEmpId').value.trim();
      const newPassword = document.getElementById('resetNewPassword').value;
      const msgEl = document.getElementById('resetMsg');
      msgEl.className = 'error-msg';
      if (!phone || !employeeId || !newPassword) {
        return msgEl.textContent = 'أدخل رقم الموبايل ورقم الكارنيه الوظيفي وكلمة المرور الجديدة';
      }
      if (newPassword.length < 4) {
        return msgEl.textContent = 'كلمة المرور يجب أن تكون 4 أحرف على الأقل';
      }
      const res = await fetch('/api/reset-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, employeeId, newPassword })
      });
      const data = await res.json();
      if (!res.ok) return msgEl.textContent = data.error;
      msgEl.className = 'success-msg';
      msgEl.textContent = data.message || 'تم تغيير كلمة المرور بنجاح';
      setTimeout(() => closeResetModal(), 1500);
    }

    function logout() { localStorage.removeItem('metro_token'); location.reload(); }
    function toggleTheme() { document.body.classList.toggle('light-mode'); }

    async function checkSession() {
      if (!token) return;
      const res = await fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) { localStorage.removeItem('metro_token'); token = null; return; }
      const data = await res.json();
      initApp(data.user);
    }

    function renderLineStatuses(rows) {
      currentLineStatuses = rows || [];
      const box = document.getElementById('lineStatusTicker');
      const isAdmin = currentUser && currentUser.role === 'admin';
      const labels = { normal: 'بانتظام', slow: 'بطء', emergency: 'عطل' };
      box.innerHTML = currentLineStatuses.map(l => `
        <div class="line-pill line-${l.status} ${isAdmin ? 'admin-clickable' : ''}"
             title="${l.note || labels[l.status]} (${l.updatedAt || ''})${isAdmin ? ' - اضغط للتعديل' : ''}"
             ${isAdmin ? `onclick="openLineStatusModal(${l.lineId})"` : ''}>
          <span class="line-pill-text"><b>${l.lineName}:</b> ${l.note || labels[l.status]}</span>
          <span class="line-dot"></span>
        </div>
      `).join('');
    }

    function openLineStatusModal(lineId) {
      const line = currentLineStatuses.find(x => x.lineId === lineId);
      if (!line) return;
      document.getElementById('lsLineId').value = line.lineId;
      document.getElementById('lsLineName').textContent = line.lineName;
      document.getElementById('lsStatus').value = line.status;
      document.getElementById('lsNote').value = line.note || '';
      document.getElementById('lineStatusModal').classList.remove('hidden');
    }
    function closeLineStatusModal() { document.getElementById('lineStatusModal').classList.add('hidden'); }
    function saveLineStatus() {
      if (!socket) return;
      const lineId = Number(document.getElementById('lsLineId').value);
      const status = document.getElementById('lsStatus').value;
      const note = document.getElementById('lsNote').value.trim();
      socket.emit('update_line_status', { lineId, status, note });
      closeLineStatusModal();
    }

    function initApp(user) {
      currentUser = user;
      currentStation = user.homeStation;
      const job = JOB_TITLES[user.jobTitle] || JOB_TITLES.cashier;
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('appShell').classList.remove('hidden');
      document.getElementById('myHomeStationLabel').textContent = user.homeStation;
      document.getElementById('activeStationTitle').textContent = user.homeStation;
      document.getElementById('activeStationIcon').textContent = user.homeStation.charAt(0);
      document.getElementById('userRoleLabel').textContent = user.role === 'admin' ? `مشرف • ${job.label}` : job.label;
      document.getElementById('adminBtn').classList.toggle('hidden', user.role !== 'admin');
      document.getElementById('broadcastBtn').classList.toggle('hidden', user.role !== 'admin');
      renderStationsSidebar();

      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }

      socket = io({ auth: { token } });
      socket.on('connect', () => {
        socket.emit('join_station', { station: currentStation });
      });
      socket.on('line_statuses', (rows) => renderLineStatuses(rows));
      socket.on('load_messages', (msgs) => { allMessages = msgs; renderMessages(); scrollToBottom(); });
      socket.on('new_message', (msg) => {
        if (msg.station === currentStation || msg.type === 'emergency' || msg.type === 'broadcast') {
          allMessages.push(msg);
          renderMessages();
          scrollToBottom();
        }
        const isMyMsg = msg.username === currentUser.username;
        const isRelevant = (msg.station === currentUser.homeStation) || msg.type === 'emergency' || msg.type === 'broadcast';
        if (!isMyMsg && isRelevant) {
          playBeep(msg.type === 'emergency');
          if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
            new Notification(msg.type === 'emergency' ? `🚨 طوارئ - ${msg.station}` : `Metro Chat (${msg.station})`, { body: msg.senderName + ': ' + msg.text });
          }
        }
      });
      socket.on('message_deleted', ({ messageId }) => {
        allMessages = allMessages.filter(m => m.id !== messageId);
        renderMessages();
      });
      socket.on('alert_status_updated', ({ messageId, status }) => {
        const m = allMessages.find(x => x.id === messageId);
        if (m) { m.status = status; renderMessages(); }
      });
      socket.on('online_users', ({ count }) => {
        document.getElementById('onlineCount').textContent = count;
      });
      socket.on('user_typing', ({ name, isTyping }) => {
        document.getElementById('typingBar').textContent = isTyping ? `${name} يكتب الآن...` : '';
      });
      socket.on('error_notice', (txt) => alert(txt));
    }

    function setFilter(f, btn) {
      currentFilter = f;
      document.querySelectorAll('.filters .chip').forEach(c => c.classList.remove('active'));
      if (btn) btn.classList.add('active');
      renderMessages();
    }

    function renderMessages() {
      const q = document.getElementById('searchInput').value.trim().toLowerCase();
      const todayISO = new Date().toISOString().split('T')[0];
      const box = document.getElementById('messagesList');
      box.innerHTML = '';

      allMessages.forEach(m => {
        if (currentFilter === 'emergency' && m.type !== 'emergency') return;
        if (currentFilter === 'today' && m.dateISO !== todayISO) return;
        if (currentFilter === 'media' && m.mediaType !== 'image') return;
        if (q && !(m.text || '').toLowerCase().includes(q) && !(m.senderName || '').toLowerCase().includes(q)) return;

        const div = document.createElement('div');
        div.className = 'msg' + (m.username === currentUser.username ? ' me' : '') + (m.type === 'emergency' ? ' emergency' : '') + (m.type === 'broadcast' ? ' broadcast' : '');

        const statusLabels = { pending: 'قيد الانتظار', in_progress: 'جاري الحل', resolved: 'تم الحل' };
        let statusHtml = '';
        if (m.type === 'emergency') {
          statusHtml = `<span class="status-tag status-${m.status}">${statusLabels[m.status] || 'طوارئ'}</span>`;
          if (currentUser.role === 'admin') {
            statusHtml += ` <select style="width:auto; padding:2px; font-size:11px; margin:0;" onchange="updateStatus(${m.id}, this.value)">
              <option value="pending" ${m.status==='pending'?'selected':''}>انتظار</option>
              <option value="in_progress" ${m.status==='in_progress'?'selected':''}>جاري الحل</option>
              <option value="resolved" ${m.status==='resolved'?'selected':''}>تم الحل</option>
            </select>`;
          }
        }

        const jobInfo = JOB_TITLES[m.senderJobTitle] || JOB_TITLES.cashier;
        const jobBadge = `<span class="job-badge" style="background:${jobInfo.color}">${jobInfo.label}</span>`;
        const adminBadge = m.senderRole === 'admin' ? '<span class="role-badge" style="background:#1e88e5">مشرف</span>' : '';
        const mediaHtml = m.mediaType === 'image' ? `<div class="msg-media"><img src="${m.mediaData}" onclick="window.open('${m.mediaData}')" /></div>`
          : m.mediaType === 'audio' ? `<div class="msg-media"><audio controls src="${m.mediaData}"></audio></div>` : '';
        const replyHtml = m.replyToSender ? `<div class="reply-quote"><b>${m.replyToSender}:</b> ${m.replyToText || 'وسائط'}</div>` : '';
        const canDelete = (m.username === currentUser.username || currentUser.role === 'admin');

        div.innerHTML = `
          <div class="msg-head">
            <span><span class="sender-name">${m.senderName}</span>${adminBadge}${jobBadge} • ${m.station}</span>
            <span>${m.type === 'emergency' ? '🚨 طوارئ' : m.type === 'broadcast' ? '📢 إعلان عام' : ''}</span>
          </div>
          ${replyHtml}
          <div class="msg-text">${m.text || ''}</div>
          ${mediaHtml}
          <div class="msg-footer">
            <span>${m.timestamp} ${statusHtml}</span>
            <span class="msg-actions">
              <button onclick='startReply(${m.id}, ${JSON.stringify(m.senderName)}, ${JSON.stringify(m.text || '')})'>رد</button>
              ${canDelete ? `<button onclick="deleteMsg(${m.id})">مسح</button>` : ''}
            </span>
          </div>
        `;
        box.appendChild(div);
      });
    }

    function scrollToBottom() {
      const box = document.getElementById('messagesList');
      box.scrollTop = box.scrollHeight;
    }

    function startReply(id, sender, text) {
      replyTo = { id, sender, text };
      document.getElementById('replyBar').classList.remove('hidden');
      document.getElementById('replyToName').textContent = sender;
      document.getElementById('replyToPreview').textContent = (text || 'وسائط').slice(0, 40);
    }
    function cancelReply() {
      replyTo = null;
      document.getElementById('replyBar').classList.add('hidden');
    }

    function sendPayload(payload) {
      if (!socket) return;
      socket.emit('send_message', {
        station: currentStation,
        ...payload,
        replyToId: replyTo ? replyTo.id : null,
        replyToSender: replyTo ? replyTo.sender : null,
        replyToText: replyTo ? replyTo.text : null
      });
      cancelReply();
    }

    function sendNormalMessage() {
      const input = document.getElementById('msgInput');
      const text = input.value.trim();
      if (!text) return;
      sendPayload({ text, type: 'normal' });
      input.value = '';
      socket.emit('typing', { station: currentStation, isTyping: false });
    }

    function sendQuickMsg(text) { sendPayload({ text, type: 'normal' }); }

    function openSupportModal() {
      const sel = document.getElementById('supportTargetJob');
      if (sel.options.length === 0) {
        Object.entries(JOB_TITLES).forEach(([key, info]) => {
          const opt = document.createElement('option');
          opt.value = key;
          opt.textContent = info.label;
          sel.appendChild(opt);
        });
      }
      document.getElementById('supportNote').value = '';
      document.getElementById('supportModal').classList.remove('hidden');
    }
    function closeSupportModal() {
      document.getElementById('supportModal').classList.add('hidden');
    }
    function submitSupportRequest() {
      const jobKey = document.getElementById('supportTargetJob').value;
      const jobLabel = (JOB_TITLES[jobKey] && JOB_TITLES[jobKey].label) || jobKey;
      const note = document.getElementById('supportNote').value.trim();
      let msg = `🆘 طلب دعم عاجل — مطلوب: @${jobLabel} في المحطة حالاً`;
      if (note) msg += `\n📝 التفاصيل: ${note}`;
      sendPayload({ text: msg, type: 'normal' });
      closeSupportModal();
    }

    function openEmergencyModal() {
      document.getElementById('emgTrain').value = '';
      document.getElementById('emgDetails').value = '';
      document.getElementById('emergencyModal').classList.remove('hidden');
    }
    function closeEmergencyModal() { document.getElementById('emergencyModal').classList.add('hidden'); }
    function submitEmergencyReport() {
      const train = document.getElementById('emgTrain').value.trim();
      const dir = document.getElementById('emgDirection').value;
      const type = document.getElementById('emgType').value;
      const details = document.getElementById('emgDetails').value.trim();
      let report = `📋 بلاغ رسمي — ${type}\n📍 الموقع: ${dir}`;
      if (train) report += `\n🚆 القطار: ${train}`;
      if (details) report += `\n📝 التفاصيل: ${details}`;
      sendPayload({ text: report, type: 'emergency' });
      closeEmergencyModal();
    }

    function sendBroadcast() {
      const text = prompt('اكتب الإعلان العام لجميع المحطات:');
      if (!text || !text.trim()) return;
      sendPayload({ text: text.trim(), type: 'broadcast' });
    }

    function handleTypingKey(e) {
      if (e.key === 'Enter') return sendNormalMessage();
      socket.emit('typing', { station: currentStation, isTyping: true });
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => socket.emit('typing', { station: currentStation, isTyping: false }), 1500);
    }

    function deleteMsg(id) {
      if (confirm('مسح هذه الرسالة؟')) socket.emit('delete_message', { messageId: id });
    }
    function updateStatus(id, status) {
      socket.emit('update_alert_status', { messageId: id, status });
    }

    function handleImageUpload(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => sendPayload({ text: '📷 صورة مرفقة', mediaType: 'image', mediaData: reader.result, type: 'normal' });
      reader.readAsDataURL(file);
      e.target.value = '';
    }

    async function toggleVoiceRecord() {
      const btn = document.getElementById('voiceBtn');
      if (!isRecording) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaRecorder = new MediaRecorder(stream);
          audioChunks = [];
          mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
          mediaRecorder.onstop = () => {
            const blob = new Blob(audioChunks, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.onload = () => sendPayload({ text: '🎤 رسالة صوتية', mediaType: 'audio', mediaData: reader.result, type: 'normal' });
            reader.readAsDataURL(blob);
            stream.getTracks().forEach(t => t.stop());
          };
          mediaRecorder.start();
          isRecording = true;
          btn.textContent = '⏹️';
        } catch (e) {
          alert('لم يتم السماح باستخدام الميكروفون');
        }
      } else {
        mediaRecorder.stop();
        isRecording = false;
        btn.textContent = '🎤';
      }
    }

    async function openAdminModal() {
      document.getElementById('adminModal').classList.remove('hidden');
      const headers = { Authorization: `Bearer ${token}` };
      const [sRes, uRes, aRes] = await Promise.all([
        fetch('/api/admin/stats', { headers }),
        fetch('/api/admin/users', { headers }),
        fetch('/api/admin/audit', { headers })
      ]);
      const stats = await sRes.json();
      document.getElementById('statUsers').textContent = stats.totalUsers || 0;
      document.getElementById('statToday').textContent = stats.todayMsgs || 0;
      document.getElementById('statEmerg').textContent = stats.emergencies || 0;
      document.getElementById('statOnline').textContent = stats.onlineTotal || 0;

      const uData = await uRes.json();
      document.querySelector('#usersTable tbody').innerHTML = (uData.users || []).map(u => {
        const job = JOB_TITLES[u.jobTitle] || { label: u.jobTitle || '-' };
        return `
        <tr>
          <td>${u.name}</td><td>${u.phone || '-'}</td><td>${job.label}</td><td>${u.homeStation}</td>
          <td>${u.isActive ? 'نشط' : 'موقوف'}</td>
          <td><button class="icon-btn" onclick="toggleUser(${u.id}, ${u.isActive ? 0 : 1})">${u.isActive ? 'إيقاف' : 'تفعيل'}</button></td>
        </tr>`;
      }).join('');

      const aData = await aRes.json();
      document.querySelector('#auditTable tbody').innerHTML = (aData.logs || []).map(l => `
        <tr><td>${l.action}</td><td>${l.actor}</td><td>${l.details}</td><td>${l.timestamp}</td></tr>`).join('');
    }
    function closeAdminModal() { document.getElementById('adminModal').classList.add('hidden'); }
    async function toggleUser(userId, isActive) {
      await fetch('/api/admin/toggle-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ userId, isActive })
      });
      openAdminModal();
    }
    async function exportCSV() {
      const res = await fetch(`/api/admin/export-csv?station=${encodeURIComponent(currentStation)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `metro-report-${currentStation}.csv`; a.click();
    }

    checkSession();
  </script>
</body>
</html>
