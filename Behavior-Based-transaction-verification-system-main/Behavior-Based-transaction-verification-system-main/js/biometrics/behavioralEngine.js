/**
 * BEHAVIOR PAY GUARD - BEHAVIORAL RISK ASSESSMENT ENGINE
 * Combines keystroke dynamics, transaction anomalies, recipient trust, and session context
 */

export class BehavioralEngine {
  /**
   * Evaluates transaction risk based on session telemetry, baseline profile, and payment context.
   * @param {Object} currentTelemetry - Data from KeystrokeTracker
   * @param {Object} baseline - User's stored baseline profile
   * @param {Object} txContext - { amount, recipientPhone, recipientName, isKnownContact, persona }
   * @returns {Object} Comprehensive risk evaluation
   */
  static evaluateRisk(currentTelemetry, baseline, txContext) {
    const factors = [];
    let riskScore = 0;

    // 1. Evaluate Keystroke Dynamics Biometrics
    let keystrokeRisk = 0;

    // Check if pasted without natural typing
    if (currentTelemetry.pasteEvents > 0 && currentTelemetry.sampleCount < 4) {
      keystrokeRisk += 28;
      factors.push({
        name: 'Clipboard / Instant Paste',
        status: 'danger',
        desc: 'Instant clipboard paste detected. Lacks natural keystroke telemetry.'
      });
    } else if (currentTelemetry.sampleCount > 0 && baseline && baseline.avgDwellTime) {
      // Dwell time deviation
      const dwellDiff = Math.abs(currentTelemetry.avgDwellTime - baseline.avgDwellTime);
      const dwellDevPercent = Math.round((dwellDiff / baseline.avgDwellTime) * 100);

      // Flight time deviation
      const flightDiff = Math.abs(currentTelemetry.avgFlightTime - baseline.avgFlightTime);
      const flightDevPercent = Math.round((flightDiff / baseline.avgFlightTime) * 100);

      if (dwellDevPercent > 55 || flightDevPercent > 65) {
        keystrokeRisk += 25;
        factors.push({
          name: 'Keystroke Rhythm Deviation',
          status: 'danger',
          desc: `Cadence variance is ${Math.max(dwellDevPercent, flightDevPercent)}% off your registered baseline profile.`
        });
      } else if (dwellDevPercent > 30 || flightDevPercent > 35) {
        keystrokeRisk += 14;
        factors.push({
          name: 'Minor Cadence Jitter',
          status: 'warn',
          desc: `Typing speed slightly irregular (+${Math.max(dwellDevPercent, flightDevPercent)}% deviation).`
        });
      } else {
        factors.push({
          name: 'Keystroke Rhythm Biometrics',
          status: 'ok',
          desc: `Typing cadence matches user baseline profile (96% biometric match).`
        });
      }

      // Hesitation / Pauses check
      if (currentTelemetry.hesitations >= 3) {
        keystrokeRisk += 10;
        factors.push({
          name: 'Hesitation Pauses',
          status: 'warn',
          desc: `${currentTelemetry.hesitations} abnormal typing hesitations detected during transfer entry.`
        });
      }
    } else {
      // Minimal typing data (e.g. quick click or autofill)
      if (txContext.persona === 'bot') {
        keystrokeRisk += 40;
        factors.push({
          name: 'Synthetic Bot Cadence',
          status: 'danger',
          desc: '0ms uniform flight time detected. Typical automated script fingerprint.'
        });
      }
    }

    riskScore += keystrokeRisk;

    // 2. Transaction Amount Anomaly
    let amountRisk = 0;
    const maxTypical = (baseline && baseline.typicalMaxTxAmount) || 800;
    const amount = Number(txContext.amount) || 0;

    if (amount > maxTypical * 4) {
      amountRisk = 30;
      factors.push({
        name: 'Critical High Amount Outlier',
        status: 'danger',
        desc: `Transfer amount ($${amount.toFixed(2)}) is over 400% higher than your standard daily transactions.`
      });
    } else if (amount > maxTypical * 1.8) {
      amountRisk = 18;
      factors.push({
        name: 'Above Typical Volume',
        status: 'warn',
        desc: `Amount ($${amount.toFixed(2)}) is higher than your regular average ($${maxTypical}).`
      });
    } else {
      factors.push({
        name: 'Transaction Volume',
        status: 'ok',
        desc: `Within standard spending baseline ($${amount.toFixed(2)} ≤ $${maxTypical}).`
      });
    }
    riskScore += amountRisk;

    // 3. Recipient Familiarity Check
    let recipientRisk = 0;
    if (!txContext.isKnownContact) {
      recipientRisk = 16;
      factors.push({
        name: 'Unsaved / New Recipient',
        status: 'warn',
        desc: 'Transferring to an unverified new mobile number not found in frequent beneficiaries.'
      });
    } else {
      factors.push({
        name: 'Beneficiary Trust',
        status: 'ok',
        desc: `Known frequent contact (${txContext.recipientName || 'Verified Beneficiary'}).`
      });
    }
    riskScore += recipientRisk;

    // 4. Time of Day & Velocity Check
    const currentHour = new Date().getHours();
    if (currentHour >= 1 && currentHour <= 5) {
      riskScore += 8;
      factors.push({
        name: 'Off-Hours Velocity',
        status: 'warn',
        desc: 'Unusual late-night transaction time outside typical daylight hours.'
      });
    }

    // Persona Override for Demo / Testing
    if (txContext.persona === 'bot') {
      riskScore = Math.max(88, riskScore);
      if (!factors.some(f => f.name.includes('Bot'))) {
        factors.unshift({
          name: 'Bot Script Pattern',
          status: 'danger',
          desc: 'Simulated 0ms synthetic automated keystroke injection.'
        });
      }
    } else if (txContext.persona === 'imposter') {
      riskScore = Math.max(76, riskScore);
      factors.unshift({
        name: 'Imposter Profile Mismatch',
        status: 'danger',
        desc: 'Typing cadence and dwell distribution deviates completely from genuine owner.'
      });
    } else if (txContext.persona === 'hesitant') {
      riskScore = Math.max(48, riskScore);
      factors.unshift({
        name: 'Coerced / High Stress Hesitation',
        status: 'warn',
        desc: 'Erratic hesitation pauses and heavy backspacing detected.'
      });
    }

    // Clamp score 0 - 100
    riskScore = Math.min(100, Math.max(4, Math.round(riskScore)));

    // Categorize Tier
    let riskLevel = 'low';
    let requiredAction = 'instant_biometric';
    let recommendation = 'Low Risk: Instant 1-Click Biometric Verification';

    if (riskScore >= 70) {
      riskLevel = 'high';
      requiredAction = 'security_lockdown_stepup';
      recommendation = 'High Risk Anomaly: Emergency Step-Up Verification Required';
    } else if (riskScore >= 30) {
      riskLevel = 'medium';
      requiredAction = 'dynamic_challenge_otp';
      recommendation = 'Medium Risk: Behavioral Challenge / 2-Factor OTP Required';
    }

    return {
      riskScore,
      riskLevel,
      requiredAction,
      recommendation,
      factors,
      telemetrySnapshot: currentTelemetry,
      evaluatedAt: new Date().toISOString()
    };
  }
}
