<div align="center">

# 🔎 Copilot Search

### Google-inspired AI chat powered by GitHub Models

[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![GitHub Models](https://img.shields.io/badge/GitHub-Models-181717?style=flat-square&logo=github&logoColor=white)](https://docs.github.com/github-models)

*A standalone web chat that keeps its GitHub Models token on the server.*

[About](#-about) • [Features](#-features) • [Installation](#-installation-and-setup) • [Configuration](#️-configuration) • [Technology](#-technology-stack)

</div>

---

## 📖 About

Copilot Search is a Google-inspired search interface that works as an AI chatbot through the GitHub Models inference API. The Express backend protects credentials from the browser and applies a simple per-IP request limit.

## ✨ Features

- 💬 Responsive browser-based chat experience
- 🔐 Server-side GitHub Models token handling
- 🤖 `POST /api/chat` endpoint for model inference
- ⏱️ Simple per-IP request limiting
- 🧩 Configurable model and completion-token limits
- 🛡️ Safe missing-token messages with no secret exposure

## 🚀 Installation and Setup

### ✅ Prerequisites

- Node.js 20+
- A GitHub token with the `models: read` permission

### ⚙️ Initial Setup

```bash
git clone https://github.com/jguerradasilva/mba-google-api-ai-chatbot.git
cd mba-google-api-ai-chatbot
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, create the environment file with:

```powershell
Copy-Item .env.example .env
```

Open [http://localhost:3000](http://localhost:3000).

## ⚙️ Configuration

Set the token in `.env`:

```env
GITHUB_TOKEN=YOUR_TOKEN
```

| Variable | Required | Default | Description |
|---|---:|---|---|
| `GITHUB_TOKEN` | Yes | — | GitHub token with `models: read` |
| `GITHUB_MODELS_TOKEN` | No | — | Alternative token variable |
| `GITHUB_MODEL` | No | `openai/gpt-4.1-mini` | Model identifier |
| `GITHUB_MODELS_ORG` | No | — | Optional organization attribution |
| `MAX_COMPLETION_TOKENS` | No | `900` | Maximum output tokens |
| `MAX_REQUESTS_PER_MINUTE` | No | `12` | Per-IP request limit |
| `PORT` | No | `3000` | Local server port |

> ⚠️ Never commit `.env` or expose a token in browser code.

## 📁 Project Structure

```text
mba-google-api-ai-chatbot/
├── public/           # Front-end files
├── server.js         # Express server and API route
├── .env.example      # Safe environment template
├── package.json
└── README.md
```

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Server runtime |
| Express | HTTP server and API endpoint |
| GitHub Models | AI inference |
| HTML, CSS, JavaScript | Browser interface |
| dotenv | Local environment configuration |

## 📚 Documentation and Resources

- [GitHub Models Quickstart](https://docs.github.com/en/enterprise-cloud@latest/github-models/quickstart)
- [GitHub Models Inference API](https://docs.github.com/en/rest/models/inference)

## 🤝 Contributing

Contributions are welcome. Please keep credentials out of commits and describe any API or security changes clearly in pull requests.

## 📄 License

No license has been specified yet. All rights are reserved unless the repository owner adds a license file.

## 👤 Author

**Developed by:** [@jguerradasilva](https://github.com/jguerradasilva)

- LinkedIn: [jguerradasilva](https://www.linkedin.com/in/jguerradasilva/)
- GitHub: [@jguerradasilva](https://github.com/jguerradasilva)

## 📊 Project Status

![Status](https://img.shields.io/badge/Status-Active-success?style=flat-square)
![Security](https://img.shields.io/badge/Token-Server--side-blue?style=flat-square)

<div align="center">

### ⭐ If this project was useful, consider giving it a star!

**Version:** 1.0.0 | **Last Update:** December 2026

</div>