const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const INPUT_DIR = path.join(__dirname, '../posts');
const EN_DIR = path.join(__dirname, '../en/posts');

function cleanUpFiles() {
    const files = fs.readdirSync(EN_DIR).filter(file => file.endsWith('.md'));
    let fixedCount = 0;

    files.forEach(file => {
        const originalPath = path.join(INPUT_DIR, file);
        const enPath = path.join(EN_DIR, file);

        if (fs.existsSync(originalPath)) {
            const origContent = fs.readFileSync(originalPath, 'utf-8');
            const origParsed = matter(origContent);

            const enContent = fs.readFileSync(enPath, 'utf-8');
            const enParsed = matter(enContent);

            let modified = false;

            // 1. Видаляємо штучний permalink, якщо його не було в оригіналі
            if (!origParsed.data.permalink && enParsed.data.permalink) {
                delete enParsed.data.permalink;
                modified = true;
            }

            // 2. Видаляємо "галюцинацію" ШІ з текстом промпту
            if (enParsed.content.includes('STRICT RULES:')) {
                // Вирізаємо все від STRICT RULES до "Text to translate:" включно
                enParsed.content = enParsed.content.replace(/STRICT RULES:[\s\S]*?Text to translate:\s*/g, '');
                modified = true;
            }

            // Зберігаємо файл, якщо були зміни
            if (modified) {
                // Видаляємо порожні рядки на початку файлу, якщо вони з'явилися
                enParsed.content = enParsed.content.replace(/^\s+/, ''); 
                const newContent = matter.stringify(enParsed.content, enParsed.data);
                fs.writeFileSync(enPath, newContent);
                console.log(`✅ Виправлено: ${file}`);
                fixedCount++;
            }
        }
    });
    
    console.log(`\n🎉 Очищення завершено! Виправлено файлів: ${fixedCount}`);
}

cleanUpFiles();