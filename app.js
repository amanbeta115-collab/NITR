/* ============================================================
   app.js — NITRIS portal clone logic
   ============================================================ */

const state = {
  megaOpen: false,
  profileOpen: false,
  currentModule: null,   // key into SIDEBARS
  currentView: null,     // { section, item } or null (welcome)
  expandedSection: null,
  countdown: 20 * 60 + 15 // cosmetic session timer, counts down
};

/* ---------------- Clock / session timer ---------------- */
function formatDate(d) {
  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}
function pad(n) { return n.toString().padStart(2, "0"); }

function tickClock() {
  const now = new Date();
  document.getElementById("clock-date").textContent = formatDate(now);

  if (state.countdown > 0) state.countdown--;
  const h = Math.floor(state.countdown / 3600);
  const m = Math.floor((state.countdown % 3600) / 60);
  const s = state.countdown % 60;
  document.getElementById("clock-time").innerHTML =
    `<span>${pad(h)}</span> : <span>${pad(m)}</span> : <span>${pad(s)}</span>`;
}

/* ---------------- Header interactions ---------------- */
function toggleMega() {
  state.megaOpen = !state.megaOpen;
  state.profileOpen = false;
  render();
}
function toggleProfile() {
  state.profileOpen = !state.profileOpen;
  state.megaOpen = false;
  render();
}
function closeAllPopovers() {
  state.megaOpen = false;
  state.profileOpen = false;
}

function selectModule(key) {
  closeAllPopovers();
  if (!SIDEBARS[key]) {
    // module has no sidebar defined -> treat whole thing as stub
    state.currentModule = "__stub__";
    state.currentView = null;
    render();
    return;
  }
  state.currentModule = key;
  state.currentView = null;
  const sb = SIDEBARS[key];
  const exp = sb.sections.find(s => s.expanded);
  state.expandedSection = exp ? exp.heading : (sb.sections[0] ? sb.sections[0].heading : null);
  render();
}

function toggleSection(heading) {
  state.expandedSection = (state.expandedSection === heading) ? null : heading;
  render();
}

function selectItem(view, label) {
  state.currentView = { view, label };
  render();
}

function goProfile() {
  closeAllPopovers();
  state.currentModule = "__profile__";
  state.currentView = null;
  render();
}

/* ---------------- Renderers ---------------- */
function renderHeader() {
  document.getElementById("mega-menu-container").innerHTML = MEGA_MENU.map(m => `
    <button class="mega-menu-item" onclick="selectModule('${m.key === 'stub' ? '' : m.key}')">
      <span class="mi-icon">${m.icon}</span><span>${m.label}</span>
    </button>
  `).join("");

  document.getElementById("mega-menu").classList.toggle("open", state.megaOpen);
  document.getElementById("profile-dropdown").classList.toggle("open", state.profileOpen);
}

function renderSidebar() {
  const sidebarEl = document.getElementById("sidebar");
  const key = state.currentModule;

  if (!key || key === "__profile__" || !SIDEBARS[key]) {
    sidebarEl.classList.remove("visible");
    sidebarEl.innerHTML = "";
    return;
  }

  const sb = SIDEBARS[key];
  sidebarEl.classList.add("visible");

  let html = `<div class="sidebar-title"><span>+</span> ${sb.title}</div>`;
  sb.sections.forEach(sec => {
    const isExpanded = state.expandedSection === sec.heading;
    html += `<div class="sidebar-section-head ${isExpanded ? 'expanded' : ''}" onclick="toggleSection('${sec.heading.replace(/'/g, "\\'")}')">
      <span><span class="sh-icon">▭</span>${sec.heading}</span>
      ${sec.items.length ? `<span>${isExpanded ? '\u2304' : '\u203a'}</span>` : ''}
    </div>`;
    if (isExpanded && sec.items.length) {
      html += `<div class="sidebar-items">`;
      sec.items.forEach(it => {
        const isCurrent = state.currentView && state.currentView.label === it.label;
        html += `<button class="sidebar-item ${isCurrent ? 'current' : ''}" onclick="selectItem('${it.view}', '${it.label.replace(/'/g, "\\'")}')">
          ${it.label}
        </button>`;
      });
      html += `</div>`;
    }
  });
  sidebarEl.innerHTML = html;
}

function renderContent() {
  const headerEl = document.getElementById("content-header");
  const bodyEl = document.getElementById("content-body");
  const key = state.currentModule;

  if (!key) {
    headerEl.textContent = "";
    bodyEl.innerHTML = `<div class="welcome-banner"><h1>Welcome to NITRIS</h1></div>`;
    return;
  }

  if (key === "__profile__") {
    headerEl.textContent = "My Profile";
    bodyEl.innerHTML = renderProfileView();
    return;
  }

  if (key === "__stub__" || !SIDEBARS[key]) {
    headerEl.textContent = "";
    bodyEl.innerHTML = renderServerDown();
    return;
  }

  const sb = SIDEBARS[key];

  if (!state.currentView) {
    headerEl.textContent = "";
    bodyEl.innerHTML = `<div class="welcome-banner"><h1>${sb.welcome}</h1></div>`;
    return;
  }

  headerEl.textContent = state.currentView.label;
  const v = state.currentView.view;
  if (v === "mid-sem") bodyEl.innerHTML = renderMidSem();
  else if (v === "grade-card") bodyEl.innerHTML = renderGradeCardEntry();
  else if (v === "apply-job") bodyEl.innerHTML = renderApplyJob();
  else if (v === "placement-consent") bodyEl.innerHTML = renderPlacementConsent();
  else bodyEl.innerHTML = renderServerDown();
}

function renderServerDown() {
  return `
    <div class="server-down">
      <div class="icon">&#9888;</div>
      <div class="msg">Server is down. Please try again later.</div>
      <div class="sub">This module is temporarily unavailable.</div>
    </div>`;
}

function renderMidSem() {
  return `
    <div class="form-row">
      <label>Academic Year <span class="req">*</span></label> :
      <select disabled><option>${MID_SEM.academicYear}</option></select>
    </div>
    <div class="form-row">
      <label>Session <span class="req">*</span></label> :
      <select disabled><option>${MID_SEM.session}</option></select>
    </div>
    <div class="no-records">No Records Found....</div>
  `;
}

let gradeCardRevealed = false;

function renderGradeCardEntry() {
  if (gradeCardRevealed) return renderGradeCardFull();
  return `
    <div class="consent-line">
      <input type="checkbox" id="consent-chk" onchange="document.getElementById('view-result-btn').disabled = !this.checked;">
      <label for="consent-chk">I will completely go through the result and will report to the Institute administration if I notice any discrepancies.</label>
    </div>
    <div class="btn-row">
      <button class="btn-primary" id="view-result-btn" disabled onclick="revealGradeCard()">&#128065; View Result</button>
    </div>
  `;
}

function revealGradeCard() {
  gradeCardRevealed = true;
  render();
}

function renderGradeCardFull() {
  const g = GRADE_CARD;
  const semHtml = g.semesters.map(sem => {
    if (sem.notApplicable) {
      return `<div class="gc-sem">
        <div class="gc-sem-title">${sem.label}</div>
        <div class="gc-na">NOT APPLICABLE</div>
        <div class="gc-sem-footer"><div>Semester Credits: —</div><div>SGPA: —</div></div>
        <div class="gc-sem-footer"><div>Total Credits: —</div><div>CGPA: —</div></div>
      </div>`;
    }
    const rows = sem.subjects.map(s => `
      <tr><td>${s[0]}</td><td>${s[1]}</td><td>${s[2]}</td><td>${s[3]}</td><td>${s[4]}</td></tr>
    `).join("");
    return `<div class="gc-sem">
      <div class="gc-sem-title">${sem.label}</div>
      <table>
        <thead><tr><th>Code</th><th>Subject Name</th><th>L-T-P</th><th>Cr</th><th>Grade</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="gc-sem-footer"><div>Semester Credits: <b>${sem.semCredits}</b></div><div>SGPA: <b>${sem.sgpa}</b></div></div>
      <div class="gc-sem-footer"><div>Total Credits: <b>${sem.totalCredits}</b></div><div>CGPA: <b>${sem.cgpa}</b></div></div>
    </div>`;
  }).join("");

  const remarksRows = [];
  for (let i = 0; i < g.remarks.length; i += 3) {
    remarksRows.push(g.remarks.slice(i, i + 3));
  }

  return `
    <div class="gradecard">
      <div class="gc-head">
        <div class="gc-sub">National Institute of Technology</div>
        <h2>ROURKELA</h2>
        <div class="gc-sub">Grade Card for Information of Student Only</div>
        <h3>${g.program}</h3>
      </div>
      <div class="gc-meta">
        <div><b>Name:</b> ${g.name}<br><b>Roll No.:</b> ${g.rollNo}</div>
        <div><b>Branch:</b> ${g.branch}<br><b>Joined:</b> ${g.joined} &nbsp; <b>Graduated:</b> ${g.graduated}</div>
      </div>
      <div class="gc-semesters">${semHtml}</div>
      <div class="gc-remarks">
        <table>
          <tr><th>Performance</th><th>Grade</th><th>Point</th><th>Performance</th><th>Grade</th><th>Point</th><th>Performance</th><th>Grade</th><th>Point</th></tr>
          ${remarksRows.map(row => `<tr>${row.map(c => `<td>${c[0]}</td><td>${c[1]}</td><td>${c[2]}</td>`).join("")}</tr>`).join("")}
        </table>
      </div>
      <div class="gc-date">Date: ${g.date}</div>
      <div class="btn-row" style="margin-top:16px; gap:10px;">
        <a class="btn-primary" href="assets/gradecard.pdf" target="_blank" rel="noopener" style="text-decoration:none;">&#128196; View Original PDF</a>
        <button class="btn-primary" onclick="gradeCardRevealed=false; render();">&#8592; Back</button>
      </div>
    </div>
  `;
}

function renderApplyJob() {
  const rows = JOBS.map((j, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${j.company}</td>
      <td>${j.sector}</td>
      <td>${j.type}</td>
      <td>${j.lastDate}</td>
      <td>${j.selectionStatus}</td>
      <td>${j.placementStatus}</td>
    </tr>`).join("");
  return `
    <table class="data-table">
      <thead><tr>
        <th>#</th><th>Company Name</th><th>Job Sector</th><th>Job Type</th>
        <th>Last Date to Apply</th><th>Selection process Status</th><th>Placement Status</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}

function renderPlacementConsent() {
  const rows = PLACEMENT_CONSENT.map((p, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${p.year}</td>
      <td>${p.rollNo}</td>
      <td>${p.consent}</td>
      <td><a href="#">${p.resume}</a></td>
      <td><a href="#">${p.photo}</a></td>
    </tr>`).join("");
  return `
    <table class="data-table">
      <thead><tr>
        <th>#</th><th>Placement Year</th><th>Roll No</th><th>Consent Given</th><th>Resume</th><th>Photo</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}

function renderProfileView() {
  return `
    <div class="profile-card">
      <img src="${STUDENT.photo}" alt="${STUDENT.name}">
      <div class="pc-info">
        <div><b>${STUDENT.name} (${STUDENT.rollNo})</b></div>
        <div>${STUDENT.branch} : ${STUDENT.branchFull}</div>
        <div>${STUDENT.degree}.</div>
        <div>${STUDENT.branchFull}</div>
      </div>
    </div>
  `;
}

/* ---------------- Master render ---------------- */
function render() {
  renderHeader();
  renderSidebar();
  renderContent();
}

/* ---------------- Init ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("profile-avatar-img").src = STUDENT.photo;
  document.getElementById("profile-dropdown-photo").src = STUDENT.photo;
  document.getElementById("profile-dropdown-name").textContent = STUDENT.name;
  document.getElementById("profile-dropdown-degree").textContent = STUDENT.degree + ".";

  tickClock();
  setInterval(tickClock, 1000);
  render();

  // close popovers when clicking outside
  document.addEventListener("click", (e) => {
    const megaTrigger = document.getElementById("academic-trigger");
    const megaMenu = document.getElementById("mega-menu");
    const profileBtn = document.getElementById("profile-avatar-btn");
    const profileMenu = document.getElementById("profile-dropdown");

    if (state.megaOpen && !megaMenu.contains(e.target) && !megaTrigger.contains(e.target)) {
      state.megaOpen = false; render();
    }
    if (state.profileOpen && !profileMenu.contains(e.target) && !profileBtn.contains(e.target)) {
      state.profileOpen = false; render();
    }
  });
});
