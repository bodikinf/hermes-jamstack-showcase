exports.handler = async function(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { email } = JSON.parse(event.body);

    if (!email || !email.includes('@')) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Невірна email адреса' })
      };
    }

    const response = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': process.env.BREVO_API_KEY
      },
      body: JSON.stringify({
        email: email,
        listIds: [2],        // ID списку в Brevo (перевір у себе!)
        updateEnabled: true  // якщо вже є — просто оновить
      })
    });

    // 204 = успіх (контакт створено), 400 = вже існує але це ок
    if (response.status === 201 || response.status === 204) {
      return {
        statusCode: 200,
        body: JSON.stringify({ success: true })
      };
    }

    const data = await response.json();
    // Якщо контакт вже існує — теж вважаємо успіхом
    if (data.code === 'duplicate_parameter') {
      return {
        statusCode: 200,
        body: JSON.stringify({ success: true, already: true })
      };
    }

    throw new Error(data.message || 'Помилка Brevo');

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message })
    };
  }
};