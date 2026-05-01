import { NextResponse } from 'next/server';

// Временное хранилище адресов (в памяти)
// TODO: Заменить на реальную БД после настройки
let tempAddresses = [];

// GET - Получить все адреса пользователя
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId обязателен' },
        { status: 400 }
      );
    }

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      const addresses = await prisma.address.findMany({
        where: {
          userId: userId
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      console.log(`✅ Загружено ${addresses.length} адресов из БД для пользователя ${userId}`);
      return NextResponse.json({ addresses });
    } catch (dbError) {
      console.warn('БД недоступна, используется временное хранилище:', dbError.message);
      
      // Fallback: возвращаем адреса из временного хранилища
      const userAddresses = tempAddresses.filter(addr => addr.userId === userId);
      console.log(`✅ Загружено ${userAddresses.length} адресов из временного хранилища для пользователя ${userId}`);
      return NextResponse.json({ addresses: userAddresses });
    }
  } catch (error) {
    console.error('Ошибка получения адресов:', error);
    return NextResponse.json(
      { error: 'Ошибка получения адресов: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Создать новый адрес
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, email, street, city, state, zip, country, phone } = body;

    // Валидация
    if (!userId || !name || !email || !street || !city || !state || !zip || !country || !phone) {
      return NextResponse.json(
        { error: 'Все поля обязательны' },
        { status: 400 }
      );
    }

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      // Проверка существования пользователя (но не блокируем если не найден)
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        console.warn('Пользователь не найден в БД, используем fallback');
        throw new Error('User not in DB, use fallback');
      }

      // Создание адреса
      const address = await prisma.address.create({
        data: {
          userId,
          name,
          email,
          street,
          city,
          state,
          zip,
          country,
          phone
        }
      });

      return NextResponse.json(address, { status: 201 });
    } catch (dbError) {
      console.warn('БД недоступна или пользователь не найден, используется временное хранилище:', dbError.message);
      
      // Fallback: сохраняем в временное хранилище
      const newAddress = {
        id: `temp_addr_${Date.now()}`,
        userId,
        name,
        email,
        street,
        city,
        state,
        zip,
        country,
        phone,
        createdAt: new Date().toISOString()
      };
      
      tempAddresses.push(newAddress);
      return NextResponse.json(newAddress, { status: 201 });
    }
  } catch (error) {
    console.error('Ошибка создания адреса:', error);
    return NextResponse.json(
      { error: 'Ошибка создания адреса: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Удалить адрес
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const addressId = searchParams.get('addressId');

    if (!addressId) {
      return NextResponse.json(
        { error: 'addressId обязателен' },
        { status: 400 }
      );
    }

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      await prisma.address.delete({
        where: {
          id: addressId
        }
      });

      return NextResponse.json({ message: 'Адрес удален' });
    } catch (dbError) {
      console.warn('БД недоступна, используется временное хранилище:', dbError.message);
      
      // Fallback: удаляем из временного хранилища
      tempAddresses = tempAddresses.filter(addr => addr.id !== addressId);
      return NextResponse.json({ message: 'Адрес удален' });
    }
  } catch (error) {
    console.error('Ошибка удаления адреса:', error);
    return NextResponse.json(
      { error: 'Ошибка удаления адреса: ' + error.message },
      { status: 500 }
    );
  }
}

// Экспорт для использования в других API
export { tempAddresses };
