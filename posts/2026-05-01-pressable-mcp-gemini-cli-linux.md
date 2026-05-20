---
title: "Pressable MCP і Gemini CLI: AI-управління хостингом у Linux"
date: 2026-05-09T10:00:00.000+03:00
permalink: /posts/pressable-mcp-gemini-cli-linux/
description: "Покроковий гайд з інтеграції Pressable MCP та Gemini CLI у Linux. Налаштуй AI-управління хостингом без браузера, обійди типові помилки."
pinned: true
tags: ["Розробка", "AI-Інструменти", "Інструкції"]
thumbnail:
  image: images/uploads/pressable-mcp-linux-cover.webp
  alt: "Термінал Linux з футуристичним інтерфейсом штучного інтелекту, який керує серверами хостингу Pressable"
ai_summary: "Повний практичний посібник з інтеграції Model Context Protocol (MCP) від Pressable у ваш термінал. Розбираємо налаштування Gemini CLI, створення API-ключів, обхід типових помилок та керування WordPress за допомогою AI."
---

Привіт! 👋 Почну з найголовнішого (і обов'язкового для прозорості): *ця стаття містить партнерські посилання. Якщо ти вирішиш придбати хостинг за моїм лінком, я отримаю невелику комісію, яка допоможе підтримувати цей блог, а ти - отримаєш неймовірно потужну платформу. Win-win!*

Якщо ти професійний розробник, власник WordPress-агенції або просто гік, що обожнює максимальну автоматизацію, ти точно знаєш цей біль: нескінченне перемикання вкладок. Ти пишеш код у терміналі, потім лізеш у браузер, логінишся в панель керування хостингом, шукаєш потрібний сайт, перевіряєш версію PHP, дивишся логи... Це жахливо вибиває зі стану потоку.

Але що, якби твій термінал став розумним? Що, якби ти міг просто попросити штучний інтелект зробити інфраструктурні зміни? Компанія Pressable щойно викотила справжню технологічну бомбу - <strong style="color: #8b5cf6;">AI-управління хостингом Pressable</strong> через інноваційний Model Context Protocol (MCP).

Сьогодні я поділюся своїм реальним, "бойовим" досвідом налаштування цієї фічі. Це буде глибокий практичний посібник: від розгортання тестового сайту до підключення Gemini CLI у консолі Fedora Linux, з детальним розбором типових помилок та філігранним їх обходом. Погнали! 🚀

## <h2 style="color: #8b5cf6;">Що таке Pressable та до чого тут Automattic?</h2>

Перш ніж лізти в термінал, варто зрозуміти, з чим саме ми працюємо. Якщо ти давно у сфері веб-розробки, то знаєш компанію <strong style="color: #8b5cf6;">Automattic</strong>. Це гіганти, які стоять за самим **<a href="https://automattic.pxf.io/EEARXD" target="_blank" rel="sponsored noopener">WordPress.com</a>**, WooCommerce, Tumblr та Jetpack.

Pressable - це їхня преміальна платформа для <strong style="color: #8b5cf6;">Managed WordPress Hosting</strong>. Це не просто черговий "шматок сервера", це елітна інфраструктура, створена тими ж людьми, що пишуть ядро WordPress. Тут немає традиційного cPanel; натомість платформа пропонує кастомну надшвидку архітектуру, Edge Caching та безпрецедентну стабільність, що робить її ідеальним вибором для великих WooCommerce-магазинів та high-load агенцій.

А тепер ця інфраструктура отримала нативну підтримку ШІ.

## <h2 style="color: #8b5cf6;">Що таке MCP і чому це змінює правила гри?</h2>

<strong style="color: #8b5cf6;">Model Context Protocol (MCP)</strong> - це відкритий стандарт з відкритим вихідним кодом. Він дозволяє штучному інтелекту безпечно та стандартизовано підключатися до зовнішніх баз даних, API та інструментів.

Pressable інтегрували цей протокол безпосередньо у свою серверну архітектуру. Тепер ти можеш керувати своїми WordPress-сайтами через Claude Desktop, ChatGPT або локальні AI-термінали (як Gemini CLI), використовуючи звичайну людську мову.

Ось чому це критично важливо для сучасного workflow:
* **Жодного context-switching:** Запитуй логи, створюй бекапи, міняй версії PHP та керуй плагінами, не виходячи з улюбленого AI-інструменту.
* **Відкритий стандарт:** Це не закрита "пропрієтарна" магія, яка прив'язує тебе до одного сервісу. Ти сам обираєш, який ШІ використовувати.
* **Безкоштовно для всіх:** Ця потужна AI-інтеграція доступна на всіх без винятку планах Pressable без жодних додаткових доплат.

> **Рекомендуємо також прочитати:** [Огляд екосистеми Svelte 5: Що нового та чому варто переходити](/posts/svelte-5-ecosystem-review/)

## <h2 style="color: #8b5cf6;">Крок 1: Підготовка платформи та створення API</h2>

Будь-який експеримент починається з тестового полігону. Зайшовши в панель Pressable, я за лічені секунди створив новий сайт - `shchoiyak-sandbox`. Це ідеальне середовище для тестування скриптів без ризику "покласти" основний проєкт.

![Створення тестового сайту shchoiyak-sandbox у панелі Pressable](/images/uploads/pressable-mcp-sandbox-creation.webp "Розгортання тестового WordPress середовища у Pressable")

Далі нам потрібен ключ для доступу. Прямуємо до розділу **API Applications** у налаштуваннях профілю. Там я згенерував <strong style="color: #8b5cf6;">Client ID</strong> та <strong style="color: #8b5cf6;">Client Secret</strong>. Саме ці ключі мають стати нашим цифровим мостом між локальним терміналом та серверами Automattic.

![Генерація ключів API Applications у панелі Pressable](/images/uploads/pressable-mcp-api-keys.webp "Отримання Client ID та Client Secret для доступу через API")

## <h2 style="color: #8b5cf6;">Крок 2: Налаштування оточення Linux та ключів Google</h2>

Для цього кейсу я використовую дистрибутив Fedora з оболонкою KDE Plasma. Щоб не "смітити" глобальними пакетами в системі, я дотримуюся правила ізоляції: ми створюємо окремий робочий простір на диску `DATA` спеціально для нашого ШІ-асистента.
```bash
mkdir -p /mnt/DATA/pressable-mcp-project
cd /mnt/DATA/pressable-mcp-project
```

Тут я зіткнувся з першим цікавим нюансом, про який варто попередити. Щоб запустити Gemini CLI, потрібен API ключ від Google. У мене був старий ключ, згенерований у Google Cloud (статус *Free trial*). І він видав помилку `API Error: Content generator not initialized`.

Чому? Бо коли 90-денний тріал у Cloud закінчується, Google "заморожує" доступ. Секрет полягає в тому, щоб згенерувати ключ безпосередньо у <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer"><strong style="color: #8b5cf6;">Google AI Studio</strong></a> (статус *Free tier*), який є повністю безкоштовним і не вимагає банківської картки.

![Порівняння статусів ключів Free trial та Free tier у Google AI Studio](/images/uploads/pressable-mcp-google-keys.webp "Важливо використовувати правильний ключ Free tier від AI Studio")

Отримавши правильний ключ, я зберіг його в системі, щоб він більше не губився під час сесій:
```bash
gemini config set api_key "AIzaSy...робочий_ключ"
```

## <h2 style="color: #8b5cf6;">Крок 3: Пастка перша - Помилка 404 та npm</h2>

Далі ми ініціалізуємо сам міст. Задум був простий: додати MCP-сервер через пакетний менеджер `npx`, як це описувалося в ранніх документаціях платформи.

Я ввів команду:
`gemini mcp add pressable npx -y @pressable/mcp-server`

І одразу отримав у терміналі червоний текст: **`npm error 404 Not Found`**. Пакет просто зник з офіційного реєстру! Як виявилося, розробники Pressable дуже швидко еволюціонують, вони оновили архітектуру безпеки, і цей старий метод розповсюдження пакетів більше не підтримується.

![Помилка 404 при спробі встановити застарілий пакет pressable/mcp-server](/images/uploads/pressable-mcp-npm-error.webp "Типова помилка застарілої документації: пакет не знайдено")

> **Рекомендуємо також прочитати:** [Як інтегрувати AI у свій веб-додаток за допомогою Groq API](/posts/integrate-ai-groq-api/)

## <h2 style="color: #8b5cf6;">Крок 4: Пастка друга - Проблема з OAuth та stdio</h2>

Шукаючи актуальний обхідний шлях, я знайшов їхню нову утиліту `mcp-remote`. Цей підхід використовує сучасну, безпечну авторизацію OAuth (як при вході через Google чи Facebook).

Я запустив команду:
```bash
npx -y mcp-remote@latest [https://mcp.pressable.com/sse](https://mcp.pressable.com/sse)
```

Система спрацювала неймовірно розумно: вона підняла локальний сервер на порту `25181`, автоматично відкрила мій браузер, попросила підтвердити доступ до акаунта Pressable (Authorize), успішно зберегла токен доступу і... MCP-сервер усе одно показав статус `Disconnected` у Gemini CLI!

Чому сталася ця магія з розчаруванням на кінці? Тому що термінальні агенти (як наш Gemini CLI) спілкуються з MCP-серверами через надзвичайно строгий протокол `stdio`. Вони очікують ідеально чистого потоку даних у форматі JSON. А скрипт `mcp-remote` під час авторизації друкує в термінал людський текст ("Opening browser...", "Port 25181..."), що повністю "бруднить" і ламає канал зв'язку для штучного інтелекту.

![Статус відключеного MCP-сервера через конфлікт протоколів stdio](/images/uploads/pressable-mcp-disconnected.webp "Конфлікт протоколу stdio та скрипта авторизації браузера")

## <h2 style="color: #8b5cf6;">Крок 5: Правильне рішення - Пряме підключення через SSE</h2>

Насправді, інженери Pressable передбачили і цей сценарій. Вони створили ідеальний варіант саме для термінальних ботів - <strong style="color: #8b5cf6;">пряме підключення через SSE</strong> (Server-Sent Events), яке взагалі не потребує милиць у вигляді npm-пакетів та відкриття браузерів.

Ось мій перевірений покроковий план, як це завести з першого разу:

1. Зайди в панель <strong style="color: #8b5cf6;"><a href="https://automattic.pxf.io/c/6341363/3864277/22744" target="_blank" rel="noopener noreferrer">my.pressable.com</a></strong>.
2. Перейди в лівому меню до **Tools → Pressable MCP** і згенеруй новий єдиний **Access Token** (це довгий рядок символів).
3. У своєму терміналі (перебуваючи в ізольованій папці проєкту) додай сервер напряму:

```bash
gemini mcp add pressable [https://mcp.pressable.com](https://mcp.pressable.com) --transport sse
```

Тепер треба надійно "згодувати" наш Access Token ШІ-агенту. Gemini CLI зберігає свої локальні налаштування у прихованому файлі `.gemini/settings.json`. Відкриваємо його будь-яким редактором (наприклад, `nano` або `kate`):
```bash
nano .gemini/settings.json
```

І додаємо наш токен у блок `headers` з обов'язковою приставкою `Bearer`. Файл має набути такого вигляду:
```json
{
  "mcpServers": {
    "pressable": {
      "url": "[https://mcp.pressable.com](https://mcp.pressable.com)",
      "headers": {
        "Authorization": "Bearer ТВІЙ_ДОВГИЙ_ACCESS_TOKEN_ТУТ"
      }
    }
  }
}
```

Зберігаємо файл, перевіряємо статус командою `gemini mcp list` і нарешті бачимо омріяний зелений індикатор <strong style="color: #8b5cf6;">Connected</strong>! Наш міст між ШІ та хостингом офіційно побудовано.

![Успішне підключення MCP сервера зі статусом Connected](/images/uploads/pressable-mcp-connected-success.webp "Зелене світло: пряме SSE підключення працює ідеально")

<div class="promo-container" style="margin: 2rem 0; text-align: center;">
  <a href="https://automattic.pxf.io/c/6341363/2150828/22744" target="_blank" rel="sponsored noopener">
    <img 
      src="/images/uploads/pressable-managed-hosting-preview.jpg" 
      alt="Pressable Managed WordPress Hosting - High Performance Platform" 
      style="max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);"
    >
  </a>
</div>

## <h2 style="color: #8b5cf6;">Крок 6: AI-Сисадмін в дії - Управління сайтом</h2>

Тепер найсмачніша частина. Запускаємо інтерактивний чат командою `gemini chat` і даємо нашому агенту завдання звичайною природною англійською мовою (API працює з нею найточніше):

`> Please list all the sites on my Pressable account and tell me the PHP version of shchoiyak-sandbox.`

Тут яскраво проявляється ще одна крута фіча безпеки самого протоколу MCP. ШІ не лізе мовчки "наводити порядки" на твоїх серверах. Він аналізує запит, розуміє, що йому потрібен інструмент `get_account_site_counts` від Pressable, і <strong style="color: #8b5cf6;">запитує в тебе дозвіл</strong> на його виконання (Action Required). Я обираю пункт "Allow all server tools for this session", щоб дати йому карт-бланш на поточну сесію.

![Запит Gemini CLI на дозвіл використання інструментів сервера](/images/uploads/pressable-mcp-action-required.webp "ШІ завжди запитує підтвердження перед зверненням до API хостингу")

Агент отримує сирий, складний машинний JSON від API Pressable, за мілісекунди його фільтрує своїми "мізками" і видає мені красиву, чітко структуровану відповідь просто в термінал:

* **Domain:** <a href="https://shchoiyak-sandbox.mystagingwebsite.com" target="_blank" rel="noopener noreferrer">shchoiyak-sandbox.mystagingwebsite.com</a>
* **PHP Version:** 8.5
* **State:** live
* **Datacenter:** BUR (Burbank, CA)

![Успішний результат виведення версії PHP та даних сайту в консоль](/images/uploads/pressable-mcp-final-result.webp "Магія MCP: людська відповідь на основі складних даних інфраструктури")

Без жодного відкриття браузера, без паролів та навігації по меню панелі, я дізнався всю критичну інфраструктурну інформацію прямо у своєму командному рядку!

> **Рекомендуємо також прочитати:** [SMM Turbo: Як я створив власний редактор для Instagram каруселі](/posts/smm-turbo-instagram-editor/)

## <h2 style="color: #8b5cf6;">Висновок</h2>

Важливо розуміти реалії: технологія Pressable MCP не замінює повноцінну візуальну панель керування хостингом для якихось надскладних чи специфічних завдань. Це не "магічна кнопка", яка запустить бізнес за тебе.

Але це <strong style="color: #8b5cf6;">безпрецедентно потужний інструмент оптимізації робочого процесу</strong> для розробників. Можливість делегувати штучному інтелекту рутинні завдання (перевірка логів, масове оновлення версій PHP, розгортання staging-середовищ, керування бекапами) прямо з середовища IDE або термінала, де ти пишеш код - це економія десятків годин сфокусованого часу на місяць. Це кінець ери context-switching.

🔥 **Хочеш вивести свої WordPress-проєкти на кардинально новий рівень швидкості?** 
Відмовся від рутини та почни керувати серверами як справжній AI-ніндзя. 

💡 **Маленький лайфхак від автора:** якщо ти обереш річний тариф, Pressable подарує тобі 2 місяці абсолютно безкоштовно (ти отримуєш 12 місяців хостингу за ціною 10). Це найвигідніший спосіб переїхати на елітну інфраструктуру!

👉 <strong style="color: #8b5cf6;"><a href="https://automattic.pxf.io/c/6341363/3864277/22744" target="_blank" rel="noopener noreferrer">Спробуй AI-управління від Pressable вже сьогодні</a></strong>

А якщо тобі потрібні швидкі, стильні креативи для соцмереж твого нового сайту - не забувай використовувати мій безкоштовний графічний редактор **[SMM Turbo](https://smm.shcho-i-yak.pp.ua)**

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Pressable MCP і Gemini CLI: AI-управління хостингом у Linux",
  "description": "Покрокове підключення MCP Pressable до терміналу Gemini CLI на Fedora Linux із вирішенням помилок.",
  "totalTime": "PT20M",
  "tool": [
    {
      "@type": "HowToTool",
      "name": "Gemini CLI"
    },
    {
      "@type": "HowToTool",
      "name": "Pressable API"
    }
  ],
  "step": [
    {
      "@type": "HowToStep",
      "position": 1,
      "name": "Створення API-ключа Pressable",
      "text": "У панелі Pressable перейдіть до API Applications і згенеруйте Client ID та Client Secret."
    },
    {
      "@type": "HowToStep",
      "position": 2,
      "name": "Налаштування ключа Google AI Studio",
      "text": "Отримайте безкоштовний API-ключ у Google AI Studio та збережіть його через gemini config set api_key."
    },
    {
      "@type": "HowToStep",
      "position": 3,
      "name": "Пряме SSE-підключення до MCP",
      "text": "Використовуйте gemini mcp add pressable https://mcp.pressable.com --transport sse і додайте Access Token у файл .gemini/settings.json."
    },
    {
      "@type": "HowToStep",
      "position": 4,
      "name": "Керування хостингом у чаті",
      "text": "Запустіть gemini chat і дайте команду англійською, наприклад, list all sites та перевірку PHP."
    }
  ]
}
</script>