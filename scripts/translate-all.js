require('dotenv').config();
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Папки
const INPUT_DIR = path.join(__dirname, '../posts');
const OUTPUT_DIR = path.join(__dirname, '../en/posts');

// Жорсткий словник тегів (захист від конфліктів slug)
const TAG_MAP = {
    "Маркетинг": "Digital Marketing", // Захист від конфлікту!
    "Автоматизація": "Automation",
    "Бізнес": "Business",
    "AI-Інструменти": "AI Tools",
    "Розробка": "Development",
    "Інструкції": "Guides",
    "Кібербезпека": "Cybersecurity",
    "Ігри": "Games",
    "Новини": "News",
    "Огляди": "Reviews"
};

// Функція-пауза
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Функція перекладу (з покращеними промптами)
async function translateText(text, context) {
    if (!text) return text;

    let prompt = "";
    // 👇 ДОДАНО: "alt_text" для суворого перекладу без форматування
    if (context === "ai_summary" || context === "title" || context === "SEO description" || context === "series" || context === "alt_text") {
        prompt = `Translate this EXACT text from Ukrainian to English. 
        CRITICAL RULES: 
        1. Output ONLY the English translation. 
        2. NO bolding, NO formatting, NO markdown, NO introductory words. Just plain text.
        
        Text:
        ${text}`;
    } else {
        prompt = `You are an expert technical translator. Translate the following text from Ukrainian to English.
        STRICT RULES:
        1. Preserve ALL Markdown formatting, headings (##), bold (**text**), and italic (*text*) exactly as they are.
        2. Do NOT change or translate URLs, relative paths, or image paths (e.g., images/uploads/...).
        3. Do NOT translate HTML tags (like <span style="..."> or <div>), Bootstrap classes, or shortcodes ({% image ... %}).
        4. PRESERVE ALL special characters, specifically non-breaking spaces (&nbsp;).
        5. Provide ONLY the translated text. No introductions or explanations.
        
        Text to translate:
        ${text}`;
    }

    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.1,
        });
        return chatCompletion.choices[0].message.content.trim();
    } catch (error) {
        console.error(`❌ Помилка перекладу (${context}):`, error.message);
        return null;
    }
}

async function processAllFiles() {
    if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    const files = fs.readdirSync(INPUT_DIR).filter(file => file.endsWith('.md'));
    console.log(`📂 Знайдено ${files.length} статей для перевірки.`);

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const inputPath = path.join(INPUT_DIR, file);
        const outputPath = path.join(OUTPUT_DIR, file);

        if (fs.existsSync(outputPath)) {
            console.log(`⏩ Пропускаємо (вже перекладено): ${file}`);
            continue;
        }

        console.log(`\n⏳ [${i + 1}/${files.length}] Перекладаємо: ${file}`);
        const fileContent = fs.readFileSync(inputPath, 'utf-8');
        const parsed = matter(fileContent);

        console.log("   - Шапка...");
        parsed.data.title = await translateText(parsed.data.title, "title");
        parsed.data.description = await translateText(parsed.data.description, "SEO description");
        
        if (parsed.data.ai_summary) {
            parsed.data.ai_summary = await translateText(parsed.data.ai_summary, "ai_summary");
        }

        // 👇 НОВЕ: Обробка Alt-тексту для зображення
        if (parsed.data.thumbnail && parsed.data.thumbnail.alt) {
            console.log("   - Переклад alt-тексту зображення...");
            parsed.data.thumbnail.alt = await translateText(parsed.data.thumbnail.alt, "alt_text");
        }

        // 👇 Обробка Серій
        if (parsed.data.series) {
            console.log("   - Переклад серії...");
            if (parsed.data.series === "Екосистема SendPulse") {
                parsed.data.series = "SendPulse Ecosystem";
            } else {
                parsed.data.series = await translateText(parsed.data.series, "series");
            }
        }

        // 👇 Обробка Тегів через Словник
        if (parsed.data.tags && Array.isArray(parsed.data.tags)) {
            console.log("   - Обробка тегів...");
            parsed.data.tags = parsed.data.tags.map(tag => TAG_MAP[tag] || tag);
        }

        // --- ЛОГІКА ДЛЯ PERMALINK ---
        if (parsed.data.permalink) {
            parsed.data.permalink = parsed.data.permalink.replace('/posts/', '/en/posts/');
        } else {
            const slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace('.md', '');
            parsed.data.permalink = `/en/posts/${slug}/`;
            console.log(`   - Згенерували новий permalink: ${parsed.data.permalink}`);
        }

        console.log("   - Основний текст...");
        const translatedContent = await translateText(parsed.content, "main article content in Markdown");

        if (translatedContent === null) {
            console.log("🛑 Скрипт зупинено через помилку API. Спробуйте пізніше.");
            break;
        }

        const newFileContent = matter.stringify(translatedContent, parsed.data);
        fs.writeFileSync(outputPath, newFileContent);
        console.log(`✅ Збережено: en/posts/${file}`);

        if (i < files.length - 1) {
            console.log("   💤 Пауза 20 секунд для обходу лімітів...");
            await sleep(20000);
        }
    }
    
    console.log("\n🎉 Всі можливі переклади завершено!");
}

processAllFiles();