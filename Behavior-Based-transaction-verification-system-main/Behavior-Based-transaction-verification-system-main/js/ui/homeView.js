/**
 * BEHAVIOR PAY GUARD - HOME PAYMENT DASHBOARD VIEW
 * Handles virtual card, quick mobile transfers, real-time typing biometrics tracker, and activity feed
 */

import { stateManager } from '../state.js';
import { KeystrokeTracker } from '../biometrics/keystrokeDynamics.js';
import { BehavioralEngine } from '../biometrics/behavioralEngine.js';

export class HomeView {
  constructor(container, onInitiateTransfer, onOpenTelemetry, onLogout) {
    this.container = container;
    this.onInitiateTransfer = onInitiateTransfer;
    this.onOpenTelemetry = onOpenTelemetry;
    this.onLogout = onLogout;

    this.transferTracker = new KeystrokeTracker();
    this.selectedContact = null;
    this.cardFlipped = false;
  }

  render() {
    const user = stateManager.state.currentUser;
    const bank = user.bankDetails;
    const contacts = stateManager.state.contacts;
    const transactions = stateManager.state.transactions;

    this.container.innerHTML = `
      <div class="dashboard-container">
        <div class="dashboard-grid">
          
          <!-- LEFT COLUMN: Card, Balance & Transfer Widget -->
          <div class="dashboard-left">
            
            <!-- 3D Holographic Card & Balance -->
            <div class="balance-card">
              <div class="balance-header">
                <div class="balance-title">Total Available Balance</div>
                <div class="badge badge-emerald">
                  <span class="pulse-dot"></span>
                  <span>Shield Active</span>
                </div>
              </div>

              <div class="balance-amount">
                <span class="balance-currency">${bank.currency}</span>
                <span id="display-balance">${bank.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>

              <div class="balance-sub-row">
                <div class="upi-id-pill">
                  <span>UPI ID:</span>
                  <strong style="color: var(--text-main);">${bank.upiId}</strong>
                  <button class="copy-btn" id="btn-copy-upi" title="Copy UPI ID">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  </button>
                </div>
                <div style="font-size: 0.8rem; color: var(--text-muted);">
                  🏦 ${bank.bankName}
                </div>
              </div>
            </div>

            <!-- Virtual 3D Card (Interactive Flip) -->
            <div class="virtual-card-wrapper">
              <div class="virtual-card ${this.cardFlipped ? 'flipped' : ''}" id="virtual-debit-card" title="Click to flip card">
                
                <!-- FRONT -->
                <div class="card-front">
                  <div class="card-top-row">
                    <div class="card-bank-name">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                      <span>${bank.bankName.split(' ')[0]} PLATINUM</span>
                    </div>
                    <div class="card-chip"></div>
                  </div>

                  <div class="card-number-display">${bank.cardNumber}</div>

                  <div class="card-bottom-row">
                    <div class="card-holder-info">
                      <div class="card-label-small">Card Holder</div>
                      <div class="card-holder-name">${user.name}</div>
                    </div>
                    <div class="card-expiry-info">
                      <div class="card-label-small">Expires</div>
                      <div class="card-expiry-val">${bank.cardExpiry}</div>
                    </div>
                  </div>
                </div>

                <!-- BACK -->
                <div class="card-back">
                  <div class="card-magnetic-strip"></div>
                  <div class="card-cvv-box">
                    <span style="font-size: 0.7rem; color: var(--text-dim);">CVV CODE</span>
                    <strong style="font-family: var(--font-mono); letter-spacing: 0.1em; color: var(--cyan);">${bank.cardCvv}</strong>
                  </div>
                  <div style="font-size: 0.65rem; color: var(--text-dim); text-align: center; margin-top: 10px;">
                    Protected by Behavior Biometric Guard • 24/7 Anomaly Shield
                  </div>
                </div>

              </div>
            </div>

            <!-- SEND MONEY BY MOBILE NUMBER -->
            <div class="send-money-card">
              <div class="section-title-row">
                <div class="section-title">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                  <span>Quick Transfer to Mobile Number</span>
                </div>
                <span class="badge badge-cyan">Instant UPI</span>
              </div>

              <!-- Quick Beneficiaries Chips -->
              <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 8px;">Frequent Beneficiaries:</div>
              <div class="quick-contacts-list">
                ${contacts.map(c => `
                  <button class="contact-chip-btn ${this.selectedContact?.id === c.id ? 'selected' : ''}" data-id="${c.id}" type="button">
                    <div class="contact-avatar" style="background: ${c.color}22; border-color: ${c.color}66; color: ${c.color};">
                      ${c.avatar}
                    </div>
                    <span class="contact-name">${c.name.split(' ')[0]}</span>
                  </button>
                `).join('')}
              </div>

              <form id="transfer-form">
                <!-- Mobile Number Input with Live Tracker -->
                <div class="input-group">
                  <label>
                    <span>Recipient Mobile Number / UPI</span>
                    <span class="hint" id="recipient-detected-name"></span>
                  </label>
                  <div class="input-wrapper">
                    <span class="input-icon">📱</span>
                    <input type="text" id="transfer-phone" class="input-field" placeholder="e.g. +1 (555) 891-2345 or contact" required autocomplete="off" />
                  </div>
                  
                  <!-- Keystroke Cadence Live Indicator -->
                  <div class="keystroke-cadence-meter">
                    <div class="cadence-pulse">
                      <div class="cadence-status-dot" id="live-cadence-dot"></div>
                      <span id="live-cadence-text">Behavioral Biometrics: Ready</span>
                    </div>
                    <span id="live-flight-text" class="mono">Flight: -- ms</span>
                  </div>
                </div>

                <!-- Amount Input -->
                <div class="input-group">
                  <label>
                    <span>Transfer Amount ($)</span>
                    <span class="hint">Daily Limit: $10,000</span>
                  </label>
                  <div class="input-wrapper">
                    <span class="input-icon">💵</span>
                    <input type="number" id="transfer-amount" class="input-field" placeholder="0.00" min="1" max="10000" step="any" required />
                  </div>

                  <!-- Quick Amount Chips -->
                  <div class="amount-chips-grid">
                    <button type="button" class="amount-chip" data-amt="25">$25</button>
                    <button type="button" class="amount-chip" data-amt="100">$100</button>
                    <button type="button" class="amount-chip" data-amt="500">$500</button>
                    <button type="button" class="amount-chip" data-amt="2500">$2,500 (Outlier)</button>
                  </div>
                </div>

                <!-- Note / Remarks -->
                <div class="input-group">
                  <label>Note / Purpose</label>
                  <div class="input-wrapper">
                    <span class="input-icon">💬</span>
                    <input type="text" id="transfer-note" class="input-field" placeholder="e.g. Rent share, Dinner, Freelance payment" value="Dinner split" />
                  </div>
                </div>

                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 8px;" id="btn-submit-transfer">
                  <span>Pay Now & Verify Risk</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
              </form>
            </div>

          </div>

          <!-- RIGHT COLUMN: Behavioral Shield & Activity Feed -->
          <div class="dashboard-right">
            
            <!-- Shield Status Widget -->
            <div class="shield-status-card">
              <div class="shield-header">
                <div class="shield-title-group">
                  <div class="shield-icon-badge">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  </div>
                  <div>
                    <h4 style="font-size: 1rem;">Behavior Biometric Shield</h4>
                    <span style="font-size: 0.78rem; color: var(--emerald);">Autonomous Fraud Protection Active</span>
                  </div>
                </div>
                <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.78rem;" id="btn-open-telemetry">
                  <span>Live HUD</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                </button>
              </div>

              <div class="shield-metric-grid">
                <div class="shield-metric-box">
                  <div class="shield-metric-name">Cadence Baseline</div>
                  <div class="shield-metric-val">${user.baseline.cadenceWpm || 48} WPM</div>
                </div>
                <div class="shield-metric-box">
                  <div class="shield-metric-name">Avg Dwell Time</div>
                  <div class="shield-metric-val">${user.baseline.avgDwellTime || 92} ms</div>
                </div>
                <div class="shield-metric-box">
                  <div class="shield-metric-name">Flight Variance</div>
                  <div class="shield-metric-val">±${user.baseline.flightVariance || 35} ms</div>
                </div>
                <div class="shield-metric-box">
                  <div class="shield-metric-name">Trust Factor</div>
                  <div class="shield-metric-val" style="color: var(--emerald);">98.4%</div>
                </div>
              </div>
            </div>

            <!-- Recent Activity Feed -->
            <div class="transactions-card">
              <div class="section-title-row" style="margin-bottom: 8px;">
                <div class="section-title">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  <span>Verified Activity Feed</span>
                </div>
                <span style="font-size: 0.75rem; color: var(--text-dim);">${transactions.length} Transactions</span>
              </div>

              <div class="tx-list">
                ${transactions.length === 0 ? '<div style="color: var(--text-dim); text-align: center; padding: 20px;">No recent transactions.</div>' : ''}
                ${transactions.map(tx => `
                  <div class="tx-item">
                    <div class="tx-left">
                      <div class="tx-avatar">
                        ${tx.recipientName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div class="tx-info">
                        <span class="tx-recipient">${tx.recipientName}</span>
                        <div class="tx-meta">
                          <span>${tx.date}</span>
                          <span>•</span>
                          <span>${tx.category}</span>
                        </div>
                      </div>
                    </div>

                    <div class="tx-right">
                      <div class="tx-amount ${tx.type}">
                        ${tx.type === 'debit' ? '-' : '+'}$${tx.amount.toFixed(2)}
                      </div>
                      <span class="badge ${tx.riskLevel === 'low' ? 'badge-emerald' : tx.riskLevel === 'medium' ? 'badge-amber' : 'badge-rose'}" style="font-size: 0.65rem;">
                        ${tx.verificationMethod}
                      </span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

          </div>

        </div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    // Virtual card 3D flip
    const cardEl = document.getElementById('virtual-debit-card');
    if (cardEl) {
      cardEl.addEventListener('click', () => {
        this.cardFlipped = !this.cardFlipped;
        cardEl.classList.toggle('flipped', this.cardFlipped);
      });
    }

    // Copy UPI ID
    const copyBtn = document.getElementById('btn-copy-upi');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const upi = stateManager.state.currentUser.bankDetails.upiId;
        navigator.clipboard.writeText(upi);
        const originalHTML = copyBtn.innerHTML;
        copyBtn.innerHTML = '<span style="color: var(--emerald); font-size: 0.75rem;">✓ Copied</span>';
        setTimeout(() => {
          copyBtn.innerHTML = originalHTML;
        }, 1500);
      });
    }

    // Telemetry HUD button
    const openTelemetryBtn = document.getElementById('btn-open-telemetry');
    if (openTelemetryBtn && this.onOpenTelemetry) {
      openTelemetryBtn.addEventListener('click', this.onOpenTelemetry);
    }

    // Contact chips selection
    const phoneInput = document.getElementById('transfer-phone');
    const detectedNameSpan = document.getElementById('recipient-detected-name');
    const contactBtns = document.querySelectorAll('.contact-chip-btn');

    contactBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const contactId = btn.dataset.id;
        const contact = stateManager.state.contacts.find(c => c.id === contactId);
        if (contact && phoneInput) {
          this.selectedContact = contact;
          phoneInput.value = contact.phone;
          if (detectedNameSpan) {
            detectedNameSpan.textContent = `✓ ${contact.name} (${contact.upi})`;
            detectedNameSpan.style.color = 'var(--cyan)';
          }
          contactBtns.forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
        }
      });
    });

    // Amount chips
    const amountInput = document.getElementById('transfer-amount');
    const amountChips = document.querySelectorAll('.amount-chip');
    amountChips.forEach(chip => {
      chip.addEventListener('click', () => {
        amountChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        if (amountInput) {
          amountInput.value = chip.dataset.amt;
        }
      });
    });

    // Attach Keystroke Dynamics tracker to recipient input
    if (phoneInput) {
      this.transferTracker.reset();
      this.transferTracker.attach(phoneInput);

      const liveDot = document.getElementById('live-cadence-dot');
      const liveCadenceText = document.getElementById('live-cadence-text');
      const liveFlightText = document.getElementById('live-flight-text');

      this.transferTracker.setKeyCallback((data) => {
        const stats = data.currentStats;
        if (liveFlightText) {
          liveFlightText.textContent = `Flight: ${data.latestFlight || 0} ms`;
        }
        if (liveCadenceText) {
          liveCadenceText.textContent = `Typing: ${stats.sampleCount} keys • ${stats.cadenceWpm} WPM`;
        }
        if (liveDot) {
          liveDot.style.background = data.pasted ? 'var(--rose)' : 'var(--emerald)';
          liveDot.style.boxShadow = data.pasted ? '0 0 8px var(--rose)' : '0 0 8px var(--emerald)';
        }

        // Check if manual typed phone matches any known contact
        const val = phoneInput.value.trim();
        const matched = stateManager.state.contacts.find(c => c.phone.includes(val) || c.name.toLowerCase().includes(val.toLowerCase()));
        if (matched && detectedNameSpan) {
          this.selectedContact = matched;
          detectedNameSpan.textContent = `✓ ${matched.name} (${matched.upi})`;
          detectedNameSpan.style.color = 'var(--cyan)';
        } else if (detectedNameSpan && val.length > 3) {
          this.selectedContact = null;
          detectedNameSpan.textContent = 'ℹ️ New beneficiary number';
          detectedNameSpan.style.color = 'var(--amber)';
        }
      });
    }

    // Transfer Form Submit
    const form = document.getElementById('transfer-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const phone = phoneInput ? phoneInput.value.trim() : '';
        const amount = parseFloat(amountInput ? amountInput.value : 0);
        const note = document.getElementById('transfer-note')?.value || 'Transfer';

        if (!phone || isNaN(amount) || amount <= 0) {
          return;
        }

        const telemetry = this.transferTracker.getTelemetry();
        const user = stateManager.state.currentUser;

        // Determine recipient details
        const isKnown = !!this.selectedContact;
        const recipientName = this.selectedContact ? this.selectedContact.name : `Mobile ${phone}`;

        const txContext = {
          amount,
          recipientPhone: phone,
          recipientName,
          isKnownContact: isKnown,
          persona: stateManager.state.currentPersona
        };

        // Evaluate risk with behavioral engine
        const evaluation = BehavioralEngine.evaluateRisk(telemetry, user.baseline, txContext);

        if (this.onInitiateTransfer) {
          this.onInitiateTransfer({
            txContext,
            telemetry,
            evaluation,
            note
          });
        }
      });
    }
  }
}
