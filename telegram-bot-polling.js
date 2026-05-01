#!/usr/bin/env node

/**
 * Telegram Bot с Long Polling (без webhook)
 * Работает локально, не требует публичного URL
 */

const https = require('https');

const BOT_TOKEN = '8517664501:AAFen39sIvVy2xPYgEEUPCEkvH1o_Drr7Jg';
const CHAT_ID = '1046597510';
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

let offset = 0;

// Отправка сообщения
function sendMessage(chatId, text, replyMarkup = null) {
    console.log('📨 sendMessage вызван:');
    console.log('  - chatId:', chatId);
    console.log('  - text length:', text ? text.length : 0);
    console.log('  - text type:', typeof text);
    
    // Проверка что text не пустой
    if (!text || text.trim().length === 0) {
        console.error('❌ КРИТИЧЕСКАЯ ОШИБКА: попытка отправить пустое сообщение!');
        return;
    }
    
    // Создаем объект для отправки
    const payload = {
        chat_id: chatId,
        text: text,
        parse_mode: 'Markdown'
    };
    
    if (replyMarkup) {
        payload.reply_markup = replyMarkup;
    }
    
    const data = JSON.stringify(payload);

    console.log('📦 JSON data length:', data.length);

    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data)
        }
    };

    const req = https.request(`${API_URL}/sendMessage`, options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
            if (res.statusCode === 200) {
                console.log('✅ Сообщение отправлено успешно');
            } else {
                console.error('❌ Ошибка отправки (код ' + res.statusCode + '):', body);
            }
        });
    });

    req.on('error', (error) => {
        console.error('❌ Ошибка HTTP запроса:', error);
    });

    req.write(data);
    req.end();
}

// Отправка сообщения БЕЗ Markdown (для избежания ошибок парсинга)
function sendMessagePlain(chatId, text, replyMarkup = null) {
    console.log('📨 sendMessagePlain вызван:');
    console.log('  - chatId:', chatId);
    console.log('  - text length:', text ? text.length : 0);
    
    // Проверка что text не пустой
    if (!text || text.trim().length === 0) {
        console.error('❌ КРИТИЧЕСКАЯ ОШИБКА: попытка отправить пустое сообщение!');
        return;
    }
    
    // Создаем объект для отправки БЕЗ parse_mode
    const payload = {
        chat_id: chatId,
        text: text
    };
    
    if (replyMarkup) {
        payload.reply_markup = replyMarkup;
    }
    
    const data = JSON.stringify(payload);

    console.log('📦 JSON data length:', data.length);

    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data)
        }
    };

    const req = https.request(`${API_URL}/sendMessage`, options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
            if (res.statusCode === 200) {
                console.log('✅ Сообщение отправлено успешно (plain)');
            } else {
                console.error('❌ Ошибка отправки (код ' + res.statusCode + '):', body);
            }
        });
    });

    req.on('error', (error) => {
        console.error('❌ Ошибка HTTP запроса:', error);
    });

    req.write(data);
    req.end();
}

// Отправка сообщения с HTML форматированием
function sendMessageHTML(chatId, text, replyMarkup = null) {
    console.log('📨 sendMessageHTML вызван:');
    console.log('  - chatId:', chatId);
    console.log('  - text length:', text ? text.length : 0);
    
    // Проверка что text не пустой
    if (!text || text.trim().length === 0) {
        console.error('❌ КРИТИЧЕСКАЯ ОШИБКА: попытка отправить пустое сообщение!');
        return;
    }
    
    // Создаем объект для отправки с HTML parse_mode
    const payload = {
        chat_id: chatId,
        text: text,
        parse_mode: 'HTML'
    };
    
    if (replyMarkup) {
        payload.reply_markup = replyMarkup;
    }
    
    const data = JSON.stringify(payload);

    console.log('📦 JSON data length:', data.length);

    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data)
        }
    };

    const req = https.request(`${API_URL}/sendMessage`, options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
            if (res.statusCode === 200) {
                console.log('✅ Сообщение отправлено успешно (HTML)');
            } else {
                console.error('❌ Ошибка отправки (код ' + res.statusCode + '):', body);
            }
        });
    });

    req.on('error', (error) => {
        console.error('❌ Ошибка HTTP запроса:', error);
    });

    req.write(data);
    req.end();
}

// Ответ на callback query
function answerCallbackQuery(callbackQueryId, text) {
    const data = JSON.stringify({
        callback_query_id: callbackQueryId,
        text: text,
        show_alert: false
    });

    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': data.length
        }
    };

    const req = https.request(`${API_URL}/answerCallbackQuery`, options);
    req.on('error', (error) => console.error('❌ Ошибка:', error));
    req.write(data);
    req.end();
}

// Обновление статуса заказа
async function updateOrderStatus(orderId, status) {
    return new Promise((resolve, reject) => {
        const http = require('http');
        const data = JSON.stringify({
            orderId: orderId,
            status: status
        });

        const options = {
            hostname: 'localhost',
            port: 3000,
            path: '/api/orders',
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                if (res.statusCode === 200) {
                    console.log(`✅ Заказ ${orderId} обновлён: ${status}`);
                    resolve(JSON.parse(body));
                } else {
                    console.error('❌ Ошибка обновления заказа:', body);
                    reject(new Error(body));
                }
            });
        });

        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

// Обработка данных о здоровье контейнеров
function processHealthData(body, chatId) {
    console.log('📥 Получен полный ответ от API, длина:', body.length);
    
    try {
        const data = JSON.parse(body);
        console.log('✅ JSON распарсен успешно');
        console.log('📊 Данные:', {
            success: data.success,
            total: data.total,
            running: data.running,
            stopped: data.stopped,
            containersCount: data.containers?.length
        });
        
        if (!data.success) {
            console.error('❌ API вернул success=false');
            sendMessage(chatId, '❌ Қате: API қатесі');
            return;
        }
        
        if (!data.containers || data.containers.length === 0) {
            console.log('⚠️ Контейнеры не найдены');
            sendMessage(chatId, '⚠️ GoCart контейнерлері табылмады');
            return;
        }
        
        // Группировка по статусу
        const runningContainers = data.containers.filter(c => c.isRunning);
        const stoppedContainers = data.containers.filter(c => !c.isRunning);
        
        console.log('📈 Работающих:', runningContainers.length, 'Остановленных:', stoppedContainers.length);
        
        // Построение сообщения в новом формате с HTML
        let statusText = '🏥 <b>CONTAINERS STATUS</b>\n\n';
        
        // Работающие контейнеры
        runningContainers.forEach(c => {
            const healthIcon = c.health === 'healthy' ? ' 💚' : 
                             c.health === 'unhealthy' ? ' ❤️' : 
                             c.health === 'starting' ? ' 💛' : '';
            statusText += `🟢 ${c.name}${healthIcon}\n`;
        });
        
        // Остановленные контейнеры
        if (stoppedContainers.length > 0) {
            stoppedContainers.forEach(c => {
                statusText += `🔴 ${c.name}\n`;
            });
        }
        
        statusText += `\n━━━━━━━━━━━━━━━\n`;
        statusText += `📊 <b>SUMMARY</b>\n\n`;
        statusText += `🟢 Active: ${data.running}\n`;
        statusText += `🔴 Stopped: ${data.stopped}\n\n`;
        
        // Форматирование даты
        const now = new Date();
        const dateStr = now.toLocaleDateString('ru-RU', { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric' 
        });
        const timeStr = now.toLocaleTimeString('ru-RU', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        statusText += `🕐 <i>${dateStr} • ${timeStr}</i>`;
        
        console.log('📤 Готово к отправке, длина сообщения:', statusText.length);
        
        // Проверка что сообщение не пустое
        if (!statusText || statusText.trim().length === 0) {
            console.error('❌ КРИТИЧЕСКАЯ ОШИБКА: statusText пустой!');
            sendMessage(chatId, '❌ Қате: хабарлама бос');
            return;
        }
        
        // Отправляем с HTML форматированием
        sendMessageHTML(chatId, statusText);
        console.log('✅ sendMessageHTML вызван с текстом длиной:', statusText.length);
    } catch (error) {
        console.error('❌ Ошибка парсинга JSON:', error.message);
        console.error('📄 Body (первые 300 символов):', body.substring(0, 300));
        sendMessage(chatId, '❌ Деректерді өңдеу қатесі: ' + error.message);
    }
}

// Обработка обновлений
function handleUpdate(update) {
    // Обработка сообщений
    if (update.message) {
        const message = update.message;
        const chatId = message.chat.id;
        const text = message.text;

        console.log(`💬 Сообщение от ${message.from.first_name}: ${text}`);

        if (text === '/start' || text === '/help' || text === 'ℹ️ Help') {
            const helpText = `🤖 <b>GoCart Bot</b>\n\n` +
                `📦 <b>Командалар:</b>\n` +
                `🏥 Health - Контейнерлердің жағдайы\n` +
                `📊 Status - Тапсырыстар статистикасы\n` +
                `ℹ️ Help - Анықтама\n\n` +
                `━━━━━━━━━━━━━━━━━━\n\n` +
                `✅ Бот жұмыс істейді (polling режимі)\n` +
                `✅ Тапсырыстар туралы хабарландырулар\n` +
                `✅ Басқару батырмалары жұмыс істейді!\n\n` +
                `🛒 GoCart E-commerce Platform`;
            
            // Кастомная клавиатура с кнопками
            const keyboard = {
                keyboard: [
                    [
                        { text: '🏥 Health' },
                        { text: '📊 Status' }
                    ],
                    [
                        { text: 'ℹ️ Help' }
                    ]
                ],
                resize_keyboard: true,
                persistent: true
            };
            
            sendMessageHTML(chatId, helpText, keyboard);
        } else if (text === '/health' || text === '🏥 Health') {
            sendMessage(chatId, '🔄 Контейнерлердің жағдайын тексеру...');
            
            // Запрос к API
            const http = require('http');
            
            console.log('🔍 Отправка запроса к API health...');
            
            const req = http.get({
                hostname: 'localhost',
                port: 3000,
                path: '/api/health/containers',
                timeout: 10000
            }, (res) => {
                console.log('✅ Получен ответ от API, статус:', res.statusCode);
                console.log('📋 Content-Type:', res.headers['content-type']);
                
                let body = '';
                res.on('data', (chunk) => {
                    body += chunk;
                });
                res.on('end', () => {
                    console.log('📦 Получено данных:', body.length, 'байт');
                    
                    // Проверяем что получили JSON, а не HTML
                    if (res.headers['content-type']?.includes('application/json')) {
                        processHealthData(body, chatId);
                    } else {
                        console.error('❌ Получен не JSON ответ:', body.substring(0, 200));
                        sendMessage(chatId, '❌ API қатесі: JSON емес жауап алынды');
                    }
                });
            });
            
            req.on('error', (error) => {
                console.error('❌ Ошибка запроса к API:', error.message);
                console.error('❌ Код ошибки:', error.code);
                sendMessage(chatId, `❌ API қатесі: ${error.message}`);
            });
            
            req.on('timeout', () => {
                console.error('❌ Timeout при запросе к API');
                req.destroy();
                sendMessage(chatId, '❌ Уақыт бітті. Сервер жауап бермеді.');
            });
        } else if (text === '/status' || text === '📊 Status') {
            sendMessage(chatId, '🔄 Тапсырыстар статистикасын жүктеу...');
            
            // Запрос к API статистики заказов
            const http = require('http');
            
            console.log('🔍 Отправка запроса к API stats...');
            
            const req = http.get({
                hostname: 'localhost',
                port: 3000,
                path: '/api/orders/stats',
                timeout: 10000
            }, (res) => {
                console.log('✅ Получен ответ от API stats, статус:', res.statusCode);
                
                let body = '';
                res.on('data', (chunk) => {
                    body += chunk;
                });
                res.on('end', () => {
                    console.log('📦 Получено данных:', body.length, 'байт');
                    
                    try {
                        const data = JSON.parse(body);
                        
                        if (!data.success) {
                            sendMessage(chatId, '❌ Қате: статистика алу мүмкін болмады');
                            return;
                        }
                        
                        const stats = data.stats;
                        
                        // Форматирование статистики
                        let statsText = '📊 <b>ТАПСЫРЫСТАР СТАТИСТИКАСЫ</b>\n\n';
                        
                        statsText += `📦 <b>Барлығы:</b> ${stats.total} тапсырыс\n\n`;
                        
                        statsText += `🟡 Күтуде: ${stats.pending}\n`;
                        statsText += `🔵 Өңделуде: ${stats.processing}\n`;
                        statsText += `🚗 Жолда: ${stats.shipped}\n`;
                        statsText += `✅ Жеткізілді: ${stats.delivered}\n`;
                        statsText += `❌ Қабылданбады: ${stats.rejected}\n\n`;
                        
                        statsText += `━━━━━━━━━━━━━━━\n`;
                        statsText += `💰 <b>ҚАРЖЫ</b>\n\n`;
                        statsText += `💵 Жалпы сома: ${stats.totalRevenue.toLocaleString('ru-RU')} ₸\n`;
                        statsText += `📈 Орташа чек: ${stats.averageOrder.toLocaleString('ru-RU')} ₸\n`;
                        statsText += `🛍️ Жалпы өнімдер: ${stats.totalItems}\n\n`;
                        
                        // Форматирование даты
                        const now = new Date();
                        const dateStr = now.toLocaleDateString('ru-RU', { 
                            day: '2-digit', 
                            month: '2-digit', 
                            year: 'numeric' 
                        });
                        const timeStr = now.toLocaleTimeString('ru-RU', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                        });
                        statsText += `🕐 <i>${dateStr} • ${timeStr}</i>`;
                        
                        sendMessageHTML(chatId, statsText);
                    } catch (error) {
                        console.error('❌ Ошибка парсинга статистики:', error);
                        sendMessage(chatId, '❌ Деректерді өңдеу қатесі');
                    }
                });
            });
            
            req.on('error', (error) => {
                console.error('❌ Ошибка запроса статистики:', error.message);
                sendMessage(chatId, `❌ API қатесі: ${error.message}`);
            });
            
            req.on('timeout', () => {
                console.error('❌ Timeout при запросе статистики');
                req.destroy();
                sendMessage(chatId, '❌ Уақыт бітті. Сервер жауап бермеді.');
            });
        }
    }

    // Обработка callback query (кнопки)
    if (update.callback_query) {
        const callbackQuery = update.callback_query;
        const data = callbackQuery.data;
        const chatId = callbackQuery.message.chat.id;

        console.log(`🔘 Кнопка нажата: ${data}`);

        const [action, orderId] = data.split('_');

        let status = null;
        let responseText = '';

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
        }

        if (status) {
            // Обновить статус заказа
            updateOrderStatus(orderId, status)
                .then(() => {
                    answerCallbackQuery(callbackQuery.id, responseText);
                    sendMessage(chatId, `${responseText}\n\nЗаказ: \`${orderId}\``);
                })
                .catch((error) => {
                    console.error('❌ Ошибка:', error);
                    answerCallbackQuery(callbackQuery.id, '❌ Ошибка обновления');
                });
        }
    }
}

// Получение обновлений (long polling)
function getUpdates() {
    const url = `${API_URL}/getUpdates?offset=${offset}&timeout=30`;
    
    https.get(url, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
            try {
                const data = JSON.parse(body);
                
                if (data.ok && data.result.length > 0) {
                    data.result.forEach(update => {
                        handleUpdate(update);
                        offset = update.update_id + 1;
                    });
                }
            } catch (error) {
                console.error('❌ Ошибка парсинга:', error);
            }
            
            // Следующий запрос
            setTimeout(getUpdates, 100);
        });
    }).on('error', (error) => {
        console.error('❌ Ошибка запроса:', error);
        setTimeout(getUpdates, 5000);
    });
}

// Запуск бота
console.log('🤖 GoCart Telegram Bot запущен (polling mode)');
console.log('✅ Кнопки управления заказами работают!');
console.log('📱 Отправьте /start боту для проверки');
console.log('');
console.log('Для остановки нажмите Ctrl+C');
console.log('');

// Отправить уведомление о запуске
sendMessage(CHAT_ID, '🤖 *GoCart Bot запущен!*\n\n✅ Режим: Long Polling\n✅ Кнопки работают\n\nОтправьте /help для списка команд');

// Начать получение обновлений
getUpdates();
