import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { updateOrderStatus } from '@/lib/telegram';

export async function POST(request) {
    try {
        const body = await request.json();
        console.log('📨 Telegram webhook:', body);

        // Обработка команд (message)
        if (body.message) {
            const message = body.message;
            const chatId = message.chat.id;
            const text = message.text;

            console.log('💬 Сообщение:', text);

            // Команда /health - проверка здоровья контейнеров
            if (text === '/health' || text === '/status') {
                try {
                    // Получить статус контейнеров
                    const healthResponse = await fetch('http://localhost:3000/api/health/containers');
                    const healthData = await healthResponse.json();

                    // Форматировать сообщение
                    let healthMessage = '🏥 *СОСТОЯНИЕ КОНТЕЙНЕРОВ*\n\n';
                    
                    if (healthData.containers && healthData.containers.length > 0) {
                        healthData.containers.forEach(container => {
                            const statusIcon = container.status === 'running' ? '✅' : 
                                             container.status === 'exited' ? '❌' : 
                                             container.status === 'restarting' ? '🔄' : '⚠️';
                            
                            const healthIcon = container.health === 'healthy' ? '💚' : 
                                             container.health === 'unhealthy' ? '❤️' : 
                                             container.health === 'starting' ? '💛' : '';
                            
                            healthMessage += `${statusIcon} *${container.name}*\n`;
                            healthMessage += `   Статус: ${container.status}${healthIcon ? ' ' + healthIcon : ''}\n`;
                            
                            if (container.uptime) {
                                healthMessage += `   Время работы: ${container.uptime}\n`;
                            }
                            
                            healthMessage += '\n';
                        });
                        
                        healthMessage += `━━━━━━━━━━━━━━━━━━\n`;
                        healthMessage += `📊 Всего: ${healthData.total}\n`;
                        healthMessage += `✅ Работают: ${healthData.running}\n`;
                        healthMessage += `❌ Остановлены: ${healthData.stopped}\n`;
                        healthMessage += `\n🕐 ${new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Almaty' })}`;
                    } else {
                        healthMessage += '⚠️ Контейнеры не найдены';
                    }

                    // Отправить сообщение
                    await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            chat_id: chatId,
                            text: healthMessage,
                            parse_mode: 'Markdown'
                        })
                    });

                    console.log('✅ Health статус отправлен в Telegram');
                } catch (error) {
                    console.error('❌ Ошибка получения health статуса:', error);
                    
                    // Отправить сообщение об ошибке
                    await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            chat_id: chatId,
                            text: '❌ Ошибка при получении статуса контейнеров'
                        })
                    });
                }
                
                return NextResponse.json({ ok: true });
            }

            // Команда /help - список команд
            if (text === '/help' || text === '/start') {
                const helpMessage = `
🤖 *GoCart Bot - Команды*

📦 *Управление заказами:*
Автоматические уведомления о новых заказах с кнопками управления

🏥 *Мониторинг:*
/health - Состояние контейнеров
/status - Состояние контейнеров (алиас)

ℹ️ *Информация:*
/help - Список команд
/start - Начать работу

━━━━━━━━━━━━━━━━━━
🛒 GoCart E-commerce Platform
                `;

                await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chat_id: chatId,
                        text: helpMessage,
                        parse_mode: 'Markdown'
                    })
                });

                return NextResponse.json({ ok: true });
            }
        }

        // Callback query өңдеу (кнопка басылғанда)
        if (body.callback_query) {
            const callbackQuery = body.callback_query;
            const data = callbackQuery.data;
            const messageId = callbackQuery.message.message_id;

            console.log('🔘 Кнопка басылды:', data);

            // Тапсырыс ID алу
            const [action, orderId] = data.split('_');

            let status = null;
            let responseText = '';

            // Әрекетке сәйкес статусты анықтау
            switch(action) {
                case 'accept':
                    status = 'PROCESSING';
                    responseText = '✅ Тапсырыс қабылданды!';
                    break;
                case 'reject':
                    status = 'REJECTED';
                    responseText = '❌ Тапсырыс қабылданбады';
                    break;
                case 'shipped':
                    status = 'SHIPPED';
                    responseText = '🚗 Тапсырыс жолда!';
                    break;
                case 'delivered':
                    status = 'DELIVERED';
                    responseText = '📦 Тапсырыс жеткізілді!';
                    break;
                default:
                    console.log('⚠️ Белгісіз әрекет:', action);
                    return NextResponse.json({ ok: true });
            }

            if (status) {
                try {
                    // Тапсырыс статусын жаңарту
                    await prisma.order.update({
                        where: { id: orderId },
                        data: { status: status }
                    });

                    console.log(`✅ Тапсырыс ${orderId} статусы ${status}-ке өзгертілді`);

                    // Telegram хабарламасын жаңарту
                    await updateOrderStatus(orderId, status, messageId);

                    // Callback query жауабы
                    await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/answerCallbackQuery`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            callback_query_id: callbackQuery.id,
                            text: responseText,
                            show_alert: false
                        })
                    });
                } catch (error) {
                    console.error('❌ Тапсырысты жаңарту қатесі:', error);
                }
            }
        }

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('❌ Webhook қатесі:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
