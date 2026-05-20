# 🤖 Hermes Agent: Autonomous SEO Engineer for Jamstack

This repository is a showcase for the **[Hermes Agent Challenge on DEV.to](https://dev.to/challenges/hermes-agent-2026-05-15)**. 

It demonstrates a production-ready, hybrid AI architecture where a local Node.js script acts as an autonomous digital worker, managing and optimizing SEO for an Eleventy (11ty) Jamstack blog.

## 🌟 Key Features

* **Multilingual AI Auditing:** Automatically detects the language based on the directory (`/posts` for Ukrainian, `/en/posts` for English) and forces the AI to generate localized meta tags.
* **Idempotence ("Do No Harm"):** The agent uses `gray-matter` to parse Front Matter safely. It only updates files that are missing the `ai_summary` or `description` fields.
* **Fault Tolerance:** Built-in `try...catch` loops with emergency sleep protocols to handle `503 Service Unavailable` API errors without crashing.
* **Strict JSON Output:** Uses advanced prompt engineering to force Gemini 2.5 Flash to return strictly typed JSON objects, avoiding conversational AI formatting issues.

## 🛠️ Tech Stack

* **Runtime:** Node.js
* **Static Site Generator:** Eleventy (11ty)
* **AI Framework / Brain:** Gemini 2.5 Flash API
* **Markdown Parser:** `gray-matter`

## 🚀 How to Run the Agent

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
This repository is a sanitized showcase of a live production blog. The `hermes.js` file is located in the root directory. You can also explore the `scripts/` folder and Netlify functions to see how AI is deeply integrated into the content ecosystem.

---
*Built with ❤️ by the Clean Code Syndicate.* 😎
