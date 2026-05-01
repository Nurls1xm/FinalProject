import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request) {
    try {
        const { userId, name, email } = await request.json();

        console.log('=== UPDATE PROFILE REQUEST ===');
        console.log('userId:', userId);
        console.log('name:', name);
        console.log('email:', email);

        // Валидация
        if (!userId) {
            return NextResponse.json(
                { error: 'Пайдаланушы ID жоқ' },
                { status: 400 }
            );
        }

        if (!name || !email) {
            return NextResponse.json(
                { error: 'Аты және email міндетті' },
                { status: 400 }
            );
        }

        // Проверка существования пользователя
        const existingUser = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!existingUser) {
            return NextResponse.json(
                { error: 'Пайдаланушы табылмады' },
                { status: 404 }
            );
        }

        // Проверка уникальности email (если изменился)
        if (email !== existingUser.email) {
            const emailExists = await prisma.user.findUnique({
                where: { email }
            });

            if (emailExists) {
                return NextResponse.json(
                    { error: 'Бұл email тіркелімде бар' },
                    { status: 400 }
                );
            }
        }

        // Обновление профиля
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                name,
                email
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                emailNotifications: true
            }
        });

        console.log('✅ Профиль обновлен:', updatedUser);

        return NextResponse.json({
            success: true,
            message: 'Профиль сәтті жаңартылды',
            user: updatedUser
        });

    } catch (error) {
        console.error('❌ Ошибка обновления профиля:', error);
        return NextResponse.json(
            { error: 'Профильді жаңарту кезінде қате пайда болды' },
            { status: 500 }
        );
    }
}
