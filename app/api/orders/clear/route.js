import { NextResponse } from 'next/server';

export async function DELETE(request) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'userId міндетті' },
        { status: 400 }
      );
    }

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;

      // Удаление всех заказов пользователя
      const deletedOrders = await prisma.order.deleteMany({
        where: {
          userId: userId
        }
      });

      return NextResponse.json(
        {
          message: 'Тапсырыстар тарихы тазартылды',
          deletedCount: deletedOrders.count
        },
        { status: 200 }
      );
    } catch (dbError) {
      console.warn('БД недоступна, используется временное хранилище:', dbError.message);
      
      // Fallback: временное хранилище
      // Импортируем tempOrders из основного API
      const { tempOrders } = await import('../route.js');
      const initialLength = tempOrders.length;
      
      // Фильтруем заказы
      const filteredOrders = tempOrders.filter(order => order.userId !== userId);
      
      // Очищаем массив и добавляем отфильтрованные заказы
      tempOrders.length = 0;
      tempOrders.push(...filteredOrders);
      
      const deletedCount = initialLength - tempOrders.length;

      return NextResponse.json(
        {
          message: 'Тапсырыстар тарихы тазартылды (уақытша сақтау)',
          deletedCount: deletedCount
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('Ошибка очистки истории заказов:', error);
    return NextResponse.json(
      { error: 'Тарихты тазарту кезінде қате пайда болды: ' + error.message },
      { status: 500 }
    );
  }
}
