<p align="center">
  <img src="https://img.shields.io/badge/MatchCraft-AI-blueviolet?style=for-the-badge&logo=sparkles&logoColor=white" alt="MatchCraft AI"/>
</p>

<h1 align="center">✨ MatchCraft AI</h1>
<h3 align="center">AI-Powered Resume Job Matcher — Upload your resume, discover your perfect career match.</h3>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white"/>
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white"/>
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=nodedotjs&logoColor=white"/>
  <img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white"/>
  <img src="https://img.shields.io/badge/JWT-Auth-F7B731?style=flat-square&logo=jsonwebtokens&logoColor=white"/>
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square"/>
</p>

---

## 🚀 Overview

**MatchCraft AI** is a full-stack, secure web application that intelligently analyzes your resume and matches it to the most suitable job roles. Simply upload your PDF resume, and our smart matching engine will rank relevant job listings by compatibility — saving you hours of manual job searching.

> 🎯 Built for job seekers who want clarity on where they stand and what opportunities fit them best.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📄 **Resume Upload** | Upload your resume in PDF format for instant analysis |
| 🤖 **Smart Matching** | Keyword-based intelligent matching engine ranks jobs by relevance |
| 🔐 **JWT Authentication** | Secure login/register with hashed passwords and signed tokens |
| 🛡️ **Security First** | Helmet, rate limiting, CORS, and input validation built-in |
| 📊 **Match Score** | Each job shows a compatibility percentage score |
| 🌌 **Glassmorphic UI** | Stunning dark neon glassmorphism design |
| 💾 **Persistent Storage** | SQLite database stores users, jobs, and resume history |

---

## 🧱 Tech Stack

### Frontend
- ⚛️ **React 19** — UI library
- ⚡ **Vite 8** — Next-gen build tool
- 🎨 **Vanilla CSS** — Custom glassmorphic design system
- 🔷 **Lucide React** — Beautiful icon set

### Backend
- 🟢 **Node.js + Express** — REST API server
- 🗄️ **SQLite3** — Lightweight embedded database
- 📦 **Multer** — In-memory file upload (secure, no disk writes)
- 📖 **pdf-parse** — PDF text extraction

### Security
- 🔑 **bcryptjs** — Password hashing (salt rounds: 10)
- 🪙 **jsonwebtoken** — JWT-based authentication
- 🪖 **Helmet** — HTTP security headers
- 🚦 **express-rate-limit** — Brute-force protection
- ✅ **express-validator** — Input sanitization & validation

---

## 📁 Project Structure

```
MatchCraft-Ai/
├── backend/
│   ├── middleware/
│   │   └── auth.js          # JWT middleware
│   ├── routes/
│   │   ├── auth.js          # Register/Login routes
│   │   ├── jobs.js          # Job listing routes
│   │   └── resumes.js       # Resume upload & match routes
│   ├── db.js                # SQLite schema & queries
│   ├── matcher.js           # Core matching algorithm
│   ├── server.js            # Express app entry point
│   ├── package.json
│   └── .env.example         # Environment variables template
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page-level components
│   │   ├── App.jsx          # App router & layout
│   │   ├── index.css        # Design system / global styles
│   │   └── main.jsx         # React entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .gitignore
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

Make sure you have the following installed:
- **Node.js** >= 18.x
- **npm** >= 9.x
- **Git**

---

### 🔧 Installation

#### 1. Clone the Repository

```bash
git clone https://github.com/kartikey9438/MatchCraft-Ai.git
cd MatchCraft-Ai
```

#### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_here_change_this
NODE_ENV=development
```

> ⚠️ **Never commit your `.env` file.** It is already excluded via `.gitignore`.

Start the backend server:

```bash
npm run dev
```

The backend will run on **http://localhost:5000**

---

#### 3. Setup Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on **http://localhost:5173**

---

## 🔐 API Reference

### Auth Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login and receive JWT token |

### Resume Endpoints

| Method | Endpoint | Auth Required | Description |
|--------|----------|:---:|-------------|
| `POST` | `/api/resumes/upload` | ✅ | Upload PDF resume |
| `GET` | `/api/resumes/matches` | ✅ | Get job matches for last resume |
| `GET` | `/api/resumes/history` | ✅ | View resume upload history |

### Jobs Endpoints

| Method | Endpoint | Auth Required | Description |
|--------|----------|:---:|-------------|
| `GET` | `/api/jobs` | ✅ | Get all job listings |
| `POST` | `/api/jobs` | ✅ | Add a new job listing |

---

## 🛡️ Security Features

- 🔒 **Password Hashing** — All passwords are hashed with bcrypt before storage
- 🪙 **JWT Tokens** — Stateless authentication with signed tokens (1 hour expiry)
- 🚦 **Rate Limiting** — 100 requests per 15 minutes per IP to prevent abuse
- 🪖 **Security Headers** — Helmet.js configures Content-Security-Policy, HSTS, etc.
- 📥 **In-Memory Uploads** — Resumes are parsed in memory (never saved to disk)
- ✅ **Input Validation** — All inputs sanitized using express-validator
- 🌐 **CORS Policy** — Restricted to the frontend origin only

---

## 🧠 How the Matching Algorithm Works

1. Your uploaded PDF is parsed into raw text using pdf-parse
2. The text is tokenized and normalized (lowercase, stop-word removal)
3. Keywords from your resume are compared against each job's required skills
4. A **compatibility score (%)** is calculated based on keyword overlap and weighting
5. Jobs are ranked by score and returned in descending order

---

## 🤝 Contributing

Contributions are welcome! Here is how you can help:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "Add: your feature description"`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a **Pull Request**

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 👨‍💻 Author

**Kartikey** — [@kartikey9438](https://github.com/kartikey9438)

---

<p align="center">
  Made with ❤️ and ☕ | MatchCraft AI — <em>Find jobs that match YOU</em>
</p>
