---
title: "Gemma 4 та Pressable MCP: безпечний AI-хостинг у терміналі Linux"
date: 2026-05-12T12:30:00.000+03:00
permalink: /posts/gemma4-pressable-mcp-ai-hosting-linux-terminal/
description: "Як замінити хмарний Gemini CLI на відкриту модель Gemma 4 для управління WordPress-хостингом Pressable через MCP у терміналі Fedora Linux."
tags: ["AI-Інструменти", "Інструкції"]
thumbnail:
  image: images/uploads/gemma4-pressable-mcp-cover.webp
  alt: "Покроковий гайд: Gemma 4 та Pressable MCP для AI-управління хостингом у терміналі Linux"
ai_summary: "Практичний гайд із заміни хмарного Gemini CLI на відкриту модель Gemma 4 для управління хостингом Pressable через Model Context Protocol (MCP) у Linux. Порівнюємо моделі, розбираємо налаштування та типові помилки."
---

> **Прозорість:** ця стаття містить партнерські посилання. Якщо ти придбаєш хостинг за моїм лінком - я отримаю невелику комісію без додаткових витрат для тебе.

*This is a submission for the [Gemma 4 Challenge: Write About Gemma 4](https://dev.to/challenges/gemma4).*

---

## Проблема: мої токени летять у хмару Google

Кілька тижнів тому я вже ділився, як налаштував **Gemini CLI для управління серверами Pressable** прямо з терміналу Fedora: жодного браузера, жодного зайвого кліку - тільки команди, і серверна інфраструктура слухається.

Але ейфорія швидко змінилася питанням: «А де обробляються мої конфіденційні токени?»

Ключ доступу до бойового сервера летів у хмару Google. Логи, версії PHP, структура сайтів - усе проходило через чужий дата-центр. Це як роздати ключі від квартири сусідам: начебто й порядні люди, але спокійніше, коли ключі тільки в тебе. 😎

**Рішення:** я перейшов на **Gemma 4** - відкриту модель від Google з ліцензією Apache 2.0, яка дає повний контроль над даними. І знайшов гібридний підхід для тих, у кого ноутбук фізично не потягне 32 ГБ RAM: запускаю Gemma 4 через Google AI Studio, отримуючи всю міць моделі без дорогого заліза.

---

## Gemini CLI vs Gemma 4: порівняння для DevOps

Перш ніж лізти в термінал, розставмо крапки над «і». Ось ключові критерії, що вплинули на мій вибір:

| Критерій | Gemini (Cloud) | Gemma 4 (API / Local) |
|---|---|---|
| **Конфіденційність** | Дані передаються на сервери Google 😟 | Дані не залишають периметр. Навіть через API Google AI Studio не використовує їх для тренування 🛡️ |
| **Ліцензія** | Пропрієтарна 🔒 | Apache 2.0 - вільне комерційне використання, модифікація, розповсюдження 🔓 |
| **Контекстне вікно** | До 1 млн токенів 🚀 | 128K токенів - достатньо для аналізу великих логів сервера ✅ |
| **Розширене мислення** | Так 💡 | `thinking: true` - у моделей 26B та 31B є режим роздумів, ідеальний для діагностики 🧠 |
| **Вартість** | Платна після вичерпання лімітів 💸 | Безкоштовний Free tier у AI Studio 🆓 |
| **Автономність** | Потребує інтернету ☁️ | Може працювати повністю офлайн на власному сервері 🏠 |
| **Кастомізація** | Обмежена ⛔ | Повна свобода: файн-тюнінг, запуск на власному залізі ⚙️ |

Для управління WordPress-хостингом через **Pressable MCP** я обрав **Gemma 4 31B (Dense)** - найпотужнішу модель лінійки з `thinking: true`, здатну аналізувати складні API-відповіді та приймати обґрунтовані рішення.

> **Рекомендуємо також прочитати:** [Як інтегрувати AI у свій веб-додаток за допомогою Groq API](/posts/integrate-ai-groq-api/)

---

## Крок 1: Створюємо API-ключ для Gemma 4 у Google AI Studio

Будь-який шлях починається з першого кроку. Ключ доступу ми отримаємо не в Google Cloud, а в **Google AI Studio** - це безкоштовно і не потребує банківської картки.

1. Переходимо на [aistudio.google.com](https://aistudio.google.com)
2. У лівому меню обираємо **API Keys**
3. Натискаємо **Create API key** та обираємо проект (або створюємо новий, наприклад, `Pressable Gemma 4 Agent`)
4. Копіюємо згенерований ключ

> ⚠️ **ВАЖЛИВО:** ключ буде показано лише один раз. Збережіть його одразу.

![Скріншот Google AI Studio з вибором проекту Pressable Gemma 4 Agent](images/uploads/aistudio-api-key-screenshot.webp)

Тепер експортуємо ключ у змінну оточення в терміналі Fedora:

```bash
export GEMINI_API_KEY="AIzaSy...твій_новий_ключ"
```

---

## Крок 2: Перший запуск Gemma 4 у терміналі Linux

Найцікавіший момент - перевірити, чи відгукнеться модель. Використовуємо `gemini-cli`, явно вказуючи модель через параметр `--model`:

```bash
gemini --model models/gemma-4-31b-it -p "Say hello from Gemma 4 31B"
```

Відповідь:

```
Hello! Gemma 4 31B here. How can I help you today?
```

Модель працює! 🤖

![Термінал з успішним першим запуском Gemma 4 31B](images/uploads/gemma4-terminal-first-run.webp)

---

## Крок 3: Підключаємо Pressable MCP до Gemma 4

Тепер головне: з'єднати Gemma 4 з **Pressable MCP**, щоб модель могла безпосередньо керувати хостингом через **Model Context Protocol**.

### 3.1. Видаляємо стару конфігурацію

```bash
gemini mcp remove pressable
```

### 3.2. Додаємо MCP-сервер Pressable

```bash
gemini mcp add pressable https://mcp.pressable.com
```

### 3.3. Прописуємо токен авторизації

Відкриваємо файл конфігурації:

```bash
nano /mnt/DATA/pressable-mcp-project/.gemini/settings.json
```

Додаємо Pressable Access Token у секцію `headers`:

```json
{
  "mcpServers": {
    "pressable": {
      "url": "https://mcp.pressable.com",
      "headers": {
        "Authorization": "Bearer ТВІЙ_PRESSABLE_ACCESS_TOKEN"
      }
    }
  }
}
```

### 3.4. Перевіряємо статус підключення

```bash
gemini mcp list
```

Бачимо омріяний зелений статус - **Connected!** 🟢

![Успішне підключення Pressable MCP до Gemma 4 у терміналі](images/uploads/pressable-mcp-connected.webp)

---

## Крок 4: Gemma 4 як AI-адміністратор сервера

Запускаємо інтерактивний чат із Gemma 4:

```bash
gemini chat -m models/gemma-4-31b-it
```

Даємо бойове завдання (англійською — так API працює найточніше):

```
> Please list all the sites on my Pressable account
  and tell me the PHP version of shchoiyak-sandbox.
```

Тут відбувається магія **Model Context Protocol**: Gemma 4 розуміє, що їй потрібен інструмент `search_sites`, і запитує дозвіл на його виконання. Обираємо **Allow once** або **Allow all server tools for this session**.

![Gemma 4 запитує дозвіл на використання інструменту search_sites через Pressable MCP](images/uploads/gemma4-search-sites-permission.webp)

Модель отримує сирий JSON від API Pressable, аналізує його завдяки режиму `thinking: true` і видає чітку відповідь:

```
- Domain:     shchoiyak-sandbox.mystagingwebsite.com
- PHP Version: 8.5
- State:       live
- Datacenter:  BUR (Burbank, CA)
```

![Відповідь Gemma 4 з детальними даними про сайт на Pressable](images/uploads/gemma4-pressable-response.webp)

**Результат:** без жодного браузера та логіну в панель керування - вся критична інформація прямо в терміналі.

---

## Висновок: чому Gemma 4 для DevOps - це правильний вибір

Перехід з Gemini CLI на **Gemma 4 + Pressable MCP** - це не просто заміна моделі. Це принципова зміна підходу до **безпеки та контролю над даними**:

- ✅ Конфіденційні токени не залишають твій периметр
- ✅ Ліцензія Apache 2.0 - повна свобода для комерційних проєктів
- ✅ Режим `thinking: true` для глибокого аналізу серверних логів
- ✅ Безкоштовний доступ через Google AI Studio
- ✅ Можливість повністю офлайн-роботи на власному сервері

Так, для локального запуску **Gemma 4 31B** потрібен потужний сервер. Але навіть через Google AI Studio це безкоштовно, безпечно і зберігає головне - відкритість і незалежність.

---

## Спробуй Pressable для своїх WordPress-проєктів

Хочеш керувати серверами як справжній AI-ніндзя? Відмовся від рутинного клікання і переходь на інфраструктуру, створену тими ж людьми, що пишуть ядро WordPress.

👉 **[Спробуй AI-управління від Pressable вже сьогодні](https://automattic.pxf.io/c/6341363/3864277/22744)**

А якщо потрібні швидкі та стильні креативи для соцмереж твого нового сайту - скористайся безкоштовним графічним редактором **[SMM Turbo](https://smm.shcho-i-yak.pp.ua)**.
