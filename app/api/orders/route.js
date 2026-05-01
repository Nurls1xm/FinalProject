import { NextResponse } from 'next/server';
import { sendOrderNotification } from '@/lib/telegram';

// Временное хранилище заказов (в памяти)
// TODO: Заменить на реальную БД после настройки
let tempOrders = [];

// GET - Получить все заказы пользователя
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const storeId = searchParams.get('storeId');

    console.log('=== ЗАГРУЗКА ЗАКАЗОВ ===');
    console.log('userId:', userId);
    console.log('storeId:', storeId);

    let whereClause = {};
    
    if (userId) {
      whereClause.userId = userId;
    }
    
    if (storeId) {
      whereClause.storeId = storeId;
    }

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      const orders = await prisma.order.findMany({
        where: whereClause,
        include: {
          orderItems: {
            include: {
              product: true
            }
          },
          address: true,
          store: true,
          user: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      console.log(`✅ Загружено ${orders.length} заказов из БД`);
      return NextResponse.json({ orders });
    } catch (dbError) {
      console.warn('⚠️ БД недоступна, используется временное хранилище');
      console.warn('Ошибка:', dbError.message);
      
      // Fallback: возвращаем заказы из временного хранилища
      let filteredOrders = tempOrders;
      
      if (userId) {
        filteredOrders = filteredOrders.filter(order => order.userId === userId);
      }
      
      if (storeId) {
        filteredOrders = filteredOrders.filter(order => order.storeId === storeId);
      }
      
      console.log(`✅ Загружено ${filteredOrders.length} заказов из временного хранилища`);
      return NextResponse.json({ orders: filteredOrders });
    }
  } catch (error) {
    console.error('Ошибка получения заказов:', error);
    return NextResponse.json(
      { error: 'Ошибка получения заказов: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Создать новый заказ
export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      userId, 
      storeId, 
      addressId, 
      paymentMethod, 
      items, 
      total,
      coupon,
      comment // Добавляем комментарий
    } = body;

    console.log('=== СОЗДАНИЕ ЗАКАЗА ===');
    console.log('userId:', userId);
    console.log('storeId:', storeId);
    console.log('addressId:', addressId);
    console.log('items:', items.length);

    // Валидация
    if (!userId || !storeId || !addressId || !paymentMethod || !items || !total) {
      return NextResponse.json(
        { error: 'Все обязательные поля должны быть заполнены' },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Заказ должен содержать хотя бы один товар' },
        { status: 400 }
      );
    }

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      console.log('Проверка пользователя в БД...');
      // Проверка существования пользователя
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        console.warn('❌ Пользователь не найден в БД, используем fallback');
        throw new Error('User not in DB, use fallback');
      }

      console.log('✅ Пользователь найден:', user.email);

      // Проверка существования адреса
      const address = await prisma.address.findUnique({
        where: { id: addressId }
      });

      if (!address) {
        console.warn('❌ Адрес не найден в БД, используем fallback');
        throw new Error('Address not in DB, use fallback');
      }

      console.log('✅ Адрес найден:', address.city);

      // Создание заказа с позициями
      console.log('Создание заказа в БД...');
      console.log('Данные для создания:', {
        userId,
        storeId,
        addressId,
        paymentMethod,
        total,
        comment: comment || null,
        itemsCount: items.length
      });
      
      const order = await prisma.order.create({
        data: {
          userId,
          storeId, // Используем storeId из запроса
          addressId,
          paymentMethod,
          total,
          comment: comment || null, // Сохраняем комментарий
          isPaid: paymentMethod === 'STRIPE', // Если Stripe, считаем оплаченным
          isCouponUsed: !!coupon,
          coupon: coupon || {},
          orderItems: {
            create: items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price
            }))
          }
        },
        include: {
          orderItems: {
            include: {
              product: true
            }
          },
          address: true
        }
      });

      console.log('✅ Заказ создан в БД:', order.id);
      console.log('Заказ содержит товаров:', order.orderItems?.length || 0);
      console.log('Адрес заказа:', order.address?.city || 'не загружен');
      
      // Егер купон қолданылса, оны usedCoupons массивіне қосамыз
      if (coupon && coupon.code) {
        console.log('Купонды usedCoupons массивіне қосу:', coupon.code);
        await prisma.user.update({
          where: { id: userId },
          data: {
            usedCoupons: {
              push: coupon.code.toUpperCase()
            }
          }
        });
        console.log('✅ Купон қолданылды деп белгіленді');
      }
      
      // Telegram-ға хабарлама жіберу
      try {
        console.log('Отправка уведомления в Telegram...');
        console.log('Order data for Telegram:', {
          id: order.id,
          total: order.total,
          itemsCount: order.orderItems?.length,
          hasAddress: !!order.address
        });
        await sendOrderNotification(order);
        console.log('✅ Telegram уведомление отправлено');
      } catch (telegramError) {
        console.error('⚠️ Telegram хабарлама қатесі:', telegramError);
        console.error('Детали ошибки:', telegramError.message);
        console.error('Stack:', telegramError.stack);
        // Қате болса да тапсырыс жасалды, сондықтан жалғастырамыз
      }
      
      return NextResponse.json(order, { status: 201 });
    } catch (dbError) {
      console.warn('⚠️ БД недоступна или данные не найдены, используется временное хранилище');
      console.warn('Ошибка:', dbError.message);
      
      // Fallback: сохраняем в временное хранилище
      // Получаем адрес из временного хранилища адресов
      const { tempAddresses } = await import('../address/route.js');
      const address = tempAddresses.find(a => a.id === addressId) || {
        id: addressId,
        name: 'Аты жоқ',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: 'Қазақстан',
        phone: ''
      };
      
      const newOrder = {
        id: `temp_order_${Date.now()}`,
        userId,
        storeId,
        addressId,
        address: address, // Добавляем полный объект адреса
        paymentMethod,
        total,
        comment: comment || null, // Сохраняем комментарий
        status: 'ORDER_PLACED',
        isPaid: paymentMethod === 'STRIPE',
        isCouponUsed: !!coupon,
        coupon: coupon || {},
        orderItems: items.map(item => ({ // Используем orderItems вместо items
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
          product: item.product || { // Используем переданную информацию о продукте
            id: item.productId,
            name: 'Өнім',
            images: ['/assets/product_img1.png']
          }
        })),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      tempOrders.push(newOrder);
      console.log('✅ Заказ создан во временном хранилище:', newOrder.id);
      console.log('Всего заказов в памяти:', tempOrders.length);
      
      // Telegram-ға хабарлама жіберу (fallback режимінде де)
      try {
        console.log('Отправка уведомления в Telegram (fallback)...');
        await sendOrderNotification(newOrder);
        console.log('✅ Telegram уведомление отправлено');
      } catch (telegramError) {
        console.error('⚠️ Telegram хабарлама қатесі:', telegramError);
        // Қате болса да тапсырыс жасалды, сондықтан жалғастырамыз
      }
      
      return NextResponse.json(newOrder, { status: 201 });
    }
  } catch (error) {
    console.error('❌ Ошибка создания заказа:', error);
    return NextResponse.json(
      { error: 'Ошибка создания заказа: ' + error.message },
      { status: 500 }
    );
  }
}

// PATCH - Обновить статус заказа
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { orderId, status, isPaid } = body;

    if (!orderId) {
      return NextResponse.json(
        { error: 'orderId обязателен' },
        { status: 400 }
      );
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (isPaid !== undefined) updateData.isPaid = isPaid;

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      const order = await prisma.order.update({
        where: { id: orderId },
        data: updateData,
        include: {
          orderItems: {
            include: {
              product: true
            }
          },
          address: true,
          store: true
        }
      });

      return NextResponse.json(order);
    } catch (dbError) {
      console.warn('БД недоступна, используется временное хранилище:', dbError.message);
      
      // Fallback: обновляем в временном хранилище
      const orderIndex = tempOrders.findIndex(o => o.id === orderId);
      
      if (orderIndex === -1) {
        return NextResponse.json(
          { error: 'Заказ не найден' },
          { status: 404 }
        );
      }
      
      tempOrders[orderIndex] = {
        ...tempOrders[orderIndex],
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      
      return NextResponse.json(tempOrders[orderIndex]);
    }
  } catch (error) {
    console.error('Ошибка обновления заказа:', error);
    return NextResponse.json(
      { error: 'Ошибка обновления заказа: ' + error.message },
      { status: 500 }
    );
  }
}

// Экспорт для использования в других API
export { tempOrders };
