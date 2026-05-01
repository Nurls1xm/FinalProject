import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { tempUsers } from '../[...nextauth]/route';

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    // Валидация
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Барлық өрістер міндетті' },
        { status: 400 }
      );
    }

    // Проверка email формата
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Email форматы дұрыс емес' },
        { status: 400 }
      );
    }

    // Проверка длины пароля
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Пароль кемінде 6 таңбадан тұруы керек' },
        { status: 400 }
      );
    }

    // Попытка использовать Prisma
    try {
      const prisma = (await import('@/lib/prisma')).default;

      // Проверка существования пользователя
      const existingUser = await prisma.user.findUnique({
        where: { email }
      });

      if (existingUser) {
        return NextResponse.json(
          { error: 'Бұл email тіркелген' },
          { status: 400 }
        );
      }

      // Хеширование пароля
      const hashedPassword = await bcrypt.hash(password, 10);

      // Создание пользователя
      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          image: '/assets/profile_pic1.jpg', // Дефолтное изображение
        }
      });

      return NextResponse.json(
        {
          message: 'Тіркелу сәтті өтті',
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
          }
        },
        { status: 201 }
      );
    } catch (dbError) {
      console.warn('БД недоступна, используется временное хранилище:', dbError.message);
      
      // Fallback: временное хранилище
      const existingUser = tempUsers.find(u => u.email === email);
      
      if (existingUser) {
        return NextResponse.json(
          { error: 'Бұл email тіркелген' },
          { status: 400 }
        );
      }

      // Хеширование пароля
      const hashedPassword = await bcrypt.hash(password, 10);

      // Создание пользователя во временном хранилище
      const newUser = {
        id: `temp_user_${Date.now()}`,
        name,
        email,
        password: hashedPassword,
        image: '/assets/profile_pic1.jpg',
        createdAt: new Date(),
      };

      tempUsers.push(newUser);

      console.log('Пользователь создан во временном хранилище:', { email, id: newUser.id });

      return NextResponse.json(
        {
          message: 'Тіркелу сәтті өтті (уақытша сақтау)',
          user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
          }
        },
        { status: 201 }
      );
    }
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    return NextResponse.json(
      { error: 'Тіркелу кезінде қате пайда болды: ' + error.message },
      { status: 500 }
    );
  }
}
