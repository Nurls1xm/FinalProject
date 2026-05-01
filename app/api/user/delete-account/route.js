import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, password } = body;

    // Валидация
    if (!userId || !password) {
      return NextResponse.json(
        { error: 'Барлық өрістер міндетті' },
        { status: 400 }
      );
    }

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      // Найти пользователя
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return NextResponse.json(
          { error: 'Пайдаланушы табылмады' },
          { status: 404 }
        );
      }

      // Проверить пароль
      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (!isPasswordValid) {
        return NextResponse.json(
          { error: 'Құпия сөз дұрыс емес' },
          { status: 401 }
        );
      }

      // Удалить связанные данные (каскадное удаление настроено в Prisma)
      // Но на всякий случай удалим вручную
      await prisma.address.deleteMany({
        where: { userId }
      });

      await prisma.order.deleteMany({
        where: { userId }
      });

      // Удалить пользователя
      await prisma.user.delete({
        where: { id: userId }
      });

      return NextResponse.json({ 
        message: 'Аккаунт сәтті жойылды' 
      });
    } catch (dbError) {
      console.warn('БД недоступна:', dbError.message);
      
      return NextResponse.json(
        { error: 'БД қолжетімсіз. Кейінірек қайталап көріңіз' },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Ошибка удаления аккаунта:', error);
    return NextResponse.json(
      { error: 'Аккаунтты жою кезінде қате пайда болды' },
      { status: 500 }
    );
  }
}
