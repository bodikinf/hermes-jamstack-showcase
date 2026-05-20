const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');
const xml2js = require('xml2js');

// Шляхи до файлів
const SITEMAP_PATH = path.join(__dirname, '../_site/sitemap.xml'); 
const KEY_PATH = path.join(__dirname, '../google-key.json'); // Вказуємо прямий шлях до файлу ключів

async function submitUrls() {
    if (!fs.existsSync(SITEMAP_PATH)) {
        console.error("❌ Помилка: sitemap.xml не знайдено!");
        return;
    }

    if (!fs.existsSync(KEY_PATH)) {
        console.error("❌ Помилка: Файл google-key.json не знайдено в корені проєкту!");
        return;
    }

    console.log("Читання sitemap.xml...");
    const sitemapXml = fs.readFileSync(SITEMAP_PATH, 'utf-8');
    const parser = new xml2js.Parser();
    const sitemapObj = await parser.parseStringPromise(sitemapXml);

    const urls = sitemapObj.urlset.url.map(entry => entry.loc[0]);
    console.log(`Знайдено ${urls.length} посилань у sitemap.`);

    console.log("Підключення до Google API через JSON-файл...");

    try {
        // Офіційний і найпростіший метод авторизації
        const auth = new google.auth.GoogleAuth({
            keyFile: KEY_PATH,
            scopes: ['https://www.googleapis.com/auth/indexing'],
        });
        
        // Отримуємо клієнта
        const authClient = await auth.getClient();
        console.log("✅ Авторизація успішна!");

        // Відправка URL
        const urlsToSubmit = urls.slice(0, 200);
        
        for (const url of urlsToSubmit) {
            try {
                await google.indexing('v3').urlNotifications.publish({
                    auth: authClient,
                    requestBody: {
                        url: url,
                        type: 'URL_UPDATED'
                    }
                });
                console.log(`✅ Відправлено: ${url}`);
            } catch (error) {
                console.error(`❌ Помилка для ${url}:`, error.message);
            }
        }
        
        console.log("🎉 Готово! Процес завершено.");
        
    } catch (error) {
        console.error("❌ Фатальна помилка авторизації:", error.message);
    }
}

submitUrls();