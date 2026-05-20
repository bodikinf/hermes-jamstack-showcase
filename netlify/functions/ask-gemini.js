exports.handler = async function (event, context) {
  // Налаштування заголовків
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: 'ok' };
  }

  try {
    const { userQuestion, articleContent } = JSON.parse(event.body);
    
    // 👇 Переконайся, що змінна середовища називається GROQ_API_KEY
    const groqApiKey = process.env.GROQ_API_KEY;

    if (!groqApiKey) {
      console.error("Помилка: Не знайдено GROQ_API_KEY");
      return { 
        statusCode: 500, 
        headers,
        body: JSON.stringify({ answer: "Помилка конфігурації сервера (API Key)." }) 
      };
    }

    // 👇 ВИПРАВЛЕНИЙ ПРОМПТ: Адаптовано під тему твого блогу
    const systemPrompt = `Ти — експерт з цифрової грамотності, кібербезпеки та штучного інтелекту. 
    Твоя задача — відповідати на питання користувачів, базуючись ВИКЛЮЧНО на наданому тексті статті.
    
    Текст статті: "${articleContent}"
    
    Інструкції:
    1. Відповідай коротко (2-4 речення).
    2. Якщо відповіді немає в тексті, так і скажи: "На жаль, у цій статті про це не йдеться".
    3. Тон: дружній, професійний, повчальний.
    4. Мова: Українська.`;

    // Використовуємо нативний fetch (Node 18+)
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${groqApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userQuestion }
        ],
        model: "llama-3.1-8b-instant", // Швидка і безкоштовна модель
        temperature: 0.5,
        max_tokens: 500
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Groq API Error: ${response.statusText}`);
    }

    const data = await response.json();
    const text = data.choices[0]?.message?.content || "Не вдалося отримати відповідь.";

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ answer: text }),
    };

  } catch (error) {
    console.error("Критична помилка:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ answer: "Виникла помилка при обробці запиту. Спробуйте пізніше." }),
    };
  }
};