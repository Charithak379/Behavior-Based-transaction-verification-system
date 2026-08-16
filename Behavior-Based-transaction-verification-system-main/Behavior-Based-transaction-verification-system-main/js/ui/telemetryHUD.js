/**
 * BEHAVIOR PAY GUARD - BEHAVIORAL TELEMETRY HUD & FRAUD SIMULATOR
 * Real-time canvas charts, audit logs, and fraud persona simulation switchboard
 */

import { stateManager } from '../state.js';
import { SIMULATION_PERSONAS } from '../biometrics/fraudSimulator.js';

export class TelemetryHUD {
  constructor(container, onClose) {
    this.container = container;
    this.onClose = onClose;
    this.isOpen = false;
  }

  open() {
    this.isOpen = true;
    this.render();
    setTimeout(() => {
      const drawer = document.getElementById('telemetry-drawer-el');
      if (drawer) drawer.classList.add('open');
      this.drawChart();
    }, 40);
  }

  close() {
    const drawer = document.getElementById('telemetry-drawer-el');
    if (drawer) drawer.classList.remove('open');
    setTimeout(() => {
      this.isOpen = false;
      this.container.innerHTML = '';
      if (this.onClose) this.onClose();
    }, 350);
  }

  render() {
    const user = stateManager.state.currentUser;
    const logs = stateManager.state.auditLogs;
    const currentPersona = stateManager.state.currentPersona;

    this.container.innerHTML = `
      <div class="telemetry-drawer" id="telemetry-drawer-el">
        <div class="telemetry-header">
          <h3>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            <span>Behavioral Security HUD</span>
          </h3>
          <button class="modal-close-btn" id="btn-close-hud" style="position: static;">✕</button>
        </div>

        <div class="telemetry-content">

          <!-- Fraud Persona Simulator Switchboard -->
          <div class="simulator-panel">
            <div class="simulator-title">
              <span>🎭 Behavioral Persona Simulator</span>
            </div>
            <p style="font-size: 0.75rem; color: var(--text-dim); margin-bottom: 12px;">
              Select a simulated behavioral persona to test how the verification engine reacts to different typing dynamics & fraud threats:
            </p>

            <div class="persona-grid">
              ${Object.values(SIMULATION_PERSONAS).map(p => `
                <button class="persona-btn ${currentPersona === p.id ? 'active' : ''}" data-persona="${p.id}">
                  <div class="persona-name">
                    <span>${p.icon}</span>
                    <span>${p.name}</span>
                  </div>
                  <div class="persona-desc">${p.description}</div>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Real-Time Keystroke Dynamics Canvas Chart -->
          <div class="telemetry-chart-card">
            <div class="chart-header">
              <span class="chart-title">Keystroke Flight & Dwell Latency</span>
              <div style="display: flex; gap: 12px; font-size: 0.7rem;">
                <span style="color: var(--cyan); display: flex; align-items: center; gap: 4px;">● Baseline</span>
                <span style="color: var(--purple); display: flex; align-items: center; gap: 4px;">● Session</span>
              </div>
            </div>
            <canvas id="keystroke-canvas" class="chart-canvas" width="450" height="150"></canvas>
          </div>

          <!-- Metrics Comparison Table -->
          <div class="telemetry-chart-card">
            <div class="chart-header">
              <span class="chart-title">Baseline vs Active Telemetry</span>
            </div>

            <table class="metrics-table">
              <thead>
                <tr>
                  <th>Biometric Metric</th>
                  <th>Profile Baseline</th>
                  <th>Active Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Typing Speed</td>
                  <td class="mono-val">${user.baseline.cadenceWpm || 48} WPM</td>
                  <td class="mono-val" style="color: var(--emerald);">Calibrated</td>
                </tr>
                <tr>
                  <td>Avg Dwell Time</td>
                  <td class="mono-val">${user.baseline.avgDwellTime || 92} ms</td>
                  <td class="mono-val" style="color: var(--cyan);">Active Guard</td>
                </tr>
                <tr>
                  <td>Flight Variance</td>
                  <td class="mono-val">±${user.baseline.flightVariance || 35} ms</td>
                  <td class="mono-val" style="color: var(--emerald);">Low Jitter</td>
                </tr>
                <tr>
                  <td>Paste Frequency</td>
                  <td class="mono-val">&lt; 5%</td>
                  <td class="mono-val" style="color: var(--cyan);">Monitored</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Audit Security Logs -->
          <div>
            <h4 style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.05em;">
              Audit Security Logs (${logs.length})
            </h4>

            <div class="audit-logs-list">
              ${logs.map(log => `
                <div class="log-entry">
                  <div class="log-entry-header">
                    <span class="badge ${log.level === 'low' ? 'badge-emerald' : log.level === 'info' ? 'badge-cyan' : log.level === 'medium' ? 'badge-amber' : 'badge-rose'}" style="font-size: 0.65rem;">
                      ${log.event}
                    </span>
                    <span class="log-timestamp">${log.timestamp}</span>
                  </div>
                  <div class="log-details">${log.details}</div>
                </div>
              `).join('')}
            </div>
          </div>

        </div>
      </div>
    `;

    this.bindEvents();
  }

  drawChart() {
    const canvas = document.getElementById('keystroke-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Draw background grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let y = 20; y < h; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Generate mock baseline curve (smooth cyan)
    const points = 12;
    const baselineData = [90, 95, 88, 92, 100, 94, 89, 93, 98, 91, 95, 92];
    const sessionData = [85, 110, 92, 130, 95, 88, 140, 90, 85, 120, 94, 90];

    const stepX = w / (points - 1);

    // Draw Baseline Line (Cyan)
    ctx.beginPath();
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2.5;
    baselineData.forEach((val, i) => {
      const y = h - (val / 160) * h;
      if (i === 0) ctx.moveTo(0, y);
      else ctx.lineTo(i * stepX, y);
    });
    ctx.stroke();

    // Draw Session Line (Purple with glowing dots)
    ctx.beginPath();
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 2.5;
    sessionData.forEach((val, i) => {
      const y = h - (val / 160) * h;
      if (i === 0) ctx.moveTo(0, y);
      else ctx.lineTo(i * stepX, y);
    });
    ctx.stroke();

    // Draw points
    sessionData.forEach((val, i) => {
      const x = i * stepX;
      const y = h - (val / 160) * h;
      ctx.fillStyle = '#8b5cf6';
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  bindEvents() {
    const closeBtn = document.getElementById('btn-close-hud');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    // Persona buttons
    const personaBtns = document.querySelectorAll('.persona-btn');
    personaBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const personaKey = btn.dataset.persona;
        stateManager.setPersona(personaKey);
        personaBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        stateManager.addAuditLog(
          'Simulation Persona Switched',
          personaKey.toUpperCase(),
          personaKey === 'bot' || personaKey === 'imposter' ? 'high' : 'info',
          `Active test persona switched to: ${SIMULATION_PERSONAS[personaKey].name}`
        );

        this.render();
      });
    });
  }
}
