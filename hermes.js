require('dotenv').config();
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Configure target directories and their corresponding languages
const TARGET_DIRS = [
  { name: 'posts', lang: 'Ukrainian', defaultTarget: 'Ukrainian' },
  { name: 'en/posts', lang: 'English', defaultTarget: 'English' },
  { name: 'en', lang: 'English', defaultTarget: 'English' } // Just in case articles are placed directly in en/
];

console.log('🤖 Hermes Agent: Initializing Multilingual System v2.5...');

async function processDirectory(dirConfig) {
  const dirPath = path.join(__dirname, dirConfig.name);
  
  // Check if the directory actually exists in the project to avoid errors
  if (!fs.existsSync(dirPath)) return;

  const files = fs.readdirSync(dirPath);
  const mdFiles = files.filter(file => file.endsWith('.md'));
  
  if (mdFiles.length === 0) return;

  console.log(`\n📂 [SCAN] Directory: /${dirConfig.name} (${dirConfig.lang} mode). Found ${mdFiles.length} files.`);

  for (const fileName of mdFiles) {
    const filePath = path.join(dirPath, fileName);
    const fileContent = fs.readFileSync(filePath, 'utf8');
    
    const parsedData = matter(fileContent);
    const textContent = parsedData.content; 

    // Smart Filter: Check if SEO fields are already perfect
    const needsSummary = !parsedData.data.ai_summary;
    const needsDescription = !parsedData.data.description || parsedData.data.description.length < 50;

    if (!needsSummary && !needsDescription) {
        console.log(`  ⏩ [SKIP] ${fileName} (SEO is perfect ✨)`);
        continue; 
    }

    console.log(`  ⚙️ [PROCESSING] File: ${fileName}`);
    console.log(`  [BRAIN] Auditing content and generating ${dirConfig.lang} SEO via JSON...`);

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      
      // Dynamic prompt adapting to the target directory's language
      const prompt = `
        You are an autonomous SEO engineer. Read the article text.
        Return the result STRICTLY in JSON format without any additional characters, comments, or markdown.
        
        CRITICAL RULE: Since this file is in the ${dirConfig.name} folder, you MUST generate the text values STRICTLY in ${dirConfig.lang}.
        
        The JSON structure must be:
        {
          "ai_summary": "A short summary in 2-3 sentences in ${dirConfig.lang}.",
          "description": "An ideal SEO description for Google, max 150 characters, enticing to click, in ${dirConfig.lang}."
        }
        Article text:
        ${textContent.substring(0, 3000)}
      `;

      const result = await model.generateContent(prompt);
      let generatedText = result.response.text().trim();

      // Clean up possible markdown code blocks added by the AI (e.g., ```json ... ```)
      generatedText = generatedText.replace(/```json/gi, '').replace(/```/gi, '').trim();
      
      const aiData = JSON.parse(generatedText);

      // Safely inject AI-generated JSON into Front Matter
      if (needsSummary) parsedData.data.ai_summary = aiData.ai_summary;
      if (needsDescription) parsedData.data.description = aiData.description;

      // Reconstruct Markdown file and save back to disk safely
      const updatedFileContent = matter.stringify(textContent, parsedData.data);
      fs.writeFileSync(filePath, updatedFileContent, 'utf8');
      
      console.log(`  ✅ [SUCCESS] Saved fields in ${dirConfig.lang}:`);
      if (needsSummary) console.log(`     + ai_summary`);
      if (needsDescription) console.log(`     + description`);

      await sleep(5000); 

    } catch (error) {
      console.error(`  ❌ [ERROR] Failed to process ${fileName}: ${error.message}`);
      console.log(`  ⏳ Emergency pause 15 seconds...`);
      await sleep(15000); 
    }
  }
}

async function runMassAudit() {
  try {
    for (const dirConfig of TARGET_DIRS) {
      await processDirectory(dirConfig);
    }
    console.log(`\n🎉 [FINISH] Global Audit 2.5 completed! All directories optimized.`);
  } catch (error) {
    console.error('\n❌ Critical system error:', error.message);
  }
}

runMassAudit();