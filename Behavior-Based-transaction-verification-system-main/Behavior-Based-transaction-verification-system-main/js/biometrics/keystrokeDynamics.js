/**
 * BEHAVIOR PAY GUARD - KEYSTROKE DYNAMICS ENGINE
 * Captures granular keyboard telemetry (dwell times, flight times, cadence, pauses, paste events)
 */

export class KeystrokeTracker {
  constructor() {
    this.reset();
  }

  reset() {
    this.keyPresses = [];       // { key, downTime, upTime, dwellTime }
    this.flightTimes = [];      // time between keyup(n) and keydown(n+1)
    this.dwellTimes = [];       // time key held down
    this.backspaceCount = 0;
    this.pasteEvents = 0;
    this.hesitations = 0;       // flight time > 500ms
    this.startTime = null;
    this.lastKeyUpTime = null;
    this.activeKeyDowns = new Map(); // key -> downTime
    this.onKeyCallback = null;
  }

  setKeyCallback(cb) {
    this.onKeyCallback = cb;
  }

  attach(inputElement) {
    if (!inputElement) return;

    this.inputElement = inputElement;

    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundKeyUp = (e) => this.handleKeyUp(e);
    this.boundPaste = (e) => this.handlePaste(e);

    inputElement.addEventListener('keydown', this.boundKeyDown);
    inputElement.addEventListener('keyup', this.boundKeyUp);
    inputElement.addEventListener('paste', this.boundPaste);
  }

  detach() {
    if (!this.inputElement) return;
    this.inputElement.removeEventListener('keydown', this.boundKeyDown);
    this.inputElement.removeEventListener('keyup', this.boundKeyUp);
    this.inputElement.removeEventListener('paste', this.boundPaste);
    this.inputElement = null;
  }

  handleKeyDown(e) {
    const now = performance.now();
    if (!this.startTime) {
      this.startTime = now;
    }

    if (e.key === 'Backspace' || e.key === 'Delete') {
      this.backspaceCount++;
    }

    // Calculate flight time from previous key release
    if (this.lastKeyUpTime !== null) {
      const flightTime = Math.max(0, now - this.lastKeyUpTime);
      this.flightTimes.push(flightTime);

      if (flightTime > 500) {
        this.hesitations++;
      }
    }

    if (!this.activeKeyDowns.has(e.code)) {
      this.activeKeyDowns.set(e.code, now);
    }
  }

  handleKeyUp(e) {
    const now = performance.now();
    const downTime = this.activeKeyDowns.get(e.code) || (now - 80);
    this.activeKeyDowns.delete(e.code);

    const dwellTime = Math.max(10, now - downTime);
    this.dwellTimes.push(dwellTime);
    this.lastKeyUpTime = now;

    this.keyPresses.push({
      key: e.key,
      code: e.code,
      dwellTime,
      timestamp: now
    });

    if (this.onKeyCallback) {
      this.onKeyCallback({
        latestDwell: dwellTime,
        latestFlight: this.flightTimes.length > 0 ? this.flightTimes[this.flightTimes.length - 1] : 0,
        currentStats: this.getTelemetry()
      });
    }
  }

  handlePaste(e) {
    this.pasteEvents++;
    if (this.onKeyCallback) {
      this.onKeyCallback({
        pasted: true,
        currentStats: this.getTelemetry()
      });
    }
  }

  getTelemetry() {
    const totalKeys = this.dwellTimes.length;
    if (totalKeys === 0) {
      return {
        sampleCount: 0,
        avgDwellTime: 0,
        avgFlightTime: 0,
        flightVariance: 0,
        cadenceWpm: 0,
        backspaceRatio: 0,
        pasteEvents: this.pasteEvents,
        hesitations: 0,
        totalDurationMs: 0
      };
    }

    const avgDwell = this.dwellTimes.reduce((a, b) => a + b, 0) / totalKeys;
    const avgFlight = this.flightTimes.length > 0 
      ? this.flightTimes.reduce((a, b) => a + b, 0) / this.flightTimes.length 
      : 120;

    // Variance calculation (standard deviation of flight times)
    const flightVariance = this.flightTimes.length > 1
      ? Math.sqrt(this.flightTimes.map(x => Math.pow(x - avgFlight, 2)).reduce((a, b) => a + b, 0) / this.flightTimes.length)
      : 15;

    const totalDurationMs = this.lastKeyUpTime && this.startTime 
      ? Math.max(100, this.lastKeyUpTime - this.startTime) 
      : 500;

    // Estimated WPM: (keys / 5) / (minutes)
    const wordsTyped = totalKeys / 5;
    const minutes = totalDurationMs / 60000;
    const cadenceWpm = minutes > 0 ? Math.round(wordsTyped / minutes) : 40;

    return {
      sampleCount: totalKeys,
      avgDwellTime: Math.round(avgDwell),
      avgFlightTime: Math.round(avgFlight),
      flightVariance: Math.round(flightVariance),
      cadenceWpm: Math.min(180, cadenceWpm),
      backspaceRatio: totalKeys > 0 ? Number((this.backspaceCount / totalKeys).toFixed(2)) : 0,
      pasteEvents: this.pasteEvents,
      hesitations: this.hesitations,
      totalDurationMs: Math.round(totalDurationMs),
      flightHistory: this.flightTimes.slice(-20),
      dwellHistory: this.dwellTimes.slice(-20)
    };
  }
}
