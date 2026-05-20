const fs = require('fs');
const path = require('path');
const xml2js = require('xml2js');

// === ВАШІ ДАНІ ===
const HOST = 'shcho-i-yak.pp.ua';
const API_KEY = '8f9d7c6b5a4e3f2d1c0b9a8f7e6d5c4b'; 
// =================

const KEY_LOCATION = `https://${HOST}/${API_KEY}.txt`;
const SITEMAP_PATH = path.join(__dirname, '../_site/sitemap.xml');
async function submitToIndexNow() {
    if (!fs.existsSync(SITEMAP_PATH)) {
        console.error("❌ Помилка: sitemap.xml не знайдено! Зробіть npm run build.");
        return;
    }

    console.log("Читання sitemap.xml...");
    const sitemapXml = fs.readFileSync(SITEMAP_PATH, 'utf-8');
    const parser = new xml2js.Parser();
    const sitemapObj = await parser.parseStringPromise(sitemapXml);

    const urls = sitemapObj.urlset.url.map(entry => entry.loc[0]);
    console.log(`Знайдено ${urls.length} посилань для IndexNow.`);

    const payload = {
        host: HOST,
        key: API_KEY,
        keyLocation: KEY_LOCATION,
        urlList: urls
    };

    console.log("Відправка запиту до API IndexNow...");

    try {
        const response = await fetch('https://www.bing.com/indexnow', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            },
            body: JSON.stringify(payload)
        });

        if (response.ok || response.status === 202) {
            console.log("✅ Успішно! Посилання відправлені в Bing та партнерські мережі.");
        } else {
            console.error(`❌ Помилка сервера: ${response.status} ${response.statusText}`);
        }
    } catch (error) {
        console.error("❌ Помилка запиту:", error.message);
    }
}

submitToIndexNow();