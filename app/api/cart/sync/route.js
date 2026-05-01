import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Авторизация требуется' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { cart, total } = body;
    
    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      // Обновить корзину пользователя в БД
      await prisma.user.update({
        where: { id: session.user.id },
        data: {
          cart: {
            items: cart || [],
            total: total || 0,
            updatedAt: new Date().toISOString()
          }
        }
      });
      
      return NextResponse.json({ 
        success: true,
        message: 'Корзина синхронизирована' 
      });
    } catch (dbError) {
      console.warn('БД недоступна:', dbError.message);
      
      // Fallback - сохраняем в localStorage на клиенте
      return NextResponse.json({ 
        success: false,
        fallback: true,
        message: 'Используется локальное хранилище' 
      });
    }
  } catch (error) {
    console.error('Ошибка синхронизации корзины:', error);
    return NextResponse.json(
      { error: 'Ошибка синхронизации' },
      { status: 500 }
    );
  }
}

// GET - Загрузить корзину из БД
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Авторизация требуется' },
        { status: 401 }
      );
    }
    
    try {
      const prisma = (await import('@/lib/prisma')).default;
      
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { cart: true }
      });
      
      if (!user) {
        return NextResponse.json(
          { error: 'Пользователь не найден' },
          { status: 404 }
        );
      }
      
      return NextResponse.json({ 
        cart: user.cart || { items: [], total: 0 }
      });
    } catch (dbError) {
      console.warn('БД недоступна:', dbError.message);
      
      return NextResponse.json({ 
        cart: { items: [], total: 0 },
        fallback: true
      });
    }
  } catch (error) {
    console.error('Ошибка загрузки корзины:', error);
    return NextResponse.json(
      { error: 'Ошибка загрузки корзины' },
      { status: 500 }
    );
  }
}
