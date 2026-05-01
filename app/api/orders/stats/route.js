import { NextResponse } from 'next/server';

// GET - Получить статистику заказов
export async function GET(request) {
  try {
    console.log('=== СТАТИСТИКА ЗАКАЗОВ ===');

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      // Получаем все заказы
      const orders = await prisma.order.findMany({
        include: {
          orderItems: true
        }
      });

      // Подсчет статистики
      const total = orders.length;
      const pending = orders.filter(o => o.status === 'ORDER_PLACED').length;
      const processing = orders.filter(o => o.status === 'PROCESSING').length;
      const shipped = orders.filter(o => o.status === 'SHIPPED').length;
      const delivered = orders.filter(o => o.status === 'DELIVERED').length;
      const rejected = orders.filter(o => o.status === 'REJECTED').length;
      
      // Общая сумма
      const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total || 0), 0);
      
      // Средний чек
      const averageOrder = total > 0 ? totalRevenue / total : 0;
      
      // Количество товаров
      const totalItems = orders.reduce((sum, order) => {
        return sum + (order.orderItems?.length || 0);
      }, 0);

      console.log(`✅ Статистика: ${total} заказов, ${totalRevenue}₸ выручка`);
      
      return NextResponse.json({
        success: true,
        stats: {
          total,
          pending,
          processing,
          shipped,
          delivered,
          rejected,
          totalRevenue: Math.round(totalRevenue),
          averageOrder: Math.round(averageOrder),
          totalItems
        },
        timestamp: new Date().toISOString()
      });
    } catch (dbError) {
      console.warn('⚠️ БД недоступна, используется временное хранилище');
      console.warn('Ошибка:', dbError.message);
      
      // Fallback: используем временное хранилище
      const { tempOrders } = await import('../route.js');
      
      const total = tempOrders.length;
      const pending = tempOrders.filter(o => o.status === 'ORDER_PLACED').length;
      const processing = tempOrders.filter(o => o.status === 'PROCESSING').length;
      const shipped = tempOrders.filter(o => o.status === 'SHIPPED').length;
      const delivered = tempOrders.filter(o => o.status === 'DELIVERED').length;
      const rejected = tempOrders.filter(o => o.status === 'REJECTED').length;
      
      const totalRevenue = tempOrders.reduce((sum, order) => sum + parseFloat(order.total || 0), 0);
      const averageOrder = total > 0 ? totalRevenue / total : 0;
      
      const totalItems = tempOrders.reduce((sum, order) => {
        return sum + (order.orderItems?.length || 0);
      }, 0);
      
      console.log(`✅ Статистика (временное хранилище): ${total} заказов`);
      
      return NextResponse.json({
        success: true,
        stats: {
          total,
          pending,
          processing,
          shipped,
          delivered,
          rejected,
          totalRevenue: Math.round(totalRevenue),
          averageOrder: Math.round(averageOrder),
          totalItems
        },
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    console.error('❌ Ошибка получения статистики:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Статистиканы алу қатесі: ' + error.message 
      },
      { status: 500 }
    );
  }
}
