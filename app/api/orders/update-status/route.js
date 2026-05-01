import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request) {
    try {
        const { orderId, status } = await request.json();

        if (!orderId || !status) {
            return NextResponse.json(
                { error: 'orderId және status қажет' },
                { status: 400 }
            );
        }

        // Тапсырысты жаңарту
        const order = await prisma.order.update({
            where: { id: orderId },
            data: { status: status }
        });

        console.log(`✅ Тапсырыс ${orderId} статусы ${status}-ке өзгертілді`);

        return NextResponse.json({ 
            success: true, 
            order,
            message: `Статус ${status}-ке өзгертілді` 
        });
    } catch (error) {
        console.error('❌ Статус өзгерту қатесі:', error);
        return NextResponse.json(
            { error: error.message },
            { status: 500 }
        );
    }
}
