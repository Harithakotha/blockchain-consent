/**
 * ConsentChain — Blockchain-Based DPDP Consent Management Portal
 * Kommuri Pratap Reddy Institute of Technology, Hyderabad
 *
 * Authors: Mrs. G. Sujatha · K. Anusha · K. Haritha · V. Ajay Kumar
 *
 * This file handles all application logic:
 *   - Organization & consent data
 *   - Toggle grant / revoke
 *   - Immutable audit log simulation
 *   - Stats calculation
 *   - LocalStorage persistence
 *   - Export to CSV
 */

'use strict';

/* =============================================
   DATA — Organizations & consent types
   ============================================= */

const ORGANIZATIONS = [
  {
    id: 'apollo',
    name: 'Apollo Hospitals',
    type: 'Healthcare',
    icon: '🏥',
    consents: [
      {
        key: 'medical_records',
        label: 'Medical records access',
        desc: 'Read access to your medical history, lab results, and health records for treatment purposes.',
        legalBasis: 'DPDP § 6(1)(a) – Consent',
      },
      {
        key: 'diagnosis_history',
        label: 'Diagnosis history',
        desc: 'Access to your past diagnoses, clinical notes, and physician summaries.',
        legalBasis: 'DPDP § 6(1)(a) – Consent',
      },
      {
        key: 'treatment_plans',
        label: 'Treatment plans',
        desc: 'View your current and historical treatment plans prescribed by healthcare providers.',
        legalBasis: 'DPDP § 6(1)(a) – Consent',
      },
      {
        key: 'insurance_sharing',
        label: 'Insurance data sharing',
        desc: 'Share your health data with insurance partners to process claims and policy renewals.',
        legalBasis: 'DPDP § 6(1)(b) – Legitimate use',
      },
    ],
  },
  {
    id: 'hdfc',
    name: 'HDFC Bank',
    type: 'Financial Services',
    icon: '🏦',
    consents: [
      {
        key: 'transaction_history',
        label: 'Transaction history',
        desc: 'Access to your past banking transactions for account management and analytics.',
        legalBasis: 'DPDP § 6(1)(a) – Consent',
      },
      {
        key: 'credit_score',
        label: 'Credit score access',
        desc: 'Retrieve your credit score from bureaus to assess eligibility for financial products.',
        legalBasis: 'DPDP § 6(1)(b) – Legitimate use',
      },
      {
        key: 'kyc_data',
        label: 'KYC data',
        desc: 'Access Know Your Customer identity documents including Aadhaar and PAN for verification.',
        legalBasis: 'DPDP § 6(1)(c) – Legal obligation',
      },
      {
        key: 'loan_processing',
        label: 'Loan processing data',
        desc: 'Use your financial profile and employment data to evaluate loan applications.',
        legalBasis: 'DPDP § 6(1)(a) – Consent',
      },
    ],
  },
  {
    id: 'zomato',
    name: 'Zomato',
    type: 'Food & Delivery',
    icon: '🍽️',
    consents: [
      {
        key: 'location_data',
        label: 'Location data',
        desc: 'Access your real-time and saved location for delivery and restaurant recommendations.',
        legalBasis: 'DPDP § 6(1)(a) – Consent',
      },
      {
        key: 'order_history',
        label: 'Order history',
        desc: 'View your past food orders for reordering and personalization features.',
        legalBasis: 'DPDP § 6(1)(a) – Consent',
      },
      {
        key: 'dietary_prefs',
        label: 'Dietary preferences',
        desc: 'Access your saved dietary restrictions and food preferences to filter recommendations.',
        legalBasis: 'DPDP § 6(1)(a) – Consent',
      },
      {
        key: 'marketing',
        label: 'Marketing communications',
        desc: 'Send you promotional offers, discount notifications, and personalized campaigns.',
        legalBasis: 'DPDP § 6(1)(a) – Consent',
      },
    ],
  },
  {
    id: 'irctc',
    name: 'IRCTC',
    type: 'Government / Transport',
    icon: '🚆',
    consents: [
      {
        key: 'travel_history',
        label: 'Travel history',
        desc: 'Access your past and upcoming train bookings for services and reporting.',
        legalBasis: 'DPDP § 6(1)(c) – Legal obligation',
      },
      {
        key: 'identity_data',
        label: 'Identity data',
        desc: 'Access Aadhaar and government ID for identity verification per railway regulations.',
        legalBasis: 'DPDP § 6(1)(c) – Legal obligation',
      },
      {
        key: 'payment_data',
        label: 'Payment data',
        desc: 'Process your UPI / card details to complete ticket bookings securely.',
        legalBasis: 'DPDP § 6(1)(a) – Consent',
      },
      {
        key: 'booking_prefs',
        label: 'Booking preferences',
        desc: 'Save and access your preferred seat type, class, and travel time settings.',
        legalBasis: 'DPDP § 6(1)(a) – Consent',
      },
    ],
  },
];

/* =============================================
   STATE
   ============================================= */

/** consentState[orgId:consentKey] = 'granted' | 'revoked' | undefined */
let consentState = {};

/** Array of audit log entries (newest first) */
let auditLog = [];

/** Currently selected org object */
let selectedOrg = null;

/** Pending modal action */
let pendingAction = null;

/* =============================================
   PERSISTENCE — LocalStorage
   ============================================= */

function saveState() {
  try {
    localStorage.setItem('consent_state', JSON.stringify(consentState));
    localStorage.setItem('audit_log', JSON.stringify(auditLog));
  } catch (e) {
    console.warn('LocalStorage write failed:', e);
  }
}

function loadState() {
  try {
    const cs = localStorage.getItem('consent_state');
    const al = localStorage.getItem('audit_log');
    if (cs) consentState = JSON.parse(cs);
    if (al) auditLog = JSON.parse(al);
  } catch (e) {
    console.warn('LocalStorage read failed:', e);
  }
}

/* =============================================
   BLOCKCHAIN SIMULATION HELPERS
   ============================================= */

function randomHex(len) {
  return [...Array(len)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
}

function generateTxHash() {
  return '0x' + randomHex(8) + '...' + randomHex(4);
}

function generateBlockNumber() {
  const base = 18_000_000;
  return (base + Math.floor(Math.random() * 1_000_000)).toLocaleString('en-IN');
}

function nowTimestamp() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/* =============================================
   STATS
   ============================================= */

function updateStats() {
  let granted = 0;
  let revoked = 0;
  let pending = 0;

  ORGANIZATIONS.forEach((org) => {
    org.consents.forEach((c) => {
      const key = `${org.id}:${c.key}`;
      const state = consentState[key];
      if (state === 'granted') granted++;
      else if (state === 'revoked') revoked++;
      else pending++;
    });
  });

  document.getElementById('stat-granted').textContent = granted;
  document.getElementById('stat-revoked').textContent  = revoked;
  document.getElementById('stat-total').textContent    = auditLog.length;
  document.getElementById('stat-pending').textContent  = pending;
}

/* =============================================
   TOAST
   ============================================= */

let toastTimer = null;

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

/* =============================================
   MODAL (confirmation)
   ============================================= */

function openModal(title, body, confirmLabel, onConfirm, isDanger = false) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').textContent  = body;

  const btn = document.getElementById('modal-confirm');
  btn.textContent = confirmLabel;
  btn.className   = 'btn ' + (isDanger ? 'btn-danger' : 'btn-primary');

  pendingAction = onConfirm;
  document.getElementById('modal-backdrop').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.remove('open');
  pendingAction = null;
}

document.getElementById('modal-confirm').addEventListener('click', () => {
  if (pendingAction) pendingAction();
  closeModal();
});

document.getElementById('modal-backdrop').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeModal();
});

/* =============================================
   AUDIT LOG
   ============================================= */

function addAuditEntry(action, orgName, purpose, type) {
  const entry = {
    action,
    orgName,
    purpose,
    type,
    hash: generateTxHash(),
    block: generateBlockNumber(),
    time: nowTimestamp(),
    date: new Date().toLocaleDateString('en-IN'),
  };
  auditLog.unshift(entry);
  saveState();
  updateStats();
}

function renderAuditLog() {
  const el = document.getElementById('audit-log');

  if (!auditLog.length) {
    el.innerHTML = `
      <div class="empty-state">
        <i class="ti ti-database"></i>
        <p>No transactions yet. Grant or revoke a consent to record the first entry.</p>
      </div>`;
    return;
  }

  const iconMap = {
    grant: 'ti-check',
    revoke: 'ti-x',
    update: 'ti-refresh',
  };

  el.innerHTML = auditLog.map((e) => `
    <div class="log-entry">
      <div class="log-entry-icon ${e.type}" aria-hidden="true">
        <i class="ti ${iconMap[e.type] || 'ti-activity'}"></i>
      </div>
      <div class="log-entry-body">
        <div class="log-entry-title">${escapeHtml(e.action)} · ${escapeHtml(e.orgName)} · ${escapeHtml(e.purpose)}</div>
        <div class="log-entry-meta">Block #${e.block} · ${e.hash}</div>
      </div>
      <div class="log-entry-time">${e.time}</div>
    </div>
  `).join('');
}

function clearLog() {
  if (!auditLog.length) { showToast('Audit log is already empty'); return; }

  openModal(
    'Clear audit log',
    'This will remove all transaction history from local storage. The simulated blockchain records are not affected.',
    'Clear log',
    () => {
      auditLog = [];
      saveState();
      updateStats();
      renderAuditLog();
      showToast('Audit log cleared');
    },
    true,
  );
}

function exportLog() {
  if (!auditLog.length) { showToast('No transactions to export'); return; }

  const rows = [
    ['Date', 'Time', 'Action', 'Organization', 'Purpose', 'Block #', 'TX Hash'],
    ...auditLog.map((e) => [
      e.date,
      e.time,
      e.action,
      e.orgName,
      e.purpose,
      e.block,
      e.hash,
    ]),
  ];

  const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `consent_audit_log_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Audit log exported as CSV');
}

/* =============================================
   ORG LIST
   ============================================= */

function renderOrgList() {
  const el = document.getElementById('org-list');

  el.innerHTML = ORGANIZATIONS.map((org) => {
    const isSelected = selectedOrg && selectedOrg.id === org.id;
    return `
      <div
        class="org-card ${isSelected ? 'selected' : ''}"
        role="option"
        aria-selected="${isSelected}"
        tabindex="0"
        onclick="selectOrg('${org.id}')"
        onkeydown="if(event.key==='Enter'||event.key===' ')selectOrg('${org.id}')"
      >
        <div class="org-icon" aria-hidden="true">${org.icon}</div>
        <div>
          <div class="org-name">${escapeHtml(org.name)}</div>
          <div class="org-type">${escapeHtml(org.type)}</div>
        </div>
      </div>
    `;
  }).join('');
}

function selectOrg(id) {
  selectedOrg = ORGANIZATIONS.find((o) => o.id === id) || null;
  renderOrgList();
  renderConsentPanel();
}

/* =============================================
   CONSENT PANEL
   ============================================= */

function renderConsentPanel() {
  if (!selectedOrg) return;

  document.getElementById('consent-panel-title').textContent = selectedOrg.name;

  const el = document.getElementById('consent-list');

  el.innerHTML = selectedOrg.consents.map((c) => {
    const stateKey = `${selectedOrg.id}:${c.key}`;
    const state    = consentState[stateKey];        // 'granted' | 'revoked' | undefined
    const granted  = state === 'granted';
    const safeKey  = stateKey.replace(/[^a-zA-Z0-9]/g, '-');

    let statusHtml = '';
    if (!state) {
      statusHtml = `<span class="status-tag pending">Not set</span><span class="tx-hash">awaiting your decision</span>`;
    } else if (granted) {
      statusHtml = `<span class="status-tag granted">✓ Granted</span><span class="tx-hash">${generateTxHash()}</span>`;
    } else {
      statusHtml = `<span class="status-tag revoked">✗ Revoked</span><span class="tx-hash">${generateTxHash()}</span>`;
    }

    return `
      <div class="consent-row" id="row-${safeKey}">
        <div class="consent-header">
          <div class="consent-info">
            <div class="consent-label">${escapeHtml(c.label)}</div>
            <div class="consent-desc">${escapeHtml(c.desc)}</div>
          </div>
          <label class="toggle" aria-label="Toggle consent: ${escapeHtml(c.label)}">
            <input
              type="checkbox"
              ${granted ? 'checked' : ''}
              onchange="handleToggle('${selectedOrg.id}', '${c.key}', '${escapeHtml(c.label)}', this.checked)"
            />
            <span class="toggle-slider"></span>
          </label>
        </div>
        <div class="status-row" id="status-${safeKey}">
          ${statusHtml}
        </div>
      </div>
    `;
  }).join('');
}

function handleToggle(orgId, consentKey, consentLabel, isChecked) {
  const org      = ORGANIZATIONS.find((o) => o.id === orgId);
  const stateKey = `${orgId}:${consentKey}`;

  if (isChecked) {
    // Grant consent
    consentState[stateKey] = 'granted';
    addAuditEntry('Consent granted', org.name, consentLabel, 'grant');
    showToast(`✓ Consent granted — ${consentLabel}`);
  } else {
    // Revoke consent — ask for confirmation
    // Revert toggle visually first so the modal feels intentional
    const row = document.getElementById('row-' + stateKey.replace(/[^a-zA-Z0-9]/g, '-'));
    if (row) {
      const checkbox = row.querySelector('input[type="checkbox"]');
      if (checkbox) checkbox.checked = true; // put it back while user decides
    }

    openModal(
      'Revoke consent',
      `You are about to revoke consent for "${consentLabel}" to ${org.name}. This action will be recorded on-chain and cannot be undone without re-granting.`,
      'Revoke consent',
      () => {
        consentState[stateKey] = 'revoked';
        addAuditEntry('Consent revoked', org.name, consentLabel, 'revoke');
        showToast(`Consent revoked — ${consentLabel}`);
        renderConsentPanel();
        renderOrgsFull();
      },
      true,
    );
    return;
  }

  saveState();
  renderConsentPanel();
  renderOrgsFull();
}

/* =============================================
   ORGANIZATIONS FULL VIEW
   ============================================= */

function renderOrgsFull() {
  const el = document.getElementById('orgs-full');

  el.innerHTML = ORGANIZATIONS.map((org) => {
    const total   = org.consents.length;
    const granted = org.consents.filter((c) => consentState[`${org.id}:${c.key}`] === 'granted').length;
    const revoked = org.consents.filter((c) => consentState[`${org.id}:${c.key}`] === 'revoked').length;
    const pct     = Math.round((granted / total) * 100);

    return `
      <div class="org-card no-hover" style="align-items:flex-start;flex-direction:column;gap:10px">
        <div style="display:flex;align-items:center;gap:12px;width:100%">
          <div class="org-icon" aria-hidden="true">${org.icon}</div>
          <div style="flex:1">
            <div class="org-name">${escapeHtml(org.name)}</div>
            <div class="org-type">${escapeHtml(org.type)}</div>
          </div>
          <div class="org-meta">
            <span style="color:var(--color-success-text);font-weight:600">${granted}</span>
            <span> / ${total} granted</span>
          </div>
        </div>
        <div style="width:100%">
          <div style="height:4px;background:var(--color-border);border-radius:2px;overflow:hidden">
            <div style="height:100%;width:${pct}%;background:var(--color-accent);border-radius:2px;transition:width 0.4s ease"></div>
          </div>
          <div style="display:flex;gap:12px;margin-top:6px;font-size:11px;color:var(--color-text-muted)">
            <span style="color:var(--color-success-text)">${granted} granted</span>
            <span style="color:var(--color-danger-text)">${revoked} revoked</span>
            <span>${total - granted - revoked} pending</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* =============================================
   TAB SWITCHING
   ============================================= */

function switchTab(id, btn) {
  // Hide all sections
  document.querySelectorAll('.tab-section').forEach((s) => s.classList.remove('active'));
  // Deactivate all tabs
  document.querySelectorAll('.tab').forEach((t) => {
    t.classList.remove('active');
    t.setAttribute('aria-selected', 'false');
  });

  // Activate chosen section & tab
  document.getElementById('section-' + id).classList.add('active');
  btn.classList.add('active');
  btn.setAttribute('aria-selected', 'true');

  // Re-render when switching to these tabs to pick up latest state
  if (id === 'orgs')  renderOrgsFull();
  if (id === 'audit') renderAuditLog();
}

/* =============================================
   UTILITY
   ============================================= */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* =============================================
   INIT
   ============================================= */

function init() {
  loadState();
  renderOrgList();
  renderOrgsFull();
  renderAuditLog();
  updateStats();
}

document.addEventListener('DOMContentLoaded', init);
