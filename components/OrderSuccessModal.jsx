import React from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';

const OrderSuccessModal = ({ isProcessing, orderSuccess }) => {
    // Не показывать модал если не обрабатывается и не успешно
    if (!isProcessing && !orderSuccess) {
        return null;
    }

    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm'>
            <div className='bg-white rounded-2xl p-12 shadow-2xl flex flex-col items-center justify-center min-w-[320px] animate-modal-appear'>
                {isProcessing && !orderSuccess && (
                    <>
                        <Loader2 size={80} className='text-slate-600 animate-spin' />
                        <p className='text-xl font-semibold text-slate-700 mt-6'>Өңделуде...</p>
                        <p className='text-sm text-slate-400 mt-2'>Тапсырысыңыз жасалуда</p>
                    </>
                )}
                
                {orderSuccess && (
                    <>
                        <div className='animate-checkmark-scale'>
                            <CheckCircle2 size={80} className='text-green-500 animate-checkmark-draw' />
                        </div>
                        <p className='text-xl font-semibold text-green-600 mt-6'>Тапсырыс сәтті орындалды!</p>
                        <p className='text-sm text-slate-400 mt-2'>Профильге бағытталуда...</p>
                    </>
                )}
            </div>
        </div>
    );
};

export default OrderSuccessModal;
