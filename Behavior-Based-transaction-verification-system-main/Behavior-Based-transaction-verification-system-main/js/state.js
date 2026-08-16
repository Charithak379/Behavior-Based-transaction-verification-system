/**
 * BEHAVIOR PAY GUARD - STATE MANAGEMENT & STORAGE
 */

const STORAGE_KEY = 'behavior_pay_guard_data_v1';

// Default initial state
const defaultState = {
  currentUser: {
    name: 'Alex Vance',
    email: 'alex.vance@fintech.io',
    phone: '+1 (555) 234-5678',
    pin: '1234',
    isLoggedIn: true,
    bankDetails: {
      bankName: 'HDFC Cyber Bank',
      bankCode: 'HDFC',
      accountNumber: '•••• •••• 8842',
      ifsc: 'HDFC0004921',
      upiId: 'alexvance@hdfc',
      balance: 14850.00,
      currency: '$',
      cardNumber: '4532 •••• •••• 9924',
      cardExpiry: '08/29',
      cardCvv: '742'
    },
    // User's calibrated behavioral baseline
    baseline: {
      avgDwellTime: 92, // ms key down to key up
      avgFlightTime: 145, // ms between key release and next key down
      flightVariance: 35,
      cadenceWpm: 48,
      pasteFrequency: 0.05,
      backspaceRatio: 0.08,
      typicalMaxTxAmount: 800,
      calibratedAt: new Date().toISOString()
    }
  },
  contacts: [
    { id: 'c1', name: 'Sophia Miller', phone: '+1 (555) 891-2345', upi: 'sophia@hdfc', avatar: 'SM', color: '#06b6d4' },
    { id: 'c2', name: 'Liam Chen', phone: '+1 (555) 432-8765', upi: 'liam.chen@icici', avatar: 'LC', color: '#8b5cf6' },
    { id: 'c3', name: 'Elena Rostova', phone: '+1 (555) 765-4321', upi: 'elena@chase', avatar: 'ER', color: '#10b981' },
    { id: 'c4', name: 'Marcus Johnson', phone: '+1 (555) 321-9870', upi: 'marcus@revolut', avatar: 'MJ', color: '#f59e0b' },
    { id: 'c5', name: 'Aria Sharma', phone: '+1 (555) 654-1234', upi: 'aria@sbi', avatar: 'AS', color: '#ec4899' }
  ],
  transactions: [
    {
      id: 'tx_9821',
      recipientName: 'Sophia Miller',
      phone: '+1 (555) 891-2345',
      amount: 120.00,
      type: 'debit',
      date: 'Today, 10:30 AM',
      category: 'Dinner Split',
      riskScore: 12,
      riskLevel: 'low',
      verificationMethod: 'Keystroke Match (1-Click)',
      factors: ['Cadence matched baseline (96% confidence)', 'Known recipient', 'Normal amount range']
    },
    {
      id: 'tx_9820',
      recipientName: 'Elena Rostova',
      phone: '+1 (555) 765-4321',
      amount: 45.50,
      type: 'debit',
      date: 'Yesterday, 4:15 PM',
      category: 'Coffee & Books',
      riskScore: 18,
      riskLevel: 'low',
      verificationMethod: 'Keystroke Match (1-Click)',
      factors: ['Low flight variance', 'Device fingerprint verified']
    },
    {
      id: 'tx_9819',
      recipientName: 'CyberPay Bonus',
      phone: '+1 (800) 555-0199',
      amount: 250.00,
      type: 'credit',
      date: 'Aug 14, 02:00 PM',
      category: 'Cashback Reward',
      riskScore: 5,
      riskLevel: 'low',
      verificationMethod: 'Automated Credit',
      factors: ['Verified platform merchant']
    }
  ],
  auditLogs: [
    {
      timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
      event: 'Session Authentication',
      status: 'VERIFIED',
      level: 'low',
      details: 'Keystroke rhythm confidence 94.2%. Device signature valid.'
    },
    {
      timestamp: new Date(Date.now() - 7200000).toLocaleTimeString(),
      event: 'Baseline Profile Calibrated',
      status: 'CALIBRATED',
      level: 'info',
      details: 'Baseline rhythm stored with 18 sample points.'
    }
  ],
  soundEnabled: true,
  currentPersona: 'normal' // normal | bot | imposter | hesitant
};

class StateManager {
  constructor() {
    this.state = this.loadState();
    this.listeners = [];
  }

  loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load state from localStorage', e);
    }
    return JSON.parse(JSON.stringify(defaultState));
  }

  saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      this.notifyListeners();
    } catch (e) {
      console.warn('Failed to save state to localStorage', e);
    }
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  notifyListeners() {
    this.listeners.forEach(cb => {
      try {
        cb(this.state);
      } catch (err) {
        console.error('Error in state listener:', err);
      }
    });
  }

  // State actions
  setUser(userData) {
    this.state.currentUser = { ...this.state.currentUser, ...userData };
    this.saveState();
  }

  logout() {
    this.state.currentUser.isLoggedIn = false;
    this.saveState();
  }

  login(email, passwordOrPin) {
    this.state.currentUser.isLoggedIn = true;
    this.addAuditLog('User Login', 'SUCCESS', 'low', `User logged in from authenticated session.`);
    this.saveState();
  }

  setBaseline(baselineData) {
    this.state.currentUser.baseline = {
      ...this.state.currentUser.baseline,
      ...baselineData,
      calibratedAt: new Date().toISOString()
    };
    this.addAuditLog('Biometric Baseline Updated', 'SUCCESS', 'info', `Cadence: ${baselineData.cadenceWpm || 50} WPM, Dwell: ${baselineData.avgDwellTime || 90}ms.`);
    this.saveState();
  }

  addTransaction(tx) {
    // Deduct balance if debit
    if (tx.type === 'debit') {
      this.state.currentUser.bankDetails.balance = Math.max(0, this.state.currentUser.bankDetails.balance - tx.amount);
    }
    this.state.transactions.unshift(tx);
    this.addAuditLog(
      `Transaction to ${tx.recipientName}`,
      tx.riskLevel.toUpperCase(),
      tx.riskLevel,
      `Amount: $${tx.amount.toFixed(2)} | Score: ${tx.riskScore}/100 | ${tx.verificationMethod}`
    );
    this.saveState();
  }

  addAuditLog(event, status, level, details) {
    const entry = {
      timestamp: new Date().toLocaleTimeString(),
      event,
      status,
      level,
      details
    };
    this.state.auditLogs.unshift(entry);
    if (this.state.auditLogs.length > 50) {
      this.state.auditLogs.pop();
    }
  }

  setPersona(personaKey) {
    this.state.currentPersona = personaKey;
    this.saveState();
  }

  toggleSound() {
    this.state.soundEnabled = !this.state.soundEnabled;
    this.saveState();
    return this.state.soundEnabled;
  }

  resetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    this.state = JSON.parse(JSON.stringify(defaultState));
    this.notifyListeners();
  }
}

export const stateManager = new StateManager();
