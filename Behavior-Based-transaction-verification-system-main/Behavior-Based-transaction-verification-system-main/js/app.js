/**
 * BEHAVIOR PAY GUARD - MAIN APPLICATION ENTRY POINT
 * Manages view routing, top navigation bar, audio synthesis, and event orchestration
 */

import { stateManager } from './state.js';
import { AuthView } from './ui/authView.js';
import { HomeView } from './ui/homeView.js';
import { VerificationModal } from './ui/verificationModal.js';
import { TelemetryHUD } from './ui/telemetryHUD.js';

class App {
  constructor() {
    this.appContainer = document.getElementById('app');
    this.audioCtx = null;
    this.init();
  }

  init() {
    // Subscribe to state changes
    stateManager.subscribe(() => {
      this.updateNavBar();
    });

    this.renderLayout();
    this.route();
  }

  initAudio() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
  }

  playSound(type) {
    if (!stateManager.state.soundEnabled) return;
    try {
      this.initAudio();
      if (!this.audioCtx) return;

      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;

      if (type === 'click') {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'success') {
        // High melodic chime
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.08);
          gain.gain.setValueAtTime(0.12, now + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.3);
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.35);
        });
      } else if (type === 'alert') {
        // Warning buzz
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(180, now + 0.1);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      }
    } catch (e) {
      console.warn('Audio playback not allowed yet', e);
    }
  }

  showToast(title, message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-icon">
        ${type === 'success' ? '🛡️' : type === 'warning' ? '⚠️' : type === 'danger' ? '🚨' : 'ℹ️'}
      </div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
    `;

    container.appendChild(toast);
    this.playSound(type === 'success' ? 'success' : type === 'danger' || type === 'warning' ? 'alert' : 'click');

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  renderLayout() {
    this.appContainer.innerHTML = `
      <!-- Top Navigation -->
      <nav class="app-nav" id="main-nav"></nav>

      <!-- Main View Body -->
      <main id="view-container" style="flex: 1;"></main>

      <!-- Verification Modal Container -->
      <div id="modal-root"></div>

      <!-- Telemetry HUD Drawer Container -->
      <div id="telemetry-root"></div>

      <!-- Toast Container -->
      <div id="toast-container"></div>
    `;

    this.updateNavBar();
  }

  updateNavBar() {
    const navEl = document.getElementById('main-nav');
    if (!navEl) return;

    const isLoggedIn = stateManager.state.currentUser.isLoggedIn;
    const user = stateManager.state.currentUser;

    navEl.innerHTML = `
      <div class="brand-logo">
        <div class="logo-shield">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <span>Behavior<span style="color: var(--cyan);">Pay</span> Guard</span>
      </div>

      ${isLoggedIn ? `
        <div class="nav-status">
          <div class="badge badge-emerald" style="cursor: pointer;" id="nav-shield-badge" title="Open Behavioral Security HUD">
            <span class="pulse-dot"></span>
            <span>Shield Active (${user.baseline.cadenceWpm || 48} WPM)</span>
          </div>
        </div>

        <div class="nav-actions">
          <button class="btn btn-secondary" id="nav-btn-hud" style="padding: 8px 14px; font-size: 0.85rem;" title="Open Behavioral Telemetry HUD">
            <span>🛡️ Security HUD</span>
          </button>
          
          <button class="btn-icon" id="nav-btn-sound" title="Toggle Sound Effects">
            ${stateManager.state.soundEnabled ? '🔊' : '🔇'}
          </button>

          <button class="btn-icon" id="nav-btn-logout" title="Sign Out">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>
          </button>
        </div>
      ` : `
        <div class="nav-actions">
          <span class="badge badge-cyan">🔒 AI Biometrics Calibrator</span>
        </div>
      `}
    `;

    // Bind nav events
    if (isLoggedIn) {
      const hudBtn = document.getElementById('nav-btn-hud');
      const shieldBadge = document.getElementById('nav-shield-badge');
      if (hudBtn) hudBtn.addEventListener('click', () => this.openTelemetryHUD());
      if (shieldBadge) shieldBadge.addEventListener('click', () => this.openTelemetryHUD());

      const soundBtn = document.getElementById('nav-btn-sound');
      if (soundBtn) {
        soundBtn.addEventListener('click', () => {
          const enabled = stateManager.toggleSound();
          soundBtn.textContent = enabled ? '🔊' : '🔇';
          this.showToast('Sound Preferences', enabled ? 'Sound effects enabled' : 'Sound muted', 'info');
        });
      }

      const logoutBtn = document.getElementById('nav-btn-logout');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
          stateManager.logout();
          this.showToast('Signed Out', 'You have been securely signed out.', 'info');
          this.route();
        });
      }
    }
  }

  route() {
    const viewContainer = document.getElementById('view-container');
    if (!viewContainer) return;

    const isLoggedIn = stateManager.state.currentUser.isLoggedIn;

    if (!isLoggedIn) {
      const authView = new AuthView(viewContainer, () => {
        this.showToast('Welcome!', `Welcome to Behavior Pay Guard, ${stateManager.state.currentUser.name}`, 'success');
        this.route();
      });
      authView.render();
    } else {
      const homeView = new HomeView(
        viewContainer,
        (txData) => this.handleInitiateTransfer(txData),
        () => this.openTelemetryHUD(),
        () => {
          stateManager.logout();
          this.route();
        }
      );
      homeView.render();
    }
  }

  handleInitiateTransfer(txData) {
    const modalRoot = document.getElementById('modal-root');
    const verificationModal = new VerificationModal(modalRoot, () => {
      this.route(); // re-render dashboard with updated balance & tx list
    });
    verificationModal.open(txData);

    const level = txData.evaluation.riskLevel;
    if (level === 'low') {
      this.showToast('Behavior Matched', 'Keystroke rhythm matches your baseline. Ready for instant transfer.', 'success');
    } else if (level === 'medium') {
      this.showToast('Behavioral Challenge', 'Unusual typing cadence detected. 2FA verification triggered.', 'warning');
    } else {
      this.showToast('Security Alert!', 'Critical anomaly detected. Transfer placed on emergency hold.', 'danger');
    }
  }

  openTelemetryHUD() {
    const telemetryRoot = document.getElementById('telemetry-root');
    const hud = new TelemetryHUD(telemetryRoot, () => {});
    hud.open();
  }
}

// Bootstrap on DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  window.behaviorPayApp = new App();
});
