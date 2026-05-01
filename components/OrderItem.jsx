'use client'
import Image from "next/image";
import { DotIcon } from "lucide-react";
import { useSelector } from "react-redux";
import Rating from "./Rating";
import { useState } from "react";
import RatingModal from "./RatingModal";

const OrderItem = ({ order }) => {

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₸';
    const [ratingModal, setRatingModal] = useState(null);

    const { ratings } = useSelector(state => state.rating);

    // Проверка наличия данных
    if (!order) return null;
    
    const orderItems = order.orderItems || order.items || [];
    const address = order.address || {};

    return (
        <>
            <tr className="text-sm">
                <td className="text-left">
                    <div className="flex flex-col gap-6">
                        {orderItems.map((item, index) => {
                            const product = item.product || {};
                            const productImage = product.images?.[0] || '/assets/product_img1.png';
                            const productName = product.name || 'Өнім';
                            
                            console.log('OrderItem product:', {
                                productId: item.productId,
                                productName,
                                productImage,
                                product
                            });
                            
                            return (
                            <div key={index} className="flex items-center gap-4">
                                <div className="w-20 aspect-square bg-slate-100 flex items-center justify-center rounded-md">
                                    <Image
                                        className="h-14 w-auto"
                                        src={productImage}
                                        alt="product_img"
                                        width={50}
                                        height={50}
                                    />
                                </div>
                                <div className="flex flex-col justify-center text-sm">
                                    <p className="font-medium text-slate-600 text-base">{productName}</p>
                                    <p>{currency}{item.price} Саны : {item.quantity} </p>
                                    <p className="mb-1">{new Date(order.createdAt).toDateString()}</p>
                                    <div>
                                        {ratings.find(rating => order.id === rating.orderId && product.id === rating.productId)
                                            ? <Rating value={ratings.find(rating => order.id === rating.orderId && product.id === rating.productId).rating} />
                                            : <button onClick={() => setRatingModal({ orderId: order.id, productId: product.id })} className={`text-green-500 hover:bg-green-50 transition ${order.status !== "DELIVERED" && 'hidden'}`}>Баға беру</button>
                                        }
                                    </div>
                                    {ratingModal && <RatingModal ratingModal={ratingModal} setRatingModal={setRatingModal} />}
                                </div>
                            </div>
                            );
                        })}
                    </div>
                </td>

                <td className="text-center max-md:hidden">{currency}{order.total}</td>

                <td className="text-left max-md:hidden">
                    <p>{address.name || 'Аты жоқ'}, {address.street || ''},</p>
                    <p>{address.city || ''}, {address.state || ''} {address.zip || ''}, {address.country || ''},</p>
                    <p>{address.phone || ''}</p>
                    {order.comment && (
                        <div className='mt-2 p-2 bg-slate-50 rounded text-xs'>
                            <p className='text-slate-500 font-medium'>Пікір:</p>
                            <p className='text-slate-600'>{order.comment}</p>
                        </div>
                    )}
                </td>

                <td className="text-left space-y-2 text-sm max-md:hidden">
                    <div
                        className={`flex items-center justify-center gap-1 rounded-full p-1 ${
                            order.status === 'DELIVERED'
                                ? 'text-green-500 bg-green-100'
                                : order.status === 'SHIPPED'
                                ? 'text-blue-500 bg-blue-100'
                                : order.status === 'PROCESSING'
                                ? 'text-yellow-500 bg-yellow-100'
                                : order.status === 'REJECTED'
                                ? 'text-red-500 bg-red-100'
                                : 'text-slate-500 bg-slate-100'
                        }`}
                    >
                        <DotIcon size={10} className="scale-250" />
                        {order.status === 'ORDER_PLACED' ? 'Тапсырыс берілді' :
                         order.status === 'PROCESSING' ? 'Қабылданды' :
                         order.status === 'SHIPPED' ? 'Жолда' :
                         order.status === 'DELIVERED' ? 'Жеткізілді' :
                         order.status === 'REJECTED' ? 'Қабылданбады' : 'Тапсырыс берілді'}
                    </div>
                </td>
            </tr>
            {/* Mobile */}
            <tr className="md:hidden">
                <td colSpan={5}>
                    <p>{address.name || 'Аты жоқ'}, {address.street || ''}</p>
                    <p>{address.city || ''}, {address.state || ''} {address.zip || ''}, {address.country || ''}</p>
                    <p>{address.phone || ''}</p>
                    {order.comment && (
                        <div className='mt-2 p-2 bg-slate-50 rounded text-xs'>
                            <p className='text-slate-500 font-medium'>Пікір:</p>
                            <p className='text-slate-600'>{order.comment}</p>
                        </div>
                    )}
                    <br />
                    <div className="flex items-center">
                        <span className={`text-center mx-auto px-6 py-1.5 rounded ${
                            order.status === 'DELIVERED'
                                ? 'bg-green-100 text-green-700'
                                : order.status === 'SHIPPED'
                                ? 'bg-blue-100 text-blue-700'
                                : order.status === 'PROCESSING'
                                ? 'bg-yellow-100 text-yellow-700'
                                : order.status === 'REJECTED'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-slate-100 text-slate-700'
                        }`}>
                            {order.status === 'ORDER_PLACED' ? 'Тапсырыс берілді' :
                             order.status === 'PROCESSING' ? 'Қабылданды' :
                             order.status === 'SHIPPED' ? 'Жолда' :
                             order.status === 'DELIVERED' ? 'Жеткізілді' :
                             order.status === 'REJECTED' ? 'Қабылданбады' : 'Тапсырыс берілді'}
                        </span>
                    </div>
                </td>
            </tr>
            <tr>
                <td colSpan={4}>
                    <div className="border-b border-slate-300 w-6/7 mx-auto" />
                </td>
            </tr>
        </>
    )
}

export default OrderItem