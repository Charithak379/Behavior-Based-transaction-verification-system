/**
 * BEHAVIOR PAY GUARD - AUTHENTICATION & ONBOARDING VIEW
 * Handles multi-step registration (Profile -> Bank Details -> Biometric Calibration) and Login
 */

import { stateManager } from '../state.js';
import { KeystrokeTracker } from '../biometrics/keystrokeDynamics.js';

export class AuthView {
  constructor(container, onAuthSuccess) {
    this.container = container;
    this.onAuthSuccess = onAuthSuccess;
    this.mode = 'signup'; // 'login' | 'signup'
    this.currentStep = 1; // 1: Profile, 2: Bank Details, 3: Biometrics
    this.calibrationTracker = new KeystrokeTracker();

    this.formData = {
      name: '',
      email: '',
      phone: '',
      pin: '',
      bankName: 'HDFC Cyber Bank',
      bankCode: 'HDFC',
      accountNumber: '',
      ifsc: '',
      initialBalance: 5000,
      upiId: ''
    };
  }

  render() {
    this.container.innerHTML = `
      <div class="auth-container">
        <div class="auth-card">
          <div class="auth-header">
            <div class="logo-badge">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h2>Behavior Pay Guard</h2>
            <p>${this.mode === 'login' ? 'Enter your secure fintech credentials' : 'Create your behavioral protected bank account'}</p>
          </div>

          <div class="auth-tabs">
            <button class="auth-tab-btn ${this.mode === 'signup' ? 'active' : ''}" id="tab-btn-signup">Create Account</button>
            <button class="auth-tab-btn ${this.mode === 'login' ? 'active' : ''}" id="tab-btn-login">Sign In</button>
          </div>

          ${this.mode === 'signup' ? this.renderStepper() : ''}

          <div id="auth-form-body">
            ${this.mode === 'login' ? this.renderLoginForm() : this.renderSignupStep()}
          </div>

          <div class="demo-accounts-bar">
            <div class="demo-title">⚡ Quick Demo Autofill:</div>
            <div class="demo-buttons-row">
              <button class="demo-pill-btn" id="demo-fill-alex">👤 Alex (HDFC Bank)</button>
              <button class="demo-pill-btn" id="demo-fill-new">✨ New User Setup</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  renderStepper() {
    const progressWidth = this.currentStep === 1 ? '0%' : this.currentStep === 2 ? '50%' : '100%';
    return `
      <div class="stepper-nav">
        <div class="stepper-nav-progress" style="width: ${progressWidth};"></div>
        <div class="step-item ${this.currentStep >= 1 ? 'active' : ''} ${this.currentStep > 1 ? 'completed' : ''}">
          <div class="step-dot">${this.currentStep > 1 ? '✓' : '1'}</div>
          <div class="step-label">Profile</div>
        </div>
        <div class="step-item ${this.currentStep >= 2 ? 'active' : ''} ${this.currentStep > 2 ? 'completed' : ''}">
          <div class="step-dot">${this.currentStep > 2 ? '✓' : '2'}</div>
          <div class="step-label">Bank Setup</div>
        </div>
        <div class="step-item ${this.currentStep >= 3 ? 'active' : ''}">
          <div class="step-dot">3</div>
          <div class="step-label">Biometrics</div>
        </div>
      </div>
    `;
  }

  renderLoginForm() {
    return `
      <form id="login-form">
        <div class="input-group">
          <label>Email Address or Mobile Number</label>
          <div class="input-wrapper">
            <span class="input-icon">📧</span>
            <input type="text" id="login-email" class="input-field" placeholder="alex.vance@fintech.io" value="alex.vance@fintech.io" required />
          </div>
        </div>

        <div class="input-group">
          <label>4-Digit Security PIN or Password</label>
          <div class="input-wrapper">
            <span class="input-icon">🔒</span>
            <input type="password" id="login-pin" class="input-field" placeholder="••••" maxlength="8" value="1234" required />
          </div>
        </div>

        <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 10px;">
          <span>Authenticate & Open Wallet</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>
      </form>
    `;
  }

  renderSignupStep() {
    if (this.currentStep === 1) {
      return `
        <form id="step-1-form">
          <div class="input-group">
            <label>Full Legal Name</label>
            <div class="input-wrapper">
              <span class="input-icon">👤</span>
              <input type="text" id="reg-name" class="input-field" placeholder="e.g. Jordan Miller" value="${this.formData.name || 'Jordan Miller'}" required />
            </div>
          </div>

          <div class="input-group">
            <label>Email Address</label>
            <div class="input-wrapper">
              <span class="input-icon">✉️</span>
              <input type="email" id="reg-email" class="input-field" placeholder="jordan.miller@example.com" value="${this.formData.email || 'jordan.miller@example.com'}" required />
            </div>
          </div>

          <div class="input-group">
            <label>Mobile Number <span class="hint">For Instant Transfers</span></label>
            <div class="input-wrapper">
              <span class="input-icon">📱</span>
              <input type="tel" id="reg-phone" class="input-field" placeholder="+1 (555) 789-0123" value="${this.formData.phone || '+1 (555) 789-0123'}" required />
            </div>
          </div>

          <div class="input-group">
            <label>4-Digit Security PIN</label>
            <div class="input-wrapper">
              <span class="input-icon">🔑</span>
              <input type="password" id="reg-pin" class="input-field" placeholder="••••" maxlength="6" value="${this.formData.pin || '4821'}" required />
            </div>
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 10px;">
            <span>Continue to Bank Details</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
        </form>
      `;
    }

    if (this.currentStep === 2) {
      return `
        <form id="step-2-form">
          <div class="input-group">
            <label>Select Your Bank</label>
            <div class="bank-grid">
              <div class="bank-card-option ${this.formData.bankCode === 'HDFC' ? 'selected' : ''}" data-bank="HDFC" data-name="HDFC Cyber Bank">
                <div class="bank-logo-icon" style="background: #1e3a8a;">HDFC</div>
                <div class="bank-details">
                  <span class="bank-name">HDFC Bank</span>
                  <span class="bank-type">Premier Savings</span>
                </div>
              </div>
              <div class="bank-card-option ${this.formData.bankCode === 'CHASE' ? 'selected' : ''}" data-bank="CHASE" data-name="Chase Premier Pay">
                <div class="bank-logo-icon" style="background: #0369a1;">CHASE</div>
                <div class="bank-details">
                  <span class="bank-name">Chase Pay</span>
                  <span class="bank-type">Digital Checking</span>
                </div>
              </div>
              <div class="bank-card-option ${this.formData.bankCode === 'SBI' ? 'selected' : ''}" data-bank="SBI" data-name="State Bank Instant">
                <div class="bank-logo-icon" style="background: #0284c7;">SBI</div>
                <div class="bank-details">
                  <span class="bank-name">SBI Global</span>
                  <span class="bank-type">Smart Account</span>
                </div>
              </div>
              <div class="bank-card-option ${this.formData.bankCode === 'REVOLUT' ? 'selected' : ''}" data-bank="REVOLUT" data-name="Revolut Vault">
                <div class="bank-logo-icon" style="background: #4f46e5;">REV</div>
                <div class="bank-details">
                  <span class="bank-name">Revolut</span>
                  <span class="bank-type">Multi-Currency</span>
                </div>
              </div>
            </div>
          </div>

          <div class="input-group">
            <label>Bank Account Number</label>
            <div class="input-wrapper">
              <span class="input-icon">🏦</span>
              <input type="text" id="reg-acc-num" class="input-field" placeholder="9283 4819 5012" value="${this.formData.accountNumber || '9283 4819 5012'}" required />
            </div>
          </div>

          <div class="input-group">
            <label>IFSC / Bank Routing Code</label>
            <div class="input-wrapper">
              <span class="input-icon">🏛️</span>
              <input type="text" id="reg-ifsc" class="input-field" placeholder="HDFC0004921" value="${this.formData.ifsc || 'HDFC0004921'}" required />
            </div>
          </div>

          <div class="input-group">
            <label>Initial Wallet Balance ($ USD)</label>
            <div class="input-wrapper">
              <span class="input-icon">💵</span>
              <input type="number" id="reg-balance" class="input-field" placeholder="5000" value="${this.formData.initialBalance || 5000}" min="100" max="100000" required />
            </div>
          </div>

          <div style="display: flex; gap: 12px; margin-top: 10px;">
            <button type="button" class="btn btn-secondary" id="btn-back-step-1" style="flex: 0.4;">Back</button>
            <button type="submit" class="btn btn-primary" style="flex: 0.6;">
              <span>Calibrate Biometrics</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
          </div>
        </form>
      `;
    }

    if (this.currentStep === 3) {
      return `
        <div class="step-3-container">
          <div class="calibration-box">
            <h4 style="font-size: 0.95rem; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
              <span>🛡️</span> Behavioral Keystroke Calibration
            </h4>
            <p style="font-size: 0.78rem; color: var(--text-muted);">
              Type the verification phrase below at your natural typing rhythm. Our neural engine registers your flight & dwell dynamics to secure your account.
            </p>

            <div class="calibration-target-text" id="target-phrase">cyber secure payment token 2026</div>

            <div class="input-group" style="margin-bottom: 0;">
              <div class="input-wrapper">
                <input type="text" id="calibration-input" class="input-field no-icon" placeholder="Type the text above naturally..." autocomplete="off" />
              </div>
            </div>

            <div class="rhythm-visualizer" id="rhythm-bars-row">
              ${Array(16).fill(0).map(() => '<div class="rhythm-bar"></div>').join('')}
            </div>

            <div class="calibration-live-stats">
              <div class="stat-chip">
                <div class="stat-label">Dwell Time</div>
                <div class="stat-val" id="cal-dwell-val">-- ms</div>
              </div>
              <div class="stat-chip">
                <div class="stat-label">Flight Time</div>
                <div class="stat-val" id="cal-flight-val">-- ms</div>
              </div>
              <div class="stat-chip">
                <div class="stat-label">Cadence</div>
                <div class="stat-val" id="cal-wpm-val">-- WPM</div>
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 12px;">
            <button type="button" class="btn btn-secondary" id="btn-back-step-2" style="flex: 0.4;">Back</button>
            <button type="button" class="btn btn-shield" id="btn-finish-calibration" style="flex: 0.6;" disabled>
              <span>Activate & Open App</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg>
            </button>
          </div>
        </div>
      `;
    }
  }

  bindEvents() {
    // Mode toggles
    const tabLogin = document.getElementById('tab-btn-login');
    const tabSignup = document.getElementById('tab-btn-signup');

    if (tabLogin) {
      tabLogin.addEventListener('click', () => {
        this.mode = 'login';
        this.render();
      });
    }

    if (tabSignup) {
      tabSignup.addEventListener('click', () => {
        this.mode = 'signup';
        this.currentStep = 1;
        this.render();
      });
    }

    // Demo Fill Shortcuts
    const demoAlexBtn = document.getElementById('demo-fill-alex');
    if (demoAlexBtn) {
      demoAlexBtn.addEventListener('click', () => {
        stateManager.login('alex.vance@fintech.io', '1234');
        if (this.onAuthSuccess) this.onAuthSuccess();
      });
    }

    const demoNewBtn = document.getElementById('demo-fill-new');
    if (demoNewBtn) {
      demoNewBtn.addEventListener('click', () => {
        this.mode = 'signup';
        this.formData = {
          name: 'Jordan Miller',
          email: 'jordan.miller@payguard.io',
          phone: '+1 (555) 789-0123',
          pin: '4821',
          bankName: 'HDFC Cyber Bank',
          bankCode: 'HDFC',
          accountNumber: '9283 4819 5012',
          ifsc: 'HDFC0004921',
          initialBalance: 7500,
          upiId: 'jordan@hdfc'
        };
        this.currentStep = 2;
        this.render();
      });
    }

    // Login Form Submit
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pin = document.getElementById('login-pin').value;
        stateManager.login(email, pin);
        if (this.onAuthSuccess) this.onAuthSuccess();
      });
    }

    // Step 1 Submit
    const step1Form = document.getElementById('step-1-form');
    if (step1Form) {
      step1Form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.formData.name = document.getElementById('reg-name').value;
        this.formData.email = document.getElementById('reg-email').value;
        this.formData.phone = document.getElementById('reg-phone').value;
        this.formData.pin = document.getElementById('reg-pin').value;
        this.currentStep = 2;
        this.render();
      });
    }

    // Step 2 Bank Selection & Submit
    const bankCards = document.querySelectorAll('.bank-card-option');
    bankCards.forEach(card => {
      card.addEventListener('click', () => {
        bankCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.formData.bankCode = card.dataset.bank;
        this.formData.bankName = card.dataset.name;
      });
    });

    const btnBackStep1 = document.getElementById('btn-back-step-1');
    if (btnBackStep1) {
      btnBackStep1.addEventListener('click', () => {
        this.currentStep = 1;
        this.render();
      });
    }

    const step2Form = document.getElementById('step-2-form');
    if (step2Form) {
      step2Form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.formData.accountNumber = document.getElementById('reg-acc-num').value;
        this.formData.ifsc = document.getElementById('reg-ifsc').value;
        this.formData.initialBalance = parseFloat(document.getElementById('reg-balance').value) || 5000;
        const handle = this.formData.name.toLowerCase().replace(/\s+/g, '');
        this.formData.upiId = `${handle}@${this.formData.bankCode.toLowerCase()}`;
        this.currentStep = 3;
        this.render();
      });
    }

    // Step 3 Calibration Events
    const btnBackStep2 = document.getElementById('btn-back-step-2');
    if (btnBackStep2) {
      btnBackStep2.addEventListener('click', () => {
        this.currentStep = 2;
        this.render();
      });
    }

    const calibrationInput = document.getElementById('calibration-input');
    const finishBtn = document.getElementById('btn-finish-calibration');

    if (calibrationInput && finishBtn) {
      this.calibrationTracker.reset();
      this.calibrationTracker.attach(calibrationInput);

      const dwellVal = document.getElementById('cal-dwell-val');
      const flightVal = document.getElementById('cal-flight-val');
      const wpmVal = document.getElementById('cal-wpm-val');
      const bars = document.querySelectorAll('.rhythm-bar');

      this.calibrationTracker.setKeyCallback((data) => {
        const stats = data.currentStats;
        if (dwellVal) dwellVal.textContent = `${stats.avgDwellTime || 90} ms`;
        if (flightVal) flightVal.textContent = `${stats.avgFlightTime || 140} ms`;
        if (wpmVal) wpmVal.textContent = `${stats.cadenceWpm || 45} WPM`;

        // Animate rhythm bars
        bars.forEach((bar, idx) => {
          const randomH = Math.min(24, Math.max(6, Math.floor(Math.random() * 26)));
          bar.style.height = `${randomH}px`;
          if (idx <= (stats.sampleCount % bars.length)) {
            bar.classList.add('active');
          }
        });

        // Enable finish if typed at least 8 characters
        if (calibrationInput.value.length >= 8) {
          finishBtn.removeAttribute('disabled');
          bars.forEach(b => b.classList.add('perfect'));
        }
      });

      finishBtn.addEventListener('click', () => {
        const telemetry = this.calibrationTracker.getTelemetry();
        const finalBaseline = {
          avgDwellTime: telemetry.avgDwellTime || 92,
          avgFlightTime: telemetry.avgFlightTime || 145,
          flightVariance: telemetry.flightVariance || 35,
          cadenceWpm: telemetry.cadenceWpm || 48,
          pasteFrequency: 0.05,
          backspaceRatio: telemetry.backspaceRatio || 0.08,
          typicalMaxTxAmount: 1000
        };

        // Create and save new user profile
        const newUser = {
          name: this.formData.name || 'Jordan Miller',
          email: this.formData.email || 'jordan@fintech.io',
          phone: this.formData.phone || '+1 (555) 789-0123',
          pin: this.formData.pin || '4821',
          isLoggedIn: true,
          bankDetails: {
            bankName: this.formData.bankName || 'HDFC Cyber Bank',
            bankCode: this.formData.bankCode || 'HDFC',
            accountNumber: this.formData.accountNumber || '9283 4819 5012',
            ifsc: this.formData.ifsc || 'HDFC0004921',
            upiId: this.formData.upiId || 'jordan@hdfc',
            balance: this.formData.initialBalance || 5000,
            currency: '$',
            cardNumber: '4532 •••• •••• ' + Math.floor(1000 + Math.random() * 9000),
            cardExpiry: '12/29',
            cardCvv: String(Math.floor(100 + Math.random() * 900))
          },
          baseline: finalBaseline
        };

        stateManager.setUser(newUser);
        stateManager.setBaseline(finalBaseline);

        if (this.onAuthSuccess) this.onAuthSuccess();
      });
    }
  }
}
