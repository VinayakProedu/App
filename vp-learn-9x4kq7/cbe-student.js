<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="permissions-policy" content="camera=(), microphone=(), geolocation=()">
<link rel="manifest" href="./manifest.json">
<meta name="theme-color" content="#650B0D">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="ProEdu">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">

<title>Student Portal | Vinayak ProEdu</title>
<link rel="icon" type="image/png" href="https://pasteimg.com/images/2026/03/31/WhatsApp-Image-2026-03-19-at-6.49.19-PM.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
<script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-auth-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-storage-compat.js"></script>
<style>
:root{--navy:#660708;--blue:#A4161A;--gold:#E5383B;--gold-lt:#F06467;--ink:#161A1D;--muted:#6B7280;--smoke:#F5F3F4;--white:#FFFFFF;--r-sm:10px;--r-md:16px;--r-lg:24px;}
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box;}
html{scroll-behavior:smooth;font-size:16px;}
body{font-family:'DM Sans',sans-serif;color:var(--ink);background:#f5f7fb;line-height:1.65;overflow-x:hidden;}
img{max-width:100%;display:block;} a{text-decoration:none;color:inherit;}
h1,h2,h3{font-family:'Playfair Display',serif;line-height:1.2;}

/* Login */
.login-screen{position:fixed;inset:0;z-index:9999;background:linear-gradient(135deg,var(--navy) 0%,var(--blue) 100%);display:flex;align-items:center;justify-content:center;padding:20px;}
.login-card{width:min(420px,92vw);background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:var(--r-lg);padding:clamp(32px,6vw,48px);backdrop-filter:blur(20px);box-shadow:0 40px 100px rgba(0,0,0,0.4);color:#fff;}
.login-brand{display:flex;align-items:center;gap:12px;margin-bottom:22px;}
.login-brand img{width:48px;height:48px;border-radius:50%;border:2px solid var(--gold);object-fit:cover;}
.login-brand h2{font-family:'Playfair Display',serif;font-size:1.25rem;}
.login-brand p{font-size:0.72rem;letter-spacing:1.4px;text-transform:uppercase;color:var(--gold-lt);}
.portal-field{display:flex;flex-direction:column;gap:6px;margin-bottom:14px;}
.portal-field label{font-size:0.74rem;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,0.65);}
.portal-field input{width:100%;padding:13px 14px;border-radius:12px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.09);color:#fff;font-size:0.95em;font-family:'DM Sans',sans-serif;transition:all 0.25s;}
.portal-field input::placeholder{color:rgba(255,255,255,0.32);}
.portal-field input:focus{outline:none;border-color:rgba(201,146,42,0.6);background:rgba(255,255,255,0.13);box-shadow:0 0 0 3px rgba(201,146,42,0.15);}
.primary-btn,.secondary-btn,.ghost-btn{border:none;border-radius:12px;padding:12px 16px;font-weight:800;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all 0.2s;}
.primary-btn{background:linear-gradient(135deg,var(--gold),var(--gold-lt));color:var(--navy);}
.secondary-btn{background:linear-gradient(135deg,#660708,#A4161A);color:#fff;}
.ghost-btn{background:#FDF0F0;color:#A4161A;border:1px solid #E8DCDD;}
.primary-btn:hover,.secondary-btn:hover,.ghost-btn:hover{transform:translateY(-1px);}
.login-toggle{text-align:center;margin-top:14px;font-size:0.88rem;color:rgba(255,255,255,0.6);}
.login-toggle a{color:var(--gold-lt);font-weight:700;cursor:pointer;}
.portal-status{font-size:0.92rem;margin-top:12px;min-height:22px;font-weight:700;}
.portal-status.error{color:#ffb4b4;}
.portal-status.ok{color:#a7f3d0;}

/* App */
.student-app{position:fixed;top:0;left:0;width:100%;height:100%;background:#f5f7fb;display:none;z-index:9999;}
.student-app.show{display:flex;}
.app-shell{display:flex;width:100%;height:100%;}
.app-sidebar{width:260px;background:var(--navy);color:#fff;padding:18px;overflow:auto;flex-shrink:0;}
.app-brand{display:flex;align-items:center;gap:10px;margin-bottom:14px;}
.app-brand img{width:40px;height:40px;border-radius:50%;border:2px solid #E5383B;object-fit:cover;}
.app-brand h3{font-family:'Playfair Display',serif;font-size:1.02rem;margin:0}
.app-brand p{font-size:.72rem;letter-spacing:1.4px;text-transform:uppercase;color:rgba(232,170,72,.8)}
.app-menu{display:grid;gap:8px;margin-top:10px}
.app-menu button{width:100%;border:none;background:#A4161A;color:#fff;padding:12px 14px;border-radius:10px;cursor:pointer;text-align:left;font-weight:700;font-family:'DM Sans',sans-serif;}
.app-menu button:hover,.app-menu button.active{background:#E5383B;color:#111}
.portal-collapse-btn{width:100%;margin:0 0 14px;padding:10px 12px;border:1px solid rgba(255,255,255,.22);border-radius:10px;background:rgba(255,255,255,.08);color:#fff;cursor:pointer;font:inherit;font-weight:700;text-align:left;transition:.2s}
.portal-collapse-btn:hover{background:rgba(255,255,255,.16)}
.app-main{flex:1;overflow:auto;padding:20px}
.app-topbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.app-title{font-family:'Playfair Display',serif;color:#660708;font-size:1.5rem;margin:0}
.app-sub{color:#6b7280;font-size:.88rem}
.app-card{background:#fff;border:1px solid rgba(201,146,42,.12);border-radius:20px;padding:18px;box-shadow:0 4px 18px rgba(13,27,64,.06);margin-bottom:16px}
.app-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.app-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.metric{background:linear-gradient(135deg,#660708,#A4161A);color:#fff;border-radius:16px;padding:16px}
.metric .n{font-family:'Playfair Display',serif;font-size:2rem;font-weight:800}
.metric .l{font-size:.75rem;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,.6)}
.mini-list{display:grid;gap:10px}
.mini-item{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:12px}
.chip{display:inline-flex;align-items:center;gap:6px;background:#FDF0F0;color:#A4161A;border-radius:999px;padding:6px 10px;font-size:.75rem;font-weight:700;margin:4px 6px 0 0}
.empty-box{padding:14px;border:1px dashed #d9e2ef;border-radius:14px;background:#fbfdff;color:#5d6e83}
.subject-title{font-family:'Playfair Display',serif;font-size:1.05rem;color:#660708;margin:4px 0 10px}
.btn-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.hidden{display:none !important}
.portal-reopen{display:none;position:fixed;left:16px;bottom:16px;z-index:10005;border:0;border-radius:999px;padding:11px 16px;background:linear-gradient(135deg,var(--gold),var(--gold-lt));color:var(--navy);font:inherit;font-weight:800;box-shadow:0 8px 25px rgba(102,7,8,.3);cursor:pointer}
.portal-reopen.portal-visible{display:block}
.back-btn{display:inline-flex;align-items:center;gap:6px;background:#f1f5f9;color:#660708;border:none;border-radius:10px;padding:10px 16px;font-weight:700;cursor:pointer;margin-bottom:14px;transition:all .2s;font-family:'DM Sans',sans-serif;}
.back-btn:hover{background:#e2e8f0}

/* Course Grid */
.course-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px}
.course-card{background:#fff;border-radius:18px;overflow:hidden;border:1px solid rgba(13,27,64,.08);box-shadow:0 4px 18px rgba(13,27,64,.06);cursor:pointer;transition:transform .25s,box-shadow .25s}
.course-card:hover{transform:translateY(-5px);box-shadow:0 16px 40px rgba(13,27,64,.12)}
.course-thumb{width:100%;height:160px;background:linear-gradient(135deg,#A4161A,#8F1114);display:flex;align-items:center;justify-content:center;color:#fff;font-family:'Playfair Display',serif;font-size:1.3rem;position:relative;overflow:hidden}
.course-thumb .badge{position:absolute;top:10px;left:10px;background:linear-gradient(120deg,#660708,#A4161A);color:#fff;font-size:.72rem;font-weight:800;padding:5px 12px;border-radius:20px;text-transform:uppercase;letter-spacing:.5px}
.course-info{padding:18px}
.course-info h4{font-family:'Playfair Display',serif;color:#660708;margin:0 0 6px;font-size:1.08rem}
.course-info p{color:#6B7280;font-size:.88rem;margin:0 0 12px;line-height:1.5}
.course-meta{display:flex;justify-content:space-between;align-items:center;font-size:.82rem;color:#6B7280}

/* Course Hub */
.course-hub-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;margin-top:20px;}
.hub-option-card{background:#fff;border:1px solid rgba(201,146,42,.12);border-radius:20px;padding:28px 20px;text-align:center;cursor:pointer;transition:all .25s;box-shadow:0 4px 18px rgba(13,27,64,.06);}
.hub-option-card:hover{transform:translateY(-5px);box-shadow:0 16px 40px rgba(13,27,64,.12);border-color:rgba(201,146,42,.35);}
.hub-option-card .icon{font-size:2.5rem;margin-bottom:12px;}
.hub-option-card h4{font-family:'Playfair Display',serif;color:#660708;margin:0 0 6px;font-size:1.15rem;}
.hub-option-card p{color:#6b7280;font-size:.85rem;margin:0;}

/* Lecture Player */
.lecture-player{display:flex;height:calc(100vh - 180px);gap:0;background:#fff;border-radius:20px;overflow:hidden;border:1px solid rgba(13,27,64,.1);box-shadow:0 8px 30px rgba(13,27,64,.08)}
.player-main{flex:1;display:flex;flex-direction:column;background:#000;min-width:0}
.player-video{flex:1;display:flex;align-items:center;justify-content:center;position:relative;min-height:0}
.player-video iframe,.player-video video{width:100%;height:100%;border:none}
.player-info{background:#fff;padding:20px 24px;border-top:1px solid #e5e7eb}
.player-info h3{margin:0 0 6px;color:#660708;font-family:'Playfair Display',serif;font-size:1.15rem}
.player-info p{color:#6b7280;margin:0;font-size:.9rem}
.syllabus-sidebar{width:380px;background:#fff;border-left:1px solid #e5e7eb;display:flex;flex-direction:column;flex-shrink:0}
.syllabus-header{padding:20px;border-bottom:1px solid #e5e7eb}
.syllabus-header h3{margin:0 0 12px;color:#660708;font-family:'Playfair Display',serif;font-size:1.1rem}
.progress-bar-wrap{background:#e5e7eb;height:6px;border-radius:3px;overflow:hidden;margin-bottom:8px}
.progress-bar-fill{background:linear-gradient(90deg,#E5383B,#F06467);height:100%;border-radius:3px;transition:width .4s ease}
.syllabus-body{flex:1;overflow:auto;padding:12px}
.syllabus-section{margin-bottom:10px;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden}
.syllabus-section summary{list-style:none;cursor:pointer;padding:14px 16px;background:#f8fafc;font-weight:700;color:#660708;display:flex;justify-content:space-between;align-items:center;font-size:.92rem}
.syllabus-section summary::-webkit-details-marker{display:none}
.syllabus-section summary .sec-icon{font-size:.8rem;color:#6b7280}
.syllabus-section[open] summary{background:#660708;color:#fff}
.syllabus-section[open] summary .sec-icon{color:#F06467}
.syllabus-section[open]{border-color:#660708}
.lesson-item{padding:12px 16px;border-bottom:1px solid #f0f0f0;cursor:pointer;display:flex;align-items:center;gap:12px;transition:background .15s}
.lesson-item:last-child{border-bottom:none}
.lesson-item:hover{background:#f8fafc}
.lesson-item.active{background:#FDF0F0;border-left:3px solid #A4161A;padding-left:13px}
.lesson-item.locked{opacity:.55;cursor:not-allowed}
.lesson-item.locked:hover{background:transparent}
.lesson-item .icon{width:32px;height:32px;border-radius:8px;background:#FDF0F0;color:#A4161A;display:grid;place-items:center;font-size:.85rem;flex-shrink:0}
.lesson-item.locked .icon{background:#f3f4f6;color:#9ca3af}
.lesson-title{font-size:.9rem;color:#1f2937;font-weight:600;line-height:1.4}
.lesson-meta{font-size:.78rem;color:#6b7280;margin-top:3px}

/* Mocks */
.mock-list{display:grid;gap:12px;}
.mock-card{background:#fff;border:1.5px solid #e5e7eb;border-radius:14px;padding:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;}
.mock-card:hover{border-color:rgba(201,146,42,.35);}
.mock-tag{background:#FDF0F0;color:#A4161A;font-size:.72rem;font-weight:800;padding:4px 10px;border-radius:999px;}

/* Live */
.live-card{background:linear-gradient(135deg,#660708,#A4161A);color:#fff;border-radius:16px;padding:20px;margin-bottom:12px;}
.live-card h4{font-family:'Playfair Display',serif;margin:0 0 6px;}
.live-badge{display:inline-block;background:#ef4444;color:#fff;font-size:.65rem;font-weight:800;padding:3px 10px;border-radius:999px;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;}
.live-badge.upcoming{background:#E5383B;}

/* Calendar */
.calendar-list{display:grid;gap:10px;max-height:360px;overflow:auto}
.calendar-item{background:#faf8f5;border:1px solid rgba(201,146,42,.15);border-radius:12px;padding:10px 12px}
.calendar-date{font-size:.72rem;font-weight:800;color:#E5383B;letter-spacing:1px;text-transform:uppercase}
.calendar-title{font-size:.88rem;font-weight:700;color:#660708;margin-top:4px}
.calendar-link{font-size:.78rem;color:#E5383B;font-weight:700;word-break:break-word}

/* Leaderboard */
.leaderboard-table{width:100%;border-collapse:separate;border-spacing:0 8px;}
.leaderboard-table th{text-align:left;padding:10px 14px;font-size:.75rem;text-transform:uppercase;letter-spacing:1px;color:#6b7280;}
.leaderboard-table td{background:#fff;padding:14px;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;}
.leaderboard-table td:first-child{border-left:1px solid #e5e7eb;border-radius:12px 0 0 12px;}
.leaderboard-table td:last-child{border-right:1px solid #e5e7eb;border-radius:0 12px 12px 0;}
.rank-1 td{background:linear-gradient(90deg,#fef3c7,#fff) !important;}
.rank-2 td{background:linear-gradient(90deg,#f3f4f6,#fff) !important;}
.rank-3 td{background:linear-gradient(90deg,#ffedd5,#fff) !important;}

/* Podium */
.podium-wrap{display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:16px;align-items:end;}
.podium-1st{background:linear-gradient(135deg,#ffd700,#ffed4e);color:#660708;border-radius:20px;padding:28px 16px;text-align:center;box-shadow:0 16px 45px rgba(255,215,0,.35);transform:scale(1.06);}
.podium-2nd{background:linear-gradient(135deg,#c0c0c0,#e8e8e8);color:#660708;border-radius:20px;padding:22px 16px;text-align:center;box-shadow:0 12px 35px rgba(192,192,192,.25);}
.podium-3rd{background:linear-gradient(135deg,#cd7f32,#e6a55c);color:#fff;border-radius:20px;padding:22px 16px;text-align:center;box-shadow:0 12px 35px rgba(205,127,50,.25);}
.podium-crown{font-size:2.2rem;margin-bottom:6px;line-height:1;}
.podium-name{font-family:'Playfair Display',serif;font-weight:700;font-size:1.05rem;margin-bottom:4px;}
.podium-meta{font-size:.78rem;opacity:.7;margin-bottom:8px;}
.podium-score{font-size:1.6rem;font-weight:800;}

/* Announcements */
.announcement-high{border-left:4px solid #ef4444 !important;}
.announcement-normal{border-left:4px solid #E5383B !important;}

/* Pagination */
.pagination-bar{display:flex;justify-content:center;gap:8px;margin-top:16px;flex-wrap:wrap;}
.pagination-bar button{border:1px solid #e5e7eb;background:#fff;border-radius:8px;padding:8px 14px;cursor:pointer;font-weight:700;color:#660708;}
.pagination-bar button.active{background:linear-gradient(120deg,#660708,#A4161A);color:#fff;border-color:transparent;}
.pagination-bar button:disabled{opacity:.4;cursor:not-allowed;}

/* Search */
.course-search{width:100%;max-width:400px;padding:12px 16px;border-radius:12px;border:1px solid rgba(13,27,64,.14);background:#fff;font-family:'DM Sans',sans-serif;font-size:.95rem;}
.course-search:focus{outline:none;border-color:rgba(201,146,42,.6);box-shadow:0 0 0 3px rgba(201,146,42,.15);}

/* Skeleton */
.skeleton{background:linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%);background-size:200% 100%;animation:shimmer 1.5s infinite;border-radius:8px;}
@keyframes shimmer{0%{background-position:200% 0;}100%{background-position:-200% 0;}}

/* Test Overlay */
#testOverlay{display:none !important;}
#testOverlay.show{display:block !important;}
.feedback{padding:16px;border-radius:12px;line-height:1.6;background:#f8fafc;border:1.5px solid #e5e7eb;}
.feedback.correct{background:#d1fae5;border-color:#10b981;color:#065f46;}
.feedback.wrong{background:#fee2e2;border-color:#ef4444;color:#991b1b;}
.option-btn{display:block;width:100%;text-align:left;padding:14px 16px;margin:8px 0;border:1.5px solid #e5e7eb;border-radius:12px;background:#fff;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:.95rem;transition:all .15s;}
.option-btn:hover{border-color:#A4161A;background:#FDF0F0;}
.option-btn.selected{border-color:#A4161A;background:#FDF0F0;color:#660708;font-weight:700;}
.dropdown-select{width:100%;padding:12px 14px;border-radius:12px;border:1.5px solid #e5e7eb;background:#fff;font-family:'DM Sans',sans-serif;font-size:.95rem;}
.fill-input{width:100%;padding:12px 14px;border-radius:12px;border:1.5px solid #e5e7eb;background:#fff;font-family:'DM Sans',sans-serif;font-size:.95rem;}
.manual-textarea{width:100%;padding:12px 14px;border-radius:12px;border:1.5px solid #e5e7eb;background:#fff;font-family:'DM Sans',sans-serif;font-size:.95rem;min-height:140px;resize:vertical;}
.question-card{background:#fff;border-radius:16px;padding:20px;}
.question-meta{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;flex-wrap:wrap;gap:8px;}
.question-title{margin:0;font-size:1.2rem;color:#660708;}
.question-sub{color:#6b7280;font-size:.85rem;}

@media(max-width:900px){
  .app-grid-2,.app-grid-3{grid-template-columns:1fr}
  .lecture-player{flex-direction:column;height:auto}
  .syllabus-sidebar{width:100%;border-left:none;border-top:1px solid #e5e7eb;max-height:50vh}
  .player-video{min-height:240px}
  .course-hub-grid{grid-template-columns:1fr 1fr}
  .podium-wrap{grid-template-columns:1fr !important;}
  .podium-1st{transform:scale(1);order:1;}
  .podium-2nd{order:2;}
  .podium-3rd{order:3;}
}
@media(max-width:640px){
  .app-sidebar{width:100%;height:auto;position:absolute;z-index:100;transform:translateX(-100%);transition:transform .3s}
  .app-sidebar.open{transform:translateX(0)}
  .app-shell{flex-direction:column;height:auto}
  .course-hub-grid{grid-template-columns:1fr}
  .course-grid{grid-template-columns:1fr}
}
/* ===== v3 polish — Zell-inspired layout, Vinayak navy/gold theme ===== */
.app-card{border-radius:18px;border:1px solid rgba(13,27,64,.08);box-shadow:0 4px 18px rgba(13,27,64,.05);}
.course-card{border:1px solid rgba(13,27,64,.08);border-radius:20px;background:#fff;overflow:hidden;box-shadow:0 4px 18px rgba(13,27,64,.06);transition:transform .25s,box-shadow .25s;}
.course-card:hover{transform:translateY(-5px);box-shadow:0 18px 44px rgba(13,27,64,.13);}
.course-thumb{height:170px;background:linear-gradient(135deg,#660708 0%,#A4161A 55%,#8F1114 100%);}
.course-thumb .badge{background:linear-gradient(120deg,#660708,#A4161A);color:#fff;letter-spacing:1px;}
.course-info h4{font-size:1.16rem;letter-spacing:.2px;}
.course-meta{font-weight:600;}
.hub-option-card{border:1px solid rgba(13,27,64,.08);transition:transform .25s,box-shadow .25s,border-color .25s;}
.hub-option-card:hover{transform:translateY(-5px);box-shadow:0 18px 44px rgba(13,27,64,.12);border-color:rgba(201,146,42,.4);}
.primary-btn{background:linear-gradient(120deg,#660708,#A4161A);color:#fff;box-shadow:0 6px 18px rgba(201,146,42,.28);letter-spacing:.3px;}
.secondary-btn{box-shadow:0 6px 18px rgba(13,27,64,.18);}
.syllabus-section{transition:border-color .2s;}
.syllabus-section:hover{border-color:rgba(201,146,42,.35);}
.lesson-item:hover{background:#f4f7fd;}
.lesson-item.active{background:#FDF0F0;border-left:3px solid #E5383B;}
.lesson-item.active .icon{background:#660708;color:#F06467;}
.lesson-item .icon{transition:all .2s;}
.mini-item{border-radius:14px;transition:box-shadow .2s;}
.mini-item:hover{box-shadow:0 8px 22px rgba(13,27,64,.07);}
.progress-bar-fill{background:linear-gradient(90deg,#E5383B,#F06467);}
.calendar-item{border-left:3px solid #E5383B;}
.app-menu button{letter-spacing:.2px;}
.pf-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 26px;}
.pf-row{display:flex;align-items:center;gap:14px;}
.pf-row label{width:150px;flex-shrink:0;font-size:.7rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#6B7280;margin:0;}
.pf-row input{flex:1;min-width:0;margin:0;padding:11px 14px;border:1px solid #dbe2ee;border-radius:10px;font:inherit;background:#fbfcfe;transition:border-color .2s, box-shadow .2s;}
.pf-row input:focus{outline:none;border-color:#E5383B;box-shadow:0 0 0 3px rgba(201,146,42,.14);background:#fff;}
.pf-row input:disabled{color:#6B7280;}
.pf-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:22px;padding-top:16px;border-top:1px solid #eef2f8;}
@media(max-width:760px){.pf-grid{grid-template-columns:1fr;}}

/* Batch-first dashboard card */
.student-batch-card{display:flex;align-items:center;gap:14px;background:#fff;border:1px solid #E8DCDD;border-radius:16px;padding:18px 20px;margin-bottom:20px;box-shadow:0 8px 24px rgba(13,27,64,.06)}
.student-batch-icon{display:grid;place-items:center;width:44px;height:44px;flex:0 0 44px;border-radius:12px;background:#FDF0F0;color:#A4161A;font-size:22px}
.student-batch-label{color:#A4161A;font-size:11px;font-weight:800;letter-spacing:1px}
.student-batch-name{color:#161A1D;font-size:16px;font-weight:800;overflow-wrap:anywhere}


/* Doubt Centre — website palette, readable conversation and attachment UI */
.doubt-status{display:inline-flex;align-items:center;border-radius:999px;padding:4px 9px;font-size:.72rem;font-weight:800;text-transform:capitalize;background:#FDF0F0;color:#660708}
.doubt-status.answered{background:#FDF0F0;color:#A4161A}
.doubt-status.closed{background:#F5F3F4;color:#62676B}
#doubtMessagesX{display:grid;gap:10px;margin-top:14px}
#doubtMessagesX .mini-item{border-left:3px solid #A4161A;overflow-wrap:anywhere}
#doubtMessagesX img{max-width:100%}
#doubtConversationX[hidden]{display:none!important}
#doubtSubmitX:disabled,#doubtFollowupSubmitX:disabled{opacity:.6;cursor:wait}
#doubtFilesX,#doubtFollowupFilesX{max-width:100%;font:inherit}


/* ===== Vinayak ProEdu brand palette — restrained garnet, champagne and ivory ===== */
:root{
  --navy:#650B0D;
  --blue:#8B171B;
  --gold:#C8A66A;
  --gold-lt:#E5D3AE;
  --ink:#262629;
  --muted:#6F7078;
  --smoke:#F7F5F2;
  --white:#FFFFFF;
  --brand-accent:#8B171B;
  --line:#E9E3DC;
  --soft-accent:#F8EFEC;
}
body,.student-app{background:#F7F5F2;color:#262629}
.app-sidebar{background:linear-gradient(180deg,#650B0D 0%,#791014 100%);color:#FFFDFC}
.app-brand img{border-color:#C8A66A}
.app-brand p{color:#E5D3AE}
.app-menu button{background:rgba(255,255,255,.075);color:#FFF8F4;border:1px solid rgba(255,255,255,.06);transition:background .2s,border-color .2s,transform .2s}
.app-menu button:hover{background:rgba(255,255,255,.13);color:#fff}
.app-menu button.active{background:#F1E4D3;color:#650B0D;border-color:#D8BE91;box-shadow:inset 3px 0 0 #C8A66A}
.portal-collapse-btn{border-color:rgba(255,255,255,.2);background:rgba(255,255,255,.065)}
.portal-collapse-btn:hover{background:rgba(255,255,255,.13)}
.app-card,.course-card,.hub-option-card,.lecture-player,.mock-card{border-color:#E9E3DC;box-shadow:0 6px 22px rgba(64,35,28,.045)}
.app-card{background:#fff}
.course-card:hover,.hub-option-card:hover{border-color:#DCC9B8;box-shadow:0 15px 36px rgba(64,35,28,.09)}
.course-thumb{background:linear-gradient(135deg,#650B0D,#8B171B);color:#fff}
.course-thumb .badge{background:#E9DCC6;color:#650B0D}
.primary-btn{background:linear-gradient(135deg,#DCC69B,#C8A66A);color:#4A1717;box-shadow:0 5px 14px rgba(125,83,39,.12)}
.primary-btn:hover{filter:brightness(1.025)}
.secondary-btn{background:#791014;color:#fff;box-shadow:0 5px 14px rgba(101,11,13,.14)}
.ghost-btn{background:#F8EFEC;color:#7D171B;border-color:#E9D8D2}
.login-screen{background:radial-gradient(circle at 18% 12%,#A52A2D 0%,transparent 34%),linear-gradient(135deg,#650B0D 0%,#791014 100%)}
.login-card{background:rgba(255,255,255,.075);border-color:rgba(255,255,255,.17);box-shadow:0 28px 80px rgba(39,6,8,.28)}
.login-brand img{border-color:#C8A66A}
.login-brand p,.login-toggle a{color:#E5D3AE}
.portal-field input:focus{border-color:#C8A66A;box-shadow:0 0 0 3px rgba(200,166,106,.18)}
.portal-field label{color:#777783}
.login-card .portal-field label{color:rgba(255,255,255,.75)}
.login-card .portal-field input{border-color:rgba(255,255,255,.2)}
.app-topbar>button[title="My Profile"]{border:1px solid #D8BE91!important;background:linear-gradient(135deg,#791014,#9A2428)!important;color:#F5E8D2!important}
.student-batch-card{border-color:#E9E3DC;background:linear-gradient(105deg,#fff 0%,#FBF8F4 100%);box-shadow:0 7px 24px rgba(64,35,28,.045)}
.student-batch-icon{background:#F8EFEC;color:#8B171B}
.student-batch-label{color:#9A6D42}
.student-batch-name{color:#3A2928}
.chip,.mock-tag{background:#F8EFEC;color:#8B171B}
.empty-box{border-color:#E4DAD2;background:#FCFAF8;color:#716A68}
.back-btn{background:#F1EAE3;color:#6E1719}
.back-btn:hover{background:#E9DED3}
.lesson-item.active{background:#FBF0EC;border-left-color:#A4161A}
.lesson-item.active .icon{background:#8B171B;color:#fff}
.lesson-item .icon{background:#F8EFEC;color:#8B171B}
.syllabus-section[open] summary{background:#791014;color:#fff}
.syllabus-section[open] summary .sec-icon{color:#E5D3AE}
.syllabus-section[open]{border-color:#791014}
.progress-bar-fill{background:linear-gradient(90deg,#A4161A,#D2A66A)}
.live-card{background:linear-gradient(125deg,#650B0D,#8B171B);color:#fff}
.live-badge{background:#C8A66A;color:#4A1717}
.live-badge.upcoming{background:#E5D3AE;color:#650B0D}
.calendar-item{background:#FCFAF8;border-color:#E9E3DC;border-left-color:#C8A66A}
.calendar-date,.calendar-link{color:#8B171B}
.calendar-title{color:#6E1719}
.leaderboard-table th{color:#6F7078}
.leaderboard-table td{border-color:#E9E3DC}
.rank-1 td{background:linear-gradient(90deg,#F4E7CE,#fff)!important}
.rank-2 td{background:linear-gradient(90deg,#F2F0ED,#fff)!important}
.rank-3 td{background:linear-gradient(90deg,#F3E6DF,#fff)!important}
.podium-1st{background:linear-gradient(135deg,#E9D7A9,#F7EED8);color:#5D2020;box-shadow:0 12px 30px rgba(130,105,58,.12)}
.podium-2nd{background:linear-gradient(135deg,#E6E0DA,#F8F6F3);color:#5D2929;box-shadow:0 10px 26px rgba(64,35,28,.06)}
.podium-3rd{background:linear-gradient(135deg,#D9B6A2,#F0DDD1);color:#5D2929;box-shadow:0 10px 26px rgba(64,35,28,.06)}
.pagination-bar button{color:#6E1719}
.pagination-bar button.active{background:#791014;color:#fff;border-color:#791014}
.course-search:focus,.pf-row input:focus{border-color:#C8A66A;box-shadow:0 0 0 3px rgba(200,166,106,.14)}
.pf-row input{border-color:#E6DDD5;background:#FCFAF8}
.pf-row label{color:#77706F}
.pf-foot{border-top-color:#EEE7E0}
.doubt-status{background:#F8EFEC;color:#8B171B}
.doubt-status.answered{background:#F5E9E3;color:#8B171B}
.doubt-status.closed{background:#F2F0ED;color:#77706F}
#doubtMessagesX .mini-item{border-left-color:#C8A66A}
.announcement-high{border-left-color:#A4161A!important}
.announcement-normal{border-left-color:#C8A66A!important}
.option-btn:hover,.option-btn.selected{border-color:#C8A66A;background:#FBF0EC;color:#6E1719}
.feedback.correct{background:#EDF5EF;border-color:#B5D6BE;color:#286047}
.feedback.wrong{background:#FBF0EE;border-color:#E4B9B1;color:#8A3F36}
.portal-reopen{background:linear-gradient(135deg,#DCC69B,#C8A66A);color:#4A1717;box-shadow:0 8px 25px rgba(64,35,28,.16)}
@media(max-width:640px){
  .app-sidebar{box-shadow:12px 0 40px rgba(39,6,8,.18)}
  .pf-row{align-items:flex-start;flex-direction:column;gap:6px}
  .pf-row label{width:auto}
}


/* ===== Admin-aligned Vinayak ProEdu theme ===== */
:root{
  --navy:#660708;
  --blue:#A4161A;
  --gold:#E5383B;
  --gold-lt:#F06467;
  --ink:#161A1D;
  --muted:#6b7077;
  --smoke:#F5F3F4;
  --white:#FFFFFF;
  --brand-accent:#A4161A;
  --line:#eadcdd;
  --soft-accent:#FDF0F0;
}
body,.student-app{background:#F5F3F4;color:#161A1D}
.app-main{background:#F5F3F4}
.app-sidebar{background:linear-gradient(180deg,#660708 0%,#A4161A 100%);color:#fff}
.app-brand img,.login-brand img{border-color:#E5383B}
.app-brand p{color:#F06467}
.app-menu button{background:rgba(255,255,255,.09);color:#fff;border:1px solid rgba(255,255,255,.08)}
.app-menu button:hover{background:rgba(255,255,255,.17);color:#fff}
.app-menu button.active{background:#FDF0F0;color:#660708;border-color:#f1c8ca;box-shadow:inset 3px 0 0 #E5383B}
.portal-collapse-btn{border-color:rgba(255,255,255,.22);background:rgba(255,255,255,.08)}
.portal-collapse-btn:hover{background:rgba(255,255,255,.16)}
.app-title,.subject-title,.course-info h4,.hub-option-card h4,.player-info h3,
.syllabus-header h3,.syllabus-section summary,.question-title{color:#660708}
.app-card,.course-card,.hub-option-card,.lecture-player,.mock-card{
  border:1px solid #eadcdd;box-shadow:0 8px 28px #4b080d0d;background:#fff
}
.course-card,.hub-option-card{border-radius:16px}
.course-card:hover,.hub-option-card:hover{border-color:#dba5a7;box-shadow:0 12px 30px rgba(75,8,13,.10)}
.course-thumb{background:linear-gradient(135deg,#660708,#A4161A);color:#fff}
.course-thumb .badge{background:#FDF0F0;color:#660708}
.primary-btn{background:linear-gradient(120deg,#660708,#A4161A);color:#fff;box-shadow:0 5px 14px rgba(102,7,8,.16)}
.primary-btn:hover{filter:brightness(1.08)}
.secondary-btn{background:linear-gradient(120deg,#660708,#A4161A);color:#fff;box-shadow:0 5px 14px rgba(102,7,8,.16)}
.ghost-btn,.chip,.mock-tag,.student-batch-icon{background:#FDF0F0;color:#660708;border-color:#f1c8ca}
.back-btn{background:#FDF0F0;color:#660708}
.back-btn:hover{background:#f8e3e4}
.student-batch-card{border-color:#eadcdd;background:#fff;box-shadow:0 8px 28px #4b080d0d}
.student-batch-label{color:#A4161A}
.student-batch-name{color:#161A1D}
.empty-box{border-color:#eadcdd;background:#fff;color:#6b7077}
.lesson-item.active{background:#FDF0F0;border-left-color:#A4161A}
.lesson-item.active .icon,.lesson-item .icon{background:#FDF0F0;color:#A4161A}
.syllabus-section{border-color:#eadcdd}
.syllabus-section summary{background:#F5F3F4}
.syllabus-section[open] summary{background:#660708;color:#fff}
.syllabus-section[open] summary .sec-icon{color:#F06467}
.syllabus-section[open]{border-color:#660708}
.progress-bar-fill{background:linear-gradient(90deg,#A4161A,#E5383B)}
.live-card{background:linear-gradient(125deg,#660708,#A4161A);color:#fff}
.live-badge,.live-badge.upcoming{background:#E5383B;color:#fff}
.calendar-item{background:#fff;border-color:#eadcdd;border-left-color:#E5383B}
.calendar-date,.calendar-link{color:#A4161A}
.calendar-title{color:#660708}
.leaderboard-table th{color:#6b7077}
.leaderboard-table td{border-color:#eadcdd}
.rank-1 td{background:linear-gradient(90deg,#FDF0F0,#fff)!important}
.rank-2 td{background:linear-gradient(90deg,#F5F3F4,#fff)!important}
.rank-3 td{background:linear-gradient(90deg,#F9E9E9,#fff)!important}
.pagination-bar button{color:#660708;border-color:#eadcdd}
.pagination-bar button.active{background:#660708;color:#fff;border-color:#660708}
.course-search:focus,.pf-row input:focus,.portal-field input:focus,
.dropdown-select:focus,.fill-input:focus,.manual-textarea:focus{
  border-color:#E5383B;box-shadow:0 0 0 3px #f9d9da;outline:none
}
.pf-row input{border-color:#eadcdd;background:#fff}
.pf-row label{color:#6b7077}
.pf-foot{border-top-color:#eadcdd}
.doubt-status,.doubt-status.answered{background:#FDF0F0;color:#A4161A}
.doubt-status.closed{background:#F5F3F4;color:#6b7077}
#doubtMessagesX .mini-item{border-left-color:#A4161A}
.announcement-high{border-left-color:#E5383B!important}
.announcement-normal{border-left-color:#A4161A!important}
.option-btn:hover,.option-btn.selected{border-color:#A4161A;background:#FDF0F0;color:#660708}
.feedback.correct{background:#edf7f0;border-color:#b7ddc2;color:#246b43}
.feedback.wrong{background:#fff0ef;border-color:#edc1bd;color:#963c35}
.portal-reopen{background:linear-gradient(120deg,#660708,#A4161A);color:#fff}
.app-topbar>button[title="My Profile"]{border:1px solid #eadcdd!important;background:linear-gradient(120deg,#660708,#A4161A)!important;color:#fff!important}
/* Student sign-in now follows the Admin authentication card treatment. */
.login-screen{background:linear-gradient(135deg,#350304,#660708 58%,#A4161A)}
.login-card{
  width:min(560px,100%);background:#fff;border:0;border-radius:22px;
  padding:clamp(30px,5vw,48px);backdrop-filter:none;
  box-shadow:0 25px 80px #21000066;color:#161A1D
}
.login-brand{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;margin-bottom:24px;text-align:center}
.login-brand img{width:82px;height:82px;border:3px solid #E5383B;box-shadow:0 0 0 8px #FDF0F0}
.login-brand h2{font:700 1.7rem 'Playfair Display',serif;color:#660708}
.login-brand p{font:800 .72rem 'DM Sans',sans-serif;letter-spacing:1.8px;text-transform:uppercase;color:#A4161A}
.portal-field label{color:#161A1D}
.portal-field input{background:#fff;color:#161A1D;border:1px solid #eadcdd;border-radius:11px}
.portal-field input::placeholder{color:#9a9a9a}
.portal-field input:focus{background:#fff;border-color:#E5383B;box-shadow:0 0 0 3px #f9d9da}
.login-toggle{color:#6b7077}
.login-toggle a,#forgotPasswordBtnX{color:#A4161A!important}
.login-card .portal-status.error{color:#b42318}
.login-card .portal-status.ok{color:#18794e}
@media(max-width:640px){
  .login-card{width:min(560px,100%);padding:28px 24px;border-radius:20px}
}


/* ===== Student leaderboard experience ===== */
.lb-student-shell{display:grid;gap:18px;margin-top:16px}
.lb-student-hero{position:relative;overflow:hidden;border-radius:24px;padding:26px;background:linear-gradient(120deg,#5b080b 0%,#8e1116 58%,#b5282c 100%);color:#fff;box-shadow:0 16px 38px rgba(102,7,8,.16)}
.lb-student-hero:after{content:"🏆";position:absolute;right:26px;top:10px;font-size:6rem;opacity:.13;transform:rotate(12deg);pointer-events:none}
.lb-eyebrow{font-size:.72rem;font-weight:800;letter-spacing:1.8px;text-transform:uppercase;color:#ffd9a0}
.lb-student-hero h2{font-family:'Playfair Display',serif;font-size:clamp(1.5rem,3vw,2.25rem);margin:5px 0 7px;color:#fff}
.lb-student-hero p{color:rgba(255,255,255,.82);max-width:650px;font-size:.92rem}
.lb-hero-line{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:16px}
.lb-batch-pill{display:inline-flex;align-items:center;gap:7px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);padding:7px 12px;border-radius:999px;font-size:.78rem;font-weight:700}
.lb-refresh-btn{border:1px solid rgba(255,255,255,.3);background:#fff;color:#650b0d;border-radius:999px;padding:9px 14px;font:700 .82rem 'DM Sans',sans-serif;cursor:pointer;min-height:40px}
.lb-refresh-btn:hover{transform:translateY(-1px);box-shadow:0 8px 20px rgba(0,0,0,.14)}
.lb-stat-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.lb-stat{background:#fff;border:1px solid #eee4e3;border-radius:17px;padding:16px;min-width:0;box-shadow:0 5px 18px rgba(44,22,22,.035)}
.lb-stat-label{font-size:.72rem;font-weight:800;letter-spacing:.8px;text-transform:uppercase;color:#777}
.lb-stat-value{font:800 1.7rem 'Playfair Display',serif;color:#650b0d;margin-top:4px;line-height:1.25;overflow-wrap:anywhere}
.lb-stat-note{font-size:.75rem;color:#777;margin-top:4px}
.lb-you-card{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;background:linear-gradient(115deg,#fff8e8,#fff);border:1px solid #f0d9a8;border-radius:18px;padding:16px 20px}
.lb-you-left{display:flex;align-items:center;gap:12px;min-width:0}
.lb-you-avatar{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:#650b0d;color:#fff;font-weight:900;font-size:1.05rem;flex-shrink:0}
.lb-you-title{font-weight:900;color:#650b0d}
.lb-you-sub{font-size:.78rem;color:#777}
.lb-you-rank{font:800 1.6rem 'Playfair Display',serif;color:#650b0d;white-space:nowrap}
.lb-podium-wrap{display:grid;grid-template-columns:1fr 1.12fr 1fr;gap:13px;align-items:end}
.lb-podium-card{position:relative;overflow:hidden;text-align:center;border-radius:20px;padding:20px 13px;border:1px solid rgba(0,0,0,.04);min-width:0}
.lb-podium-card.first{background:linear-gradient(145deg,#fff1bd,#ffe08a);color:#603c00;min-height:188px;box-shadow:0 12px 28px rgba(212,158,42,.17)}
.lb-podium-card.second{background:linear-gradient(145deg,#f7f8fa,#dfe3e8);color:#343b45;min-height:160px}
.lb-podium-card.third{background:linear-gradient(145deg,#ffe1c7,#d99b6c);color:#5d2b0d;min-height:148px}
.lb-podium-medal{font-size:1.9rem;line-height:1.2;margin-bottom:7px}
.lb-podium-name{font-weight:900;font-size:.95rem;overflow-wrap:anywhere}
.lb-podium-meta{font-size:.73rem;opacity:.75;margin-top:3px}
.lb-podium-score{font:800 1.7rem 'Playfair Display',serif;margin-top:9px}
.lb-panel{background:#fff;border:1px solid #eee7e6;border-radius:20px;padding:18px;box-shadow:0 5px 18px rgba(44,22,22,.035)}
.lb-panel-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:13px}
.lb-panel-head h3{font:700 1.2rem 'Playfair Display',serif;color:#650b0d}
.lb-controls{display:grid;grid-template-columns:minmax(180px,1fr) minmax(150px,220px);gap:10px;margin-bottom:14px}
.lb-control{width:100%;min-width:0;min-height:44px;border:1px solid #e6dddd;border-radius:12px;background:#fff;padding:10px 13px;color:#292929;font:500 .9rem 'DM Sans',sans-serif}
.lb-control:focus{outline:3px solid rgba(165,22,26,.13);border-color:#a4161a}
.lb-table-wrap{width:100%;overflow-x:auto}
.lb-student-table{width:100%;border-collapse:separate;border-spacing:0 7px;min-width:560px}
.lb-student-table th{text-align:left;padding:9px 12px;color:#777;font-size:.7rem;text-transform:uppercase;letter-spacing:.8px}
.lb-student-table td{background:#fff;padding:12px;border-top:1px solid #eee;border-bottom:1px solid #eee;font-size:.88rem}
.lb-student-table td:first-child{border-left:1px solid #eee;border-radius:12px 0 0 12px}
.lb-student-table td:last-child{border-right:1px solid #eee;border-radius:0 12px 12px 0}
.lb-student-table tr.lb-me td{background:#fff7e5;border-color:#f0d9a8}
.lb-rank-badge{display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:30px;border-radius:9px;background:#f7eeee;color:#650b0d;font-weight:900}
.lb-student-name{font-weight:800;color:#262626}
.lb-me-tag{display:inline-block;margin-left:6px;border-radius:999px;background:#650b0d;color:#fff;padding:2px 7px;font-size:.62rem;font-weight:800;vertical-align:middle}
.lb-score-cell{font-weight:900;color:#650b0d;white-space:nowrap}
.lb-score-track{height:6px;width:90px;background:#f0eeee;border-radius:99px;overflow:hidden;margin-top:5px}
.lb-score-fill{height:100%;background:linear-gradient(90deg,#a4161a,#e4a13a);border-radius:99px}
.lb-empty{padding:26px 16px;text-align:center;color:#777;background:#faf8f8;border:1px dashed #e7dada;border-radius:14px}
.lb-footnote{font-size:.75rem;color:#858585;margin-top:10px}
.lb-hidden{display:none!important}
@media(max-width:900px){.lb-stat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.lb-podium-wrap{grid-template-columns:1fr 1fr 1fr!important}}
@media(max-width:640px){.lb-student-hero{padding:21px 18px}.lb-student-hero:after{font-size:4.5rem;right:12px}.lb-stat-grid{gap:9px}.lb-stat{padding:13px}.lb-stat-value{font-size:1.4rem}.lb-podium-wrap{grid-template-columns:1fr!important;align-items:stretch}.lb-podium-card,.lb-podium-card.first,.lb-podium-card.second,.lb-podium-card.third{min-height:0;padding:15px}.lb-controls{grid-template-columns:1fr}.lb-panel{padding:13px}.lb-you-card{padding:14px}}

</style>
<base target="_blank">
</head>
<body>

<!-- LOGIN -->
<div class="login-screen" id="loginScreenX">
  <div class="login-card">
    <div class="login-brand">
      <img src="https://pasteimg.com/images/2026/03/31/WhatsApp-Image-2026-03-19-at-6.49.19-PM.jpg" alt="Vinayak ProEdu">
      <div><h2>Student Portal</h2><p>Vinayak ProEdu · ACCA</p></div>
    </div>
    <div id="loginFormX">
      <div class="portal-field"><label>Email</label><input type="email" id="loginEmailX" placeholder="student@email.com"></div>
      <div class="portal-field"><label>Password</label><input type="password" id="loginPasswordX" placeholder="••••••••"></div>
      <button class="secondary-btn" id="studentLoginBtnX" type="button" style="width:100%">Login</button>
      <button class="text-btn" id="forgotPasswordBtnX" type="button" style="width:100%;margin-top:10px;background:transparent;border:0;color:#A4161A;text-decoration:underline;cursor:pointer;font-weight:700;">Forgot password?</button>
      <div class="portal-status" id="studentLoginStatusX" role="status" aria-live="polite"></div>
    </div>
  </div>
</div>

<!-- APP -->
<div class="student-app" id="studentAppX">
  <div class="app-shell" id="appShellX">
    <aside class="app-sidebar" id="appSidebarX">
      <button class="portal-collapse-btn" type="button" onclick="toggleSidebar()">☰ Menu</button>
      <div class="app-brand">
        <img src="https://pasteimg.com/images/2026/03/31/WhatsApp-Image-2026-03-19-at-6.49.19-PM.jpg" alt="Vinayak ProEdu">
        <div><h3>Student Portal</h3><p id="studentHelloX">Welcome</p></div>
      </div>
      <div class="app-menu">
        <button class="active" data-stu-view="studentHomeX" type="button">🏠 Dashboard</button>
        <button data-stu-view="studentAnnouncementsX" type="button">📢 Announcements</button>
        <button data-stu-view="studentProfileX" type="button">👤 Profile</button>
        <button id="studentLogoutBtnX" type="button">Logout</button>
      </div>
    </aside>

    <main class="app-main">
      <div class="app-topbar">
        <div>
          <h2 class="app-title" id="pageTitleX">Dashboard</h2>
          <div class="app-sub" id="pageSubX">Select a course assigned by your admin</div>
        </div>
        <button onclick="openStudentView('studentProfileX');loadProfile();" title="My Profile" style="width:42px;height:42px;border-radius:50%;border:2px solid #E5383B;background:linear-gradient(135deg,#660708,#A4161A);color:#F06467;font-size:1.15rem;cursor:pointer;flex-shrink:0;">👤</button>
        
      </div>

      <!-- DASHBOARD -->
      <section class="app-view" id="studentHomeX">
        <div class="student-batch-card" aria-live="polite">
          <div class="student-batch-icon" aria-hidden="true">♟</div>
          <div><div class="student-batch-label">YOUR BATCH</div>
            <div id="studentBatchNameX" class="student-batch-name">Loading batch…</div>
          </div>
        </div>
        <div class="app-card" style="border:none;box-shadow:none;background:transparent;padding:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:8px;">
            <h3 class="subject-title" style="margin:0">My Assigned Courses</h3>
            <input id="studentCourseSearchX" class="course-search" type="search" placeholder="Search your courses..." oninput="filterCourses()">
          </div>
          <div id="studentCourseGridX" class="course-grid">
            <div class="skeleton" style="height:220px;border-radius:18px;"></div>
            <div class="skeleton" style="height:220px;border-radius:18px;"></div>
            <div class="skeleton" style="height:220px;border-radius:18px;"></div>
          </div>
          <div id="studentCourseEmptyX" class="empty-box hidden" style="margin-top:20px">No courses assigned yet. Contact admin for enrolment.</div>
        </div>
      </section>

      <!-- COURSE HUB -->
      <section class="app-view hidden" id="studentCourseHubX">
        <button class="back-btn" onclick="backToDashboard()" type="button">← Back to My Courses</button>
        <h2 class="app-title" id="courseHubTitleX" style="margin:10px 0 6px;">Course</h2>
        <p class="app-sub" id="courseHubSubX" style="margin-bottom:20px;">Choose what you want to study</p>
        <div class="course-hub-grid" id="courseHubGridX">
          <div class="hub-option-card" onclick="openCourseSection('lectures')"><div class="icon">🎓</div><h4>Lectures</h4><p>Recorded video lessons</p></div>
          <div class="hub-option-card" onclick="openCourseSection('mocks')"><div class="icon">📝</div><h4>Mocks & Tests</h4><p>Practice tests</p></div>
          <div class="hub-option-card" onclick="openCourseSection('live')"><div class="icon">🔴</div><h4>Live Classes</h4><p>Join live sessions</p></div>
          <div class="hub-option-card" onclick="openCourseSection('doubts')"><div class="icon">💬</div><h4>Doubts</h4><p>Ask faculty</p></div>
          <div class="hub-option-card" onclick="openCourseSection('leaderboard')"><div class="icon">🏆</div><h4>Leaderboard</h4><p>Rankings</p></div>
          <div class="hub-option-card" onclick="openCourseSection('calendar')"><div class="icon">📅</div><h4>Calendar</h4><p>Upcoming events</p></div>
        </div>
      </section>

      <!-- LECTURES -->
      <section class="app-view hidden" id="studentLecturesX">
        <button class="back-btn" onclick="backToCourseHub()" type="button">← Back to Course</button>
        <h2 class="app-title" style="margin:10px 0 18px;">📚 Lectures — <span id="lectureCourseNameX">Course</span></h2>
        <div class="lecture-player">
          <div class="player-main">
            <div class="player-video" id="lectureVideoContainerX">
              <div style="color:#fff;text-align:center;padding:40px;"><div style="font-size:3rem;margin-bottom:12px">▶</div><p>Select a lesson to start</p></div>
            </div>
            <div class="player-info">
              <h3 id="lecturePlayerTitleX">Welcome</h3>
              <p id="lecturePlayerMetaX">Choose a lesson from the syllabus</p>
            </div>
          </div>
          <div class="syllabus-sidebar">
            <div class="syllabus-header">
              <h3>Syllabus</h3>
              <input type="search" id="lectureSearchX" class="course-search" placeholder="Search lessons..." oninput="filterLectures()" style="max-width:100%;margin-bottom:10px;padding:10px 14px;">
              <div style="font-size:1.7rem;font-weight:800;color:#660708;line-height:1;"><span id="courseProgressBigX">0%</span> <span style="font-size:1rem;font-weight:600;color:#6b7280;">complete</span></div>
              <div class="progress-bar-wrap" style="margin-top:8px;"><div class="progress-bar-fill" id="courseProgressBarX" style="width:0%"></div></div>
              <div style="display:flex;justify-content:space-between;font-size:.82rem;color:#6b7280;">
                <span id="courseProgressTextX">0 of 0 Lessons</span><span id="courseProgressPctX">0%</span>
              </div>
            </div>
            <div class="syllabus-body" id="studentSyllabusX">
              <div class="skeleton" style="height:60px;margin-bottom:8px;"></div>
              <div class="skeleton" style="height:60px;margin-bottom:8px;"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- MOCKS -->
      <section class="app-view hidden" id="studentMocksX">
        <button class="back-btn" onclick="backToCourseHub()" type="button">← Back to Course</button>
        <h2 class="app-title" style="margin:10px 0 6px;">📝 Mocks — <span id="mockCourseNameX">Course</span></h2>
        <div class="app-card">
          <div id="mockListX" class="mock-list"><div class="skeleton" style="height:80px;"></div></div>
          <div id="mockEmptyX" class="empty-box hidden" style="margin-top:16px;">No tests available.</div>
        </div>
      </section>

      <!-- LIVE -->
      <section class="app-view hidden" id="studentLiveX">
        <button class="back-btn" onclick="backToCourseHub()" type="button">← Back to Course</button>
        <h2 class="app-title" style="margin:10px 0 6px;">🔴 Live — <span id="liveCourseNameX">Course</span></h2>
        <div id="liveListX" class="mini-list"><div class="skeleton" style="height:120px;border-radius:16px;"></div></div>
        <div id="liveEmptyX" class="empty-box hidden" style="margin-top:16px;">No live classes.</div>
      </section>

      <!-- DOUBTS -->
      <section class="app-view hidden" id="studentDoubtsX">
        <button class="back-btn" onclick="backToCourseHub()" type="button">← Back to Course</button>
        <h2 class="app-title" style="margin:10px 0 6px;">💬 Doubt Centre — <span id="doubtCourseNameX">Course</span></h2>
        <div class="app-grid-2">
          <div class="app-card">
            <h3 class="subject-title">Ask a New Doubt</h3>
            <div class="portal-field" style="margin-bottom:12px">
              <label for="doubtTopicX">Topic</label>
              <input id="doubtTopicX" maxlength="120" placeholder="e.g. Chapter 3"
                style="color:#161A1D;background:#fff;border:1px solid rgba(13,27,64,.14)">
            </div>
            <div class="portal-field" style="margin-bottom:12px">
              <label for="doubtTextX">Your doubt</label>
              <textarea id="doubtTextX" maxlength="5000" placeholder="Explain your doubt..."
                style="color:#161A1D;background:#fff;border:1px solid rgba(13,27,64,.14);min-height:110px;resize:vertical"></textarea>
            </div>
            <div class="portal-field" style="margin-bottom:12px">
              <label for="doubtFilesX">Attach images or PDFs (up to 5 files, 8 MB each)</label>
              <input id="doubtFilesX" type="file" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" multiple>
            </div>
            <button class="primary-btn" id="doubtSubmitX" type="button" onclick="submitCourseDoubt()">Send to Faculty</button>
            <div id="doubtStatusX" class="portal-status" role="status" aria-live="polite" style="color:#660708;margin-top:10px"></div>
          </div>
          <div class="app-card">
            <h3 class="subject-title">My Doubts</h3>
            <div id="studentDoubtListX" class="mini-list"><div class="skeleton" style="height:100px;border-radius:14px;"></div></div>
          </div>
        </div>
        <div class="app-card" id="doubtConversationX" hidden style="margin-top:18px">
          <button class="back-btn" onclick="closeStudentDoubtConversation()" type="button">← Back to My Doubts</button>
          <h3 class="subject-title" id="doubtConversationTitleX">Conversation</h3>
          <div id="doubtMessagesX"></div>
          <div class="portal-field" style="margin-top:14px">
            <label for="doubtFollowupTextX">Follow-up question</label>
            <textarea id="doubtFollowupTextX" maxlength="5000" placeholder="Continue this conversation..."
              style="color:#161A1D;background:#fff;border:1px solid rgba(13,27,64,.14);min-height:100px;resize:vertical"></textarea>
          </div>
          <div class="portal-field">
            <label for="doubtFollowupFilesX">Attach images or PDFs (up to 5 files, 8 MB each)</label>
            <input id="doubtFollowupFilesX" type="file" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" multiple>
          </div>
          <button class="primary-btn" id="doubtFollowupSubmitX" type="button" onclick="sendStudentDoubtFollowup()">Send Follow-up</button>
          <div id="doubtFollowupStatusX" class="portal-status" role="status" aria-live="polite" style="color:#660708;margin-top:10px"></div>
        </div>
      </section>

      <!-- LEADERBOARD -->
      <section class="app-view hidden" id="studentCourseLeaderboardX">
        <button class="back-btn" onclick="backToCourseHub()" type="button">← Back to Course</button>
        <div class="lb-student-shell">
          <div class="lb-student-hero">
            <div class="lb-eyebrow">VINAYAK PROEDU · BATCH CHALLENGE</div>
            <h2>Leaderboard — <span id="lbCourseNameX">Your Batch</span></h2>
            <p>See how your performance compares with your batchmates. Rankings update when mock results are submitted and any manual marking is completed.</p>
            <div class="lb-hero-line">
              <span class="lb-batch-pill">👥 <span id="lbBatchNameX">Assigned batch</span></span>
              <button class="lb-refresh-btn" id="lbRefreshBtnX" type="button">↻ Refresh rankings</button>
            </div>
          </div>

          <div class="lb-stat-grid" aria-live="polite">
            <div class="lb-stat"><div class="lb-stat-label">Students ranked</div><div class="lb-stat-value" id="lbStudentsCountX">—</div><div class="lb-stat-note">In your assigned batch</div></div>
            <div class="lb-stat"><div class="lb-stat-label">Mocks completed</div><div class="lb-stat-value" id="lbAttemptsCountX">—</div><div class="lb-stat-note">Eligible marked attempts</div></div>
            <div class="lb-stat"><div class="lb-stat-label">Batch average</div><div class="lb-stat-value" id="lbBatchAverageX">—</div><div class="lb-stat-note">Mean of student averages</div></div>
            <div class="lb-stat"><div class="lb-stat-label">Highest average</div><div class="lb-stat-value" id="lbTopScoreX">—</div><div class="lb-stat-note">Current batch leader</div></div>
          </div>

          <div class="lb-you-card" id="lbYouCardX">
            <div class="lb-you-left"><div class="lb-you-avatar" id="lbYouAvatarX">Y</div><div><div class="lb-you-title">Your position</div><div class="lb-you-sub" id="lbYouSummaryX">Calculating your rank…</div></div></div>
            <div class="lb-you-rank" id="lbYouRankX">—</div>
          </div>

          <div class="lb-panel">
            <div class="lb-panel-head"><h3>🏆 Batch podium</h3><span class="lb-you-sub">Top 3 performers by average</span></div>
            <div id="lbPodiumX" class="lb-podium-wrap">
              <div class="skeleton" style="height:150px;border-radius:18px"></div>
              <div class="skeleton" style="height:180px;border-radius:18px"></div>
              <div class="skeleton" style="height:140px;border-radius:18px"></div>
            </div>
          </div>

          <div class="lb-panel">
            <div class="lb-panel-head"><h3>📊 Batch rankings</h3><span class="lb-you-sub" id="lbShowingCountX">Loading…</span></div>
            <div class="lb-controls">
              <input class="lb-control" id="lbSearchX" type="search" placeholder="Search your batchmates…" aria-label="Search batchmates">
              <select class="lb-control" id="lbSortX" aria-label="Sort leaderboard">
                <option value="avg">Sort: Average percentage</option>
                <option value="best">Sort: Best mock score</option>
                <option value="count">Sort: Mocks completed</option>
                <option value="name">Sort: Student name</option>
              </select>
            </div>
            <div class="lb-table-wrap">
              <table class="lb-student-table">
                <thead><tr><th>Rank</th><th>Student</th><th>Mocks</th><th>Average</th><th>Best</th></tr></thead>
                <tbody id="lbTableBodyX"><tr><td colspan="5"><div class="lb-empty">Loading batch rankings…</div></td></tr></tbody>
              </table>
            </div>
            <div class="lb-footnote">Only completed results with manual marking finalised are included. Your batchmates’ answers and personal account details are never displayed.</div>
          </div>
        </div>
      </section>

      <!-- CALENDAR -->
      <section class="app-view hidden" id="studentCourseCalendarX">
        <button class="back-btn" onclick="backToCourseHub()" type="button">← Back to Course</button>
        <h2 class="app-title" style="margin:10px 0 6px;">📅 Calendar — <span id="calCourseNameX">Course</span></h2>
        <div class="app-card"><div id="courseCalendarListX" class="calendar-list"><div class="skeleton" style="height:100px;border-radius:12px;"></div></div></div>
      </section>

      <!-- PROFILE -->
      <section class="app-view hidden" id="studentProfileX">
        <h2 class="app-title" style="margin-bottom:6px;">My Profile</h2>
        <p class="app-sub" style="margin-bottom:18px;">Your personal details — used for certificates and institute communications.</p>
        <div class="app-card" style="padding:24px;">
          <div class="pf-grid">
            <div class="pf-row"><label>Full Name</label><input id="pfNameX" placeholder="Your full name"></div>
            <div class="pf-row"><label>Email</label><input id="pfEmailX" disabled style="background:#f3f4f6;"></div>
            <div class="pf-row"><label>Phone / WhatsApp</label><input id="pfPhoneX" placeholder="+91 98XXX XXXXX"></div>
            <div class="pf-row"><label>State</label><input id="pfStateX" placeholder="e.g. Maharashtra"></div>
            <div class="pf-row"><label>City</label><input id="pfCityX" placeholder="e.g. Mumbai"></div>
            <div class="pf-row"><label>PIN Code</label><input id="pfPinX" placeholder="e.g. 400001"></div>
            <div class="pf-row" style="grid-column:1 / -1;"><label>Address</label><input id="pfAddressX" placeholder="Flat / house no, street, area, landmark"></div>
          </div>
          <div class="pf-foot">
            <span class="small" id="pfMetaX" style="color:#6B7280;">—</span>
            <span style="display:flex;align-items:center;gap:12px;">
              <span id="pfStatusX" class="portal-status" style="color:#660708;margin:0;min-height:0;"></span>
              <button class="primary-btn" type="button" onclick="saveProfile()">Save Profile</button>
            </span>
          </div>
        </div>
      </section>

      <!-- ANNOUNCEMENTS -->
      <section class="app-view hidden" id="studentAnnouncementsX">
        <h2 class="app-title" style="margin-bottom:6px;">📢 Announcements</h2>
        <div id="announcementListX" class="mini-list"><div class="skeleton" style="height:120px;border-radius:14px;"></div></div>
        <div id="announcementEmptyX" class="empty-box hidden" style="margin-top:16px;">No announcements.</div>
      </section>
    </main>
  </div>
</div>

<button class="portal-reopen" id="portalReopenX" type="button" onclick="toggleSidebar()">☰ Portal</button>

<script src="../firebase-config.js"></script>
<script>
/* Local handles (shared config initializes the app) */
const auth = firebase.auth();
auth.setPersistence(firebase.auth.Auth.Persistence.NONE).catch(()=>{});
const db = firebase.firestore();
const ADMIN_EMAIL = "vinayakproedu@gmail.com";

/* ===== UTILS ===== */
function esc(v){ return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }
function fmtDate(v){ if(!v) return ''; const d = v.toDate ? v.toDate() : new Date(v.seconds ? v.seconds*1000 : v); return d.toLocaleString(); }
function getYouTubeId(input) {
  const raw = String(input || '').trim(); if(!raw) return '';
  const short = raw.match(/youtu\.be\/([A-Za-z0-9_-]{6,})/i); if(short) return short[1];
  const watch = raw.match(/[?&]v=([A-Za-z0-9_-]{6,})/i); if(watch) return watch[1];
  const embed = raw.match(/youtube\.com\/embed\/([A-Za-z0-9_-]{6,})/i); if(embed) return embed[1];
  if(/^[A-Za-z0-9_-]{6,}$/.test(raw)) return raw; return '';
}

/* ===== STATE ===== */
const state = {
  currentUser: null, userData: null, courses: [], lectures: [], activeCourse: null,
  pagination: { mocks: { page: 1, pageSize: 20 }, doubts: { page: 1, pageSize: 10 } }
};

/* ===== NAV ===== */
function openStudentApp(){ document.getElementById('studentAppX').classList.add('show'); document.body.style.overflow='hidden'; }
function closeStudentApp(){ document.getElementById('studentAppX').classList.remove('show'); document.body.style.overflow=''; }
function showView(id){ document.querySelectorAll('.app-view').forEach(v => v.classList.add('hidden')); const el=document.getElementById(id); if(el) el.classList.remove('hidden'); }
function setMenuActive(key){ document.querySelectorAll('.app-menu button[data-stu-view]').forEach(b => b.classList.toggle('active', b.dataset.stuView === key)); }
function openStudentView(viewId){
  setMenuActive(viewId); showView(viewId);
  const titles = {
    studentHomeX: ['Dashboard','Select a course'],
    studentCourseHubX: ['Course Hub','Choose what to study'],
    studentLecturesX: ['Lectures','Recorded lessons'],
    studentMocksX: ['Mocks & Tests','Practice tests'],
    studentLiveX: ['Live Classes','Join sessions'],
    studentDoubtsX: ['Doubts','Ask faculty'],
    studentCourseLeaderboardX: ['Leaderboard','Rankings'],
    studentCourseCalendarX: ['Calendar','Upcoming events'],
    studentAnnouncementsX: ['Announcements','Important updates'],
    studentProfileX: ['My Profile','Update your personal details']
  };
  const t = titles[viewId] || ['Portal',''];
  document.getElementById('pageTitleX').textContent = t[0];
  document.getElementById('pageSubX').textContent = t[1];
}
function toggleSidebar(){ document.getElementById('appSidebarX').classList.toggle('open'); }
function setStatus(id, msg, err=false){
  const el = document.getElementById(id); if(!el) return;
  el.textContent = msg; el.className = 'portal-status ' + (err ? 'error' : 'ok');
}

/* ===== AUTH ===== */
document.getElementById('studentLoginBtnX').addEventListener('click', async ()=>{
  const email = document.getElementById('loginEmailX').value.trim();
  const password = document.getElementById('loginPasswordX').value;
  if(!email||!password){ setStatus('studentLoginStatusX','Email and password required.',true); return; }
  try{
    const cred = await auth.signInWithEmailAndPassword(email, password);
    if(cred.user.email === ADMIN_EMAIL){ await auth.signOut(); setStatus('studentLoginStatusX','Admin cannot login here.',true); return; }
    setStatus('studentLoginStatusX','Login successful.');
  }catch(err){ setStatus('studentLoginStatusX',err.message,true); }
});

document.getElementById('forgotPasswordBtnX').addEventListener('click', async ()=>{
  const emailEl = document.getElementById('loginEmailX');
  const email = (emailEl.value || '').trim();
  if (!email) {
    setStatus('studentLoginStatusX', 'Enter your email address first, then select Forgot password.', true);
    emailEl.focus();
    return;
  }
  const btn = document.getElementById('forgotPasswordBtnX');
  btn.disabled = true;
  try {
    await auth.sendPasswordResetEmail(email);
    setStatus('studentLoginStatusX', 'If an account exists for this email, a password-reset email has been sent. Check your inbox and spam folder.');
  } catch (err) {
    console.error('Password reset failed:', err);
    const code = err && err.code;
    const message = code === 'auth/invalid-email'
      ? 'Please enter a valid email address.'
      : code === 'auth/too-many-requests'
        ? 'Too many attempts. Please wait a while and try again.'
        : 'Unable to send the reset email. Check the address and Firebase Authentication email settings, then try again.';
    setStatus('studentLoginStatusX', message, true);
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('studentLogoutBtnX').addEventListener('click', async ()=>{ await auth.signOut(); location.reload(); });


document.querySelectorAll('.app-menu button[data-stu-view]').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    openStudentView(btn.dataset.stuView);
    if(btn.dataset.stuView === 'studentAnnouncementsX') loadAnnouncements();
    if(btn.dataset.stuView === 'studentProfileX') loadProfile();
    if(window.innerWidth<=640) document.getElementById('appSidebarX').classList.remove('open');
  });
});

/* ===== STUDENT BATCH NAME (codes stay internal) ===== */
async function resolveStudentBatchName(batchCode){
  if(!batchCode)return '';
  try{const snap=await db.collection('batches').doc(String(batchCode)).get();if(!snap.exists)return '';const d=snap.data()||{};return typeof d.name==='string'?d.name.trim():'';}
  catch(err){console.warn('Could not resolve student batch name:',err);return '';}
}
function renderStudentBatchName(){
  const label=state.studentBatchName||'No batch assigned';
  ['studentBatchNameX','profileBatchNameX'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=label;});
}

/* ===== BATCH-FIRST ACCESS + DASHBOARD ===== */
function lectureBatchCodes(lecture){
  return Array.isArray(lecture.batchCodes) ? lecture.batchCodes.map(String) : [];
}
function lectureIsUnrestricted(lecture){ return lectureBatchCodes(lecture).length === 0; }
function lectureIsLive(lecture){ return Boolean(lecture.meetingLink); }
function lectureMatchesBatch(lecture, batchCode){
  return Boolean(batchCode) && lectureBatchCodes(lecture).includes(String(batchCode));
}
function getLecturesForActiveCourse(){
  const course = state.activeCourse;
  if(!course) return [];
  const lectures = Array.isArray(state.lectures) ? state.lectures : [];
  if(course.type === 'batch') return lectures.filter(l => lectureMatchesBatch(l, course.batchCode));
  if(course.type === 'general') return lectures.filter(l => lectureIsUnrestricted(l));
  if(course.type === 'individual') return lectures.filter(l => (state.individuallyAssignedLectureIds || []).includes(l.id));
  return [];
}

async function loadDashboard(){
  const user = auth.currentUser; if(!user) return;
  let userDoc = await db.collection('users').doc(user.uid).get().catch(()=>null);
  if(!userDoc || !userDoc.exists){
    await db.collection('users').doc(user.uid).set({
      uid:user.uid, name:user.displayName||'', email:user.email||'', phone:'',
      role:'trial', batchCode:'', enrolledSubjects:[], assignedLectureIds:[],
      createdAt:firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt:firebase.firestore.FieldValue.serverTimestamp()
    }).catch(()=>{});
    userDoc = await db.collection('users').doc(user.uid).get().catch(()=>null);
  }
  state.userData = userDoc && userDoc.exists ? userDoc.data() : {role:'trial'};
  const data = state.userData;
  const isTrial = (data.role || 'trial') !== 'student';
  const myBatch = String(data.batchCode || '');
  const assignedIds = Array.isArray(data.assignedLectureIds) ? data.assignedLectureIds.map(String) : [];
  const enrolledSubjects = Array.isArray(data.enrolledSubjects) ? data.enrolledSubjects : [];
  state.individuallyAssignedLectureIds = assignedIds;

  state.studentBatchName = await resolveStudentBatchName(myBatch);
  renderStudentBatchName();

  const [lectureSnap, batchSnap] = await Promise.all([
    db.collection('lectures').limit(500).get().catch(()=>null),
    myBatch ? db.collection('batches').doc(myBatch).get().catch(()=>null) : Promise.resolve(null)
  ]);
  const allLectures = lectureSnap ? lectureSnap.docs.map(d=>({id:d.id,...d.data()})) : [];

  let accessible;
  if(isTrial){
    accessible = allLectures.filter(l => l.isFree === true);
  } else {
    accessible = allLectures.filter(l => {
      const inAssignedBatch = lectureMatchesBatch(l,myBatch);
      const unrestricted = lectureIsUnrestricted(l);
      const individuallyGranted = assignedIds.includes(String(l.id));
      const legacySubjectAccess = !myBatch && assignedIds.length===0 &&
        enrolledSubjects.includes(l.subject || 'General') && unrestricted;
      return inAssignedBatch || unrestricted || individuallyGranted || legacySubjectAccess;
    });
  }
  state.lectures = accessible;

  const courses = [];
  if(!isTrial && myBatch && batchSnap && batchSnap.exists){
    const batchData = batchSnap.data() || {};
    const batchName = typeof batchData.name === 'string' ? batchData.name.trim() : '';
    const batchLectures = accessible.filter(l => lectureMatchesBatch(l,myBatch));
    if(batchName){
      courses.push({key:'batch:'+myBatch,type:'batch',batchCode:myBatch,title:batchName,
        count:batchLectures.length,hasLive:batchLectures.some(lectureIsLive)});
    }
  }

  // Unrestricted resources stay in a separate General tile; batch-only records
  // are deliberately excluded even when their subject field says “General”.
  const generalLectures = accessible.filter(lectureIsUnrestricted);
  if(generalLectures.length){
    courses.push({key:'general',type:'general',title:isTrial?'Free Resources':'General',
      count:generalLectures.length,hasLive:generalLectures.some(lectureIsLive)});
  }

  // Explicit individual grants to a batch-restricted lecture are shown in their
  // own tile if that lecture is not already part of the student's assigned batch.
  const individualOnly = accessible.filter(l => assignedIds.includes(String(l.id)) &&
    !lectureIsUnrestricted(l) && !lectureMatchesBatch(l,myBatch));
  if(!isTrial && individualOnly.length){
    courses.push({key:'individual',type:'individual',title:'Individually Assigned',
      count:individualOnly.length,hasLive:individualOnly.some(lectureIsLive)});
  }
  state.courses = courses;
  renderCourses();

  if(isTrial){
    document.getElementById('pageSubX').textContent='Free trial — free resources + free quiz. Enroll for full access.';
    let banner=document.getElementById('trialBannerX');
    if(!banner){
      banner=document.createElement('div'); banner.id='trialBannerX';
      banner.style.cssText='background:linear-gradient(135deg,#FDF0F0,#fff);color:#660708;border:1px solid #E8DCDD;border-left:5px solid #E5383B;border-radius:16px;padding:16px 20px;margin-bottom:16px;font-weight:700;box-shadow:0 8px 24px rgba(102,7,8,.08);';
      banner.innerHTML='🎓 <b>Free Trial Access</b> — only resources explicitly marked free are available. For full access, contact Vinayak ProEdu.';
      const home=document.getElementById('studentHomeX'); if(home) home.insertBefore(banner,home.firstChild);
    }
  }
}

function renderCourses(){
  const grid=document.getElementById('studentCourseGridX');
  const empty=document.getElementById('studentCourseEmptyX');
  if(!grid||!empty) return;
  if(!state.courses || !state.courses.length){grid.innerHTML='';empty.classList.remove('hidden');return;}
  empty.classList.add('hidden');
  grid.innerHTML=state.courses.map((c,i)=>`
    <div class="course-card" role="button" tabindex="0" onclick="selectCourseByIndex(${i})"
      onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectCourseByIndex(${i})}">
      <div class="course-thumb"><span class="badge">${c.type==='batch'?'BATCH':c.type==='individual'?'ASSIGNED':'GENERAL'}</span>
        <span style="font-size:1.5rem" aria-hidden="true">${c.type==='batch'?'👥':c.type==='individual'?'📌':'📚'}</span></div>
      <div class="course-info"><h4>${esc(c.title)}</h4>
        <p>${c.count} resource${c.count===1?'':'s'} ${c.hasLive?'· 🔴 Live classes available':''}</p>
        <div class="course-meta"><span>Vinayak ProEdu</span><span class="course-action">Open →</span></div></div>
    </div>`).join('');
}

function filterCourses(){
  const q=(document.getElementById('studentCourseSearchX')?.value||'').toLowerCase();
  document.querySelectorAll('#studentCourseGridX .course-card').forEach(card=>{
    card.style.display=!q||card.innerText.toLowerCase().includes(q)?'':'none';
  });
}
window.selectCourseByIndex=function(index){
  const course=state.courses && state.courses[index]; if(!course) return;
  state.activeCourse={...course, subject:course.type==='general'?'General':course.title};
  document.getElementById('courseHubTitleX').textContent=course.title;
  openStudentView('studentCourseHubX');
};
window.selectCourse=function(title){
  const course=(state.courses||[]).find(c=>c.title===title);
  if(!course) return;
  state.activeCourse={...course, subject:course.type==='general'?'General':course.title};
  document.getElementById('courseHubTitleX').textContent=course.title;
  openStudentView('studentCourseHubX');
};
window.backToDashboard=function(){state.activeCourse=null;openStudentView('studentHomeX');};
window.backToCourseHub=function(){if(!state.activeCourse)return backToDashboard();openStudentView('studentCourseHubX');};

window.openCourseSection=function(section){
  if(!state.activeCourse) return;
  const course=state.activeCourse, title=course.title;
  const el=id=>document.getElementById(id);
  if(section==='lectures'){el('lectureCourseNameX').textContent=title;openStudentView('studentLecturesX');renderSyllabus();}
  else if(section==='live'){el('liveCourseNameX').textContent=title;openStudentView('studentLiveX');loadLiveClasses();}
  else if(section==='calendar'){el('calCourseNameX').textContent=title;openStudentView('studentCourseCalendarX');loadCourseCalendar();}
  else if(section==='mocks'){el('mockCourseNameX').textContent=title;openStudentView('studentMocksX');if(window.__loadMocksForCourse)window.__loadMocksForCourse(course.type==='general'?'General':title);}
  else if(section==='doubts'){el('doubtCourseNameX').textContent=title;state.pagination.doubts.page=1;openStudentView('studentDoubtsX');loadCourseDoubts();}
  else if(section==='leaderboard'){el('lbCourseNameX').textContent=course.type==='batch'?'Assigned Batch':title;openStudentView('studentCourseLeaderboardX');loadCourseLeaderboard();}
};

/* ===== RECORDED LECTURES ===== */
async function renderSyllabus(){
  const container=document.getElementById('studentSyllabusX');
  container.innerHTML='<div class="skeleton" style="height:60px;margin-bottom:8px"></div><div class="skeleton" style="height:60px;margin-bottom:8px"></div>';
  const courseLectures=getLecturesForActiveCourse().filter(l=>!lectureIsLive(l))
    .sort((a,b)=>String(a.lectureDate||'').localeCompare(String(b.lectureDate||'')));
  if(!courseLectures.length){container.innerHTML='<div class="empty-box">No recorded lectures in this section yet.</div>';return;}
  const total=courseLectures.length;
  const progressBar=document.getElementById('courseProgressBarX');if(progressBar)progressBar.style.width='0%';
  const progressText=document.getElementById('courseProgressTextX');if(progressText)progressText.textContent=`0 of ${total} Lessons`;
  const progressPct=document.getElementById('courseProgressPctX');if(progressPct)progressPct.textContent='0%';
  const progressBig=document.getElementById('courseProgressBigX');if(progressBig)progressBig.textContent='0%';
  const bySection={};
  courseLectures.forEach(l=>{const sec=l.section||l.subject||'General';if(!bySection[sec])bySection[sec]=[];bySection[sec].push(l);});
  container.innerHTML=Object.keys(bySection).sort().map((sec,idx)=>{
    const lessons=bySection[sec].sort((a,b)=>String(a.lectureDate||'').localeCompare(String(b.lectureDate||'')));
    return `<details class="syllabus-section" ${idx===0?'open':''}><summary><span>${esc(sec)}</span><span class="sec-icon">${lessons.length} lesson(s)</span></summary>
      ${lessons.map(l=>{const releaseDate=l.lectureDate?new Date(l.lectureDate+'T'+(l.lectureTime||'00:00')):null;const locked=releaseDate&&releaseDate>new Date();
        return `<div class="lesson-item ${locked?'locked':''}" ${locked?'':`onclick="playLesson('${esc(l.id)}')"`}><div class="icon">${locked?'🔒':'▶'}</div><div><div class="lesson-title">${esc(l.title||'Lesson')}</div><div class="lesson-meta">${esc(l.lectureDate||'')} ${l.lectureTime?'· '+esc(l.lectureTime):''}</div></div></div>`;
      }).join('')}</details>`;
  }).join('');
  const first=courseLectures.find(l=>!l.lectureDate||new Date(l.lectureDate+'T'+(l.lectureTime||'00:00'))<=new Date());
  if(first) playLesson(first.id);
}



window.filterLectures = function(){
  const q = (document.getElementById('lectureSearchX')?.value || '').toLowerCase().trim();
  document.querySelectorAll('#studentSyllabusX .syllabus-section').forEach(sec => {
    let visible = 0;
    sec.querySelectorAll('.lesson-item').forEach(item => {
      const match = !q || item.innerText.toLowerCase().includes(q);
      item.style.display = match ? '' : 'none';
      if(match) visible++;
    });
    const summary = sec.querySelector('summary');
    const summaryMatch = summary && summary.innerText.toLowerCase().includes(q);
    sec.style.display = (visible > 0 || summaryMatch) ? '' : 'none';
    if(q && visible > 0) sec.open = true;
  });
};

window.playLesson = async function(lectureId){
  const lecture = (state.lectures || []).find(l => l.id === lectureId);
  if(!lecture){ console.warn('Lecture is not in the current student access set.'); return; }
  const videoContainer = document.getElementById('lectureVideoContainerX');
  document.getElementById('lecturePlayerTitleX').textContent = lecture.title || 'Lesson';
  document.getElementById('lecturePlayerMetaX').textContent = (lecture.subject||'')+' · '+(lecture.section||'General');
  const releaseDate = lecture.lectureDate ? new Date(lecture.lectureDate + 'T' + (lecture.lectureTime||'00:00')) : null;
  const isLocked = releaseDate && releaseDate > new Date();
  if(isLocked){
    const diff = releaseDate - new Date();
    const h=Math.floor(diff/3600000), m=Math.floor((diff%3600000)/60000), s=Math.floor((diff%60000)/1000);
    videoContainer.innerHTML = `<div style="color:#fff;text-align:center;padding:40px;"><h3>🔒 Scheduled</h3><p>Releases on ${esc(lecture.lectureDate)}</p><div style="display:flex;gap:10px;justify-content:center;margin-top:16px;"><div style="background:rgba(255,255,255,.1);padding:10px 14px;border-radius:10px;"><strong>${h}</strong><br><small>hrs</small></div><div style="background:rgba(255,255,255,.1);padding:10px 14px;border-radius:10px;"><strong>${m}</strong><br><small>min</small></div><div style="background:rgba(255,255,255,.1);padding:10px 14px;border-radius:10px;"><strong>${s}</strong><br><small>sec</small></div></div></div>`;
    return;
  }
  if(lecture.videoURL){
    const vid = getYouTubeId(lecture.videoURL);
    if(vid) videoContainer.innerHTML = `<iframe src="https://www.youtube.com/embed/${vid}?autoplay=1&modestbranding=1&rel=0" allowfullscreen style="width:100%;height:100%;border:none"></iframe>`;
    else videoContainer.innerHTML = `<video controls autoplay src="${esc(lecture.videoURL)}" style="max-width:100%;max-height:100%"></video>`;
  } else if(lecture.fileURL){ videoContainer.innerHTML = `<div style="color:#fff;text-align:center;padding:40px;"><a href="${esc(lecture.fileURL)}" target="_blank" class="primary-btn" style="display:inline-block">Download File</a></div>`; }
  else if(lecture.meetingLink){ videoContainer.innerHTML = `<div style="color:#fff;text-align:center;padding:40px;"><a href="${esc(lecture.meetingLink)}" target="_blank" class="primary-btn" style="display:inline-block">Join Live</a></div>`; }
  else { videoContainer.innerHTML = `<div style="color:#fff;text-align:center;padding:40px;"><p>No content attached.</p></div>`; }
};

/* ===== LIVE CLASSES — scoped to the selected batch/general tile ===== */
async function loadLiveClasses(){
  const container=document.getElementById('liveListX'), empty=document.getElementById('liveEmptyX');
  container.innerHTML='<div class="skeleton" style="height:120px;border-radius:16px"></div>';
  const now=new Date();
  const relevant=getLecturesForActiveCourse().filter(l=>lectureIsLive(l)&&l.lectureDate)
    .filter(l=>new Date(l.lectureDate+'T'+(l.lectureTime||'00:00'))>=new Date(now.getTime()-2*3600*1000))
    .sort((a,b)=>new Date(a.lectureDate+'T'+(a.lectureTime||'00:00'))-new Date(b.lectureDate+'T'+(b.lectureTime||'00:00')));
  if(!relevant.length){container.innerHTML='';empty.classList.remove('hidden');return;}
  empty.classList.add('hidden');
  container.innerHTML=relevant.map(l=>{const d=new Date(l.lectureDate+'T'+(l.lectureTime||'00:00'));const isLive=Math.abs(now-d)<3600*1000;
    return `<div class="live-card">${isLive?'<span class="live-badge">● LIVE</span>':'<span class="live-badge upcoming">Upcoming</span>'}<h4>${esc(l.title||'Live')}</h4><p style="opacity:.8">${esc(l.lectureDate||'')} at ${esc(l.lectureTime||'')}</p><a href="${esc(l.meetingLink)}" target="_blank" rel="noopener noreferrer" class="primary-btn" style="display:inline-block">Join</a></div>`;
  }).join('');
}



/* ===== STUDENT LEADERBOARD — assigned batch only ===== */
let studentLeaderboardRowsX = [];
let studentLeaderboardBatchX = '';

function renderStudentLeaderboardX(){
  const tbody = document.getElementById('lbTableBodyX');
  const search = String(document.getElementById('lbSearchX')?.value || '').trim().toLowerCase();
  const sort = document.getElementById('lbSortX')?.value || 'avg';
  const rows = [...studentLeaderboardRowsX];
  rows.sort((a,b)=>{
    if(sort==='best') return b.best-a.best || b.avg-a.avg || a.name.localeCompare(b.name);
    if(sort==='count') return b.count-a.count || b.avg-a.avg || a.name.localeCompare(b.name);
    if(sort==='name') return a.name.localeCompare(b.name);
    return b.avg-a.avg || b.best-a.best || b.count-a.count || a.name.localeCompare(b.name);
  });
  const filtered = rows.filter(r=>r.name.toLowerCase().includes(search));
  const me = auth.currentUser?.uid || state.currentUser?.uid || '';
  const total = filtered.length;
  document.getElementById('lbShowingCountX').textContent = `${total} student${total===1?'':'s'} shown`;
  if(!total){
    tbody.innerHTML = `<tr><td colspan="5"><div class="lb-empty">${search?'No batchmates match your search.':'No eligible mock results are available yet.'}</div></td></tr>`;
    return;
  }
  tbody.innerHTML = filtered.map(r=>{
    const rank = studentLeaderboardRowsX.findIndex(x=>x.uid===r.uid)+1;
    const mine = r.uid===me;
    const medal = rank===1?'🥇':rank===2?'🥈':rank===3?'🥉':'';
    return `<tr class="${mine?'lb-me':''}">
      <td><span class="lb-rank-badge">${medal||'#'+rank}</span></td>
      <td><span class="lb-student-name">${esc(r.name)}</span>${mine?'<span class="lb-me-tag">YOU</span>':''}</td>
      <td>${r.count}</td>
      <td><span class="lb-score-cell">${r.avg}%</span><div class="lb-score-track"><div class="lb-score-fill" style="width:${Math.max(0,Math.min(100,r.avg))}%"></div></div></td>
      <td>${r.best}%</td>
    </tr>`;
  }).join('');
}

async function loadCourseLeaderboard(){
  const podium = document.getElementById('lbPodiumX');
  const tbody = document.getElementById('lbTableBodyX');
  const course = state.activeCourse || {};
  const batchCode = String(course.batchCode || state.userData?.batchCode || '').trim();
  const batchName = String(state.userData?.batchName || course.batchName || batchCode || 'Assigned batch');
  studentLeaderboardBatchX = batchCode;
  document.getElementById('lbBatchNameX').textContent = batchName;
  podium.innerHTML = '<div class="skeleton" style="height:150px;border-radius:18px"></div><div class="skeleton" style="height:180px;border-radius:18px"></div><div class="skeleton" style="height:140px;border-radius:18px"></div>';
  tbody.innerHTML = '<tr><td colspan="5"><div class="lb-empty">Loading your batchmates’ results…</div></td></tr>';
  if(!batchCode){
    podium.innerHTML='<div class="lb-empty" style="grid-column:1/-1">Your account does not have an assigned batch yet. Please contact Vinayak ProEdu.</div>';
    tbody.innerHTML='';
    ['lbStudentsCountX','lbAttemptsCountX','lbBatchAverageX','lbTopScoreX','lbYouRankX'].forEach(id=>document.getElementById(id).textContent='—');
    document.getElementById('lbYouSummaryX').textContent='No assigned batch found.';
    return;
  }
  try{
    const snap=await db.collection('mockLeaderboard').where('batchCode','==',batchCode).limit(500).get();
    const attempts=snap.docs.map(d=>({id:d.id,...d.data()})).filter(a=>
      a.pendingManualMarking!==true &&
      !['pending_marking','pending_manual_marking','pending'].includes(String(a.status||'').toLowerCase()) &&
      Number.isFinite(Number(a.percentage))
    );
    const stats={};
    attempts.forEach(a=>{
      const uid=String(a.userId||'');
      if(!uid) return;
      const score=Number(a.percentage);
      if(!Number.isFinite(score)||score<0||score>100) return;
      if(!stats[uid]) stats[uid]={uid,name:String(a.studentName||'Student'),scores:[],best:0,count:0};
      stats[uid].scores.push(score);
      stats[uid].best=Math.max(stats[uid].best,score);
      stats[uid].count++;
      if(a.studentName) stats[uid].name=String(a.studentName);
    });
    const rows=Object.values(stats).map(v=>({
      uid:v.uid,name:v.name,count:v.count,
      avg:v.scores.reduce((x,y)=>x+y,0)/v.scores.length,
      best:v.best
    })).sort((a,b)=>b.avg-a.avg||b.best-a.best||b.count-a.count||a.name.localeCompare(b.name));
    rows.forEach(r=>{r.avg=Math.round(r.avg*10)/10;r.best=Math.round(r.best*10)/10;});
    studentLeaderboardRowsX=rows;

    const attemptCount=attempts.filter(a=>String(a.userId||'')).length;
    const batchAvg=rows.length?rows.reduce((s,r)=>s+r.avg,0)/rows.length:0;
    document.getElementById('lbStudentsCountX').textContent=rows.length;
    document.getElementById('lbAttemptsCountX').textContent=attemptCount;
    document.getElementById('lbBatchAverageX').textContent=rows.length?`${batchAvg.toFixed(1)}%`:'—';
    document.getElementById('lbTopScoreX').textContent=rows.length?`${rows[0].avg.toFixed(1)}%`:'—';

    const me=auth.currentUser?.uid||state.currentUser?.uid||'';
    const myIndex=rows.findIndex(r=>r.uid===me);
    const myRow=myIndex>=0?rows[myIndex]:null;
    const myName=myRow?.name||state.userData?.name||auth.currentUser?.displayName||'Student';
    document.getElementById('lbYouAvatarX').textContent=(myName.trim()[0]||'Y').toUpperCase();
    document.getElementById('lbYouRankX').textContent=myRow?`#${myIndex+1}`:'—';
    document.getElementById('lbYouSummaryX').textContent=myRow?`${myRow.avg.toFixed(1)}% average · ${myRow.count} completed mock${myRow.count===1?'':'s'}`:'You will appear here after your first eligible mock result is published.';

    if(!rows.length){
      podium.innerHTML='<div class="lb-empty" style="grid-column:1/-1">No completed and marked mock results in this batch yet. Your leaderboard will update as results are published.</div>';
    }else{
      const top=rows.slice(0,3);
      const order=[{r:top[1],cls:'second',medal:'🥈',label:'2nd place'},{r:top[0],cls:'first',medal:'👑',label:'Batch leader'},{r:top[2],cls:'third',medal:'🥉',label:'3rd place'}];
      podium.innerHTML=order.map(p=>!p.r?'<div></div>':`<div class="lb-podium-card ${p.cls}"><div class="lb-podium-medal">${p.medal}</div><div class="lb-podium-name">${esc(p.r.name)}</div><div class="lb-podium-meta">${p.label} · ${p.r.count} mock${p.r.count===1?'':'s'}</div><div class="lb-podium-score">${p.r.avg.toFixed(1)}%</div></div>`).join('');
    }
    renderStudentLeaderboardX();
  }catch(err){
    console.error('Student batch leaderboard failed:',err);
    podium.innerHTML='<div class="lb-empty" style="grid-column:1/-1">We could not load the batch leaderboard. Please refresh or contact support if the issue continues.</div>';
    tbody.innerHTML='';
    document.getElementById('lbYouSummaryX').textContent='Leaderboard could not be loaded.';
  }
}

(function initStudentLeaderboardControlsX(){
  const search=document.getElementById('lbSearchX');
  const sort=document.getElementById('lbSortX');
  const refresh=document.getElementById('lbRefreshBtnX');
  if(search) search.addEventListener('input',renderStudentLeaderboardX);
  if(sort) sort.addEventListener('change',renderStudentLeaderboardX);
  if(refresh) refresh.addEventListener('click',loadCourseLeaderboard);
})();

/* ===== CALENDAR — scoped to the selected batch/general tile ===== */
async function loadCourseCalendar(){
  const list=document.getElementById('courseCalendarListX');
  list.innerHTML='<div class="skeleton" style="height:100px;border-radius:12px"></div>';
  const now=new Date();
  const events=getLecturesForActiveCourse().filter(l=>lectureIsLive(l)&&l.lectureDate)
    .filter(l=>new Date(l.lectureDate+'T'+(l.lectureTime||'00:00'))>=new Date(now.getTime()-2*3600*1000))
    .sort((a,b)=>String(a.lectureDate||'').localeCompare(String(b.lectureDate||'')));
  if(!events.length){list.innerHTML='<div class="empty-box">No upcoming events.</div>';return;}
  list.innerHTML=events.map(l=>`<div class="calendar-item"><div class="calendar-date">${esc(l.lectureDate||'TBD')} · ${esc(l.lectureTime||'')}</div><div class="calendar-title">${esc(l.title||'Event')}</div><a href="${esc(l.meetingLink)}" target="_blank" rel="noopener noreferrer" class="primary-btn" style="margin-top:6px;display:inline-block">Join Live</a></div>`).join('');
}



/* ===== ANNOUNCEMENTS ===== */
async function loadAnnouncements(){
  const list = document.getElementById('announcementListX');
  const empty = document.getElementById('announcementEmptyX');
  list.innerHTML = '<div class="skeleton" style="height:120px;border-radius:14px;"></div>'.repeat(2);
  try {
    const snap = await db.collection('announcements').orderBy('createdAt','desc').limit(20).get();
    const items = snap.docs.map(d=>({id:d.id,...d.data()}));
    if(!items.length){ list.innerHTML=''; empty.classList.remove('hidden'); return; }
    empty.classList.add('hidden');
    list.innerHTML = items.map(a => {
      const isHigh = a.priority === 'high';
      return `<div class="mini-item ${isHigh?'announcement-high':'announcement-normal'}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <strong style="font-size:1.05rem;color:#660708;">${esc(a.title||'Announcement')}</strong>
          ${isHigh?'<span style="background:#fee2e2;color:#991b1b;padding:3px 10px;border-radius:999px;font-size:.7rem;font-weight:800;">IMPORTANT</span>':''}
        </div>
        <p style="color:#374151;line-height:1.6;margin-bottom:8px;">${esc(a.message||'')}</p>
        <div style="font-size:.78rem;color:#9ca3af;">${fmtDate(a.createdAt)} · by ${esc(a.createdBy||'Admin')}</div>
      </div>`;
    }).join('');
  } catch(err){ list.innerHTML='<div class="empty-box">Unable to load.</div>'; }
}

/* ===== DOUBT CENTRE: STUDENT SIDE ===== */
const STUDENT_DOUBT_MAX_FILE_BYTES = 8 * 1024 * 1024;
const STUDENT_DOUBT_MAX_FILES = 5;
let activeStudentDoubtId = null;
let activeStudentDoubtUnsubscribe = null;

function getStudentDoubtFiles(inputId) {
  return Array.from(document.getElementById(inputId)?.files || []);
}
function validateStudentDoubtFiles(files) {
  if (files.length > STUDENT_DOUBT_MAX_FILES) throw new Error('Attach no more than 5 files.');
  for (const f of files) {
    const allowed = ['image/jpeg','image/png','image/webp','image/gif','application/pdf'];
    if (!allowed.includes(f.type)) throw new Error('Only JPG, PNG, WEBP, GIF and PDF files are allowed.');
    if (!f.size || f.size > STUDENT_DOUBT_MAX_FILE_BYTES) throw new Error(`${f.name}: file must be smaller than 8 MB.`);
  }
}
async function uploadStudentDoubtFiles(doubtId, files) {
  validateStudentDoubtFiles(files);
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in again.');
  const result = [];
  for (const f of files) {
    const safe = f.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `doubt-attachments/${doubtId}/${user.uid}/${Date.now()}-${Math.random().toString(36).slice(2)}-${safe}`;
    const ref = firebase.storage().ref(path);
    await ref.put(f, {contentType:f.type, customMetadata:{ownerUid:user.uid,doubtId}});
    result.push({storagePath:path,name:f.name,contentType:f.type,size:f.size});
  }
  return result;
}
async function studentDoubtAttachmentHtml(a) {
  const name = esc(a.name || a.attachmentName || 'Attachment');
  const path = a.storagePath || a.attachmentPath;
  if (path) {
    try {
      const url = await firebase.storage().ref(path).getDownloadURL();
      if ((a.contentType || '').startsWith('image/')) {
        return `<div style="margin:8px 0"><a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a><br><img src="${url}" alt="${name}" loading="lazy" style="max-width:260px;max-height:220px;object-fit:contain;border-radius:8px;margin-top:5px"></div>`;
      }
      return `<p style="margin:6px 0">📎 <a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a></p>`;
    } catch (e) {
      return `<p style="margin:6px 0">📎 ${name} (not available)</p>`;
    }
  }
  if (a.attachmentUrl) {
    return `<p style="margin:6px 0">📎 <a href="${esc(a.attachmentUrl)}" target="_blank" rel="noopener noreferrer">${name}</a></p>`;
  }
  return '';
}
async function renderStudentDoubtConversation(data) {
  const messages = document.getElementById('doubtMessagesX');
  const blocks = [];
  blocks.push(`<div class="mini-item"><strong>Your original question</strong><p>${esc(data.message || '')}</p></div>`);
  for (const a of (data.attachments || [])) blocks.push(await studentDoubtAttachmentHtml(a));
  if (data.screenshotUrl) blocks.push(`<p><a href="${esc(data.screenshotUrl)}" target="_blank" rel="noopener noreferrer">Open existing attachment</a></p>`);
  for (const r of (Array.isArray(data.replies) ? data.replies : [])) {
    blocks.push(`<div class="mini-item"><strong>${esc(r.by === 'faculty' || r.by === 'admin' ? 'Faculty' : 'Student')}</strong><p>${esc(r.text || '')}</p></div>`);
    if (r.attachmentUrl) blocks.push(await studentDoubtAttachmentHtml({attachmentUrl:r.attachmentUrl,attachmentName:r.attachmentName}));
    for (const a of (r.attachments || [])) blocks.push(await studentDoubtAttachmentHtml(a));
  }
  messages.innerHTML = blocks.join('');
}
async function loadCourseDoubts() {
  if (!state.activeCourse || !auth.currentUser) return;
  const user = auth.currentUser;
  const box = document.getElementById('studentDoubtListX');
  box.innerHTML = '<div class="skeleton" style="height:100px;border-radius:14px"></div>';
  try {
    // Query only this student's records, then scope by batch/course in memory.
    // This avoids requiring a new composite index for the existing schema.
    const snap = await db.collection('studentDoubts')
      .where('userId', '==', user.uid).get();
    const all = snap.docs.map(d => ({id:d.id, ...d.data()}));
    const course = state.activeCourse;
    let doubts;
    if (course.type === 'batch') {
      doubts = all.filter(d => d.batchCode === course.batchCode ||
        (!d.batchCode && (d.courseSubject === course.title || d.courseSubject === 'General')));
    } else {
      const generalName = course.title || 'General';
      doubts = all.filter(d => !d.batchCode &&
        (d.courseSubject === generalName || (!d.courseSubject && generalName === 'General')));
    }
    doubts.sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    if (!doubts.length) {
      box.innerHTML = '<div class="empty-box">No doubts yet. Ask your first question using the form.</div>';
      return;
    }
    box.innerHTML = doubts.map(d => {
      const isClosed = d.status === 'closed';
      return `<div class="mini-item">
        <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap">
          <strong>${esc(d.topic || 'General')}</strong>
          <span class="doubt-status ${isClosed ? 'closed' : (d.status === 'answered' ? 'answered' : 'open')}">${esc(d.status || 'open')}</span>
        </div>
        <div style="font-size:.82rem;color:var(--muted);margin-top:4px">${fmtDate(d.createdAt)}</div>
        <p style="margin-top:8px;white-space:pre-wrap">${esc(d.message || '')}</p>
        <button class="primary-btn" type="button" onclick="openStudentDoubtConversation('${d.id}')">Open Conversation${Array.isArray(d.replies) && d.replies.length ? ` (${d.replies.length})` : ''}</button>
      </div>`;
    }).join('');
  } catch(err) {
    console.error(err);
    box.innerHTML = '<div class="empty-box">Unable to load doubts. Please check your connection and permissions.</div>';
  }
}
window.submitCourseDoubt = async function() {
  const user = auth.currentUser;
  const statusEl = document.getElementById('doubtStatusX');
  const button = document.getElementById('doubtSubmitX');
  if (!state.activeCourse || !user) { statusEl.textContent='Sign in and select a course first.'; return; }
  const topic = document.getElementById('doubtTopicX').value.trim() || 'General';
  const message = document.getElementById('doubtTextX').value.trim();
  const files = getStudentDoubtFiles('doubtFilesX');
  if (!message && !files.length) { statusEl.textContent='Write a doubt or attach a file first.'; return; }
  try {
    validateStudentDoubtFiles(files);
    button.disabled = true;
    statusEl.textContent='Uploading attachments…';
    const ref = db.collection('studentDoubts').doc();
    const attachments = await uploadStudentDoubtFiles(ref.id, files);
    await ref.set({
      userId:user.uid,
      studentName:user.displayName || user.email || 'Student',
      courseSubject:state.activeCourse.title || 'General',
      batchCode:state.activeCourse.type === 'batch' ? state.activeCourse.batchCode : '',
      batchName:state.activeCourse.type === 'batch' ? state.activeCourse.title : '',
      courseType:state.activeCourse.type || 'general',
      topic,message,attachments,status:'open',replies:[],
      createdAt:firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt:firebase.firestore.FieldValue.serverTimestamp()
    });
    document.getElementById('doubtTopicX').value='';
    document.getElementById('doubtTextX').value='';
    document.getElementById('doubtFilesX').value='';
    statusEl.textContent='Doubt submitted successfully.';
    await loadCourseDoubts();
  } catch(err) {
    console.error(err);
    statusEl.textContent=err.message || 'Could not submit the doubt.';
  } finally { button.disabled=false; }
};
window.openStudentDoubtConversation = async function(doubtId) {
  const user = auth.currentUser;
  if (!user) return;
  const ref = db.collection('studentDoubts').doc(doubtId);
  const snap = await ref.get();
  if (!snap.exists || snap.data().userId !== user.uid) {
    alert('This doubt is not available in your account.'); return;
  }
  activeStudentDoubtId = doubtId;
  document.getElementById('doubtConversationX').hidden = false;
  document.getElementById('doubtConversationTitleX').textContent=snap.data().topic || 'Conversation';
  if (activeStudentDoubtUnsubscribe) activeStudentDoubtUnsubscribe();
  activeStudentDoubtUnsubscribe = ref.onSnapshot(async doc => {
    if (!doc.exists || doc.data().userId !== auth.currentUser?.uid) return;
    await renderStudentDoubtConversation(doc.data());
  });
};
window.closeStudentDoubtConversation = function() {
  if (activeStudentDoubtUnsubscribe) activeStudentDoubtUnsubscribe();
  activeStudentDoubtUnsubscribe=null;
  activeStudentDoubtId=null;
  document.getElementById('doubtConversationX').hidden=true;
  loadCourseDoubts();
};
window.sendStudentDoubtFollowup = async function() {
  const user = auth.currentUser;
  const statusEl=document.getElementById('doubtFollowupStatusX');
  const button=document.getElementById('doubtFollowupSubmitX');
  const message=document.getElementById('doubtFollowupTextX').value.trim();
  const files=getStudentDoubtFiles('doubtFollowupFilesX');
  if (!user || !activeStudentDoubtId) { statusEl.textContent='Open one of your doubts first.'; return; }
  if (!message && !files.length) { statusEl.textContent='Write a message or attach a file first.'; return; }
  try {
    validateStudentDoubtFiles(files);
    button.disabled=true;
    const ref=db.collection('studentDoubts').doc(activeStudentDoubtId);
    const snap=await ref.get();
    if (!snap.exists || snap.data().userId!==user.uid) throw new Error('You cannot reply to this doubt.');
    if (snap.data().status==='closed') throw new Error('This doubt is closed.');
    statusEl.textContent='Uploading attachments…';
    const attachments=await uploadStudentDoubtFiles(activeStudentDoubtId,files);
    await db.runTransaction(async tx => {
      const latest=await tx.get(ref);
      if (!latest.exists || latest.data().userId!==user.uid) throw new Error('Doubt unavailable.');
      if (latest.data().status==='closed') throw new Error('This doubt is closed.');
      const replies=Array.isArray(latest.data().replies)?latest.data().replies.slice():[];
      // Use a concrete Timestamp inside the replies array; Firestore serverTimestamp
      // transforms are not supported inside array elements.
      replies.push({
        by:'student',
        text:message,
        attachments,
        at:firebase.firestore.Timestamp.now()
      });
      // Persist the updated replies array so follow-ups actually appear in the thread.
      tx.update(ref,{
        replies,
        status:'open',
        updatedAt:firebase.firestore.FieldValue.serverTimestamp()
      });
    });
    document.getElementById('doubtFollowupTextX').value='';
    document.getElementById('doubtFollowupFilesX').value='';
    statusEl.textContent='Follow-up sent.';
    await loadCourseDoubts();
  } catch(err) {
    console.error(err);
    statusEl.textContent=err.message || 'Unable to send follow-up.';
  } finally { button.disabled=false; }
};
/* ===== END DOUBT CENTRE ===== */

/* ===== PROFILE ===== */
window.loadProfile = async function(){
  const user = auth.currentUser;
  if(!user) return;
  const field = id => document.getElementById(id);
  const setValue = (id, value) => { const el = field(id); if(el) el.value = value ?? ''; };
  const setText = (id, value) => { const el = field(id); if(el) el.textContent = value ?? ''; };

  setValue('pfEmailX', user.email || '');
  setText('pfAccEmailX', user.email || '—'); // Optional legacy element; safely ignored if absent.
  let data = {};
  try {
    const snap = await db.collection('users').doc(user.uid).get();
    if(snap.exists) data = snap.data() || {};
  } catch(err) {
    console.error('Profile load failed:', err);
    setText('pfStatusX', 'Unable to load profile. Please try again.');
    return;
  }

  setValue('pfNameX', data.name || user.displayName || '');
  setValue('pfPhoneX', data.phone || '');
  setValue('pfStateX', data.state || '');
  setValue('pfCityX', data.city || '');
  setValue('pfAddressX', data.address || '');
  setValue('pfPinX', data.pincode || '');
  const since = data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString() : '—';
  const role = (data.role === 'student') ? 'Full student' : 'Free trial';
  setText('pfMetaX', `${user.email || ''} · Member since ${since} · ${role}`);
  setText('pfStatusX', '');
};
window.saveProfile = async function(){
  const user = auth.currentUser;
  if(!user) return;
  const field = id => document.getElementById(id);
  const value = id => (field(id)?.value || '').trim();
  const status = field('pfStatusX');
  const setStatus = message => { if(status) status.textContent = message; };
  const payload = {
    name: value('pfNameX').slice(0, 120),
    phone: value('pfPhoneX').slice(0, 40),
    state: value('pfStateX').slice(0, 80),
    city: value('pfCityX').slice(0, 80),
    address: value('pfAddressX').slice(0, 500),
    pincode: value('pfPinX').slice(0, 12),
    profileUpdatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };
  if (!payload.name) { setStatus('Please enter your full name.'); return; }
  try {
    setStatus('Saving…');
    // Merge only profile fields; role, batchCode, email, and permissions remain untouched.
    await db.collection('users').doc(user.uid).set(payload, {merge: true});
    setStatus('✓ Profile saved.');
    if(state.userData) Object.assign(state.userData, payload);
  } catch(err) {
    console.error('Profile save failed:', err);
    setStatus(err && (err.code === 'permission-denied' || err.code === 'firestore/permission-denied')
      ? 'Profile saving is blocked by Firestore rules. The student profile-update rule must be updated.'
      : (err.message || 'Could not save profile.'));
  }
};

/* ===== AUTH STATE ===== */
auth.onAuthStateChanged(async user => {
  state.currentUser = user || null;
  if(!user){
    document.getElementById('loginScreenX').style.display = 'flex';
    closeStudentApp();
    return;
  }
  if(user.email === ADMIN_EMAIL){ await auth.signOut(); return; }
  document.getElementById('loginScreenX').style.display = 'none';
  document.getElementById('studentHelloX').textContent = 'Logged in as ' + (user.displayName || user.email || 'Student');
  openStudentApp();
  openStudentView('studentHomeX');
  await loadDashboard();
});
</script>
<script src="./cbe-core.js"></script>
<script src="./cbe-student.js"></script>
<script>
if (top !== self) { top.location = self.location; }
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('../sw.js').catch(function(e){ console.warn('SW:', e); });
  });
}
(function(){
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault(); deferredPrompt = e; showBtn();
  });
  function showBtn(){
    if (document.getElementById('vpInstallBtn')) return;
    var b = document.createElement('button');
    b.id = 'vpInstallBtn';
    b.textContent = '📲 Install App';
    b.style.cssText = "position:fixed;left:18px;bottom:18px;z-index:15000;border:none;border-radius:999px;padding:12px 20px;background:linear-gradient(120deg,#660708,#A4161A);color:#fff;font:800 14px 'DM Sans',sans-serif;box-shadow:0 10px 28px rgba(13,27,64,.35);cursor:pointer;";
    b.onclick = function(){ if(deferredPrompt){ deferredPrompt.prompt(); deferredPrompt = null; } b.remove(); };
    document.body.appendChild(b);
  }
  window.__vpShowInstall = showBtn;
})();
</script>
</body>
</html>
