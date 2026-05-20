---
title: "SMM Turbo: Гібридний ШІ-редактор Instagram каруселей"
date: 2026-05-16T12:00:00.000+03:00
updated: 2026-05-16
permalink: /posts/smm-turbo-instagram-editor/
description: "Як я створив безкоштовний редактор Instagram каруселей на Svelte 5. Огляд архітектури, WebGPU та гібридного ШІ (Gemma 4 + Llama 3.1)."
tags: ["Розробка", "AI-Інструменти", "Інструкції"]
series: "Створення SMM Turbo"
order: 1
thumbnail:
  image: images/uploads/smm-turbo-cover.webp
  alt: "Футуристичний графічний редактор для створення Instagram каруселі на екрані монітора з неоновим підсвічуванням"
ai_summary: "Історія створення SMM Turbo. Розбираємо під капотом Svelte 5, in-browser видалення фону та реалізацію гібридного інтелекту на базі Gemma 4 та Llama 3.1."
---

Привіт! 👋 Якщо ти працюєш у сфері маркетингу, ведеш власний бізнес або розвиваєш особистий бренд, то чудово знаєш, як багато часу забирає створення візуального контенту. Фотошоп - занадто "важкий", дорогий та складний для щоденних задач. А популярні онлайн-сервіси на кшталт Canva стають усе більш перевантаженими зайвими функціями та вимагають платну підписку за найпростіші інструменти.

Саме тому я вирішив взяти ситуацію у свої руки. Я розробив власний **графічний редактор для створення Instagram каруселі**, який працює прямо в браузері, використовує потужність штучного інтелекту та є абсолютно безкоштовним. 

Сьогодні я розкажу історію створення **SMM Turbo**. Ми зазирнемо "під капот", подивимось на магію новітнього Svelte 5, розберемо in-browser штучний інтелект та дізнаємося, як створити крутий інструмент для SMM-спеціалістів з нуля. Погнали! 🚀

## 🛠 Чому я вирішив написати свій графічний редактор для створення Instagram каруселі?

Створення каруселей для Instagram - це дуже специфічна задача. Тобі потрібно тримати в голові загальний візуальний стиль, безшовно переміщати елементи між слайдами та швидко експортувати все це в правильному форматі з оптимізованою вагою. 

Більшість існуючих рішень не давали мені потрібної швидкості роботи. Тому я сформував **три головні вимоги** до свого майбутнього продукту:

1. **Блискавична швидкість.** Жодних довгих завантажень чи лагів при перетягуванні шарів. Інтерфейс має реагувати миттєво.
2. **AI-асистент під рукою.** Я хотів, щоб ШІ не просто був "для галочки", а реально допомагав генерувати ідеї, тексти та вирізати фон прямо на полотні.
3. **Безкоштовність та доступність.** Інструмент має працювати в будь-якому браузері без встановлення "важкого" софту на ПК.

Для реалізації цього амбітного плану я обрав фреймворк **SvelteKit** (з новітнім Svelte 5). Його компільована природа та нові реактивні "руни" дозволили створити надзвичайно складний інтерфейс без втрати продуктивності.

> **Рекомендуємо також прочитати:** [Огляд екосистеми Svelte 5: Що нового та чому варто переходити](/posts/svelte-5-ecosystem-review/)

## 🏗 Архітектура: DOM замість Canvas

Якщо ти коли-небудь цікавився розробкою графічних редакторів, то знаєш, що стандартний підхід - це використання HTML5 `<canvas>` або спеціальних бібліотек на кшталт Fabric.js чи Konva. Але я пішов іншим, дещо бунтарським шляхом 🐧.

В **SMM Turbo** робоча область - це звичайні HTML-елементи (`<div>`, `<span>`, `<img>`), які позиціонуються абсолютно за допомогою координат `x` та `y`. 

Чому так? Бо **CSS - це суперсила!** 🦸‍♂️ 

Рендеринг через DOM дозволив мені реалізувати неймовірно складну типографіку всього в кілька рядків коду, замість того, щоб писати складну математику для малювання пікселів на Canvas. 

Ось що дає звичайний CSS:
* **Градієнтний текст:** Використовую `-webkit-background-clip: text`.
* **Обведення (Stroke):** Працює через `-webkit-text-stroke`.
* **Тіні та світіння:** Елементарний `drop-shadow` та `text-shadow`.
* **Вигин тексту по колу:** Реалізовано розбиттям тексту на окремі літери `<span>` з використанням `transform: rotate(...) translateY(...)`.

Але як же тоді зберігати готову картинку? Тут на допомогу приходить бібліотека `html-to-image`. 

Ось як виглядає мій скрипт для експорту в `+page.svelte`, який робить "знімок" DOM-вузла, пакує слайди в архів за допомогою `JSZip` та конвертує їх "на льоту":

```typescript
const options = { 
    width: editor.canvasWidth, 
    height: editor.canvasHeight, 
    style: { transform: 'scale(1)', transformOrigin: 'top left' }, 
    pixelRatio: 1, 
    cacheBust: true 
};

// Малюємо Canvas з DOM
const canvas = await toCanvas(node, options);
// Зберігаємо у вибраному форматі (WebP/JPEG) з потрібною якістю
const dataUrl = canvas.toDataURL(editor.exportFormat, qualityDecimal);

capturedImages.push(dataUrl);

// Пакуємо всі слайди в ZIP архів
const zip = new JSZip();
capturedImages.forEach((img, i) => {
    const base64Data = img.split(',')[1];
    zip.file(`smm-slide-${i + 1}.webp`, base64Data, {base64: true});
});
const content = await zip.generateAsync({type: "blob"});
```

Завдяки цьому ми отримуємо ідеальну якість тексту, гнучкість CSS-фільтрів та швидкий експорт одразу цілої каруселі.

![Інтерфейс редактора SMM Turbo з інструментами](/images/uploads/smm-turbo-editor-interface.webp "Робоча область SMM Turbo: гнучкі налаштування типографіки та шарів")

## 🌍 Багатомовність на рунах: Локалізація "на льоту"

Коли проєкт почав розширюватись, виникла потреба додати англійську версію інтерфейсу та головної сторінки, щоб залучити іноземну аудиторію. У світі React чи Vue для цього зазвичай встановлюють важкі бібліотеки на кшталт `i18next`. Але в Svelte 5 ми можемо зробити це набагато елегантніше завдяки "рунам".

Я створив простий сервіс локалізації на базі реактивного стану `$state`, який миттєво перемальовує весь інтерфейс при зміні мови, не скидаючи при цьому незбережені зміни на полотні каруселі:

```typescript
// src/lib/i18n/i18n.svelte.ts
class I18nService {
    locale = $state('uk'); // Реактивний стан мови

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

Завдяки тому, що `locale` - це `$state`, будь-який компонент, який використовує `i18n.t('key')`, миттєво оновиться, як тільки зміниться мова. Це також дозволило безболісно налаштувати автоматичне визначення мови: якщо людина заходить в редактор з англійського або німецького браузера, скрипт одразу зчитує `navigator.language` і вмикає англійську версію інтерфейсу автоматично. 

![Код сервісу локалізації на Svelte 5](/images/uploads/smm-turbo-i18n-runes.webp "Реалізація реактивної багатомовності за допомогою рун Svelte 5")

## 🪄 AI-Магія: In-Browser видалення фону

Крутий графічний редактор для створення Instagram каруселі у 2026 році не може існувати без вбудованого штучного інтелекту. 

Зазвичай сервіси просять гроші за видалення фону, бо вони відправляють твоє фото на віддалені потужні сервери з GPU. Я ж вирішив зробити цей процес локальним та безкоштовним!

Я використав неймовірну бібліотеку `@imgly/background-removal`. Це справжня революція! Нейромережа завантажується у форматі WebAssembly (WASM) безпосередньо у твій браузер.

```typescript
async function handleRemoveBackground() {
    isRemovingBg = true;
    try {
        const imgly = await import('@imgly/background-removal');
        const removeBg = imgly.removeBackground;
        
        // ШІ працює прямо на пристрої користувача
        const imageBlob = await removeBg(selected.content);
        const url = URL.createObjectURL(imageBlob);
        
        selected.content = url;
        editor.saveState();
    } catch (error) {
        alert("Не вдалося видалити фон.");
    } finally {
        isRemovingBg = false;
    }
}
```

Ти просто обираєш фотографію, натискаєш кнопку "Видалити фон", і твій комп'ютер сам ідеально вирізає головний об'єкт за пару секунд. Жодних лімітів, підписок та передачі конфіденційних фотографій на сторонні сервери.

> **Рекомендуємо також прочитати:** [Як інтегрувати AI у свій веб-додаток за допомогою Groq API](/posts/integrate-ai-groq-api/)

## 🤖 Гібридний AI Co-Pilot: Поєднання Gemma 4 та Llama 3.1

Окрім роботи із зображеннями, я додав потужного текстового ШІ-асистента. Але під час розробки я зіткнувся з класичною проблемою: швидкі завдання (як-от генерація ідей) потребують мінімальної затримки, а глибока аналітика (розробка стратегії) вимагає потужних "важких" моделей, які думають довше.

Тому я створив **Гібридний інтелект (Hybrid Engine)**, який автоматично маршрутизує запити:

![Гібридний інтерфейс AI Co-Pilot](/images/uploads/smm-turbo-hybrid-ai-interface.webp "Інтерфейс AI Co-Pilot з вибором режимів та статусом моделі")

1. 🧙‍♂️ **Алхімік**, 🎨 **Художник** та 💬 **На полотно** (Cloud Fast Mode) працюють через надшвидке API від **Groq** на базі моделі **Llama 3.1 8B**. Ця модель ідеально підходить для мікрозадач. Ти просиш придумати клікбейтний заголовок, ШІ миттєво видає 3 варіанти, і ти в один клік додаєш текст прямо на поточний слайд.

![Швидка генерація Llama 3.1](/images/uploads/smm-turbo-fast-cloud-llama.webp "Результат роботи режиму На полотно: швидка генерація заголовків")

2. 🧠 **SMM Стратег** (Cloud Reasoning Mode) - це наша "важка артилерія". Він працює безпосередньо через **Google API** на базі новітньої моделі **Gemma 4 31B**. Цей режим проводить глибокий аналіз теми і видає готову структуру каруселі на 5 слайдів (Гачок, Біль, Рішення, Докази, Заклик).

![Результат роботи SMM Стратега](/images/uploads/gemma-4-smm-strategist-result.webp "Структура каруселі, згенерована моделлю Gemma 4 31B")

### Обхід лімітів безкоштовних серверів (Edge Functions)

Щоб (Стратег) мав достатньо часу на роздуми і сервер Netlify не обривав з'єднання через стандартний 10-секундний тайм-аут (сумнозвісна помилка 502 Bad Gateway), я перевів цей API-роут на **Edge-архітектуру**, яка дає до 30 секунд на виконання. Також я повністю відмовився від "важких" офіційних SDK на користь нативного `fetch`.

Ось реальний код бекенду (`src/routes/api/ai/+server.ts`), який керує цією гібридною магією:

```typescript
import { json } from '@sveltejs/kit';
import { GROQ_API_KEY, GOOGLE_AI_API_KEY } from '$env/static/private'; 

// Переводимо на Edge-рантайм для обходу 10-секундного ліміту Netlify
export const config = { runtime: 'edge' };

export async function POST({ request }) {
    try {
        const { prompt, mode, locale } = await request.json();

        // ==========================================
        // 🧠 РЕЖИМ СТРАТЕГА: Прямий виклик Gemma 4 31B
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
        // ⚡ ПРОСТІ РЕЖИМИ: Блискавична Llama 3.1 через Groq
        // ==========================================
        let systemMessage = "";
        
        if (mode === 'canvas') {
            systemMessage = locale === 'en'
                ? `You are a creative copywriter. Generate exactly 3 short text options. Start each with 🔹. No intro! Language: English.`
                : `Надай рівно 3 коротких варіанти тексту. Кожен починається з 🔹. Без вступних слів! Мова: українська.`;
        } 
        // ... (додаткові налаштування для інших режимів)

        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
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
        return json({ error: error.message || 'Не вдалося згенерувати відповідь.' }, { status: 500 });
    }
}
```

Додатково в редакторі є зручна довідка, яка прозоро пояснює користувачам, як працює ця гібридна система, і як вони можуть активувати Edge AI (локальне виконання) для максимальної приватності:

![Довідка про гібридний інтелект](/images/uploads/smm-turbo-ai-info-modal.webp "Модальне вікно довідки з описом режимів ШІ")

## 🔄 Менеджмент стану: Магія Svelte 5

Один з найбільших викликів у розробці графічного редактора - це управління станом (State Management). Нам потрібно зберігати положення кожного елемента, керувати активним слайдом та реалізувати функцію скасування/повторення дій (Undo/Redo).

Завдяки новим рунам у Svelte 5 (`$state`), створення такого глобального сховища стало неймовірно елегантним. Я створив файл `state.svelte.ts`, де описав об'єкт `editor`:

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
            // Логіка збереження кроків для Undo/Redo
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

При кожній зміні координат елемента (Drag & Drop) викликається `editor.saveState()`, що додає новий зліпок даних у масив історії. Тепер користувач може спокійно натискати `Ctrl+Z`, і система миттєво відкотить зміни.

## 📦 Сховище та Інтеграція зі Стоками

Щоб користувачі не втрачали свої шедеври після закриття вкладки, я підключив бекенд на базі **Supabase** (PostgreSQL + Auth + Storage). 

Авторизація займає лічені секунди. Після цього всі твої проєкти автоматично зберігаються в хмарну базу даних. Для завантаження власних зображень я використовую *Supabase Storage*, генеруючи унікальні імена файлів, щоб вони не перезаписували одне одного.

Також я інтегрував безкоштовний фотосток **Pixabay**. Користувач може прямо в редакторі ввести пошуковий запит англійською (наприклад: *dark space, aesthetic coffee*), отримати сітку результатів через Pixabay API та в один клік встановити зображення як фон слайда або додати як окремий елемент.

> **Рекомендуємо також прочитати:** [Повний дизайн-контроль на WordPress.com: Global Styles та кастомний CSS](/posts/wordpress-com-design-global-styles-css/)

## 🏁 Висновок

Створення власного технічного продукту - це завжди виклик, але це неймовірний досвід. **SMM Turbo** виріс з простої ідеї для власних потреб у повноцінний **графічний редактор для створення Instagram каруселі**, який здатен закрити 90% щоденних задач маркетолога чи розробника.

Блискавичний інтерфейс на Svelte 5, потужний штучний інтелект "під капотом", безшовне видалення фону та повна свобода дій (без нав'язливих Watermark-ів чи лімітів) - усе це робить його чудовою альтернативою платним монополістам.

🔥 **Хочеш спробувати цю магію на собі?** Мій редактор абсолютно безкоштовний і вже доступний для тестування. Залітай на платформу та створюй свої перші конверсійні каруселі швидше за ШІ! 

А якщо хочеш підтримати проєкт, ти завжди можеш пригостити мене кавою через посилання в самому редакторі. 😉

---

<div style="text-align: center; margin-top: 40px; padding: 20px; background: rgba(99, 102, 241, 0.1); border-radius: 12px; border: 1px dashed #6366f1;">
    <h3 style="margin-top: 0; color: #818cf8;">Спробуй SMM Turbo прямо зараз</h3>
    <p style="font-size: 14px; color: #a3a3a3;">Жодних підписок, оплат та прихованих платежів.</p>
    <a href="https://smm.shcho-i-yak.pp.ua" target="_blank" style="display: inline-block; padding: 10px 20px; background: #4f46e5; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 10px;">Відкрити редактор 🚀</a>
</div>