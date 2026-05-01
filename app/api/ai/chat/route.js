import { NextResponse } from 'next/server';

// Модуль 8: Интеллектуальный слой
// AI-ассистент для поддержки клиентов

export async function POST(request) {
  try {
    const { message, context } = await request.json();
    
    // Проверка наличия OpenAI API ключа
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        error: 'OpenAI API key not configured',
        fallback: getFallbackResponse(message)
      }, { status: 200 });
    }

    // Запрос к OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `Сіз GoCart электрондық коммерция платформасының AI-көмекшісісіз. 
            Сіздің міндетіңіз - клиенттерге қазақ тілінде көмектесу.
            Тауарлар туралы, тапсырыстар туралы, жеткізу туралы сұрақтарға жауап беріңіз.
            Әрқашан достық және кәсіби болыңыз.`
          },
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 500,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error('OpenAI API error');
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    return NextResponse.json({
      response: aiResponse,
      model: 'gpt-3.5-turbo',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('AI Chat Error:', error);
    
    return NextResponse.json({
      response: getFallbackResponse(message),
      model: 'fallback',
      timestamp: new Date().toISOString()
    });
  }
}

// Резервные ответы если OpenAI недоступен
function getFallbackResponse(message) {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('жеткізу') || lowerMessage.includes('доставка')) {
    return 'Біз тегін жеткізуді ұсынамыз! Тапсырысыңыз 2-3 жұмыс күні ішінде жеткізіледі.';
  }
  
  if (lowerMessage.includes('төлем') || lowerMessage.includes('оплата')) {
    return 'Біз қолма-қол ақша және карта арқылы төлемді қабылдаймыз. Төлем қауіпсіз және сенімді.';
  }
  
  if (lowerMessage.includes('қайтару') || lowerMessage.includes('возврат')) {
    return 'Сізде 7 күн ішінде тауарды қайтару мүмкіндігі бар. Толық ақпарат үшін біздің қолдау қызметіне хабарласыңыз.';
  }
  
  if (lowerMessage.includes('байланыс') || lowerMessage.includes('контакт')) {
    return 'Бізбен байланысу: +7 777 123 4567 немесе admin@gocart.kz';
  }
  
  return 'Рақмет сұрағыңыз үшін! Біздің қолдау қызметі сізге көмектесуге дайын. Телефон: +7 777 123 4567';
}
