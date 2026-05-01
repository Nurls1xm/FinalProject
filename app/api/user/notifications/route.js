import { NextResponse } from 'next/server';

// Временное хранилище настроек уведомлений
let tempNotificationSettings = {};

// GET - Получить настройки уведомлений
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId міндетті' },
        { status: 400 }
      );
    }

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          emailNotifications: true
        }
      });

      if (!user) {
        return NextResponse.json(
          { error: 'Пайдаланушы табылмады' },
          { status: 404 }
        );
      }

      return NextResponse.json({ 
        emailNotifications: user.emailNotifications ?? true 
      });
    } catch (dbError) {
      console.warn('БД недоступна, используется временное хранилище:', dbError.message);
      
      // Fallback
      const settings = tempNotificationSettings[userId] || { emailNotifications: true };
      return NextResponse.json(settings);
    }
  } catch (error) {
    console.error('Ошибка получения настроек:', error);
    return NextResponse.json(
      { error: 'Баптауларды алу кезінде қате пайда болды' },
      { status: 500 }
    );
  }
}

// POST - Обновить настройки уведомлений
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, emailNotifications } = body;

    if (!userId || emailNotifications === undefined) {
      return NextResponse.json(
        { error: 'Барлық өрістер міндетті' },
        { status: 400 }
      );
    }

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      const user = await prisma.user.update({
        where: { id: userId },
        data: { emailNotifications }
      });

      return NextResponse.json({ 
        message: 'Баптаулар сәтті жаңартылды',
        emailNotifications: user.emailNotifications
      });
    } catch (dbError) {
      console.warn('БД недоступна, используется временное хранилище:', dbError.message);
      
      // Fallback
      tempNotificationSettings[userId] = { emailNotifications };
      
      return NextResponse.json({ 
        message: 'Баптаулар сәтті жаңартылды',
        emailNotifications
      });
    }
  } catch (error) {
    console.error('Ошибка обновления настроек:', error);
    return NextResponse.json(
      { error: 'Баптауларды жаңарту кезінде қате пайда болды' },
      { status: 500 }
    );
  }
}
