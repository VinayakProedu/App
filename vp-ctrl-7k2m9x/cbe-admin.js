/* ============================================================
   Vinayak ProEdu — Admin console (v2)
   Depends on: cbe-core.js (window.CBE) + Firebase compat SDK.
   Renders into host divs you place in tests.html:
     #hostPapers   (paper CRUD + paper list)
     #hostAdmin    (question builder + question list)
     #hostAttempts (attempts + manual marking)
   ============================================================ */
(function () {
  'use strict';
  const C = window.CBE;
  if(!C) return console.error('cbe-core.js must load first');
  C.injectCss();
  const db = () => firebase.firestore();
  const esc = C.esc;
  const val = id => (document.getElementById(id)?.value || '').trim();
  const $ = id => document.getElementById(id);
  const lines = C.lines;

  const S = { user: null, isAdmin: false, papers: [], questions: [], attempts: [], batches: [], editQId: null, editPId: null, hotspotTargets: [], paperQuery: '' };

  /* ---------------- auth gate ---------------- */
  firebase.auth().onAuthStateChanged(async user => {
    S.user = user || null;
    S.isAdmin = !!user && String(user.email || '').toLowerCase() === 'vinayakproedu@gmail.com';
    if(!S.isAdmin) return; // students don't use this console
    await refresh();
  });

  async function refresh(){
    const [p, q, a, b] = await Promise.all([
      db().collection('mockPapers').orderBy('createdAt', 'desc').get().catch(() => ({docs: []})),
      db().collection('mockQuestions').orderBy('createdAt', 'asc').get().catch(() => ({docs: []})),
      db().collection('mockAttempts').orderBy('createdAt', 'desc').get().catch(() => ({docs: []})),
      db().collection('batches').orderBy('createdAt', 'desc').get().catch(() => ({docs: []}))
    ]);
    S.papers = p.docs.map(d => ({id: d.id, ...d.data()}));
    S.batches = b.docs.map(d => ({id: d.id, ...d.data()}));
    S.questions = q.docs.map(d => ({id: d.id, ...d.data()}));
    S.attempts = a.docs.map(d => ({id: d.id, ...d.data()})).sort((x, y) => Number(y.createdAt?.seconds || 0) - Number(x.createdAt?.seconds || 0));
    renderPaperHost();
    renderAdminHost();
    renderAttemptsHost();
    const pc = $('paperCount'), qc = $('questionCount'), ac = $('attemptCount');
    if(pc) pc.textContent = S.papers.length;
    if(qc) qc.textContent = S.questions.length;
    if(ac) ac.textContent = S.attempts.length;
  }

  /* ============================================================
     1. PAPERS
     ============================================================ */
  const LEVELS = ['Applied Knowledge', 'Applied Skills', 'Strategic Professional'];
  const DEFAULT_SECTIONS = {
    'Applied Knowledge': ['Section A - Objective Test'],
    'Applied Skills': ['Section A - Objective Test', 'Section B - Objective Test Case', 'Section C - Constructed Response'],
    'Strategic Professional': ['Section A - Constructed Response', 'Section B - Constructed Response']
  };

  function batchName(code){
    const b = S.batches.find(x => String(x.code || x.id) === String(code));
    return b ? (b.name || b.code || code) : code;
  }
  function selectedPaperBatchCodes(){
    return [...document.querySelectorAll('[data-paper-batch]:checked')].map(x => x.value);
  }
  function renderPaperHost(){
    const host = $('hostPapers');
    if(!host) return;
    const totalQ = S.questions.length;
    const pending = S.attempts.filter(a => a.status === 'pending_marking').length;
    const assigned = S.papers.filter(p => Array.isArray(p.batchCodes) && p.batchCodes.length).length;
    host.innerHTML = `
    <style>
      .vp-admin-wrap{display:grid;gap:16px;color:#17233b}
      .vp-admin-hero{background:linear-gradient(125deg,#0D1B40,#18386b);color:#fff;border-radius:18px;padding:22px;display:flex;justify-content:space-between;gap:18px;align-items:center;flex-wrap:wrap}
      .vp-admin-hero h2{margin:0 0 6px;font:700 1.45rem 'Playfair Display',serif}
      .vp-admin-hero p{margin:0;color:#dbe6f8;font-size:.9rem;max-width:620px;line-height:1.55}
      .vp-admin-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
      .vp-admin-kpi{padding:14px 16px;border:1px solid #e5eaf2;border-radius:14px;background:#fff}
      .vp-admin-kpi span{display:block;color:#718096;font-size:.72rem;font-weight:800;letter-spacing:.8px;text-transform:uppercase}
      .vp-admin-kpi strong{display:block;color:#0D1B40;font-size:1.55rem;margin-top:4px}
      .vp-admin-panel{padding:18px;background:#fff;border:1px solid #e5eaf2;border-radius:16px;box-shadow:0 4px 18px rgba(13,27,64,.035)}
      .vp-admin-panel h3{margin:0 0 5px;color:#0D1B40;font:700 1.12rem 'Playfair Display',serif}
      .vp-admin-sub{margin:0 0 15px;color:#718096;font-size:.88rem;line-height:1.5}
      .vp-admin-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .vp-admin-field label{display:block;font-size:.72rem;font-weight:800;letter-spacing:.8px;text-transform:uppercase;color:#64748b;margin-bottom:6px}
      .vp-admin-field input,.vp-admin-field select,.vp-admin-field textarea{width:100%;box-sizing:border-box;padding:11px 13px;border:1px solid #dbe2ec;border-radius:10px;font:inherit;background:#fff;color:#17233b}
      .vp-admin-field textarea{resize:vertical}
      .vp-admin-batches{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;padding:12px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;max-height:220px;overflow:auto}
      .vp-admin-batch{display:flex;align-items:flex-start;gap:8px;padding:9px 10px;border:1px solid #e5eaf2;border-radius:10px;background:#fff;font-size:.85rem}
      .vp-admin-batch input{margin-top:3px}
      .vp-admin-paper{padding:15px;border:1px solid #e5eaf2;border-radius:14px;background:#fff}
      .vp-admin-paper:hover{border-color:#b9c9e2;box-shadow:0 5px 18px rgba(13,27,64,.06)}
      .vp-admin-tag{display:inline-block;padding:4px 9px;border-radius:999px;background:#eef4ff;color:#0D1B40;font-size:.7rem;font-weight:800;margin:0 5px 5px 0}
      .vp-admin-actions{display:flex;gap:8px;flex-wrap:wrap}
      .vp-admin-btn{border:0;border-radius:9px;padding:9px 13px;cursor:pointer;font:700 .85rem 'DM Sans',Arial,sans-serif}
      .vp-admin-primary{background:linear-gradient(135deg,#0D1B40,#24477f);color:#fff}
      .vp-admin-gold{background:linear-gradient(135deg,#C9922A,#E8AA48);color:#111}
      .vp-admin-soft{background:#eff4fb;color:#0D1B40;border:1px solid #dbe4f0}
      @media(max-width:760px){.vp-admin-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.vp-admin-grid{grid-template-columns:1fr}}
    </style>
    <div class="vp-admin-wrap">
      <section class="vp-admin-hero">
        <div><div style="font-size:.7rem;font-weight:900;letter-spacing:1.7px;color:#E8AA48;text-transform:uppercase;margin-bottom:7px;">VINAYAK PROEDU · EXAM CONTROL CENTRE</div>
          <h2>Mock Exam Management</h2>
          <p>Create ACCA-style papers, organise question banks, control batch access and monitor student attempts from one place. A paper can be assigned to multiple batches without duplicating its questions.</p>
        </div>
        <div style="min-width:155px;padding:13px 16px;border:1px solid rgba(255,255,255,.2);border-radius:13px;background:rgba(255,255,255,.08);">
          <div style="font-size:.7rem;color:#cbd5e1;font-weight:800;text-transform:uppercase;letter-spacing:1px;">Batches loaded</div>
          <div style="font-size:1.8rem;font-weight:900;margin-top:3px;">${S.batches.length}</div>
          <div style="font-size:.75rem;color:#cbd5e1;">from existing Batch Loader</div>
        </div>
      </section>
      <section class="vp-admin-kpis">
        <div class="vp-admin-kpi"><span>Total papers</span><strong>${S.papers.length}</strong></div>
        <div class="vp-admin-kpi"><span>Question bank</span><strong>${totalQ}</strong></div>
        <div class="vp-admin-kpi"><span>Student attempts</span><strong>${S.attempts.length}</strong></div>
        <div class="vp-admin-kpi"><span>Pending marking</span><strong>${pending}</strong></div>
      </section>
      <section class="vp-admin-panel">
        <h3>${S.editPId ? 'Edit paper details' : 'Create a new paper'}</h3>
        <p class="vp-admin-sub">Set the paper identity and exam rules first. Then select the batches allowed to see it. Batch codes are used internally; students will see the paper code only.</p>
        <div class="vp-admin-grid">
          <div class="vp-admin-field"><label>Paper code *</label><input id="apCode" placeholder="FR, AA, PM, SBL…"></div>
          <div class="vp-admin-field"><label>Paper title *</label><input id="apTitle" placeholder="Financial Reporting"></div>
          <div class="vp-admin-field"><label>ACCA level</label><select id="apLevel">${LEVELS.map(l => `<option>${l}</option>`).join('')}</select></div>
          <div class="vp-admin-field"><label>Time limit (minutes)</label><input id="apTime" type="number" min="1" value="90"></div>
          <div class="vp-admin-field"><label>Total marks</label><input id="apMarks" type="number" min="1" value="100"></div>
          <div class="vp-admin-field"><label>Allowed attempts per student</label><input id="apAttempts" type="number" min="1" value="1"></div>
          <div class="vp-admin-field"><label>Section layout (one section per line)</label><textarea id="apSections" rows="3" placeholder="Leave blank to use ACCA defaults"></textarea></div>
          <div class="vp-admin-field"><label>Exam instructions</label><textarea id="apInstructions" rows="3" placeholder="Instructions shown to students in Help → Exam Instructions"></textarea></div>
        </div>
        <div style="margin-top:14px;padding:14px;border:1px solid #dbe4f0;border-radius:13px;background:#f8fafc;">
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px;">
            <div><strong style="color:#0D1B40;">Batch access</strong><div style="font-size:.8rem;color:#64748b;margin-top:2px;">Select one or more batches. Unselected papers stay hidden from students.</div></div>
            <div class="vp-admin-actions"><button type="button" class="vp-admin-btn vp-admin-soft" id="apSelectAll">Select all</button><button type="button" class="vp-admin-btn vp-admin-soft" id="apClearBatches">Clear selection</button></div>
          </div>
          <div id="apBatchPicker" class="vp-admin-batches">
            ${S.batches.length ? S.batches.map(b => `<label class="vp-admin-batch"><input type="checkbox" data-paper-batch value="${esc(String(b.code || b.id))}"><span><strong>${esc(b.name || b.code || 'Unnamed batch')}</strong><br><small style="color:#64748b;">${esc(b.code || b.id)}</small></span></label>`).join('') : '<div style="color:#64748b;font-size:.85rem;">No batches found. Create batches in the existing Batch Manager first, then refresh this page.</div>'}
          </div>
          <div id="apBatchHint" style="font-size:.78rem;color:#64748b;margin-top:8px;">0 batches selected</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;">
          <label style="display:flex;align-items:center;gap:8px;font-weight:700;color:#334155;font-size:.88rem;"><input id="apLocked" type="checkbox" style="width:auto;"> Keep paper locked (hidden even from assigned batches)</label>
        </div>
        <div class="vp-admin-actions" style="margin-top:15px;">
          <button class="vp-admin-btn vp-admin-gold" id="apSave">${S.editPId ? 'Update paper' : 'Save paper'}</button>
          <button class="vp-admin-btn vp-admin-soft" id="apClear">Reset form</button>
          <span id="apStatus" style="font-size:.84rem;color:#0f7a2a;font-weight:700;align-self:center;"></span>
        </div>
      </section>
      <section class="vp-admin-panel">
        <div style="display:flex;justify-content:space-between;gap:12px;align-items:end;flex-wrap:wrap;">
          <div><h3 style="margin-bottom:4px;">Paper library & batch assignments</h3><p class="vp-admin-sub" style="margin-bottom:0;">Edit a paper to change its batch access. Assignments are stored separately from questions, so the same paper can serve multiple batches.</p></div>
          <input id="apSearch" placeholder="Search paper code or title…" style="min-width:230px;padding:10px 12px;border:1px solid #dbe2ec;border-radius:10px;font:inherit;">
        </div>
        <div id="apList" style="margin-top:14px;display:grid;gap:10px;"></div>
      </section>
    </div>`;

    $('apSave').onclick = savePaper;
    $('apClear').onclick = clearPaper;
    $('apSelectAll').onclick = () => { host.querySelectorAll('[data-paper-batch]').forEach(x => x.checked = true); updateBatchHint(); };
    $('apClearBatches').onclick = () => { host.querySelectorAll('[data-paper-batch]').forEach(x => x.checked = false); updateBatchHint(); };
    $('apBatchPicker').addEventListener('change', updateBatchHint);
    $('apSearch').value = S.paperQuery || '';
    $('apSearch').oninput = () => { S.paperQuery = $('apSearch').value.trim().toLowerCase(); renderPaperList(); };
    renderPaperList();
    updateBatchHint();
  }
  function updateBatchHint(){
    const chosen = selectedPaperBatchCodes();
    const hint = $('apBatchHint');
    if(hint) hint.textContent = `${chosen.length} batch${chosen.length === 1 ? '' : 'es'} selected`;
  }
  function renderPaperList(){
    const list = $('apList');
    if(!list) return;
    const query = S.paperQuery || '';
    const papers = S.papers.filter(p => !query || `${p.code || ''} ${p.title || ''}`.toLowerCase().includes(query));
    list.innerHTML = papers.map(p => {
      const n = S.questions.filter(q => String(q.paperId) === String(p.id)).length;
      const qMarks = S.questions.filter(q => String(q.paperId) === String(p.id)).reduce((a, q) => a + Number(q.marks || 0), 0);
      const codes = Array.isArray(p.batchCodes) ? p.batchCodes : [];
      const assignedNames = codes.map(batchName);
      const attempts = S.attempts.filter(a => String(a.paperId) === String(p.id)).length;
      return `<article class="vp-admin-paper">
        <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap;">
          <div style="min-width:220px;flex:1;">
            <div><span class="vp-admin-tag">${esc(p.code || 'NO CODE')}</span>${p.locked ? '<span class="vp-admin-tag" style="background:#fff1f2;color:#be123c;">Locked</span>' : ''}<span class="vp-admin-tag">${codes.length} batch${codes.length === 1 ? '' : 'es'}</span></div>
            <strong style="color:#0D1B40;font-size:1rem;">${esc(p.title || '')}</strong>
            <div style="font-size:.8rem;color:#64748b;margin-top:4px;">${esc(p.level || '')} · ${Number(p.timeLimit || 0)} min · ${Number(p.totalMarks || 0)} marks · ${Math.max(1,Number(p.attemptLimit || 1))} attempt(s)</div>
            <div style="font-size:.8rem;color:#64748b;margin-top:6px;">${n} questions · ${qMarks} configured question marks · ${attempts} attempts recorded</div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:9px;">${assignedNames.length ? assignedNames.map(x => `<span class="vp-admin-tag" style="background:#f1f5f9;color:#475569;">${esc(x)}</span>`).join('') : '<span style="font-size:.78rem;color:#b45309;">Not assigned — hidden from students</span>'}</div>
          </div>
          <div class="vp-admin-actions"><button class="vp-admin-btn vp-admin-soft" data-editp="${p.id}">Edit details / batches</button><button class="vp-admin-btn" data-delp="${p.id}" style="background:#fff1f2;color:#b91c1c;border:1px solid #fecaca;">Delete</button></div>
        </div>
      </article>`;
    }).join('') || '<div style="padding:16px;border:1px dashed #d9e2ef;border-radius:12px;color:#64748b;">No matching papers found.</div>';
    list.querySelectorAll('[data-editp]').forEach(b => b.onclick = () => editPaper(b.dataset.editp));
    list.querySelectorAll('[data-delp]').forEach(b => b.onclick = () => delPaper(b.dataset.delp));
  }
  async function savePaper(){
    const code = val('apCode').toUpperCase(), title = val('apTitle'), level = val('apLevel');
    if(!code || !title) return $('apStatus').textContent = 'Paper code and title are required.';
    const batchCodes = selectedPaperBatchCodes();
    if(!batchCodes.length) return $('apStatus').textContent = 'Assign this paper to at least one batch before saving.';
    const sectionsTxt = val('apSections');
    const sections = sectionsTxt ? lines(sectionsTxt) : (DEFAULT_SECTIONS[level] || []);
    const payload = {
      code, title, level, sections, batchCodes,
      timeLimit: Number(val('apTime')) || 90,
      totalMarks: Number(val('apMarks')) || 100,
      attemptLimit: Math.max(1, Number(val('apAttempts')) || 1),
      locked: !!$('apLocked').checked,
      instructions: val('apInstructions'),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    if(S.editPId){
      await db().collection('mockPapers').doc(S.editPId).set(payload, {merge: true});
      $('apStatus').textContent = 'Paper updated ✓';
    }else{
      payload.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      await db().collection('mockPapers').add(payload);
      $('apStatus').textContent = 'Paper saved ✓';
    }
    clearPaper();
    await refresh();
  }
  function clearPaper(){
    ['apCode','apTitle','apSections','apInstructions'].forEach(id => $(id).value = '');
    $('apTime').value = 90; $('apMarks').value = 100; $('apAttempts').value = 1; $('apLocked').checked = false;
    $('apLevel').value = 'Applied Skills';
    document.querySelectorAll('[data-paper-batch]').forEach(x => x.checked = false);
    updateBatchHint();
    S.editPId = null;
    $('apSave').textContent = 'Save Paper';
    $('apStatus').textContent = '';
  }
  function editPaper(id){
    const p = S.papers.find(x => x.id === id);
    if(!p) return;
    S.editPId = id;
    $('apCode').value = p.code || ''; $('apTitle').value = p.title || ''; $('apLevel').value = p.level || 'Applied Skills';
    $('apTime').value = p.timeLimit || 90; $('apMarks').value = p.totalMarks || 100;
    $('apAttempts').value = p.attemptLimit || 1; $('apLocked').checked = !!p.locked;
    $('apSections').value = Array.isArray(p.sections) ? p.sections.join('\n') : '';
    $('apInstructions').value = p.instructions || '';
    const assigned = Array.isArray(p.batchCodes) ? p.batchCodes.map(String) : [];
    document.querySelectorAll('[data-paper-batch]').forEach(x => x.checked = assigned.includes(String(x.value)));
    updateBatchHint();
    $('apSave').textContent = 'Update paper';
    window.scrollTo({top: 0, behavior: 'smooth'});
  }
  async function delPaper(id){
    if(!confirm('Delete this paper and ALL its questions?')) return;
    const snap = await db().collection('mockQuestions').where('paperId', '==', id).get();
    const batch = db().batch();
    snap.forEach(d => batch.delete(d.ref));
    batch.delete(db().collection('mockPapers').doc(id));
    await batch.commit();
    await refresh();
  }

  /* ============================================================
     2. QUESTION BUILDER
     ============================================================ */
  const typeOptions = () => {
    const groups = {};
    Object.entries(C.TYPES).forEach(([k, t]) => { (groups[t.group] = groups[t.group] || []).push([k, t]); });
    return Object.entries(groups).map(([g, list]) => `<optgroup label="${esc(g)}">${list.map(([k, t]) => `<option value="${k}">${esc(t.label)}</option>`).join('')}</optgroup>`).join('');
  };
  const fld = (id, label, ph = '', type = 'text', valN = '') =>
    `<div><label style="display:block;font-size:.76rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#6B7280;margin-bottom:6px;">${label}</label>
     <input id="${id}" type="${type}" value="${valN}" placeholder="${esc(ph)}" style="width:100%;padding:11px 13px;border:1px solid #e5e7eb;border-radius:12px;font:inherit;"></div>`;
  const area = (id, label, ph = '', rows = 3) =>
    `<div style="margin-top:10px;"><label style="display:block;font-size:.76rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#6B7280;margin-bottom:6px;">${label}</label>
     <textarea id="${id}" rows="${rows}" placeholder="${esc(ph)}" style="width:100%;padding:11px 13px;border:1px solid #e5e7eb;border-radius:12px;font:inherit;"></textarea></div>`;

  function renderAdminHost(){
    const host = $('hostAdmin');
    if(!host) return;
    const crCount = S.questions.filter(q => C.CR_TYPES.includes(q.type)).length;
    const objectiveCount = S.questions.length - crCount;
    host.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px;">
      <div style="padding:13px 15px;background:#0D1B40;color:#fff;border-radius:13px;"><div style="font-size:.7rem;opacity:.75;font-weight:800;text-transform:uppercase;">Question bank</div><strong style="font-size:1.5rem;">${S.questions.length}</strong></div>
      <div style="padding:13px 15px;background:#fff;border:1px solid #e5eaf2;border-radius:13px;"><div style="font-size:.7rem;color:#64748b;font-weight:800;text-transform:uppercase;">Objective questions</div><strong style="font-size:1.5rem;color:#0D1B40;">${objectiveCount}</strong></div>
      <div style="padding:13px 15px;background:#fff;border:1px solid #e5eaf2;border-radius:13px;"><div style="font-size:.7rem;color:#64748b;font-weight:800;text-transform:uppercase;">Constructed response</div><strong style="font-size:1.5rem;color:#0D1B40;">${crCount}</strong></div>
      <div style="padding:13px 15px;background:#fff;border:1px solid #e5eaf2;border-radius:13px;"><div style="font-size:.7rem;color:#64748b;font-weight:800;text-transform:uppercase;">Papers with questions</div><strong style="font-size:1.5rem;color:#0D1B40;">${new Set(S.questions.map(q => q.paperId)).size}</strong></div>
    </div>
    <div class="panel" style="padding:18px;background:#fff;border:1px solid #e5e7eb;border-radius:16px;margin-bottom:16px;">
      <h2 style="margin:0 0 4px;font-family:'Playfair Display',serif;color:#0D1B40;">Question Studio</h2>
      <p style="margin:0 0 14px;color:#6B7280;font-size:.9rem;">Build, preview and maintain your ACCA-style question bank. Choose a paper first, select the question format, then use the student-view preview before saving.</p>
      <div style="padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;color:#475569;font-size:.82rem;margin-bottom:14px;"><strong style="color:#0D1B40;">Recommended workflow:</strong> Paper → Question type → Requirement and scenario → Answers / marking guide → Preview → Save.</div>
      <div style="display:grid;grid-template-columns:1.4fr 1fr 90px;gap:12px;">
        <div><label style="display:block;font-size:.76rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#6B7280;margin-bottom:6px;">Paper</label>
          <select id="qbPaper" style="width:100%;padding:12px 14px;border:1px solid #e5e7eb;border-radius:12px;font:inherit;">
            <option value="">Select paper…</option>${S.papers.map(p => `<option value="${p.id}">${esc(p.code || '')} - ${esc(p.title || '')}</option>`).join('')}
          </select></div>
        <div><label style="display:block;font-size:.76rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#6B7280;margin-bottom:6px;">Question Type</label>
          <select id="qbType" style="width:100%;padding:12px 14px;border:1px solid #e5e7eb;border-radius:12px;font:inherit;">${typeOptions()}</select></div>
        <div><label style="display:block;font-size:.76rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#6B7280;margin-bottom:6px;">Order</label>
          <input id="qbOrder" type="number" min="1" value="1" style="width:100%;padding:12px 14px;border:1px solid #e5e7eb;border-radius:12px;font:inherit;"></div>
      </div>
      ${area('qbHeading', 'Requirement / Main Question (shown bold at the top, e.g. "(a) Explain… (4 marks)")')}
      ${area('qbScenario', 'Scenario / Question Text (line breaks preserved)')}
      ${area('qbExhibits', 'Exhibit Image URLs (one per line — tables, screenshots, exhibits)', 'https://…')}
      <div id="qbDynamic"></div>
      <div id="qbMarksWrap" style="margin-top:10px;max-width:160px;">${fld('qbMarks', 'Marks', 'e.g. 2', 'number', 2)}</div>
      ${area('qbExplanation', 'Explanation / Feedback (shown to the student after submission)')}
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
        <button id="qbSave" style="border:none;border-radius:12px;padding:11px 20px;cursor:pointer;font-weight:800;font:inherit;background:linear-gradient(135deg,#C9922A,#E8AA48);color:#111;">Save Question</button>
        <button id="qbCancel" style="display:none;border:none;border-radius:12px;padding:11px 16px;cursor:pointer;font-weight:800;font:inherit;background:#eff6ff;color:#0D1B40;border:1px solid #dbe4f0;">Cancel Edit</button>
        <button id="qbPreview" style="border:none;border-radius:12px;padding:11px 16px;cursor:pointer;font-weight:800;font:inherit;background:#eff6ff;color:#0D1B40;border:1px solid #dbe4f0;">👁 Preview (student view)</button>
        <button id="qbExportCsv" type="button" style="border:1px solid #dbe4f0;border-radius:12px;padding:11px 16px;cursor:pointer;font-weight:800;font:inherit;background:#eff4fb;color:#0D1B40;">⬇ Export Questions CSV</button>
        <label for="qbImportCsv" style="display:inline-flex;align-items:center;border:1px solid #dbe4f0;border-radius:12px;padding:11px 16px;cursor:pointer;font-weight:800;font:inherit;background:#eff4fb;color:#0D1B40;">⬆ Import Questions CSV</label>
        <input id="qbImportCsv" type="file" accept=".csv,text/csv" style="display:none;">
        <span id="qbCsvStatus" style="font-size:.82rem;color:#64748b;align-self:center;"></span>
        <span id="qbStatus" style="font-size:.85rem;font-weight:700;align-self:center;"></span>
      </div>
      <div id="qbPreviewBox" style="display:none;margin-top:16px;"></div>
    </div>
    <div class="panel" style="padding:18px;background:#fff;border:1px solid #e5e7eb;border-radius:16px;">
      <h2 style="margin:0 0 10px;font-family:'Playfair Display',serif;color:#0D1B40;">Existing Questions</h2>
      <div id="qbList" style="display:grid;gap:10px;"></div>
    </div>`;

    $('qbType').onchange = buildDynamic;
    $('qbPaper').onchange = buildDynamic;
    $('qbSave').onclick = saveQuestion;
    $('qbCancel').onclick = () => clearBuilder();
    $('qbPreview').onclick = previewQuestion;
    $('qbExportCsv').onclick = exportQuestionsCsv;
    $('qbImportCsv').onchange = importQuestionsCsv;
    buildDynamic();
    renderQuestionList();
  }

  /* ---------------- Question bank CSV import / export ----------------
     The question_json column preserves the complete CBE question schema,
     including nested Section B OT-case subquestions. The other columns are
     human-readable reference fields. Import always targets the paper selected
     in Question Studio and creates new question documents (never overwrites).
  ----------------------------------------------------------------------- */
  function exportQuestionsCsv(){
    const paperId = val('qbPaper');
    if(!paperId) return alert('Select a paper first.');
    const paper = S.papers.find(p => String(p.id) === String(paperId));
    const qs = S.questions.filter(q => String(q.paperId) === String(paperId)).sort((x,y) => Number(x.order||0)-Number(y.order||0));
    if(!qs.length) return alert('There are no questions in the selected paper to export.');
    const headers = ['paperCode','paperTitle','order','section','type','heading','scenario','marks','explanation','question_json'];
    const rows = [headers];
    qs.forEach(q => {
      const raw = {...q};
      delete raw.id; delete raw.createdAt; delete raw.updatedAt;
      rows.push([
        paper?.code || q.paperCode || '', paper?.title || q.paperTitle || '', q.order || '',
        q.section || '', q.type || '', q.heading || q.mainQuestion || '',
        q.scenario || q.question || '', q.marks ?? '', q.explanation || '', JSON.stringify(raw)
      ]);
    });
    downloadCsv(`VinayakProEdu-questions-${String(paper.code||'paper').replace(/[^a-z0-9_-]+/gi,'_')}.csv`, rows);
    const status = $('qbCsvStatus'); if(status) status.textContent = `${qs.length} question(s) exported.`;
  }

  async function importQuestionsCsv(e){
    const file = e.target.files?.[0]; if(!file) return;
    const status = $('qbCsvStatus');
    try{
      const paperId = val('qbPaper');
      if(!paperId) throw new Error('Select the destination paper before importing.');
      const paper = S.papers.find(p => String(p.id) === String(paperId));
      if(!paper) throw new Error('The selected destination paper could not be found.');
      const rows = parseCsv(await file.text());
      const headers = (rows.shift() || []).map(x => x.trim());
      const jsonCol = headers.indexOf('question_json');
      if(jsonCol < 0) throw new Error('This CSV is not a Vinayak ProEdu question export. It must contain the question_json column.');
      const parsed = [];
      for(let i=0;i<rows.length;i++){
        const row = rows[i]; if(!row.some(x => String(x||'').trim())) continue;
        let raw;
        try{ raw = JSON.parse(row[jsonCol] || '{}'); }catch(_){ throw new Error(`Invalid question JSON on CSV row ${i+2}.`); }
        if(!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error(`Question data on CSV row ${i+2} is not a valid object.`);
        delete raw.id; delete raw.createdAt; delete raw.updatedAt;
        raw.paperId = paper.id; raw.paperCode = paper.code || ''; raw.paperTitle = paper.title || '';
        const normalized = C.normalize(raw);
        const validation = C.validate(normalized);
        if(validation) throw new Error(`Row ${i+2} (${raw.type || 'unknown type'}): ${validation}`);
        parsed.push({...raw, ...normalized, paperId:paper.id, paperCode:paper.code||'', paperTitle:paper.title||'', mainQuestion:normalized.heading || raw.mainQuestion || '', question:normalized.scenario || normalized.sentence || normalized.caseIntro || raw.question || ''});
      }
      if(!parsed.length) throw new Error('No question rows were found in this CSV.');
      if(!confirm(`Import ${parsed.length} question(s) into ${paper.code || paper.title}? Existing questions will not be overwritten.`)) return;
      let batch = db().batch(), count = 0;
      for(const q of parsed){
        const ref = db().collection('mockQuestions').doc();
        batch.set(ref, {...q, createdAt:firebase.firestore.FieldValue.serverTimestamp(), updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
        count++;
        if(count % 400 === 0){ await batch.commit(); batch = db().batch(); }
      }
      if(count % 400 !== 0) await batch.commit();
      if(status) status.textContent = `${count} question(s) imported. Refreshing…`;
      await refresh();
      if($('qbPaper')) $('qbPaper').value = paper.id;
      const refreshedStatus = $('qbCsvStatus');
      if(refreshedStatus) refreshedStatus.textContent = `${count} question(s) imported successfully.`;
    }catch(err){
      console.error('[question CSV import]',err);
      if(status) status.textContent = 'Import failed: ' + (err.message || 'Unknown error');
      else alert('Import failed: ' + (err.message || 'Unknown error'));
    }finally{ e.target.value = ''; }
  }

  /* per-type dynamic fields */
  function buildDynamic(){
    const t = val('qbType');
    const d = $('qbDynamic');
    S.hotspotTargets = [];
    const needsOptions = ['mcq', 'multi', 'dropdown'].includes(t);
    let html = '';
    if(needsOptions){
      html += area('qbOptions', 'Options (one per line)', 'Option 1\nOption 2\nOption 3\nOption 4');
      if(t === 'mcq') html += fld('qbCorrect', 'Correct Option Index (0 = first line)', '1', 'number', '');
      if(t === 'multi') html += fld('qbCorrect', 'Correct Option Indices, comma separated', '0,2', 'text', '');
      if(t === 'dropdown') html += area('qbSentence', 'Sentence With Blank (use [blank] where the dropdown goes)', 'Revenue is recognised when [blank].', 2);
    }
    if(t === 'number'){
      html += fld('qbCorrect', 'Correct Answer', '660000');
      html += fld('qbAlts', 'Acceptable Alternatives (comma separated)', '660,000 | 660000.00');
    }
    if(t === 'fill'){
      html += area('qbSentence', 'Sentence With Blanks', 'Use {{1}}, {{2}} … or [blank] or ____', 2);
      html += area('qbAnswers', 'Answers (one per line, blank 1 first)', 'Paris\nEuro');
      html += area('qbAlts', 'Alternatives (one line per blank, comma separated — optional)', 'PARIS, France\nEUR', 2);
    }
    if(t === 'hotspot'){
      html += fld('qbHotspotImg', 'Hotspot Image URL', 'https://…');
      html += `<div id="qbHotspotPrev" style="margin-top:10px;"></div>`;
      html += `<div class="cbe-note">Paste the image URL, then click the preview to add target point(s). Students must click within ~25px of a target to score.</div>`;
    }
    if(t === 'dragmatch'){
      html += area('qbPairs', 'Pairs (one "item = match" per line)', 'Depreciation = Income statement\nClosing inventory = Statement of financial position');
    }
    if(t === 'case'){
      html += area('qbCaseIntro', 'Case Introduction (shared scenario for all sub-questions)');
      html += `<div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <strong style="color:#0D1B40;">Sub-questions</strong>
        <button id="qbAddSub" style="border:none;border-radius:10px;padding:8px 14px;cursor:pointer;font-weight:800;font:inherit;background:#eff6ff;color:#0D1B40;border:1px solid #dbe4f0;">+ Add sub-question</button>
      </div>
      <div id="qbSubs" style="display:grid;gap:12px;margin-top:10px;"></div>
      <div class="cbe-note">Marks are the sum of sub-question marks. For each Multiple Response sub-question, you can optionally enable auto split marking to award equal partial marks for each correct option selected.</div>`;
    }
    if(C.CR_TYPES.includes(t)){
      html += area('qbRubric', 'Marking Guide / Rubric (visible to the tutor while marking — REQUIRED for constructed response)', '1 mark for each valid point, max 4…', 3);
      html += area('qbModel', 'Model Answer / Solution (visible to the tutor while marking — optional)', 'The ideal answer or key points…', 3);
      html += `<div class="cbe-note" style="background:#fffbe6;border:1px solid #e5d9a0;border-radius:10px;padding:10px;">Constructed-response questions are <strong>never auto-marked</strong> — the student's whole attempt is sent to you for manual marking, exactly like the real ACCA CBE.</div>`;
    }
    d.innerHTML = html;
    $('qbMarksWrap').style.display = (t === 'case') ? 'none' : '';
    if(t === 'case') addSub();
    if(t === 'hotspot'){
      $('qbHotspotImg').addEventListener('input', drawHotspotPrev);
      drawHotspotPrev();
    }
    if(t === 'case') $('qbAddSub').onclick = addSub;
  }

  function addSub(data){
    const box = $('qbSubs');
    const i = box.children.length;
    const div = document.createElement('div');
    div.className = 'cbe-sub';
    div.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <strong style="color:#0D1B40;font-size:.9rem;">Sub-question ${i + 1}</strong>
        <button type="button" class="qb-del-sub" style="border:none;background:#fef2f2;color:#b91c1c;border-radius:8px;padding:5px 10px;cursor:pointer;font-weight:800;font:inherit;">Remove</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 130px 80px;gap:10px;">
        <select class="qb-sub-type" style="padding:10px;border:1px solid #e5e7eb;border-radius:10px;font:inherit;">
          ${C.SUB_TYPES.map(s => `<option value="${s}">${C.TYPES[s].label}</option>`).join('')}
        </select>
        <input class="qb-sub-marks" type="number" min="1" value="${data?.marks || 2}" style="padding:10px;border:1px solid #e5e7eb;border-radius:10px;font:inherit;" title="Marks">
        <span style="align-self:center;font-size:.8rem;color:#6B7280;">marks</span>
      </div>
      <textarea class="qb-sub-q" rows="2" placeholder="Sub-question text…" style="width:100%;margin-top:8px;padding:10px;border:1px solid #e5e7eb;border-radius:10px;font:inherit;">${esc(data?.question || '')}</textarea>
      <textarea class="qb-sub-options" rows="3" placeholder="Options (one per line) — for MCQ / Multiple Response / Dropdown" style="width:100%;margin-top:6px;padding:10px;border:1px solid #e5e7eb;border-radius:10px;font:inherit;display:none;">${esc((data?.options || []).join('\n'))}</textarea>
      <div class="qb-sub-drag-wrap" style="display:none;margin-top:7px;"><textarea class="qb-sub-pairs" rows="3" placeholder="Matching pairs, one per line: Item = Match" style="width:100%;padding:10px;border:1px solid #e5e7eb;border-radius:10px;font:inherit;">${esc((data?.pairs||[]).map(p=>`${p.drag} = ${p.drop}`).join('\n'))}</textarea><small style="color:#64748b;">At least two pairs. The right-hand labels become drop zones.</small></div>
      <div class="qb-sub-hotspot-wrap" style="display:none;margin-top:7px;"><input class="qb-sub-hotspot-img" placeholder="Hotspot image URL" value="${esc(data?.hotspotImage||'')}" style="width:100%;padding:10px;border:1px solid #e5e7eb;border-radius:10px;font:inherit;"><div class="qb-sub-hotspot-preview" style="margin-top:8px;"></div><small style="display:block;color:#64748b;margin-top:6px;">Click and drag over the full correct area to draw a target rectangle. Draw multiple areas if required. Click an existing rectangle to remove it.</small></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px;">
        <input class="qb-sub-correct" placeholder="Correct: option index (or comma indices, or the number)" value="${esc(data ? String(Array.isArray(data.correct) ? data.correct.join(',') : data.correct) : '')}" style="padding:10px;border:1px solid #e5e7eb;border-radius:10px;font:inherit;">
        <input class="qb-sub-alts" placeholder="Alternatives (comma separated) — number/fill only" value="${esc((data?.alts || []).join(', '))}" style="padding:10px;border:1px solid #e5e7eb;border-radius:10px;font:inherit;">
      </div>
      <label class="qb-sub-split-wrap" style="display:${data?.type === 'multi' ? 'flex' : 'none'};align-items:flex-start;gap:9px;margin-top:9px;padding:10px 12px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;color:#0D1B40;font-size:.84rem;font-weight:700;">
        <input class="qb-sub-auto-split" type="checkbox" ${data?.autoSplitMarking ? 'checked' : ''} style="margin-top:2px;">
        <span>Enable auto split marking for this question
          <small style="display:block;font-weight:500;color:#475569;margin-top:3px;">For Multiple Response questions: award equal partial marks for each correct option selected. No negative marks for incorrect selections.</small>
        </span>
      </label>`;
    box.appendChild(div);
    div._hotspotTargets = (data?.targets || []).map(t => ({...t}));
    const subHotImg = div.querySelector('.qb-sub-hotspot-img');
    subHotImg.addEventListener('input', () => drawSubHotspotPrev(div));
    const typeSel = div.querySelector('.qb-sub-type');
    const optsTa = div.querySelector('.qb-sub-options');
    const splitWrap = div.querySelector('.qb-sub-split-wrap');
    const sync = () => {
      optsTa.style.display = ['mcq', 'multi', 'dropdown'].includes(typeSel.value) ? '' : 'none';
      splitWrap.style.display = typeSel.value === 'multi' ? 'flex' : 'none';
      div.querySelector('.qb-sub-drag-wrap').style.display = typeSel.value === 'dragmatch' ? '' : 'none';
      div.querySelector('.qb-sub-hotspot-wrap').style.display = typeSel.value === 'hotspot' ? '' : 'none';
    };
    typeSel.onchange = sync;
    if(data?.type) typeSel.value = data.type;
    sync();
    if(data?.type === 'hotspot' && data?.hotspotImage) drawSubHotspotPrev(div);
    div.querySelector('.qb-del-sub').onclick = () => {
      div.remove();
      [...box.children].forEach((c, j) => c.querySelector('strong').textContent = 'Sub-question ' + (j + 1));
    };
  }

  function targetRegionHtml(t){
    if(Number.isFinite(Number(t.w)) && Number.isFinite(Number(t.h))){
      return `<span class="cbe-target-region" data-region="${t.x},${t.y},${t.w},${t.h}" style="left:${t.x/10}%;top:${t.y/10}%;width:${t.w/10}%;height:${t.h/10}%;"></span>`;
    }
    return `<span class="cbe-dot" data-legacy="${t.x},${t.y}" style="left:${t.x}px;top:${t.y}px;"></span>`;
  }
  function bindRegionDrawing(wrap, getTargets, setTargets){
    const img = wrap.querySelector('img');
    if(!img) return;
    let start = null, preview = null, pointerId = null;
    wrap.querySelectorAll('.cbe-target-region').forEach(el => el.addEventListener('click', e => {
      e.stopPropagation();
      const key = el.dataset.region;
      setTargets(getTargets().filter(t => `${t.x},${t.y},${t.w},${t.h}` !== key));
    }));
    img.addEventListener('pointerdown', e => {
      if(e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      const r = img.getBoundingClientRect();
      const point = {x:Math.max(0,Math.min(1000,Math.round((e.clientX-r.left)/r.width*1000))),y:Math.max(0,Math.min(1000,Math.round((e.clientY-r.top)/r.height*1000)))};
      start = point; pointerId = e.pointerId;
      preview = document.createElement('span'); preview.className = 'cbe-target-region is-drawing';
      preview.style.left = `${point.x/10}%`; preview.style.top = `${point.y/10}%`; preview.style.width = '0%'; preview.style.height = '0%';
      wrap.appendChild(preview); img.setPointerCapture?.(pointerId);
    });
    img.addEventListener('pointermove', e => {
      if(!start || e.pointerId !== pointerId || !preview) return;
      const r = img.getBoundingClientRect();
      const x = Math.max(0,Math.min(1000,Math.round((e.clientX-r.left)/r.width*1000))), y = Math.max(0,Math.min(1000,Math.round((e.clientY-r.top)/r.height*1000)));
      const left=Math.min(start.x,x), top=Math.min(start.y,y), width=Math.abs(x-start.x), height=Math.abs(y-start.y);
      preview.style.left=`${left/10}%`; preview.style.top=`${top/10}%`; preview.style.width=`${width/10}%`; preview.style.height=`${height/10}%`;
    });
    const finish = e => {
      if(!start || e.pointerId !== pointerId) return;
      const r = img.getBoundingClientRect();
      const x = Math.max(0,Math.min(1000,Math.round((e.clientX-r.left)/r.width*1000))), y = Math.max(0,Math.min(1000,Math.round((e.clientY-r.top)/r.height*1000)));
      const left=Math.min(start.x,x), top=Math.min(start.y,y), width=Math.abs(x-start.x), height=Math.abs(y-start.y);
      if(preview) preview.remove();
      if(width >= 12 && height >= 12){
        setTargets([...getTargets(), {x:left,y:top,w:width,h:height,shape:'rect'}]);
      }
      start=null; preview=null; pointerId=null;
    };
    img.addEventListener('pointerup', finish);
    img.addEventListener('pointercancel', finish);
  }
  function renderHotspotEditor(box, url, targets, setTargets, id){
    if(!url){ box.innerHTML=''; return; }
    box.innerHTML = `<div class="cbe-hotspot-wrap" id="${id}"><img src="${esc(url)}" alt="Hotspot target editor">${targets.map(targetRegionHtml).join('')}</div>`;
    const wrap = $(id);
    if(wrap){
      bindRegionDrawing(wrap, () => targets, next => { setTargets(next); renderHotspotEditor(box,url,next,setTargets,id); });
      const img = wrap.querySelector('img');
      const migrateLegacyTargets = () => {
        if(!img || !img.naturalWidth) return;
        const rect = img.getBoundingClientRect();
        if(!rect.width || !rect.height) return;
        const legacy = targets.filter(t => !(Number.isFinite(Number(t.w)) && Number.isFinite(Number(t.h))));
        if(!legacy.length) return;
        const migrated = targets.map(t => {
          if(Number.isFinite(Number(t.w)) && Number.isFinite(Number(t.h))) return t;
          const radius = Number(t.r) || 25;
          const width = Math.max(12, Math.round((radius * 2 / rect.width) * 1000));
          const height = Math.max(12, Math.round((radius * 2 / rect.height) * 1000));
          const x = Math.max(0, Math.min(1000-width, Math.round(((Number(t.x)||0) - radius) / rect.width * 1000)));
          const y = Math.max(0, Math.min(1000-height, Math.round(((Number(t.y)||0) - radius) / rect.height * 1000)));
          return {x,y,w:width,h:height,shape:'rect'};
        });
        setTargets(migrated);
        renderHotspotEditor(box,url,migrated,setTargets,id);
      };
      if(img.complete) migrateLegacyTargets(); else img.addEventListener('load', migrateLegacyTargets, {once:true});
    }
  }
  function drawHotspotPrev(){
    renderHotspotEditor($('qbHotspotPrev'), val('qbHotspotImg'), S.hotspotTargets, next => { S.hotspotTargets=next; }, 'qbHotspotWrap');
  }
  function drawSubHotspotPrev(div){
    const url = div.querySelector('.qb-sub-hotspot-img').value.trim();
    renderHotspotEditor(div.querySelector('.qb-sub-hotspot-preview'), url, div._hotspotTargets || [], next => { div._hotspotTargets=next; }, 'qbSubHotspotWrap' + [...div.parentNode.children].indexOf(div));
  }

  /* collect builder → canonical question */
  function collect(){
    const t = val('qbType');
    const q = {
      type: t,
      section: C.TYPES[t].sec,
      order: Number(val('qbOrder')) || 1,
      heading: val('qbHeading'),
      scenario: val('qbScenario'),
      exhibits: lines(val('qbExhibits')),
      marks: t === 'case' ? 0 : (Number(val('qbMarks')) || 0),
      explanation: val('qbExplanation')
    };
    if(['mcq', 'multi', 'dropdown'].includes(t)){
      q.options = lines(val('qbOptions'));
      if(t === 'multi') q.correct = val('qbCorrect').split(',').map(s => Number(s.trim())).filter(n => !Number.isNaN(n));
      else q.correct = Number(val('qbCorrect'));
      if(t === 'dropdown') q.sentence = val('qbSentence');
    }
    if(t === 'number'){ q.correct = val('qbCorrect'); q.alts = val('qbAlts').split(/[,|]/).map(s => s.trim()).filter(Boolean); }
    if(t === 'fill'){
      q.sentence = val('qbSentence');
      const answers = lines(val('qbAnswers'));
      const altLines = String($('qbAlts')?.value || '').split('\n').map(s => s.trim());
      q.blanks = answers.map((a, i) => ({ answer: a, alts: (altLines[i] || '').split(/[,|]/).map(s => s.trim()).filter(Boolean) }));
    }
    if(t === 'hotspot'){ q.hotspotImage = val('qbHotspotImg'); q.targets = S.hotspotTargets.map(t2 => ({...t2})); }
    if(t === 'dragmatch'){ q.pairs = lines(val('qbPairs')).map(l => { const [drag, drop] = l.split('=').map(s => (s || '').trim()); return {drag, drop}; }); }
    if(t === 'case'){
      q.caseIntro = val('qbCaseIntro');
      q.subqs = [...$('qbSubs').children].map((div, i) => {
        const type = div.querySelector('.qb-sub-type').value;
        const sub = {
          id: 'sub' + i, type,
          question: div.querySelector('.qb-sub-q').value.trim(),
          marks: Number(div.querySelector('.qb-sub-marks').value) || 1,
          autoSplitMarking: type === 'multi' && !!div.querySelector('.qb-sub-auto-split')?.checked
        };
        const opts = lines(div.querySelector('.qb-sub-options').value);
        const corrRaw = div.querySelector('.qb-sub-correct').value.trim();
        const alts = div.querySelector('.qb-sub-alts').value.split(/[,|]/).map(s => s.trim()).filter(Boolean);
        if(type === 'mcq' || type === 'dropdown'){ sub.options = opts; sub.correct = Number(corrRaw); }
        if(type === 'multi'){ sub.options = opts; sub.correct = corrRaw.split(',').map(s => Number(s.trim())).filter(n => !Number.isNaN(n)); }
        if(type === 'number'){ sub.correct = corrRaw; sub.alts = alts; }
        if(type === 'fill'){ sub.blanks = [{ answer: corrRaw, alts }]; }
        if(type === 'dragmatch'){ sub.pairs = lines(div.querySelector('.qb-sub-pairs').value).map(line=>{const [drag,drop]=line.split('=').map(x=>(x||'').trim());return {drag,drop};}).filter(p=>p.drag&&p.drop); }
        if(type === 'hotspot'){ sub.hotspotImage = div.querySelector('.qb-sub-hotspot-img').value.trim(); sub.targets = (div._hotspotTargets || []).map(t=>({...t})); }
        return sub;
      });
    }
    if(C.CR_TYPES.includes(t)){ q.rubric = val('qbRubric'); q.modelAnswer = val('qbModel'); }
    return q;
  }

  function validateBuilder(q){
    if(!val('qbPaper')) return 'Select a paper.';
    const norm = C.normalize(q);
    const err = C.validate(norm);
    if(err) return err;
    if(!C.isCR(norm) && norm.type !== 'case' && C.marksOf(norm) <= 0) return 'Enter the marks for this question.';
    return '';
  }

  async function saveQuestion(){
    const q = collect();
    const err = validateBuilder(q);
    const status = $('qbStatus');
    if(err){ status.style.color = '#b42318'; status.textContent = err; return; }
    const paper = S.papers.find(p => p.id === val('qbPaper'));
    const payload = { ...q, paperId: paper.id, paperCode: paper.code || '', paperTitle: paper.title || '', updatedAt: firebase.firestore.FieldValue.serverTimestamp() };
    // keep back-compat fields the old engine relied on
    payload.mainQuestion = q.heading;
    payload.question = q.scenario || q.sentence || q.caseIntro || '';
    if(q.exhibits.length) payload.imageUrl = q.exhibits[0];
    if(S.editQId){
      await db().collection('mockQuestions').doc(S.editQId).set(payload, {merge: true});
      status.style.color = '#0f7a2a'; status.textContent = 'Question updated ✓';
    }else{
      payload.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      await db().collection('mockQuestions').add(payload);
      status.style.color = '#0f7a2a'; status.textContent = 'Question saved ✓';
    }
    clearBuilder();
    await refresh();
  }

  function clearBuilder(){
    S.editQId = null;
    ['qbHeading','qbScenario','qbExhibits','qbExplanation','qbOptions','qbCorrect','qbAlts','qbSentence','qbAnswers','qbPairs','qbCaseIntro','qbRubric','qbModel','qbHotspotImg'].forEach(id => { if($(id)) $(id).value = ''; });
    $('qbOrder').value = 1; $('qbMarks').value = 2;
    $('qbSave').textContent = 'Save Question';
    $('qbCancel').style.display = 'none';
    $('qbPreviewBox').style.display = 'none';
    $('qbStatus').textContent = '';
    S.hotspotTargets = [];
    buildDynamic();
  }

  function previewQuestion(){
    const q = collect();
    const err = validateBuilder(q);
    const box = $('qbPreviewBox');
    box.style.display = 'block';
    if(err){ box.innerHTML = `<div style="padding:14px;border:1px solid #fecaca;background:#fff5f5;border-radius:12px;color:#b42318;font-weight:700;">⚠ ${esc(err)}</div>`; return; }
    const norm = C.normalize(q);
    box.innerHTML = `<div style="padding:12px;border:1px solid #dbe4f0;border-radius:14px;background:#f8fafc;"><div style="font-size:.78rem;font-weight:800;color:#0D1B40;margin-bottom:8px;">PREVIEW — this is exactly what the student sees</div>${C.render(norm, undefined, {showRubric: true})}</div>`;
    C.wire(box, norm, () => {});
    box.scrollIntoView({behavior: 'smooth', block: 'nearest'});
  }

  function renderQuestionList(){
    const host = $('qbList');
    if(!host) return;
    if(!S.questions.length){ host.innerHTML = '<div style="padding:14px;border:1px dashed #d9e2ef;border-radius:12px;color:#5d6e83;">No questions yet.</div>'; return; }
    const groups = {};
    S.questions.forEach(q => { const k = `${q.paperCode || '??'} — ${q.paperTitle || 'Paper'}`; (groups[k] = groups[k] || []).push(q); });
    host.innerHTML = Object.entries(groups).map(([name, qs]) => {
      const total = qs.reduce((a, q) => {
        if(q.type === 'case' && Array.isArray(q.subqs)) return a + q.subqs.reduce((x, s) => x + Number(s.marks || 0), 0);
        if(q.type === 'sectionb') return a + Number(q.marks || 0);
        return a + Number(q.marks || 0);
      }, 0);
      return `
      <details style="border:1px solid #e5e7eb;border-radius:14px;background:#fff;overflow:hidden;">
        <summary style="cursor:pointer;padding:13px 16px;font-weight:900;color:#0D1B40;display:flex;justify-content:space-between;gap:10px;background:linear-gradient(180deg,#fff,#f8fbff);">🏷 ${esc(name)} <span style="font-weight:600;color:#6B7280;font-size:.83rem;">${qs.length} question(s)</span></summary>
        <div style="padding:12px;display:grid;gap:8px;">
          ${qs.map((q, i) => `
          <div style="padding:12px;border:1px solid #e5e7eb;border-radius:12px;background:#fbfdff;position:relative;">
            <span style="display:inline-block;padding:3px 9px;border-radius:999px;background:#eef4ff;color:#0D1B40;font-size:.7rem;font-weight:800;">#${i + 1} · Sec ${esc(q.section || '-')}</span>
            <span style="display:inline-block;padding:3px 9px;border-radius:999px;background:#f1f5f9;color:#334155;font-size:.7rem;font-weight:800;">${esc(q.type)}</span>
            <div style="font-size:.92rem;margin-top:6px;color:#111827;">${esc(q.mainQuestion || q.question || q.heading || '(no text)')}</div>
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button data-editq="${q.id}" style="border:none;border-radius:8px;padding:6px 12px;cursor:pointer;font-weight:800;font:inherit;background:#eff6ff;color:#0D1B40;border:1px solid #dbe4f0;">Edit</button>
              <button data-delq="${q.id}" style="border:none;border-radius:8px;padding:6px 12px;cursor:pointer;font-weight:800;font:inherit;background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;">Delete</button>
            </div>
          </div>`).join('')}
        </div>
      </details>`;
    }).join('');
    host.querySelectorAll('[data-editq]').forEach(b => b.onclick = () => editQuestion(b.dataset.editq));
    host.querySelectorAll('[data-delq]').forEach(b => b.onclick = async () => {
      if(!confirm('Delete this question?')) return;
      await db().collection('mockQuestions').doc(b.dataset.delq).delete();
      if(S.editQId === b.dataset.delq) clearBuilder();
      await refresh();
    });
  }

  function editQuestion(id){
    const raw = S.questions.find(x => x.id === id);
    if(!raw) return;
    const q = C.normalize({...raw});
    S.editQId = id;
    $('qbPaper').value = q.paperIdString || raw.paperId || '';
    $('qbType').value = q.type;
    $('qbOrder').value = q.order || 1;
    $('qbHeading').value = q.heading;
    $('qbScenario').value = q.type === 'fill' || q.type === 'dropdown' ? '' : q.scenario;
    $('qbExhibits').value = q.exhibits.join('\n');
    $('qbMarks').value = q.marks || 2;
    $('qbExplanation').value = q.explanation;
    buildDynamic();
    if(['mcq', 'multi', 'dropdown'].includes(q.type)){
      $('qbOptions').value = q.options.join('\n');
      $('qbCorrect').value = Array.isArray(q.correct) ? q.correct.join(',') : String(q.correct ?? '');
      if(q.type === 'dropdown') $('qbSentence').value = q.sentence;
    }
    if(q.type === 'number'){ $('qbCorrect').value = q.correct; $('qbAlts').value = q.alts.join(', '); }
    if(q.type === 'fill'){
      $('qbSentence').value = q.sentence;
      $('qbAnswers').value = q.blanks.map(b => b.answer).join('\n');
      $('qbAlts').value = q.blanks.map(b => b.alts.join(', ')).join('\n');
    }
    if(q.type === 'hotspot'){ S.hotspotTargets = q.targets.map(t => ({...t})); $('qbHotspotImg').value = q.hotspotImage; drawHotspotPrev(); }
    if(q.type === 'dragmatch'){ $('qbPairs').value = q.pairs.map(p => `${p.drag} = ${p.drop}`).join('\n'); }
    if(q.type === 'case'){
      $('qbCaseIntro').value = q.caseIntro;
      $('qbSubs').innerHTML = '';
      q.subqs.forEach(s => addSub(s));
      if(!q.subqs.length) addSub();
    }
    if(C.CR_TYPES.includes(q.type)){ $('qbRubric').value = q.rubric; if($('qbModel')) $('qbModel').value = q.modelAnswer || ''; }
    $('qbSave').textContent = 'Update Question';
    $('qbCancel').style.display = '';
    $('qbStatus').textContent = '';
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  /* ============================================================
     3. ATTEMPTS + MANUAL MARKING
     ============================================================ */
  function attemptSubject(a){
    const p = S.papers.find(x => String(x.id) === String(a.paperId));
    return String(p?.subject || p?.code || a.paperCode || 'Other');
  }
  function renderAttemptsHost(){
    const host = $('hostAttempts');
    if(!host) return;
    const pending = S.attempts.filter(a => a.status === 'pending_marking').length;
    const marked = S.attempts.filter(a => a.status === 'marked').length;
    const auto = S.attempts.filter(a => a.status !== 'pending_marking' && a.status !== 'marked').length;
    const subjects = [...new Set(S.attempts.map(attemptSubject))].sort();
    host.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px;">
        <div style="padding:14px;border-radius:13px;background:#0D1B40;color:#fff;"><div style="font-size:.7rem;opacity:.75;font-weight:800;text-transform:uppercase;">Total attempts</div><strong style="font-size:1.5rem;">${S.attempts.length}</strong></div>
        <div style="padding:14px;border-radius:13px;background:#fff;border:1px solid #e5eaf2;"><div style="font-size:.7rem;color:#64748b;font-weight:800;text-transform:uppercase;">Awaiting marking</div><strong style="font-size:1.5rem;color:#b45309;">${pending}</strong></div>
        <div style="padding:14px;border-radius:13px;background:#fff;border:1px solid #e5eaf2;"><div style="font-size:.7rem;color:#64748b;font-weight:800;text-transform:uppercase;">Manually marked</div><strong style="font-size:1.5rem;color:#15803d;">${marked}</strong></div>
        <div style="padding:14px;border-radius:13px;background:#fff;border:1px solid #e5eaf2;"><div style="font-size:.7rem;color:#64748b;font-weight:800;text-transform:uppercase;">Auto-marked</div><strong style="font-size:1.5rem;color:#0D1B40;">${auto}</strong></div>
      </div>
      <div style="padding:16px;background:#fff;border:1px solid #e5eaf2;border-radius:16px;">
        <div style="margin-bottom:14px;"><h2 style="margin:0 0 4px;font:700 1.15rem 'Playfair Display',serif;color:#0D1B40;">Attempt Monitor & Marking Desk</h2><p style="margin:0;color:#64748b;font-size:.84rem;">Choose a subject first, then a paper. Attempts stay hidden until a paper is selected.</p></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px;margin-bottom:12px;">
          <select id="atSubject" style="padding:10px;border:1px solid #dbe2ec;border-radius:9px;font:inherit;"><option value="">1. Select subject…</option>${subjects.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select>
          <select id="atPaper" disabled style="padding:10px;border:1px solid #dbe2ec;border-radius:9px;font:inherit;"><option value="">2. Select paper…</option></select>
          <input id="atSearch" placeholder="Search student…" disabled style="padding:10px;border:1px solid #dbe2ec;border-radius:9px;font:inherit;">
          <select id="atFilter" disabled style="padding:10px;border:1px solid #dbe2ec;border-radius:9px;font:inherit;"><option value="all">All statuses</option><option value="pending_marking">Awaiting marking</option><option value="marked">Manually marked</option><option value="auto">Auto-marked</option></select>
          <select id="atSort" disabled style="padding:10px;border:1px solid #dbe2ec;border-radius:9px;font:inherit;"><option value="date_desc">Newest first</option><option value="date_asc">Oldest first</option><option value="student_asc">Student A–Z</option><option value="score_desc">Highest score</option><option value="score_asc">Lowest score</option></select>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <button id="atExport" disabled style="border:0;border-radius:9px;padding:9px 13px;background:#0D1B40;color:#fff;font-weight:800;cursor:pointer;">Export selected results CSV</button>
          <label for="atImportFile" style="display:inline-flex;align-items:center;border-radius:9px;padding:9px 13px;background:#eff4fb;color:#0D1B40;border:1px solid #dbe4f0;font-weight:800;cursor:pointer;">Import results CSV</label><input id="atImportFile" type="file" accept=".csv,text/csv" style="display:none;">
          <span id="atImportStatus" style="align-self:center;font-size:.82rem;color:#64748b;"></span>
        </div>
        <div id="atList" style="display:grid;gap:10px;"><div style="padding:14px;border:1px dashed #d9e2ef;border-radius:12px;color:#64748b;">Select a subject and paper to view attempts.</div></div>
      </div>
      <div id="atMarkModal" style="display:none;position:fixed;inset:0;z-index:30000;background:rgba(15,23,42,.62);backdrop-filter:blur(5px);overflow:auto;padding:24px;"><div style="max-width:860px;margin:0 auto;background:#f5f7fb;border-radius:18px;border:1px solid #e5e7eb;"><div id="atMarkBody"></div></div></div>`;
    $('atSubject').onchange = () => {
      const subject = $('atSubject').value;
      const paperSel = $('atPaper');
      const papers = S.papers.filter(p => String(p.subject || p.code || 'Other') === subject && S.attempts.some(a => String(a.paperId) === String(p.id)));
      paperSel.innerHTML = '<option value="">2. Select paper…</option>' + papers.map(p=>`<option value="${esc(p.id)}">${esc(p.code || '')} — ${esc(p.title || '')}</option>`).join('');
      paperSel.disabled = !subject;
      ['atSearch','atFilter','atSort','atExport'].forEach(id => { if($(id)) $(id).disabled = true; });
      $('atList').innerHTML = '<div style="padding:14px;border:1px dashed #d9e2ef;border-radius:12px;color:#64748b;">Now select a paper.</div>';
    };
    $('atPaper').onchange = () => {
      const ready = !!$('atPaper').value;
      ['atSearch','atFilter','atSort','atExport'].forEach(id => { if($(id)) $(id).disabled = !ready; });
      renderAttemptList();
    };
    ['atSearch','atFilter','atSort'].forEach(id => $(id).oninput = renderAttemptList);
    $('atExport').onclick = exportAttemptResults;
    $('atImportFile').onchange = importAttemptResults;
    renderAttemptList();
  }
  function selectedAttemptRows(){
    const paperId = $('atPaper')?.value || '';
    if(!paperId) return [];
    const query = String($('atSearch')?.value || '').trim().toLowerCase();
    const filter = $('atFilter')?.value || 'all';
    let rows = S.attempts.filter(a => {
      const status = a.status === 'pending_marking' ? 'pending_marking' : a.status === 'marked' ? 'marked' : 'auto';
      const hay = `${a.studentName || ''} ${a.userEmail || ''}`.toLowerCase();
      return String(a.paperId) === String(paperId) && (filter === 'all' || filter === status) && (!query || hay.includes(query));
    });
    const sort = $('atSort')?.value || 'date_desc';
    const stamp = a => a.createdAt?.toDate ? a.createdAt.toDate().getTime() : (Number(a.createdAt?.seconds || 0) * 1000);
    rows.sort((a,b) => sort === 'date_asc' ? stamp(a)-stamp(b) : sort === 'student_asc' ? String(a.studentName||'').localeCompare(String(b.studentName||'')) : sort === 'score_asc' ? Number(a.percentage||0)-Number(b.percentage||0) : sort === 'score_desc' ? Number(b.percentage||0)-Number(a.percentage||0) : stamp(b)-stamp(a));
    return rows;
  }
  function renderAttemptList(){
    const list = $('atList');
    if(!list) return;
    if(!$('atPaper')?.value){ list.innerHTML = '<div style="padding:14px;border:1px dashed #d9e2ef;border-radius:12px;color:#64748b;">Select a subject and paper to view attempts.</div>'; return; }
    const rows = selectedAttemptRows();
    if(!rows.length){ list.innerHTML = '<div style="padding:14px;border:1px dashed #d9e2ef;border-radius:12px;color:#64748b;">No attempts match this paper and filter.</div>'; return; }
    list.innerHTML = rows.map(a => {
      const status = a.status === 'pending_marking' ? '<span style="background:#fef3c7;color:#92400e;">⏳ awaiting manual marking</span>' : a.status === 'marked' ? '<span style="background:#d1fae5;color:#166534;">✓ manually marked</span>' : '<span style="background:#eef4ff;color:#0D1B40;">auto-marked</span>';
      const when = a.createdAt?.toDate ? a.createdAt.toDate().toLocaleString() : '';
      return `<div style="padding:14px;border:1px solid #e5eaf2;border-radius:13px;background:#fff;"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;"><div><strong style="color:#0D1B40;">${esc(a.studentName || a.userEmail || 'Student')}</strong><div style="font-size:.83rem;color:#6B7280;margin-top:3px;">${esc(a.paperCode || '')} ${esc(a.paperTitle || '')} · ${when}</div></div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;"><span style="padding:6px 10px;border-radius:999px;font-size:.75rem;font-weight:800;background:#f1f5f9;color:#0D1B40;">${Number(a.score || 0)}/${Number(a.total || 0)} · ${Number(a.percentage || 0)}%</span><span style="padding:6px 10px;border-radius:999px;font-size:.75rem;font-weight:800;">${status}</span>${a.status === 'pending_marking' ? `<button data-mark="${a.id}" style="border:0;border-radius:10px;padding:8px 14px;cursor:pointer;font-weight:800;font:inherit;background:linear-gradient(135deg,#C9922A,#E8AA48);color:#111;">✍️ Mark responses</button>` : ''}</div></div></div>`;
    }).join('');
    list.querySelectorAll('[data-mark]').forEach(b => b.onclick = () => openMarking(b.dataset.mark));
  }
  function csvCell(v){ const x = v == null ? '' : String(v); return '"' + x.replace(/"/g,'""') + '"'; }
  function downloadCsv(name, rows){
    const csv = rows.map(r => r.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], {type:'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
  }
  function exportAttemptResults(){
    const rows = selectedAttemptRows();
    if(!rows.length) return alert('There are no results to export for this paper.');
    const headers = ['attemptId','userId','userEmail','studentName','paperId','paperCode','paperTitle','score','total','percentage','status','manualScore','createdAt'];
    downloadCsv('VinayakProEdu-results-' + ($('atPaper')?.selectedOptions[0]?.textContent || 'paper').replace(/[^a-z0-9-_]+/gi,'_') + '.csv', [headers, ...rows.map(a => headers.map(k => k === 'createdAt' ? (a.createdAt?.toDate ? a.createdAt.toDate().toISOString() : '') : (a[k] ?? '')))]);
  }
  function parseCsv(text){
    const out=[]; let row=[], cell='', quoted=false;
    for(let i=0;i<text.length;i++){ const c=text[i]; if(quoted){ if(c==='"' && text[i+1]==='"'){cell+='"';i++;} else if(c==='"') quoted=false; else cell+=c; } else if(c==='"') quoted=true; else if(c===','){row.push(cell);cell='';} else if(c==='\n'){row.push(cell.replace(/\r$/,''));out.push(row);row=[];cell='';} else cell+=c; }
    if(cell.length || row.length){row.push(cell.replace(/\r$/,''));out.push(row);} return out;
  }
  async function importAttemptResults(e){
    const file=e.target.files?.[0]; if(!file) return;
    const status=$('atImportStatus'); status.textContent='Reading CSV…';
    try{
      const rows=parseCsv(await file.text()); const headers=(rows.shift()||[]).map(x=>x.trim());
      const idCol=headers.indexOf('attemptId'); if(idCol<0) throw new Error('CSV must contain the attemptId column. Import a file exported from this portal.');
      let updated=0, skipped=0;
      for(const row of rows){
        const id=row[idCol]; if(!id){skipped++;continue;}
        const patch={};
        ['userId','userEmail','studentName','paperId','paperCode','paperTitle','score','total','percentage','status','manualScore'].forEach(k=>{const i=headers.indexOf(k);if(i>=0 && row[i]!==undefined && row[i]!=='') patch[k]=['score','total','percentage','manualScore'].includes(k)?Number(row[i]):row[i];});
        const dateIndex=headers.indexOf('createdAt');
        if(dateIndex>=0 && row[dateIndex]) { const d=new Date(row[dateIndex]); if(!Number.isNaN(d.getTime())) patch.createdAt=firebase.firestore.Timestamp.fromDate(d); }
        if(!Object.keys(patch).length){skipped++;continue;}
        patch.importedAt=firebase.firestore.FieldValue.serverTimestamp();
        try{await db().collection('mockAttempts').doc(id).set(patch,{merge:true});updated++;}catch(_){skipped++;}
      }
      status.textContent=`Imported ${updated}; skipped ${skipped}. Refreshing…`;
      const keepSubject = $('atSubject')?.value || '';
      const keepPaper = $('atPaper')?.value || '';
      await refresh();
      if(keepSubject && $('atSubject')) { $('atSubject').value = keepSubject; $('atSubject').dispatchEvent(new Event('change')); if($('atPaper')) { $('atPaper').value = keepPaper; $('atPaper').dispatchEvent(new Event('change')); } }
      status.textContent=`Imported ${updated} result(s); skipped ${skipped}.`;
    }catch(err){status.textContent='Import failed: '+err.message;}
    e.target.value='';
  }
  let markingId = null;
  function openMarking(id){
    const a = S.attempts.find(x => x.id === id);
    if(!a) return;
    markingId = id;
    const qs = S.questions.filter(q => String(q.paperId) === String(a.paperId)).map(d => C.normalize({id: d.id, ...d})).filter(C.isCR);
    const body = $('atMarkBody');
    const head = `
    <div style="background:linear-gradient(135deg,#0D1B40,#1e3c72);color:#fff;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;gap:10px;border-radius:18px 18px 0 0;position:sticky;top:0;">
      <div><div style="font-size:.7rem;letter-spacing:1.4px;text-transform:uppercase;opacity:.75;">Manual Marking</div>
      <strong>${esc(a.paperCode || '')} ${esc(a.paperTitle || '')} — ${esc(a.studentName || '')}</strong></div>
      <button onclick="document.getElementById('atMarkModal').style.display='none'" style="border:none;border-radius:10px;padding:9px 16px;cursor:pointer;font-weight:800;font:inherit;background:linear-gradient(135deg,#C9922A,#E8AA48);color:#111;">Close</button>
    </div>`;
    if(!qs.length){
      body.innerHTML = head + `<div style="padding:20px;"><div style="padding:14px;border:1px dashed #d9e2ef;border-radius:12px;color:#5d6e83;">No constructed-response questions in this paper.</div></div>`;
      $('atMarkModal').style.display = 'block';
      return;
    }
    body.innerHTML = head + `
    <div style="padding:16px 20px;display:grid;gap:14px;">
      <div style="padding:12px;border-radius:12px;background:#fffbe6;border:1px solid #e5d9a0;font-size:.9rem;">Auto-marked objective-test score so far: <strong>${Number(a.autoScore ?? a.score ?? 0)}</strong>. Award marks for each constructed response below, then Save & Finalise.</div>
      ${qs.some(q => String(q.section || '').toUpperCase().includes('B')) ? `<div style="padding:12px;border:1px solid #dbe4f0;border-radius:12px;background:#eff6ff;display:grid;gap:9px;"><strong style="color:#0D1B40;">Section B equal marking</strong><div style="font-size:.8rem;color:#475569;">Select the Section B constructed-response questions to include, then enter the total marks to distribute equally. Any unused marks caused by a question's maximum are redistributed among the remaining selected questions.</div><div style="display:flex;gap:9px;align-items:center;flex-wrap:wrap;"><input id="atEqualMarkValue" type="number" min="0" step="0.5" placeholder="Total marks to distribute" style="width:190px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;"><button type="button" id="atEqualMarkApply" style="border:0;border-radius:8px;padding:9px 12px;background:#0D1B40;color:#fff;font-weight:800;cursor:pointer;">Preview equal allocation</button></div><div id="atEqualMarkPreview" style="font-size:.82rem;color:#334155;"></div></div>` : ''}
      ${qs.map((q, i) => {
        const given = a.answers ? (C.decAnswers ? C.decAnswers(a.answers)[q.id] : a.answers[q.id]) : null;
        const pre = a.manualScores && a.manualScores[q.id] != null ? a.manualScores[q.id] : '';
        return `
        <div style="padding:14px;border:1px solid #e5e7eb;border-radius:14px;background:#fff;">
          ${String(q.section || '').toUpperCase().includes('B') ? `<label style="display:flex;gap:7px;align-items:center;font-size:.82rem;font-weight:800;color:#0D1B40;margin-bottom:8px;"><input type="checkbox" data-equal-select="${q.id}" checked> Include in Section B equal marking</label>` : ''}
          <div style="font-weight:900;color:#0D1B40;margin-bottom:8px;">Q${i + 1} · ${q.type === 'sheet' ? 'Spreadsheet' : 'Word'} · max ${Number(q.marks || 0)} marks</div>
          ${q.heading ? `<div style="white-space:pre-wrap;font-size:.95rem;margin-bottom:8px;"><strong>Requirement:</strong> ${esc(q.heading)}</div>` : ''}
          ${q.rubric ? `<div style="padding:10px;border-radius:10px;background:#fffbe6;border:1px solid #e5d9a0;font-size:.9rem;margin-bottom:10px;"><strong>Marking guide:</strong> ${esc(q.rubric)}</div>` : ''}
          ${q.modelAnswer ? `<div style="padding:10px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;font-size:.9rem;margin-bottom:10px;white-space:pre-wrap;"><strong>Model answer:</strong> ${esc(q.modelAnswer)}</div>` : ''}
          <div style="border:1px solid #e5e7eb;border-radius:12px;padding:12px;background:#f8fafc;max-height:320px;overflow:auto;margin-bottom:10px;">${C.render(q, given, {readonly: true})}</div>
          <label style="display:block;font-size:.76rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#6B7280;margin-bottom:6px;">Awarded marks (max ${Number(q.marks || 0)})</label>
          <input data-marks-for="${q.id}" type="number" min="0" max="${Number(q.marks || 0)}" step="0.5" value="${pre}" style="width:140px;padding:10px;border:1px solid #e5e7eb;border-radius:10px;font:inherit;">
        </div>`;
      }).join('')}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <span id="atMarkStatus" style="font-size:.85rem;color:#6B7280;"></span>
        <button id="atMarkSave" style="border:none;border-radius:12px;padding:11px 20px;cursor:pointer;font-weight:800;font:inherit;background:linear-gradient(135deg,#C9922A,#E8AA48);color:#111;">💾 Save Marks & Finalise</button>
      </div>
    </div>`;
    $('atMarkModal').style.display = 'block';
    if($('atEqualMarkApply')) $('atEqualMarkApply').onclick = () => {
      const raw = $('atEqualMarkValue').value;
      if(raw === '' || !Number.isFinite(Number(raw)) || Number(raw) < 0) return alert('Enter a valid total mark amount first.');
      const selected = qs.filter(q => String(q.section || '').toUpperCase().includes('B') && document.querySelector(`[data-equal-select="${q.id}"]`)?.checked);
      if(!selected.length) return alert('Select at least one Section B constructed-response question.');
      let remaining = Math.round(Number(raw) * 100) / 100;
      const allocation = Object.fromEntries(selected.map(q => [q.id, 0]));
      let active = selected.slice();
      // Water-fill equally; when a question reaches its maximum, redistribute
      // the remainder equally over the still-eligible questions.
      while(remaining > 0.000001 && active.length){
        const share = remaining / active.length;
        let consumed = 0;
        const next = [];
        active.forEach(q => {
          const cap = Math.max(0, Number(q.marks || 0) - allocation[q.id]);
          const add = Math.min(share, cap);
          allocation[q.id] = Math.round((allocation[q.id] + add) * 100) / 100;
          consumed += add;
          if(cap - add > 0.000001) next.push(q);
        });
        if(consumed <= 0.000001) break;
        remaining = Math.max(0, Math.round((remaining - consumed) * 100) / 100);
        active = next;
      }
      const assigned = Object.values(allocation).reduce((sum,v)=>sum+v,0);
      const lines = selected.map(q => `Q${qs.indexOf(q)+1}: ${allocation[q.id]} / ${Number(q.marks||0)} marks`).join('<br>');
      const preview = $('atEqualMarkPreview');
      preview.innerHTML = `<div style="padding:10px;background:#fff;border:1px solid #dbe4f0;border-radius:9px;"><strong>Allocation preview (${assigned} marks assigned${remaining > 0.001 ? `; ${remaining} could not be allocated because of question maximums` : ''}):</strong><br>${lines}<br><button type="button" id="atEqualMarkConfirm" style="margin-top:9px;border:0;border-radius:8px;padding:8px 12px;background:#C9922A;color:#111;font-weight:900;cursor:pointer;">Confirm and apply allocation</button></div>`;
      $('atEqualMarkConfirm').onclick = () => {
        const summary = selected.map(q => `Q${qs.indexOf(q)+1}: ${allocation[q.id]} marks`).join('\n');
        if(!confirm(`Apply these equal-mark allocations to the selected Section B responses?\n\n${summary}\n\nThis fills the marks fields only. Click Save Marks & Finalise to save to the attempt.`)) return;
        selected.forEach(q => { const input = document.querySelector(`[data-marks-for="${q.id}"]`); if(input) input.value = allocation[q.id]; });
        preview.innerHTML = `<span style="color:#166534;font-weight:800;">Allocation applied to the marking form. Remember to click Save Marks & Finalise.</span>`;
      };
    };
    $('atMarkSave').onclick = () => saveMarking(a, qs);
  }

  async function saveMarking(a, qs){
    const manualScores = {};
    let manualSum = 0;
    document.querySelectorAll('[data-marks-for]').forEach(inp => {
      const q = qs.find(x => x.id === inp.dataset.marksFor);
      if(!q) return;
      let v = Number(inp.value);
      if(Number.isNaN(v) || v < 0) v = 0;
      if(v > Number(q.marks || 0)) v = Number(q.marks || 0);
      manualScores[q.id] = v;
      manualSum += v;
    });
    const auto = Number(a.autoScore ?? a.score ?? 0);
    const total = Number(a.total || 0);
    const finalScore = Math.round((auto + manualSum) * 100) / 100;
    const pct = total ? Math.round(finalScore / total * 100) : 0;
    await db().collection('mockAttempts').doc(markingId).update({
      manualScores, manualScore: manualSum,
      score: finalScore, percentage: pct,
      status: 'marked', markedAt: firebase.firestore.FieldValue.serverTimestamp(),
      markedBy: S.user ? S.user.email : 'admin'
    });
    $('atMarkModal').style.display = 'none';
    await refresh();
    alert(`Finalised: ${finalScore}/${total} (${pct}%).`);
  }
})();
