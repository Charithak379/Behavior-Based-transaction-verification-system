/**
 * BEHAVIOR PAY GUARD - FRAUD & BEHAVIOR SIMULATOR
 * Provides presets for testing fraud scenarios and demonstrating adaptive verification
 */

export const SIMULATION_PERSONAS = {
  normal: {
    id: 'normal',
    name: 'Legitimate Owner',
    icon: '🛡️',
    description: 'Natural cadence matching registered baseline. Low risk (<30).',
    behavior: {
      avgDwellTime: 95,
      avgFlightTime: 140,
      flightVariance: 30,
      cadenceWpm: 50,
      hesitations: 0,
      pasteEvents: 0,
      backspaceRatio: 0.05
    }
  },
  hesitant: {
    id: 'hesitant',
    name: 'Hesitant / Coerced',
    icon: '⚠️',
    description: 'Long pauses, irregular flight times, high backspace ratio. Medium risk (30–69).',
    behavior: {
      avgDwellTime: 175,
      avgFlightTime: 380,
      flightVariance: 120,
      cadenceWpm: 22,
      hesitations: 4,
      pasteEvents: 0,
      backspaceRatio: 0.35
    }
  },
  imposter: {
    id: 'imposter',
    name: 'Imposter / Stolen Device',
    icon: '🚨',
    description: 'Unfamiliar typing rhythm, unfamiliar high transfer sum. High risk (>70).',
    behavior: {
      avgDwellTime: 40,
      avgFlightTime: 310,
      flightVariance: 95,
      cadenceWpm: 28,
      hesitations: 3,
      pasteEvents: 1,
      backspaceRatio: 0.20
    }
  },
  bot: {
    id: 'bot',
    name: 'Automated Bot Script',
    icon: '🤖',
    description: '0ms instant clipboard fill, zero flight time variance. Critical risk (90+).',
    behavior: {
      avgDwellTime: 5,
      avgFlightTime: 0,
      flightVariance: 0,
      cadenceWpm: 250,
      hesitations: 0,
      pasteEvents: 1,
      backspaceRatio: 0
    }
  }
};
