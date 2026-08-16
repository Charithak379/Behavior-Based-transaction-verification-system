# Behavior-Based Transaction Verification System

A secure fintech transaction verification system that combines **Machine Learning-based fraud detection** with **behavioral biometrics** to identify suspicious transactions and protect users from unauthorized or imposter transactions.

The system goes beyond traditional OTP/PIN-based verification by analyzing the user's **transaction behavior, transaction amount, transaction timing, and keystroke dynamics** to calculate a real-time risk score.

---

## Problem Statement

Traditional online payment systems mainly depend on authentication methods such as passwords, PINs, and OTPs.

However, if an attacker obtains a user's credentials or PIN, they may be able to perform unauthorized transactions.

The problem addressed by this project is:

> **How can we identify whether a transaction is being performed by the genuine user even when the correct authentication credentials are available?**

This project addresses the problem by creating a **behavioral profile of the genuine user** and comparing future transaction behavior against that profile.

---

##  Objective

The main objectives of the project are:

* Detect potentially fraudulent transactions using Machine Learning.
* Learn the genuine user's normal transaction behavior.
* Analyze behavioral characteristics such as:

  * Transaction amount
  * Transaction time
  * PIN/keystroke timing
  * Typing speed and rhythm
* Generate a combined risk score.
* Allow low-risk transactions automatically.
* Request additional verification for medium-risk transactions.
* Block high-risk transactions.
* Maintain transaction history for future behavioral analysis.

---

## Abstract

The **Behavior-Based Transaction Verification System** is a fintech security application designed to provide an additional layer of protection against fraudulent and unauthorized transactions.

The system combines a trained **LightGBM fraud detection model** with a behavioral risk engine. The Machine Learning model analyzes transaction-related features and produces a fraud probability. This probability is calibrated using **Isotonic Calibration** to obtain a more reliable risk value.

In parallel, the behavioral engine learns the user's normal transaction characteristics during the initial transactions. It analyzes transaction amount, transaction timing, and keystroke dynamics during PIN entry.

The Machine Learning risk and behavioral risk are combined to produce a final transaction risk score. Based on predefined thresholds, the system classifies the transaction as **Approved, OTP Required, or Blocked**.

The system also provides a fintech-style web interface where users can manage payment information, select beneficiaries, perform transactions, view risk information, and access transaction history.

---

#  System Architecture

```text
                    User
                     │
                     ▼
              Web Application
                     │
                     ▼
             Transaction Input
                     │
          ┌──────────┴──────────┐
          │                     │
          ▼                     ▼
   ML Fraud Detection      Behavior Engine
       (LightGBM)          │
          │                ├── Amount Pattern
          │                ├── Transaction Time
          │                └── Keystroke Dynamics
          │                     │
          ▼                     ▼
       ML Risk            Behavior Risk
          │                     │
          └──────────┬──────────┘
                     ▼
             Final Risk Score
                     │
          ┌──────────┼──────────┐
          ▼          ▼          ▼
       APPROVED    OTP       BLOCKED
                  REQUIRED
                     │
                     ▼
             Transaction History
```

---

# Machine Learning Models and Their Purpose

## 1. LightGBM

**LightGBM (Light Gradient Boosting Machine)** is the primary fraud detection model used in the project.

### Purpose

The model learns patterns from historical transaction data and predicts the probability that a new transaction is fraudulent.

The trained model is stored as:

```text
models/fraud_model_lgb_v1.pkl
```

### Role in the system

```text
Transaction Features
        ↓
     LightGBM
        ↓
Raw Fraud Probability
```

LightGBM is suitable for this project because it performs efficiently on structured/tabular transaction data and can handle a large number of features.

---

## 2. Isotonic Calibration

The raw probability produced by the Machine Learning model may not always represent a well-calibrated probability.

**Isotonic Calibration** is therefore used to adjust the model's probability output.

### Purpose

It converts the raw model output into a more reliable risk probability that can be used by the transaction decision system.

The calibration model is stored as:

```text
models/calibrator_v1.pkl
```

### Workflow

```text
LightGBM
   ↓
Raw Probability
   ↓
Isotonic Calibration
   ↓
Calibrated ML Risk Score
```

---

# Behavioral Risk Engine

The behavioral engine provides the second layer of transaction verification.

Instead of relying only on the Machine Learning fraud probability, the system also asks:

> **"Does this transaction look like the way this user normally behaves?"**

The system can analyze:

### Transaction Amount

If a user normally performs transactions around ₹500–₹1,000 and suddenly attempts a much larger transaction, the behavioral risk increases.

### Transaction Time

If the transaction occurs at an unusual time compared with the user's normal transaction pattern, additional risk can be assigned.

### Keystroke Dynamics

The system can measure characteristics such as:

* Time taken to enter the PIN.
* Time between key presses.
* Typing rhythm.
* Dwell/flight timing patterns.

These characteristics can help distinguish the genuine user from another person even when the correct PIN is known.

---

# Behavioral Learning Phase

The system initially observes the user's normal behavior.

The first **5 successful transactions** are used to establish a behavioral baseline.

```text
Transaction 1 → Learn
Transaction 2 → Learn
Transaction 3 → Learn
Transaction 4 → Learn
Transaction 5 → Baseline Established
```

The baseline can contain information such as:

```text
Average Transaction Amount
Average Transaction Time
Normal Typing Pattern
PIN Entry Timing
```

After the baseline is established, new transactions are compared against the learned behavior.

```text
Transaction 6+
       ↓
Compare with baseline
       ↓
Calculate behavioral risk
```

---

# Risk Scoring

The system combines the Machine Learning risk and behavioral risk.

```text
Final Risk Score
      =
ML Risk + Behavioral Risk
```

The resulting value is used by the transaction decision engine.

### Example

```text
ML Risk       = 0.18
Behavior Risk = 0.05

Final Risk    = 0.23
```

Since the risk is low, the transaction can be approved.

Another example:

```text
ML Risk       = 0.35
Behavior Risk = 0.70

Final Risk    = 1.05
```

The transaction is treated as high risk and can be blocked.

> In the implementation, the exact thresholds and score normalization should be kept consistent with the decision logic used by the backend.

---

# 🚦 Transaction Decision

The system classifies transactions into different risk levels.

| Risk Level  | Action                           |
| ----------- | -------------------------------- |
| Low Risk    | Transaction Approved           |
| Medium Risk | OTP / Additional Verification |
| High Risk   | Transaction Blocked           |

The purpose is to avoid treating every transaction as fraudulent while still providing stronger protection for suspicious transactions.

---

# Application Features

## User Registration & Login

Users can:

* Create an account.
* Enter personal information.
* Add bank details.
* Configure a UPI PIN.
* Sign in to the application.

---

## Bank Account Management

Users can manage:

* Bank name
* Account number
* IFSC/Routing code
* Account balance

---

## Beneficiary Management

Users can select existing beneficiaries or add new members.

The payment interface can display:

* Beneficiary name
* UPI ID
* Phone number
* Transaction amount
* Payment note

---

## Transaction Processing

The payment workflow is:

```text
Select Beneficiary
       ↓
Enter Amount
       ↓
Enter UPI PIN
       ↓
Capture Behavioral Information
       ↓
ML Fraud Prediction
       ↓
Behavior Analysis
       ↓
Calculate Final Risk
       ↓
Approve / OTP / Block
```

---

#  Behavioral Keystroke Analysis

During PIN entry, the system can capture timing information such as:

```text
PIN Key 1 → Key 2
PIN Key 2 → Key 3
PIN Key 3 → Key 4
```

These intervals form part of the user's behavioral pattern.

For example:

```text
User Baseline

Flight 1 = 320 ms
Flight 2 = 280 ms
Flight 3 = 340 ms
```

A significantly different pattern can increase the behavioral risk.

This provides an additional security layer beyond simply checking whether the PIN is correct.

---

# Transaction History

Successful transactions are recorded so that the application can display:

* Beneficiary
* Amount
* Date and time
* Risk score
* Transaction status

The stored transaction information can also be used for future behavioral analysis.

---

# Data Storage

The current prototype uses **JSON-based storage** for user behavioral transaction history.

Example:

```text
user_data.json
```

The application stores information such as:

```json
{
    "user_1": [
        {
            "amount": 500,
            "time": 1750939200
        }
    ]
}
```

For a production banking system, this prototype storage can be replaced with a secure database such as **PostgreSQL** or another appropriate database system.

---

# Technologies Used

### Frontend

* React.js
* Vite
* JavaScript
* HTML
* CSS

### Backend / Processing

* Python
* Pandas
* JSON
* argparse
* Joblib

### Machine Learning

* LightGBM
* Scikit-learn
* Isotonic Calibration

### Development Tools

* PyCharm
* Visual Studio Code
* Git
* GitHub

---

# Complete Project Workflow

```text
1. User Login
       ↓
2. Select Beneficiary
       ↓
3. Enter Transaction Amount
       ↓
4. Enter UPI PIN
       ↓
5. Capture Keystroke Dynamics
       ↓
6. Extract Transaction Features
       ↓
7. LightGBM Fraud Prediction
       ↓
8. Isotonic Probability Calibration
       ↓
9. Behavioral Risk Calculation
       ↓
10. Combine Risk Scores
       ↓
11. Apply Decision Threshold
       ↓
 ┌──────────┬──────────────┬──────────┐
 ↓          ↓              ↓
APPROVED   OTP REQUIRED   BLOCKED
 ↓          ↓              ↓
Payment    Additional     Payment
Completed  Verification   Cancelled
 ↓
Transaction History
```

---

# Expected Outcome

The completed system provides an additional security layer for digital transactions by combining **traditional transaction fraud detection with behavioral verification**.

The system is designed to:

* Detect suspicious transaction patterns.
* Learn normal user behavior.
* Identify abnormal transaction amounts.
* Identify unusual transaction times.
* Analyze PIN keystroke behavior.
* Generate a transaction risk score.
* Approve low-risk transactions.
* Request additional verification for suspicious transactions.
* Block high-risk transactions.
* Maintain transaction history.

The major advantage is that **knowing the user's PIN alone is not necessarily sufficient to pass the behavioral verification layer**.

---


## Running Locally

 cd "c:\Users\Dell Laptop\.gemini\antigravity-ide\scratch\behavior-pay-guard"

 .\run_app.bat 


1. **Python Server**:
   ```powershell
   python -m http.server 3000
   ```
2. **Batch Launcher**:
   - Double-click `run_app.bat`
3. **Open in Browser**:
   - Navigate to `http://localhost:3000/`
