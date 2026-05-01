import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { couponDummyData } from '@/assets/assets';
import prisma from '@/lib/prisma';

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);
        
        if (!session) {
            return NextResponse.json(
                { error: 'Авторизация қажет' },
                { status: 401 }
            );
        }

        const { code } = await request.json();

        if (!code) {
            return NextResponse.json(
                { error: 'Купон коды енгізіңіз' },
                { status: 400 }
            );
        }

        // Купонды іздеу (регистрге тәуелсіз)
        const coupon = couponDummyData.find(
            c => c.code.toUpperCase() === code.toUpperCase()
        );

        if (!coupon) {
            return NextResponse.json(
                { error: 'Купон табылмады' },
                { status: 404 }
            );
        }

        // Мерзімін тексеру
        const expiryDate = new Date(coupon.expiresAt);
        const currentDate = new Date();

        if (expiryDate < currentDate) {
            return NextResponse.json(
                { error: 'Купонның мерзімі өтіп кеткен' },
                { status: 400 }
            );
        }

        // Пайдаланушының купон қолданғанын тексеру
        try {
            const user = await prisma.user.findUnique({
                where: { id: session.user.id },
                select: { usedCoupons: true }
            });

            if (user && user.usedCoupons.includes(coupon.code.toUpperCase())) {
                return NextResponse.json(
                    { error: 'Бұл купонды сіз бұрын қолдандыңыз' },
                    { status: 400 }
                );
            }
        } catch (dbError) {
            console.error('БД қатесі:', dbError);
            // Егер БД қатесі болса, жалғастырамыз (temp users үшін)
        }

        // Купон сәтті табылды
        return NextResponse.json({
            success: true,
            coupon: {
                code: coupon.code,
                description: coupon.description,
                discount: coupon.discount,
                forNewUser: coupon.forNewUser,
                forMember: coupon.forMember
            }
        });

    } catch (error) {
        console.error('Купон тексеру қатесі:', error);
        return NextResponse.json(
            { error: 'Купон тексеру кезінде қате пайда болды' },
            { status: 500 }
        );
    }
}
