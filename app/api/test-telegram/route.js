import { NextResponse } from 'next/server';

export async function GET(request) {
  const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return NextResponse.json({
      error: 'Telegram credentials not configured',
      TELEGRAM_BOT_TOKEN: !!TELEGRAM_BOT_TOKEN,
      TELEGRAM_CHAT_ID: !!TELEGRAM_CHAT_ID
    }, { status: 500 });
  }

  try {
    // Тестовый заказ
    const testOrder = {
      id: `TEST-${Date.now()}`,
      createdAt: new Date().toISOString(),
      total: 25000,
      paymentMethod: 'COD',
      comment: 'Тестовый заказ для проверки Telegram уведомлений',
      orderItems: [
        {
          quantity: 2,
          price: 10000,
          product: {
            name: 'Тестовый товар 1'
          }
        },
        {
          quantity: 1,
          price: 5000,
          product: {
            name: 'Тестовый товар 2'
          }
        }
      ],
      address: {
        name: 'Айдос Тестов',
        phone: '+77001234567',
        email: 'test@example.com',
        street: 'ул. Тестовая, 123',
        city: 'Астана',
        zip: '010000'
      }
    };

    // Форматирование сообщения
    const orderDate = new Date(testOrder.createdAt);
    const dateStr = orderDate.toLocaleDateString('kk-KZ', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    });
    const timeStr = orderDate.toLocaleTimeString('kk-KZ', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    let message = `🛒 *ЖАҢА ТАПСЫРЫС*\n\n`;
    message += `📋 ID: \`${testOrder.id}\`\n`;
    message += `🕒 ${dateStr} • ${timeStr}\n\n`;
    message += `━━━━━━━━━━━━━━━━━━\n`;
    message += `👤 *Клиент*\n`;
    message += `${testOrder.address.name}\n`;
    message += `📞 ${testOrder.address.phone}\n`;
    message += `✉️ ${testOrder.address.email}\n\n`;
    message += `📍 *Мекенжай*\n`;
    message += `${testOrder.address.street}\n`;
    message += `${testOrder.address.city}, ${testOrder.address.zip}\n\n`;
    message += `━━━━━━━━━━━━━━━━━━\n`;
    message += `📦 *Тапсырыс*\n`;
    
    testOrder.orderItems.forEach((item) => {
      message += `• ${item.product.name} ×${item.quantity} = ${(item.price * item.quantity).toLocaleString()} ₸\n`;
    });
    
    message += `\n━━━━━━━━━━━━━━━━━━\n`;
    message += `💬 *Пікір:*\n${testOrder.comment}\n\n`;
    message += `━━━━━━━━━━━━━━━━━━\n`;
    message += `💳 *Төлем:* Қолма-қол\n`;
    message += `💰 *Жалпы:* ${testOrder.total.toLocaleString()} ₸`;

    // Inline кнопкалар
    const keyboard = {
      inline_keyboard: [
        [
          { text: '✅ Қабылдау', callback_data: `accept_${testOrder.id}` },
          { text: '❌ Қабылдамау', callback_data: `reject_${testOrder.id}` }
        ],
        [
          { text: '🚗 Жолда', callback_data: `shipped_${testOrder.id}` },
          { text: '📦 Жеткізілді', callback_data: `delivered_${testOrder.id}` }
        ]
      ]
    };

    // Отправка сообщения
    const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'Markdown',
        reply_markup: keyboard
      })
    });

    const data = await response.json();
    
    if (data.ok) {
      return NextResponse.json({
        success: true,
        message: 'Telegram notification sent successfully',
        telegram_response: data.result
      });
    } else {
      return NextResponse.json({
        success: false,
        error: data.description,
        telegram_response: data
      }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}

export async function POST(request) {
  return GET(request);
}
