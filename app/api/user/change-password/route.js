import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, currentPassword, newPassword } = body;

    // Валидация
    if (!userId || !currentPassword || !newPassword) {
      return NextResponse.json(
        { error: 'Барлық өрістер міндетті' },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: 'Жаңа құпия сөз кемінде 6 таңбадан тұруы керек' },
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

      // Проверить текущий пароль
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      
      if (!isPasswordValid) {
        return NextResponse.json(
          { error: 'Ағымдағы құпия сөз дұрыс емес' },
          { status: 401 }
        );
      }

      // Хешировать новый пароль
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Обновить пароль
      await prisma.user.update({
        where: { id: userId },
        data: { password: hashedPassword }
      });

      return NextResponse.json({ 
        message: 'Құпия сөз сәтті өзгертілді' 
      });
    } catch (dbError) {
      console.warn('БД недоступна:', dbError.message);
      
      return NextResponse.json(
        { error: 'БД қолжетімсіз. Кейінірек қайталап көріңіз' },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Ошибка изменения пароля:', error);
    return NextResponse.json(
      { error: 'Құпия сөзді өзгерту кезінде қате пайда болды' },
      { status: 500 }
    );
  }
}
