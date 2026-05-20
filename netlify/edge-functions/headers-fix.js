export default async (request, context) => {
  const ua = request.headers.get("user-agent") || "";
  
  // Фільтруємо ТІЛЬКИ Bingbot (Googlebot краще не чіпати)
  if (ua.toLowerCase().includes("bingbot") || ua.toLowerCase().includes("msnbot")) {
    
    // Створюємо нові заголовки запиту, де кажемо, що ми не підтримуємо стиснення
    const newHeaders = new Headers(request.headers);
    newHeaders.set("accept-encoding", "identity");

    // Передаємо модифікований запит далі до серверів Netlify
    const response = await context.next(new Request(request, {
      headers: newHeaders
    }));

    return response;
  }

  return context.next();
};