---
title: "SMM Turbo: Hybrid AI Instagram Carousel Editor"
date: 2026-05-16T12:00:00.000+03:00
updated: 2026-05-16
permalink: /en/posts/smm-turbo-instagram-editor/
description: "How I built a free Instagram carousel editor on Svelte 5. Exploring the architecture, WebGPU, and Hybrid AI (Gemma 4 + Llama 3.1)."
tags: ["Development", "AI Tools", "Guides"]
series: "Creation of SMM Turbo"
order: 1
thumbnail:
  image: images/uploads/smm-turbo-cover.webp
  alt: "Futuristic graphic editor for creating an Instagram carousel on a monitor screen with neon backlight"
ai_summary: "The story behind SMM Turbo. We look under the hood at Svelte 5, in-browser background removal, and the implementation of hybrid intelligence powered by Gemma 4 and Llama 3.1."
---

Hello. 👋 If you work in marketing, run your own business, or develop your personal brand, you know how much time creating visual content takes. Photoshop is too "heavy", expensive, and complicated for daily tasks. And popular online services like Canva are becoming increasingly overloaded with unnecessary features and require a paid subscription for the simplest tools.

That's why I decided to take matters into my own hands. I developed my own **graphic editor for creating Instagram carousels**, which works directly in the browser, uses the power of artificial intelligence, and is completely free. 

Today, I'll tell you the story of creating **SMM Turbo**. We'll take a look "under the hood", explore the magic of the latest Svelte 5, break down in-browser artificial intelligence, and learn how to create a cool tool for SMM specialists from scratch. Let's go. 🚀

## 🛠 Why I decided to write my own graphic editor for creating Instagram carousels?

Creating carousels for Instagram is a very specific task. You need to keep the overall visual style in mind, seamlessly move elements between slides, and quickly export everything in the correct format with optimized weight. 

Most existing solutions didn't give me the speed I needed. So, I formed **three main requirements** for my future product:

1. **Lightning-fast speed.** No long uploads or lags when dragging layers. The interface must respond instantly.
2. **AI assistant at hand.** I wanted AI to not just be "for show", but really help generate ideas, texts, and cut out the background right on the canvas.
3. **Free and accessible.** The tool must work in any browser without installing "heavy" software on a PC.

To implement this ambitious plan, I chose the **SvelteKit** framework (with the latest Svelte 5). Its compiled nature and new reactive "runes" allowed me to create an extremely complex interface without losing productivity.

> **We also recommend reading:** [Overview of the Svelte 5 ecosystem: What's new and why you should switch](/en/posts/svelte-5-ecosystem-review/)

## 🏗 Architecture: DOM instead of Canvas

If you've ever been interested in developing graphic editors, you know that the standard approach is to use HTML5 `<canvas>` or special libraries like Fabric.js or Konva. But I took a different, somewhat rebellious path 🐧.

In **SMM Turbo**, the working area is ordinary HTML elements (`<div>`, `<span>`, `<img>`) that are positioned absolutely using `x` and `y` coordinates. 

Why so? Because **CSS is a superpower!** 🦸‍♂️ 

Rendering through DOM allowed me to implement incredibly complex typography in just a few lines of code, instead of writing complex math for drawing pixels on Canvas. 

Here's what regular CSS gives you:
* **Gradient text:** Using `-webkit-background-clip: text`.
* **Stroke (outline):** Works through `-webkit-text-stroke`.
* **Shadows and glow:** Elementary `drop-shadow` and `text-shadow`.
* **Text bending along a circle:** Implemented by breaking the text into separate `<span>` elements using `transform: rotate(...) translateY(...)`.

But how do you save the finished picture then? That's where the `html-to-image` library comes in.

Here's what my script for exporting to `+page.svelte` looks like, which takes a "screenshot" of the DOM node, packs the slides into an archive using `JSZip`, and converts them "on the fly":

```typescript
const options = { 
    width: editor.canvasWidth, 
    height: editor.canvasHeight, 
    style: { transform: 'scale(1)', transformOrigin: 'top left' }, 
    pixelRatio: 1, 
    cacheBust: true 
};

// Draw Canvas from DOM
const canvas = await toCanvas(node, options);
// Save in the selected format (WebP/JPEG) with the desired quality
const dataUrl = canvas.toDataURL(editor.exportFormat, qualityDecimal);

capturedImages.push(dataUrl);

// Pack all slides into a ZIP archive
const zip = new JSZip();
capturedImages.forEach((img, i) => {
    const base64Data = img.split(',')[1];
    zip.file(`smm-slide-${i + 1}.webp`, base64Data, {base64: true});
});
const content = await zip.generateAsync({type: "blob"});
```

Thanks to this, we get perfect text quality, flexibility of CSS filters, and fast export of the entire carousel.

![SMM Turbo editor interface with tools](/images/uploads/smm-turbo-editor-interface.webp "SMM Turbo working area: flexible typography settings and layers")

## 🌍 Multilingualism with Runes: On-the-Fly Localization

As the project expanded, there was a need to add an English version of the interface and landing page to attract an international audience. In the React or Vue ecosystem, you'd typically install heavy libraries like `i18next` for this. But in Svelte 5, we can do it much more elegantly thanks to "runes".

I created a simple localization service based on the reactive `$state`, which instantly repaints the entire interface when the language changes, without resetting any unsaved changes on the carousel canvas:

```typescript
// src/lib/i18n/i18n.svelte.ts
class I18nService {
    locale = $state('uk'); // Reactive language state

    t(key: string) {
        return translations[this.locale][key] || key;
    }

    setLocale(newLocale: string) {
        this.locale = newLocale;
        localStorage.setItem('smm_lang', newLocale);
    }
}
export const i18n = new I18nService();
```

Because `locale` is a `$state`, any component using `i18n.t('key')` will instantly update as soon as the language changes. This also made it painless to set up automatic language detection: if a person enters the editor from an English or German browser, the script immediately reads `navigator.language` and automatically turns on the English version of the interface.

![Svelte 5 localization service code](/images/uploads/smm-turbo-i18n-runes.webp "Implementation of reactive multilingualism using Svelte 5 runes")

## 🪄 AI Magic: In-Browser background removal

A cool graphic editor for creating Instagram carousels in 2026 can't exist without built-in artificial intelligence. 

Usually, services ask for money for background removal, because they send your photo to remote powerful servers with GPU. I decided to make this process local and free!

I used the incredible `@imgly/background-removal` library. This is a real revolution! The neural network is loaded in WebAssembly (WASM) format directly into your browser.

```typescript
async function handleRemoveBackground() {
    isRemovingBg = true;
    try {
        const imgly = await import('@imgly/background-removal');
        const removeBg = imgly.removeBackground;
        
        // AI works directly on the user's device
        const imageBlob = await removeBg(selected.content);
        const url = URL.createObjectURL(imageBlob);
        
        selected.content = url;
        editor.saveState();
    } catch (error) {
        alert("Failed to remove background.");
    } finally {
        isRemovingBg = false;
    }
}
```

You just select a photo, click the "Remove Background" button, and your computer perfectly cuts out the main object in a couple of seconds. No limits, subscriptions, or transferring confidential photos to third-party servers.

> **We also recommend reading:** [How to integrate AI into your web application using Groq API](/en/posts/integrate-ai-groq-api/)

## 🤖 Hybrid AI Co-Pilot: Combining Gemma 4 and Llama 3.1

In addition to working with images, I added a powerful text AI assistant. But during development, I faced a classic problem: quick tasks (like idea generation) require minimal latency, while deep analytics (strategy development) require powerful "heavy" models that take longer to think.

Therefore, I created a **Hybrid Engine** that automatically routes requests:

![Hybrid AI Co-Pilot interface](/images/uploads/smm-turbo-hybrid-ai-interface.webp "AI Co-Pilot interface with mode selection and model status")

1. 🧙‍♂️ **Alchemist**, 🎨 **Artist**, and 💬 **To Canvas** (Cloud Fast Mode) run through the ultra-fast API from **Groq** powered by the **Llama 3.1 8B** model. This model is perfect for micro-tasks. You ask for a clickbait headline, the AI instantly gives you 3 options, and you add the text directly to the current slide with one click.

![Fast generation by Llama 3.1](/images/uploads/smm-turbo-fast-cloud-llama.webp "To Canvas mode result: fast headline generation")

2. 🧠 **SMM Strategist** (Cloud Reasoning Mode) is our "heavy artillery". It works directly through the **Google API** powered by the cutting-edge **Gemma 4 31B** model. This mode conducts a deep analysis of the topic and provides a ready-made 5-slide carousel structure (Hook, Pain, Solution, Proof, CTA).

![SMM Strategist result](/images/uploads/gemma-4-smm-strategist-result.webp "Carousel structure generated by the Gemma 4 31B model")

### Bypassing Free Server Limits (Edge Functions)

To give the "Strategist" enough time to think so the Netlify server wouldn't drop the connection due to the standard 10-second timeout (the infamous 502 Bad Gateway error), I moved this API route to the **Edge architecture**, which allows up to 30 seconds for execution. I also completely abandoned the "heavy" official SDKs in favor of native `fetch`.

Here is the real backend code (`src/routes/api/ai/+server.ts`) that drives this hybrid magic:

```typescript
import { json } from '@sveltejs/kit';
import { GROQ_API_KEY, GOOGLE_AI_API_KEY } from '$env/static/private'; 

// Switching to Edge runtime to bypass Netlify's 10-second limit
export const config = { runtime: 'edge' };

export async function POST({ request }) {
    try {
        const { prompt, mode, locale } = await request.json();

        // ==========================================
        // 🧠 STRATEGIST MODE: Direct call to Gemma 4 31B
        // ==========================================
        if (mode === 'strategist') {
            const systemInstruction = locale === 'en'
                ? `You are a Senior SMM Strategist. Create a detailed 5-slide Instagram carousel structure based on the user's topic: "${prompt}".\nFormat:\nSlide 1 (Hook): [Headline & Visual]\nSlide 2 (Pain): [Problem]\nSlide 3 (Solution): [How to solve]\nSlide 4 (Proof): [Benefits]\nSlide 5 (CTA): [Action]\nLanguage: English. Be concise.`
                : `Ти — Senior SMM-стратег. Розроби структуру Instagram-каруселі на 5 слайдів для теми: "${prompt}".\nФормат:\nСлайд 1 (Гачок): [Заголовок та візуал]\nСлайд 2 (Біль): [Проблема]\nСлайд 3 (Рішення): [Як вирішити]\nСлайд 4 (Докази/Користь): [Переваги]\nСлайд 5 (Заклик): [Дія]\nВідповідай ВИКЛЮЧНО українською. Будь лаконічним.`;

            const googleRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemma-4-31b-it:generateContent?key=${GOOGLE_AI_API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ role: "user", parts: [{ text: systemInstruction }] }],
                    generationConfig: { temperature: 0.7, maxOutputTokens: 1024 }
                })
            });

            if (!googleRes.ok) throw new Error(`Google API Error: ${googleRes.status}`);
            const googleData = await googleRes.json();
            return json({ result: googleData.candidates?.[0]?.content?.parts?.[0]?.text || '' });
        }

        // ==========================================
        // ⚡ FAST MODES: Lightning-fast Llama 3.1 via Groq
        // ==========================================
        let systemMessage = "";
        
        if (mode === 'canvas') {
            systemMessage = locale === 'en'
                ? `You are a creative copywriter. Generate exactly 3 short text options. Start each with 🔹. No intro! Language: English.`
                : `Надай рівно 3 коротких варіанти тексту. Кожен починається з 🔹. Без вступних слів! Мова: українська.`;
        } 
        // ... (additional configurations for other modes)

        const groqRes = await fetch('[https://api.groq.com/openai/v1/chat/completions](https://api.groq.com/openai/v1/chat/completions)', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'llama-3.1-8b-instant',
                messages: [
                    { role: 'system', content: systemMessage },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.7,
                max_tokens: 1024
            })
        });

        if (!groqRes.ok) throw new Error(`Groq API Error: ${groqRes.status}`);
        const groqData = await groqRes.json();
        return json({ result: groqData.choices?.[0]?.message?.content || '' });

    } catch (error: any) {
        return json({ error: error.message || 'Failed to generate response.' }, { status: 500 });
    }
}
```

Additionally, the editor has a convenient help section that transparently explains to users how this hybrid system works, and how they can activate Edge AI (local execution) for maximum privacy:

![Hybrid intelligence help](/images/uploads/smm-turbo-ai-info-modal.webp "Help modal window describing AI modes")

## 🔄 State Management: Svelte 5 Magic

One of the biggest challenges in developing a graphic editor is state management (State Management). We need to store the position of each element, manage the active slide, and implement the undo/redo function.

Thanks to the new runes in Svelte 5 (`$state`), creating such a global storage has become incredibly elegant. I created a `state.svelte.ts` file, where I described the `editor` object:

```typescript
function createEditorState() {
    let state = $state({
        mode: 'carousel',
        canvasFormat: '1:1',
        currentSlides: [{ id: Date.now().toString(), elements: [], backgroundOverlay: 0 }],
        activeSlideIndex: 0,
        selectedId: null,
        history: [],
        historyIndex: -1,
        
        get activeSlide() {
            return state.currentSlides[state.activeSlideIndex];
        },
        
        saveState() {
            // Logic for saving steps for Undo/Redo
            if (state.historyIndex < state.history.length - 1) {
                state.history = state.history.slice(0, state.historyIndex + 1);
            }
            state.history.push(JSON.stringify(state.currentSlides));
            state.historyIndex++;
        },
        
        undo() {
            if (state.historyIndex > 0) {
                state.historyIndex--;
                state.currentSlides = JSON.parse(state.history[state.historyIndex]);
            }
        }
    });
    return state;
}
export const editor = createEditorState();
```

Every time an element's coordinates change (Drag & Drop), `editor.saveState()` is called, which adds a new snapshot of the data to the history array. Now the user can safely press `Ctrl+Z`, and the system will instantly revert the changes.

## 📦 Storage and Integration with Stocks

So that users don't lose their masterpieces after closing the tab, I connected a backend based on **Supabase** (PostgreSQL + Auth + Storage). 

Authorization takes a few seconds. After that, all your projects are automatically saved to the cloud database. To upload your own images, I use *Supabase Storage*, generating unique file names so they don't overwrite each other.

I also integrated the free photo stock **Pixabay**. The user can directly in the editor enter a search query in English (e.g., *dark space, aesthetic coffee*), get a grid of results through the Pixabay API, and with one click set the image as the slide background or add it as a separate element.

> **We also recommend reading:** [Full design control on WordPress.com: Global Styles and custom CSS](/en/posts/wordpress-com-design-global-styles-css/)

## 🏁 Conclusion

Creating your own technical product is always a challenge, but it's an incredible experience. **SMM Turbo** grew from a simple idea for personal needs into a full-fledged **graphic editor for creating Instagram carousels**, capable of closing 90% of a marketer's or developer's daily tasks.

A lightning-fast interface on Svelte 5, powerful artificial intelligence "under the hood", seamless background removal, and complete freedom of action (without annoying watermarks or limits) make it a great alternative to paid monopolists.

🔥 **Want to try this magic for yourself?** My editor is completely free and already available for testing. Go to the platform and create your first conversion carousels faster than AI! 

And if you want to support the project, you can always treat me to a coffee through the link in the editor itself. 😉

---

<div style="text-align: center; margin-top: 40px; padding: 20px; background: rgba(99, 102, 241, 0.1); border-radius: 12px; border: 1px dashed #6366f1;">
    <h3 style="margin-top: 0; color: #818cf8;">Try SMM Turbo right now</h3>
    <p style="font-size: 14px; color: #a3a3a3;">No subscriptions, payments, or hidden fees.</p>
    <a href="https://smm.shcho-i-yak.pp.ua" target="_blank" style="display: inline-block; padding: 10px 20px; background: #4f46e5; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 10px;">Open editor 🚀</a>
</div>
