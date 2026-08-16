/**
 * BEHAVIOR PAY GUARD - DYNAMIC BEHAVIORAL VERIFICATION MODAL
 * Animates risk meter gauge, renders anomaly factors, and provides adaptive step-up challenges
 */

import { stateManager } from '../state.js';

export class VerificationModal {
  constructor(container, onComplete) {
    this.container = container;
    this.onComplete = onComplete;
    this.activeTxData = null;
  }

  open(txData) {
    this.activeTxData = txData;
    this.render();
    setTimeout(() => {
      const backdrop = document.getElementById('verification-backdrop');
      if (backdrop) backdrop.classList.add('active');
      this.animateGauge(txData.evaluation.riskScore);
    }, 50);
  }

  close() {
    const backdrop = document.getElementById('verification-backdrop');
    if (backdrop) backdrop.classList.remove('active');
    setTimeout(() => {
      this.container.innerHTML = '';
    }, 300);
  }

  animateGauge(targetScore) {
    const gaugeCircle = document.getElementById('gauge-progress-circle');
    const scoreNum = document.getElementById('gauge-score-val');
    if (!gaugeCircle || !scoreNum) return;

    // Circumference for r=70 is 2 * PI * 70 = ~440
    const circumference = 440;
    const offset = circumference - (targetScore / 100) * circumference;

    gaugeCircle.style.strokeDasharray = `${circumference}`;
    gaugeCircle.style.strokeDashoffset = `${circumference}`;

    setTimeout(() => {
      gaugeCircle.style.strokeDashoffset = `${offset}`;
    }, 100);

    // Number counter animation
    let current = 0;
    const duration = 1000;
    const stepTime = 20;
    const increment = targetScore / (duration / stepTime);

    const timer = setInterval(() => {
      current += increment;
      if (current >= targetScore) {
        current = targetScore;
        clearInterval(timer);
      }
      scoreNum.textContent = Math.round(current);
    }, stepTime);
  }

  render() {
    const { txContext, evaluation, note } = this.activeTxData;
    const score = evaluation.riskScore;
    const level = evaluation.riskLevel;

    const strokeColor = level === 'low' ? '#10b981' : level === 'medium' ? '#f59e0b' : '#f43f5e';
    const bannerClass = level === 'low' ? 'badge-emerald' : level === 'medium' ? 'badge-amber' : 'badge-rose';
    const bannerText = level === 'low' ? 'Low Risk • Behavioral Biometrics Matched' : level === 'medium' ? 'Medium Risk • Step-Up OTP Challenge' : 'High Risk • Anomaly Lockdown Triggered';

    this.container.innerHTML = `
      <div class="modal-backdrop" id="verification-backdrop">
        <div class="verification-modal" id="modal-card">
          <button class="modal-close-btn" id="modal-close-x" title="Cancel">✕</button>

          <!-- Risk Meter Header -->
          <div class="risk-meter-container">
            <div class="gauge-svg-wrap">
              <svg class="gauge-svg" viewBox="0 0 160 160">
                <circle class="gauge-bg" cx="80" cy="80" r="70" />
                <circle class="gauge-progress" id="gauge-progress-circle" cx="80" cy="80" r="70" stroke="${strokeColor}" />
              </svg>
              <div class="gauge-center-content">
                <div class="risk-score-num" id="gauge-score-val" style="color: ${strokeColor};">0</div>
                <div class="risk-score-label">Risk Index / 100</div>
              </div>
            </div>

            <div class="risk-verdict-banner ${bannerClass}">
              <span class="pulse-dot"></span>
              <span>${bannerText}</span>
            </div>
          </div>

          <!-- Transaction Summary Chip -->
          <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 12px 16px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase;">Sending To</div>
              <strong style="font-size: 0.95rem; color: var(--text-main);">${txContext.recipientName}</strong>
              <div style="font-size: 0.75rem; color: var(--text-muted);">${txContext.recipientPhone}</div>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase;">Amount</div>
              <strong style="font-size: 1.25rem; font-family: var(--font-mono); color: var(--cyan);">$${txContext.amount.toFixed(2)}</strong>
            </div>
          </div>

          <!-- Anomaly Factors Breakdown -->
          <div class="anomaly-factors-box">
            <div class="factors-title">
              <span>Behavioral Telemetry Analysis</span>
              <span class="mono" style="font-size: 0.7rem;">${evaluation.factors.length} Signals Evaluated</span>
            </div>
            ${evaluation.factors.map(f => `
              <div class="factor-item">
                <div class="factor-name">
                  <span>${f.status === 'ok' ? '✓' : f.status === 'warn' ? '⚠️' : '🚨'}</span>
                  <span>${f.name}</span>
                </div>
                <span class="factor-status status-${f.status}">
                  ${f.status === 'ok' ? 'PASSED' : f.status === 'warn' ? 'FLAGGED' : 'ANOMALY'}
                </span>
              </div>
            `).join('')}
          </div>

          <!-- Dynamic Verification Challenge Container -->
          <div id="challenge-action-area">
            ${this.renderChallengeContent(level)}
          </div>

        </div>
      </div>
    `;

    this.bindEvents(level);
  }

  renderChallengeContent(level) {
    if (level === 'low') {
      return `
        <div class="tier-low-container">
          <p style="font-size: 0.85rem; color: var(--text-muted);">
            Your natural keystroke dynamics matched your verified biometric profile. Click below for instant execution.
          </p>
          <button class="biometric-scanner-btn" id="btn-biometric-scan" title="Click to approve">
            <div class="scanner-laser"></div>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 004 11m0 0a8 8 0 008 8c.36 0 .713-.024 1.06-.07"/></svg>
          </button>
          <span style="font-size: 0.78rem; font-weight: 600; color: var(--emerald);">Touch to Confirm Transfer</span>
        </div>
      `;
    }

    if (level === 'medium') {
      return `
        <div class="tier-medium-container">
          <p style="font-size: 0.85rem; color: #fbbf24;">
            Unusual typing cadence or amount deviation detected. Enter the 4-digit verification code sent to your registered mobile.
          </p>

          <div class="otp-input-group">
            <input type="text" maxlength="1" class="otp-digit" id="otp-1" value="7" />
            <input type="text" maxlength="1" class="otp-digit" id="otp-2" value="4" />
            <input type="text" maxlength="1" class="otp-digit" id="otp-3" value="9" />
            <input type="text" maxlength="1" class="otp-digit" id="otp-4" value="2" />
          </div>

          <div style="display: flex; gap: 10px;">
            <button type="button" class="btn btn-secondary" id="btn-cancel-challenge" style="flex: 0.35;">Cancel</button>
            <button type="button" class="btn btn-primary" id="btn-verify-otp" style="flex: 0.65;">
              <span>Verify & Complete</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            </button>
          </div>
        </div>
      `;
    }

    if (level === 'high') {
      return `
        <div class="tier-high-container">
          <div class="lockdown-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </div>
          <div class="high-risk-msg">
            <strong>Critical Behavioral Security Alert</strong><br/>
            Severe anomaly detected (abnormal script pace, paste event, or massive amount outlier). The transaction has been placed on security hold.
          </div>

          <div style="display: flex; flex-direction: column; gap: 10px; width: 100%; margin-top: 10px;">
            <button type="button" class="btn btn-danger" id="btn-stepup-override">
              <span>Biometric Face ID Override & Authenticate</span>
            </button>
            <button type="button" class="btn btn-secondary" id="btn-block-tx">
              <span>Reject & Abort Transfer</span>
            </button>
          </div>
        </div>
      `;
    }
  }

  bindEvents(level) {
    const closeBtn = document.getElementById('modal-close-x');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    const cancelChallengeBtn = document.getElementById('btn-cancel-challenge');
    if (cancelChallengeBtn) {
      cancelChallengeBtn.addEventListener('click', () => this.close());
    }

    const blockBtn = document.getElementById('btn-block-tx');
    if (blockBtn) {
      blockBtn.addEventListener('click', () => {
        stateManager.addAuditLog(
          'Transaction Aborted by Security',
          'BLOCKED',
          'high',
          `High risk transaction ($${this.activeTxData.txContext.amount}) to ${this.activeTxData.txContext.recipientName} was terminated.`
        );
        this.renderResultState(false, 'Transaction Terminated', 'The flagged transfer was aborted to prevent unauthorized access.');
      });
    }

    // Low Risk: 1-Click Biometric
    const biometricBtn = document.getElementById('btn-biometric-scan');
    if (biometricBtn) {
      biometricBtn.addEventListener('click', () => {
        biometricBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
          this.executeTransaction('Keystroke Match (1-Click)');
        }, 500);
      });
    }

    // Medium Risk: OTP Verify
    const verifyOtpBtn = document.getElementById('btn-verify-otp');
    if (verifyOtpBtn) {
      verifyOtpBtn.addEventListener('click', () => {
        this.executeTransaction('Behavioral OTP 2FA');
      });
    }

    // High Risk: Step-up Override
    const stepUpBtn = document.getElementById('btn-stepup-override');
    if (stepUpBtn) {
      stepUpBtn.addEventListener('click', () => {
        stepUpBtn.innerHTML = '<span>Scanning Neural Face Biometrics...</span>';
        stepUpBtn.disabled = true;
        setTimeout(() => {
          this.executeTransaction('Face ID Biometric Step-Up');
        }, 1200);
      });
    }
  }

  executeTransaction(verificationMethod) {
    const { txContext, evaluation, note } = this.activeTxData;

    const newTx = {
      id: 'tx_' + Math.floor(1000 + Math.random() * 9000),
      recipientName: txContext.recipientName,
      phone: txContext.recipientPhone,
      amount: txContext.amount,
      type: 'debit',
      date: 'Just now',
      category: note || 'Transfer',
      riskScore: evaluation.riskScore,
      riskLevel: evaluation.riskLevel,
      verificationMethod,
      factors: evaluation.factors.map(f => `${f.name}: ${f.desc}`)
    };

    stateManager.addTransaction(newTx);
    this.renderResultState(true, 'Payment Successful', `$${txContext.amount.toFixed(2)} transferred to ${txContext.recipientName}`);
  }

  renderResultState(isSuccess, title, message) {
    const modalCard = document.getElementById('modal-card');
    if (!modalCard) return;

    modalCard.innerHTML = `
      <div class="transaction-state-result">
        <div class="state-icon-huge ${isSuccess ? 'state-success' : 'state-blocked'}">
          ${isSuccess ? `
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          ` : `
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          `}
        </div>

        <h3 style="font-size: 1.4rem; color: ${isSuccess ? 'var(--emerald)' : 'var(--rose)'};">${title}</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); max-width: 320px;">${message}</p>

        <button class="btn btn-primary" id="btn-result-done" style="margin-top: 14px; min-width: 160px;">
          <span>Back to Dashboard</span>
        </button>
      </div>
    `;

    const doneBtn = document.getElementById('btn-result-done');
    if (doneBtn) {
      doneBtn.addEventListener('click', () => {
        this.close();
        if (this.onComplete) this.onComplete();
      });
    }
  }
}
