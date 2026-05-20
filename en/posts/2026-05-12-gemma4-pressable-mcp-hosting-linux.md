---
title: 'Gemma 4 and Pressable MCP: safe AI hosting in Linux terminal'
date: 2026-05-12T09:30:00.000Z
permalink: /en/posts/gemma4-pressable-mcp-ai-hosting-linux-terminal/
description: >-
  How to replace cloud Gemini CLI with open model Gemma 4 for managing WordPress
  hosting Pressable via MCP in Fedora Linux terminal.
tags:
  - AI Tools
  - Guides
thumbnail:
  image: images/uploads/gemma4-pressable-mcp-cover.webp
  alt: >-
    Step-by-step guide: Gemma 4 and Pressable MCP for AI-controlled hosting in
    the Linux terminal
ai_summary: >-
  A practical guide to replacing the cloud-based Gemini CLI with the open-source
  Gemma 4 model for managing Pressable hosting through the Model Context
  Protocol (MCP) in Linux, comparing models, dissecting settings and typical
  errors.
---
> **Transparency:** this article contains affiliate links. If you purchase hosting through my link, I will receive a small commission at no additional cost to you.

*This is a submission for the [Gemma 4 Challenge: Write About Gemma 4](https://dev.to/challenges/gemma4).*

---

## The Problem: My Tokens Are Flying to Google Cloud

A few weeks ago, I shared how I set up **Gemini CLI for managing Pressable servers** directly from the Fedora terminal: no browser, no extra clicks - just commands, and the server infrastructure obeys.

But the euphoria quickly turned into a question: "Where are my confidential tokens being processed?"

The access key to the production server was flying to Google Cloud. Logs, PHP versions, site structure - everything was passing through someone else's data center. It's like giving your apartment keys to your neighbors: they might be decent people, but it's more peaceful when the keys are only with you. 😎

**Solution:** I switched to **Gemma 4** - an open model from Google with an Apache 2.0 license, which gives full control over the data. And I found a hybrid approach for those whose laptop physically can't handle 32 GB of RAM: I run Gemma 4 through Google AI Studio, getting all the power of the model without expensive hardware.

---

## Gemini CLI vs Gemma 4: Comparison for DevOps

Before diving into the terminal, let's put the dots over the "i". Here are the key criteria that influenced my choice:

| Criterion | Gemini (Cloud) | Gemma 4 (API / Local) |
|---|---|---|
| **Confidentiality** | Data is transmitted to Google servers 😟 | Data does not leave the perimeter. Even through the Google AI Studio API, it is not used for training 🛡️ |
| **License** | Proprietary 🔒 | Apache 2.0 - free commercial use, modification, distribution 🔓 |
| **Context Window** | Up to 1 million tokens 🚀 | 128K tokens - enough for analyzing large server logs ✅ |
| **Advanced Thinking** | Yes 💡 | `thinking: true` - models 26B and 31B have a thinking mode, ideal for diagnostics 🧠 |
| **Cost** | Paid after limits are exhausted 💸 | Free tier in AI Studio 🆓 |
| **Autonomy** | Requires internet ☁️ | Can work fully offline on your own server 🏠 |
| **Customization** | Limited ⛔ | Full freedom: fine-tuning, running on your own hardware ⚙️ |

For managing WordPress hosting through **Pressable MCP**, I chose **Gemma 4 31B (Dense)** - the most powerful model in the lineup with `thinking: true`, capable of analyzing complex API responses and making informed decisions.

> **We also recommend reading:** [How to Integrate AI into Your Web Application Using Groq API](/en/posts/integrate-ai-groq-api/)

---

## Step 1: Creating an API Key for Gemma 4 in Google AI Studio

Any path begins with the first step. We will receive the access key not in Google Cloud, but in **Google AI Studio** - this is free and does not require a bank card.

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. In the left menu, select **API Keys**
3. Click **Create API key** and select a project (or create a new one, for example, `Pressable Gemma 4 Agent`)
4. Copy the generated key

> ⚠️ **IMPORTANT:** the key will be shown only once. Save it immediately.

![Screenshot of Google AI Studio with the selection of the Pressable Gemma 4 Agent project](images/uploads/aistudio-api-key-screenshot.webp)

Now, export the key to an environment variable in the Fedora terminal:

```bash
export GEMINI_API_KEY="AIzaSy...your_new_key"
```

---

## Step 2: First Run of Gemma 4 in the Linux Terminal

The most interesting moment - checking if the model responds. We use `gemini-cli`, explicitly specifying the model through the `--model` parameter:

```bash
gemini --model models/gemma-4-31b-it -p "Say hello from Gemma 4 31B"
```

Response:

```
Hello! Gemma 4 31B here. How can I help you today?
```

The model works! 🤖

![Terminal with a successful first run of Gemma 4 31B](images/uploads/gemma4-terminal-first-run.webp)

---

## Step 3: Connecting Pressable MCP to Gemma 4

Now, the main thing: connect Gemma 4 to **Pressable MCP**, so that the model can directly manage hosting through the **Model Context Protocol**.

### 3.1. Removing the Old Configuration

```bash
gemini mcp remove pressable
```

### 3.2. Adding the Pressable MCP Server

```bash
gemini mcp add pressable https://mcp.pressable.com
```

### 3.3. Specifying the Authorization Token

Open the configuration file:

```bash
nano /mnt/DATA/pressable-mcp-project/.gemini/settings.json
```

Add the Pressable Access Token to the `headers` section:

```json
{
  "mcpServers": {
    "pressable": {
      "url": "https://mcp.pressable.com",
      "headers": {
        "Authorization": "Bearer YOUR_PRESSABLE_ACCESS_TOKEN"
      }
    }
  }
}
```

### 3.4. Checking the Connection Status

```bash
gemini mcp list
```

We see the desired green status - **Connected!** 🟢

![Successful connection of Pressable MCP to Gemma 4 in the terminal](images/uploads/pressable-mcp-connected.webp)

---

## Step 4: Gemma 4 as an AI Administrator of the Server

Launch an interactive chat with Gemma 4:

```bash
gemini chat -m models/gemma-4-31b-it
```

Give a combat task (in English - this is how the API works most accurately):

```
> Please list all the sites on my Pressable account
  and tell me the PHP version of shchoiyak-sandbox.
```

Here, the magic of the **Model Context Protocol** happens: Gemma 4 understands that it needs the `search_sites` tool and requests permission to execute it. Choose **Allow once** or **Allow all server tools for this session**.

![Gemma 4 requests permission to use the search_sites tool through Pressable MCP](images/uploads/gemma4-search-sites-permission.webp)

The model receives raw JSON from the Pressable API, analyzes it thanks to the `thinking: true` mode, and provides a clear response:

```
- Domain:     shchoiyak-sandbox.mystagingwebsite.com
- PHP Version: 8.5
- State:       live
- Datacenter:  BUR (Burbank, CA)
```

![Gemma 4's response with detailed information about the site on Pressable](images/uploads/gemma4-pressable-response.webp)

**Result:** without any browser and login to the control panel - all critical information is right in the terminal.

---

## Conclusion: Why Gemma 4 for DevOps is the Right Choice

Switching from Gemini CLI to **Gemma 4 + Pressable MCP** is not just a model replacement. It's a fundamental change in approach to **security and control over data**:

- ✅ Confidential tokens do not leave your perimeter
- ✅ Apache 2.0 license - complete freedom for commercial projects
- ✅ `thinking: true` mode for deep analysis of server logs
- ✅ Free access through Google AI Studio
- ✅ Ability to work fully offline on your own server

Yes, running **Gemma 4 31B** locally requires a powerful server. But even through Google AI Studio, it's free, secure, and preserves the main thing - openness and independence.

---

## Try Pressable for Your WordPress Projects

Want to manage servers like a real AI-ninja? Refuse routine clicking and switch to infrastructure created by the same people who write the WordPress core.

👉 **[Try AI management from Pressable today](https://automattic.pxf.io/c/6341363/3864277/22744)**

And if you need fast and stylish creatives for your new site's social media - use the free graphic editor **[SMM Turbo](https://smm.shcho-i-yak.pp.ua)**.
