import { PlusIcon, SquarePenIcon, XIcon } from 'lucide-react';
import React, { useState } from 'react'
import AddressModal from './AddressModal';
import OrderSuccessModal from './OrderSuccessModal';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

const OrderSummary = ({ totalPrice, items }) => {

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₸';

    const router = useRouter();
    const { data: session } = useSession();

    const addressList = useSelector(state => state.address.list);

    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [couponCodeInput, setCouponCodeInput] = useState('');
    const [coupon, setCoupon] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);
    
    // Card payment fields
    const [cardNumber, setCardNumber] = useState('');
    const [cardExpiry, setCardExpiry] = useState('');
    const [cardCVV, setCardCVV] = useState('');
    const [cardError, setCardError] = useState('');
    const [comment, setComment] = useState(''); // Комментарий покупателя

    const handleCouponCode = async (event) => {
        event.preventDefault();
        
        if (!couponCodeInput.trim()) {
            throw new Error('Купон коды енгізіңіз');
        }
        
        try {
            const response = await fetch('/api/coupons/validate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ code: couponCodeInput })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Купон тексеру қатесі');
            }
            
            // Купон сәтті қолданылды
            setCoupon(data.coupon);
            setCouponCodeInput('');
            
            return Promise.resolve();
        } catch (error) {
            console.error('Купон қатесі:', error);
            throw error;
        }
    }
    
    // Card number formatting and validation
    const handleCardNumberChange = (e) => {
        const value = e.target.value.replace(/\D/g, ''); // Тек сандар
        if (value.length <= 16) {
            // Форматтау: 4 санды топтар
            const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
            setCardNumber(formatted);
            setCardError('');
        }
    };
    
    // Card expiry formatting and validation
    const handleCardExpiryChange = (e) => {
        const value = e.target.value.replace(/\D/g, ''); // Тек сандар
        if (value.length <= 4) {
            // Форматтау: MM/YY
            let formatted = value;
            if (value.length >= 2) {
                formatted = value.slice(0, 2) + '/' + value.slice(2);
            }
            setCardExpiry(formatted);
            setCardError('');
            
            // Мерзімді тексеру
            if (value.length === 4) {
                const month = parseInt(value.slice(0, 2));
                const year = parseInt('20' + value.slice(2, 4));
                const currentDate = new Date();
                const currentYear = currentDate.getFullYear();
                const currentMonth = currentDate.getMonth() + 1;
                
                if (month < 1 || month > 12) {
                    setCardError('Айды дұрыс енгізіңіз (01-12)');
                } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
                    setCardError('Картаның мерзімі өтіп кеткен');
                }
            }
        }
    };
    
    // CVV validation
    const handleCardCVVChange = (e) => {
        const value = e.target.value.replace(/\D/g, ''); // Тек сандар
        if (value.length <= 3) {
            setCardCVV(value);
            setCardError('');
        }
    };
    
    // Validate card fields before order
    const validateCardFields = () => {
        if (paymentMethod === 'STRIPE') {
            if (!cardNumber || cardNumber.replace(/\s/g, '').length !== 16) {
                setCardError('Карта нөмірін толық енгізіңіз (16 сан)');
                return false;
            }
            if (!cardExpiry || cardExpiry.length !== 5) {
                setCardError('Картаның мерзімін енгізіңіз (АА/ЖЖ)');
                return false;
            }
            if (!cardCVV || cardCVV.length !== 3) {
                setCardError('CVV кодын енгізіңіз (3 сан)');
                return false;
            }
            
            // Мерзімді қайта тексеру
            const [month, year] = cardExpiry.split('/');
            const fullYear = parseInt('20' + year);
            const currentDate = new Date();
            const currentYear = currentDate.getFullYear();
            const currentMonth = currentDate.getMonth() + 1;
            
            if (fullYear < currentYear || (fullYear === currentYear && parseInt(month) < currentMonth)) {
                setCardError('Картаның мерзімі өтіп кеткен');
                return false;
            }
        }
        return true;
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        
        if (!selectedAddress) {
            toast.error('Мекенжайды таңдаңыз');
            return;
        }
        
        // Карта деректерін тексеру
        if (!validateCardFields()) {
            toast.error(cardError);
            return;
        }

        // Проверка авторизации
        if (!session) {
            toast.error('Кіру керек');
            router.push('/login');
            return;
        }
        
        setIsProcessing(true);
        
        try {
            const userId = session.user.id;
            // Предполагаем, что все товары из одного магазина (первый товар)
            const storeId = items[0]?.storeId || 'store_example123';
            
            // Подготовка данных заказа
            const orderData = {
                userId,
                storeId,
                addressId: selectedAddress.id,
                paymentMethod: paymentMethod,
                total: coupon ? (totalPrice - (coupon.discount / 100 * totalPrice)) : totalPrice,
                coupon: coupon || null,
                comment: comment.trim() || null, // Добавляем комментарий
                items: items.map(item => ({
                    productId: item.id,
                    quantity: item.quantity,
                    price: item.price,
                    // Добавляем полную информацию о продукте для fallback
                    product: {
                        id: item.id,
                        name: item.name,
                        images: item.images || [item.image]
                    }
                }))
            };
            
            console.log('=== ТАПСЫРЫС ЖАСАУ ===');
            console.log('userId:', userId);
            console.log('storeId:', storeId);
            console.log('addressId:', selectedAddress.id);
            console.log('items массиві:', items);
            console.log('items.length:', items.length);
            items.forEach((item, index) => {
                console.log(`Item ${index}:`, {
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity
                });
            });
            console.log('Отправка заказа:', orderData);
            
            // Отправка заказа в API
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });
            
            console.log('Ответ сервера:', response.status, response.statusText);
            
            if (!response.ok) {
                const contentType = response.headers.get("content-type");
                let errorMessage = 'Ошибка создания заказа';
                
                if (contentType && contentType.indexOf("application/json") !== -1) {
                    const error = await response.json();
                    errorMessage = error.error || errorMessage;
                } else {
                    const text = await response.text();
                    console.error('Ответ не является JSON:', text);
                }
                
                throw new Error(errorMessage);
            }
            
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const order = await response.json();
                console.log('✅ Заказ создан:', order);
            } else {
                const text = await response.text();
                console.warn('⚠️ Ответ не является JSON:', text);
            }
            
            setIsProcessing(false);
            setOrderSuccess(true);
            
            console.log('✅ Тапсырыс сәтті орындалды, 2 секундтан кейін профильге өтеміз');
            
            // Show success animation then redirect
            setTimeout(() => {
                console.log('Профильге бағыттау...');
                // Перезагрузить страницу профиля чтобы обновить заказы
                router.push('/profile');
                router.refresh();
            }, 2000);
            
            return Promise.resolve();
        } catch (error) {
            setIsProcessing(false);
            console.error('Ошибка:', error);
            throw error;
        }
    }

    return (
        <>
            {/* Order Success Modal - Full Screen Overlay */}
            <OrderSuccessModal isProcessing={isProcessing} orderSuccess={orderSuccess} />
            
            <div className='relative w-full max-w-lg lg:max-w-[340px] bg-slate-50/30 border border-slate-200 text-slate-500 text-sm rounded-xl p-7'>
            <h2 className='text-xl font-medium text-slate-600'>Төлем қорытындысы</h2>
            <p className='text-slate-400 text-xs my-4'>Төлем әдісі</p>
            <div className='flex gap-2 items-center'>
                <input type="radio" id="COD" onChange={() => setPaymentMethod('COD')} checked={paymentMethod === 'COD'} className='accent-gray-500' />
                <label htmlFor="COD" className='cursor-pointer'>Қолма-қол ақша</label>
            </div>
            <div className='flex gap-2 items-center mt-1'>
                <input type="radio" id="STRIPE" name='payment' onChange={() => setPaymentMethod('STRIPE')} checked={paymentMethod === 'STRIPE'} className='accent-gray-500' />
                <label htmlFor="STRIPE" className='cursor-pointer'>Картамен төлеу</label>
            </div>
            
            {/* Card Payment Fields */}
            {paymentMethod === 'STRIPE' && (
                <div className='mt-4 space-y-3 p-4 bg-white/50 rounded-lg border border-slate-300'>
                    <div>
                        <label className='text-xs text-slate-500 block mb-1'>Карта нөмірі</label>
                        <input
                            type="text"
                            value={cardNumber}
                            onChange={handleCardNumberChange}
                            placeholder='1234 5678 9012 3456'
                            className='border border-slate-400 p-2 w-full outline-none rounded-lg text-slate-700'
                            maxLength={19}
                        />
                    </div>
                    <div className='grid grid-cols-2 gap-3'>
                        <div>
                            <label className='text-xs text-slate-500 block mb-1'>Мерзімі (АА/ЖЖ)</label>
                            <input
                                type="text"
                                value={cardExpiry}
                                onChange={handleCardExpiryChange}
                                placeholder='12/25'
                                className='border border-slate-400 p-2 w-full outline-none rounded-lg text-slate-700'
                                maxLength={5}
                            />
                        </div>
                        <div>
                            <label className='text-xs text-slate-500 block mb-1'>CVV</label>
                            <input
                                type="text"
                                value={cardCVV}
                                onChange={handleCardCVVChange}
                                placeholder='123'
                                className='border border-slate-400 p-2 w-full outline-none rounded-lg text-slate-700'
                                maxLength={3}
                            />
                        </div>
                    </div>
                    {cardError && (
                        <p className='text-red-500 text-xs mt-2'>{cardError}</p>
                    )}
                </div>
            )}
            <div className='my-4 py-4 border-y border-slate-200 text-slate-400'>
                <p>Мекенжай</p>
                {
                    selectedAddress ? (
                        <div className='flex gap-2 items-center'>
                            <p>{selectedAddress.name}, {selectedAddress.city}, {selectedAddress.state}, {selectedAddress.zip}</p>
                            <SquarePenIcon onClick={() => setSelectedAddress(null)} className='cursor-pointer' size={18} />
                        </div>
                    ) : (
                        <div>
                            {
                                addressList.length > 0 && (
                                    <select className='border border-slate-400 p-2 w-full my-3 outline-none rounded-full' onChange={(e) => setSelectedAddress(addressList[e.target.value])} >
                                        <option value="">Мекенжайды таңдаңыз</option>
                                        {
                                            addressList.map((address, index) => (
                                                <option key={index} value={index}>{address.name}, {address.city}, {address.state}, {address.zip}</option>
                                            ))
                                        }
                                    </select>
                                )
                            }
                            <button className='flex items-center gap-1 text-slate-600 mt-1' onClick={() => setShowAddressModal(true)} >Мекенжай қосу <PlusIcon size={18} /></button>
                        </div>
                    )
                }
            </div>
            
            {/* Комментарий */}
            <div className='mb-4 pb-4 border-b border-slate-200'>
                <label className='text-slate-400 text-xs block mb-2'>Пікір (міндетті емес)</label>
                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder='Тапсырыс туралы қосымша ақпарат...'
                    className='border border-slate-400 p-2 w-full outline-none rounded-lg text-slate-700 text-sm resize-none'
                    rows={3}
                    maxLength={500}
                />
                <p className='text-xs text-slate-400 mt-1 text-right'>{comment.length}/500</p>
            </div>
            <div className='pb-4 border-b border-slate-200'>
                <div className='flex justify-between'>
                    <div className='flex flex-col gap-1 text-slate-400'>
                        <p>Аралық сома:</p>
                        <p>Жеткізу:</p>
                        {coupon && <p>Купон:</p>}
                    </div>
                    <div className='flex flex-col gap-1 font-medium text-right'>
                        <p>{currency}{totalPrice.toLocaleString()}</p>
                        <p>Тегін</p>
                        {coupon && <p>{`-${currency}${(coupon.discount / 100 * totalPrice).toFixed(2)}`}</p>}
                    </div>
                </div>
                {
                    !coupon ? (
                        <form onSubmit={e => toast.promise(handleCouponCode(e), { 
                            loading: 'Купон тексерілуде...', 
                            success: 'Купон сәтті қолданылды!',
                            error: (err) => err.message || 'Купон қатесі'
                        })} className='flex justify-center gap-3 mt-3'>
                            <input onChange={(e) => setCouponCodeInput(e.target.value)} value={couponCodeInput} type="text" placeholder='Купон коды' className='border border-slate-400 p-1.5 rounded-full w-full outline-none px-4' />
                            <button className='bg-slate-600 text-white px-5 rounded-full hover:bg-slate-800 active:scale-95 transition-all'>Қолдану</button>
                        </form>
                    ) : (
                        <div className='w-full flex items-center justify-center gap-2 text-xs mt-2'>
                            <p>Код: <span className='font-semibold ml-1'>{coupon.code.toUpperCase()}</span></p>
                            <p>{coupon.description}</p>
                            <XIcon size={18} onClick={() => setCoupon('')} className='hover:text-red-700 transition cursor-pointer' />
                        </div>
                    )
                }
            </div>
            <div className='flex justify-between py-4'>
                <p>Барлығы:</p>
                <p className='font-medium text-right'>{currency}{coupon ? (totalPrice - (coupon.discount / 100 * totalPrice)).toFixed(2) : totalPrice.toLocaleString()}</p>
            </div>
            <button 
                onClick={e => toast.promise(handlePlaceOrder(e), { 
                    loading: 'Тапсырыс орындалуда...',
                    success: 'Тапсырыс сәтті орындалды!',
                    error: (err) => err.message || 'Тапсырыс орындау кезінде қате пайда болды'
                })} 
                disabled={isProcessing || orderSuccess || !selectedAddress}
                className='w-full bg-slate-700 text-white py-2.5 rounded-full hover:bg-slate-900 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed'
            >
                {isProcessing ? 'Өңделуде...' : 'Тапсырыс беру'}
            </button>

            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} />}

        </div>
        </>
    )
}

export default OrderSummary