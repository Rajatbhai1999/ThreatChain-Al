# ThreatChain – AI-Powered Blockchain-Based Cyber Threat Intelligence Platform

ThreatChain is an AI-powered cybersecurity platform that combines **Blockchain Technology, Artificial Intelligence, and Automated Vulnerability Assessment** to help identify, analyze, and manage security vulnerabilities.

The platform integrates OWASP ZAP for security scanning, AI-based vulnerability analysis, and blockchain smart contracts to support cybersecurity threat intelligence management.

## 🚀 Features

- **User Authentication:** User registration, login, and protected application access.
- **Security Scanning:** Integration with OWASP ZAP for automated security scanning.
- **Vulnerability Management:** Retrieve, organize, and manage detected security vulnerabilities.
- **AI-Powered Analysis:** Uses a local Ollama model (`qwen3:1.7b`) to analyze vulnerability findings and generate explanations and recommended fixes.
- **Severity Analysis:** Provides vulnerability priority and severity-related information.
- **Blockchain Integration:** Smart contract implementation using Solidity and Hardhat.
- **Dashboard:** React-based interface for viewing security-related information.
- **Asset Management:** Backend functionality for managing application assets.
- **Reports:** Dedicated report interface for security findings.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Blockchain | Solidity, Hardhat, Ethers.js |
| AI Integration | Ollama, Qwen3 1.7B |
| Security Testing | OWASP ZAP |
| Authentication | JWT |
| API Communication | Axios |
| Development Tools | VS Code, Postman, Git, GitHub |

## 🏗️ Project Architecture

```text
                 THREATCHAIN
                      |
          +-----------+-----------+
          |                       |
      Frontend                 Backend
      React.js                 Node.js
          |                       |
          |              +--------+--------+
          |              |        |        |
          |           MongoDB  OWASP ZAP  AI Service
          |                              (Ollama)
          |                                 |
          |                          Qwen3 1.7B
          |
          +-------------+
                        |
                 Blockchain Layer
                  Solidity / Hardhat
```

## 📂 Project Structure

```text
ThreatChain-AI/
│
├── blockchain/
│   ├── contracts/
│   │   └── ThreatChain.sol
│   └── scripts/
│       └── deploy.js
│
├── client/
│   ├── src/
│   │   ├── AIAnalysis.jsx
│   │   ├── App.jsx
│   │   ├── Login.jsx
│   │   ├── Reports.jsx
│   │   ├── SecurityScans.jsx
│   │   ├── Settings.jsx
│   │   ├── Vulnerabilities.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── hardhat.config.ts
├── package.json
├── package-lock.json
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Rajatbhai1999/ThreatChain-Al.git
```

```bash
cd ThreatChain-Al
```

### 2. Install Root Dependencies

```bash
npm install
```

### 3. Install Frontend Dependencies

```bash
cd client
npm install
```

### 4. Install Backend Dependencies

```bash
cd ../server
npm install
```

### 5. Configure Environment Variables

Create the required `.env` files based on the environment variables used by the application.

Configure your database connection, authentication secret, OWASP ZAP connection, and other required settings.

**Important:** Never upload actual API keys, passwords, private keys, or database credentials to GitHub.

### 6. Start the Frontend

Open a terminal:

```bash
cd client
npm run dev
```

### 7. Start the Backend

Open another terminal:

```bash
cd server
npm run dev
```

Use the start script defined in `server/package.json` if `npm run dev` is not configured.

## 🤖 AI Integration

ThreatChain uses Ollama to perform AI-based vulnerability analysis.

The AI service processes vulnerability findings and generates information such as:

- Priority classification
- Severity explanation
- Technical explanation
- Business impact
- Recommended fixes
- False-positive likelihood
- Confidence information

The configured local model is:

```text
qwen3:1.7b
```

Make sure Ollama is installed and the configured model is available locally before using AI analysis.

## 🔐 Security Scanning

ThreatChain integrates with OWASP ZAP to support automated web application security testing.

The backend communicates with the ZAP API to:

- Test the ZAP connection
- Start spider scanning
- Check scan progress
- Retrieve vulnerability alerts
- Process scan findings

OWASP ZAP must be running and accessible to the backend for scanning functionality.

## ⛓️ Blockchain Integration

The project includes a Solidity smart contract and Hardhat deployment setup.

Main blockchain technologies:

- Solidity
- Hardhat
- Ethers.js

The blockchain layer is intended to support blockchain-based cybersecurity threat intelligence functionality.

## 🎯 Project Objectives

1. Integrate AI into vulnerability analysis.
2. Automate web application security assessment.
3. Provide understandable explanations of security findings.
4. Explore blockchain-based cybersecurity threat intelligence.
5. Develop a centralized dashboard for managing security-related information.

## 👨‍💻 Developer

**Rajat Yadav**  
M.Sc. Computer Science  
Somaiya College

GitHub: [@Rajatbhai1999](https://github.com/Rajatbhai1999)

## 📌 Project Status

**Completed – Academic / Portfolio Project**

---

⭐ If you find this project interesting, consider giving the repository a star.

**Repository:** https://github.com/Rajatbhai1999/ThreatChain-Al
