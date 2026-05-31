# 🤖 Hermes Agent & Serverless Blog Architecture

This repository is a showcase for the **[Hermes Agent Challenge on DEV.to](https://dev.to/challenges/hermes-agent-2026-05-15)** and a demonstration of modern, secure Jamstack architecture. 

It features a production-ready, hybrid AI architecture where a local Node.js script acts as an autonomous digital worker optimizing SEO for an Eleventy (11ty) blog, alongside a custom-built, highly secure serverless comments system.

## 🌟 Key Features

### 🤖 Autonomous SEO Agent (Hermes)
* **Multilingual AI Auditing:** Automatically detects the language based on the directory (`/posts` for Ukrainian, `/en/posts` for English) and forces the AI to generate localized meta tags.
* **Idempotence ("Do No Harm"):** The agent uses `gray-matter` to parse Front Matter safely. It only updates files that are missing the `ai_summary` or `description` fields.
* **Fault Tolerance:** Built-in `try...catch` loops with emergency sleep protocols to handle `503 Service Unavailable` API errors without crashing.
* **Strict JSON Output:** Uses advanced prompt engineering to force Gemini 2.5 Flash to return strictly typed JSON objects, avoiding conversational AI formatting issues.

### 🛡️ Secure Serverless Comments System
* **Zero XSS Vulnerabilities:** Completely abandons `innerHTML` in favor of secure `textContent` and `document.createElement()` rendering. Any malicious script injected by an attacker is safely rendered as plain text.
* **Backend Armor (Firebase Rules):** Strict validation rules on the Google server side ensure that users can only create new comments (no editing/deleting others' comments) and enforce strict payload size limits.
* **Real-time & Lightweight:** Comments load instantly via WebSockets without page reloads, eliminating the need for heavy, tracking-laden third-party widgets.
* **Native Reply System:** Built-in flat reply architecture with `@Nickname` insertion and smooth scrolling to enhance UX on mobile devices.

## 🛠️ Tech Stack

* **Runtime:** Node.js
* **Static Site Generator:** Eleventy (11ty)
* **AI Framework / Brain:** Gemini 2.5 Flash API
* **Database (Comments & Analytics):** Firebase Realtime Database
* **Markdown Parser:** `gray-matter`

## 🚀 How to Run the Hermes Agent

**1. Install Dependencies:**

```bash
npm install
```

**2. Environment Variables:**

Rename `.env.example` to `.env` and add your Gemini API key:

```text
GEMINI_API_KEY=your_api_key_here
```

**3. Execute the Autonomous Audit:**

```bash
node hermes.js
```

*The agent will scan the directories, identify articles with missing SEO data, generate the missing fields via AI, and safely rewrite the Markdown files.*

## 📂 Project Structure Note
This repository is a sanitized showcase of a live production blog. The `hermes.js` file is located in the root directory. You can also explore the `post.njk` template to see the implementation of the secure Firebase comments system, and the `scripts/` folder to see how AI is deeply integrated into the content ecosystem.

---
*Built with ❤️ by the Clean Code Syndicate.* 😎
