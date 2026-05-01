// Telegram Bot API
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

export async function sendOrderNotification(order) {
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
        console.warn('⚠️ Telegram bot credentials not configured');
        return;
    }

    try {
        const orderItems = order.orderItems || [];
        const address = order.address || {};
        
        // Форматирование даты
        const orderDate = new Date(order.createdAt);
        const dateStr = orderDate.toLocaleDateString('kk-KZ', { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric' 
        });
        const timeStr = orderDate.toLocaleTimeString('kk-KZ', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        // Өнімдер саны
        const totalItems = orderItems.reduce((sum, item) => sum + item.quantity, 0);
        
        // Форматирование сообщения
        let message = `🛒 *ЖАҢА ТАПСЫРЫС*\n\n`;
        message += `📋 ID: \`${order.id}\`\n`;
        message += `🕒 ${dateStr} • ${timeStr}\n\n`;
        message += `━━━━━━━━━━━━━━━━━━\n`;
        message += `👤 *Клиент*\n`;
        message += `${address.name || 'Белгісіз'}\n`;
        message += `📞 ${address.phone || 'Жоқ'}\n`;
        message += `✉️ ${address.email || 'Жоқ'}\n\n`;
        message += `📍 *Мекенжай*\n`;
        message += `${address.street || ''}\n`;
        message += `${address.city || ''}, ${address.zip || ''}\n\n`;
        message += `━━━━━━━━━━━━━━━━━━\n`;
        message += `📦 *Тапсырыс*\n`;
        
        orderItems.forEach((item) => {
            const product = item.product || {};
            message += `• ${product.name || 'Өнім'} ×${item.quantity} = ${(item.price * item.quantity).toLocaleString()} ₸\n`;
        });
        
        message += `\n━━━━━━━━━━━━━━━━━━\n`;
        
        // Комментарий покупателя
        if (order.comment) {
            message += `💬 *Пікір:*\n${order.comment}\n\n`;
            message += `━━━━━━━━━━━━━━━━━━\n`;
        }
        
        message += `💳 *Төлем:* ${order.paymentMethod === 'COD' ? 'Қолма-қол' : 'Карта'}\n`;
        message += `💰 *Жалпы:* ${order.total.toLocaleString()} ₸`;

        // Inline кнопкалар
        const keyboard = {
            inline_keyboard: [
                [
                    { text: '✅ Қабылдау', callback_data: `accept_${order.id}` },
                    { text: '❌ Қабылдамау', callback_data: `reject_${order.id}` }
                ],
                [
                    { text: '🚗 Жолда', callback_data: `shipped_${order.id}` },
                    { text: '📦 Жеткізілді', callback_data: `delivered_${order.id}` }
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
            console.log('✅ Telegram хабарламасы жіберілді');
            return data.result;
        } else {
            console.error('❌ Telegram қатесі:', data.description);
            return null;
        }
    } catch (error) {
        console.error('❌ Telegram хабарлама қатесі:', error);
        return null;
    }
}

export async function updateOrderStatus(orderId, status, messageId) {
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
        return;
    }

    try {
        let keyboard = { inline_keyboard: [] };
        
        // Статусқа сәйкес кнопкаларды көрсету
        switch(status) {
            case 'PROCESSING':
                // Қабылданды - келесі қадам: Жолда немесе Жеткізілді
                keyboard.inline_keyboard = [
                    [
                        { text: '🚗 Жолда', callback_data: `shipped_${orderId}` },
                        { text: '📦 Жеткізілді', callback_data: `delivered_${orderId}` }
                    ],
                    [
                        { text: '✅ Қабылданды', callback_data: 'current_status' }
                    ]
                ];
                break;
            case 'SHIPPED':
                // Жолда - келесі қадам: Жеткізілді
                keyboard.inline_keyboard = [
                    [
                        { text: '📦 Жеткізілді', callback_data: `delivered_${orderId}` }
                    ],
                    [
                        { text: '🚗 Жолда', callback_data: 'current_status' }
                    ]
                ];
                break;
            case 'DELIVERED':
                // Жеткізілді - соңғы статус
                keyboard.inline_keyboard = [[
                    { text: '📦 Жеткізілді', callback_data: 'current_status' }
                ]];
                break;
            case 'REJECTED':
                // Қабылданбады - соңғы статус
                keyboard.inline_keyboard = [[
                    { text: '❌ Қабылданбады', callback_data: 'current_status' }
                ]];
                break;
            default:
                // ORDER_PLACED - бастапқы кнопкалар
                keyboard.inline_keyboard = [
                    [
                        { text: '✅ Қабылдау', callback_data: `accept_${orderId}` },
                        { text: '❌ Қабылдамау', callback_data: `reject_${orderId}` }
                    ],
                    [
                        { text: '🚗 Жолда', callback_data: `shipped_${orderId}` },
                        { text: '📦 Жеткізілді', callback_data: `delivered_${orderId}` }
                    ]
                ];
        }
        
        // Обновление сообщения с новыми кнопками
        await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/editMessageReplyMarkup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                message_id: messageId,
                reply_markup: keyboard
            })
        });

        console.log(`✅ Telegram хабарламасы жаңартылды: ${status}`);
    } catch (error) {
        console.error('❌ Telegram жаңарту қатесі:', error);
    }
}
