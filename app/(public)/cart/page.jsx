'use client'
import Counter from "@/components/Counter";
import OrderSummary from "@/components/OrderSummary";
import PageTitle from "@/components/PageTitle";
import { deleteItemFromCart } from "@/lib/features/cart/cartSlice";
import { setAddresses, setLoading } from "@/lib/features/address/addressSlice";
import { Trash2Icon } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSession } from "next-auth/react";

export default function Cart() {

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₸';
    const { data: session } = useSession();
    
    const { cartItems } = useSelector(state => state.cart);
    const products = useSelector(state => state.product.list);

    const dispatch = useDispatch();

    const [cartArray, setCartArray] = useState([]);
    const [totalPrice, setTotalPrice] = useState(0);

    // Загрузка адресов из базы данных
    useEffect(() => {
        const loadAddresses = async () => {
            // Егер session жоқ болса, адрестерді жүктемейміз
            if (!session?.user?.id) {
                dispatch(setAddresses([]));
                return;
            }
            
            try {
                dispatch(setLoading(true));
                const userId = session.user.id;
                
                const response = await fetch(`/api/address?userId=${userId}`);
                
                if (!response.ok) {
                    console.error('Ошибка загрузки адресов:', response.status, response.statusText);
                    // Если ошибка, устанавливаем пустой массив
                    dispatch(setAddresses([]));
                    return;
                }
                
                const contentType = response.headers.get("content-type");
                if (contentType && contentType.indexOf("application/json") !== -1) {
                    const data = await response.json();
                    // API { addresses: [...] } форматында қайтарады
                    const addresses = data.addresses || data;
                    // Проверяем, что addresses это массив
                    if (Array.isArray(addresses)) {
                        dispatch(setAddresses(addresses));
                    } else {
                        console.error('Ответ не является массивом:', data);
                        dispatch(setAddresses([]));
                    }
                } else {
                    const text = await response.text();
                    console.error('Ответ не является JSON:', text);
                    dispatch(setAddresses([]));
                }
            } catch (error) {
                console.error('Ошибка загрузки адресов:', error);
                // В случае ошибки устанавливаем пустой массив
                dispatch(setAddresses([]));
            } finally {
                dispatch(setLoading(false));
            }
        };

        loadAddresses();
    }, [dispatch, session]);

    const createCartArray = () => {
        setTotalPrice(0);
        const cartArray = [];
        for (const [key, value] of Object.entries(cartItems)) {
            const product = products.find(product => product.id === key);
            if (product) {
                cartArray.push({
                    ...product,
                    quantity: value,
                });
                setTotalPrice(prev => prev + product.price * value);
            }
        }
        setCartArray(cartArray);
    }

    const handleDeleteItemFromCart = (productId) => {
        dispatch(deleteItemFromCart({ productId }))
    }

    useEffect(() => {
        if (products.length > 0) {
            createCartArray();
        }
    }, [cartItems, products]);

    return cartArray.length > 0 ? (
        <div className="min-h-screen mx-6 text-slate-800">

            <div className="max-w-7xl mx-auto ">
                {/* Title */}
                <PageTitle heading="Менің себетім" text="себеттегі өнімдер" linkText="Тағы қосу" />

                <div className="flex items-start justify-between gap-5 max-lg:flex-col">

                    <table className="w-full max-w-4xl text-slate-600 table-auto">
                        <thead>
                            <tr className="max-sm:text-sm">
                                <th className="text-left">Өнім</th>
                                <th>Саны</th>
                                <th>Жалпы баға</th>
                                <th className="max-md:hidden">Жою</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                cartArray.map((item, index) => (
                                    <tr key={index} className="space-x-2">
                                        <td className="flex gap-3 my-4">
                                            <div className="flex gap-3 items-center justify-center bg-slate-100 size-18 rounded-md">
                                                <Image src={item.images[0]} className="h-14 w-auto" alt="" width={45} height={45} />
                                            </div>
                                            <div>
                                                <p className="max-sm:text-sm">{item.name}</p>
                                                <p className="text-xs text-slate-500">{item.category}</p>
                                                <p>{currency}{item.price}</p>
                                            </div>
                                        </td>
                                        <td className="text-center">
                                            <Counter productId={item.id} />
                                        </td>
                                        <td className="text-center">{currency}{(item.price * item.quantity).toLocaleString()}</td>
                                        <td className="text-center max-md:hidden">
                                            <button onClick={() => handleDeleteItemFromCart(item.id)} className=" text-red-500 hover:bg-red-50 p-2.5 rounded-full active:scale-95 transition-all">
                                                <Trash2Icon size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            }
                        </tbody>
                    </table>
                    <OrderSummary totalPrice={totalPrice} items={cartArray} />
                </div>
            </div>
        </div>
    ) : (
        <div className="min-h-[80vh] mx-6 flex items-center justify-center text-slate-400">
            <h1 className="text-2xl sm:text-4xl font-semibold">Себетіңіз бос</h1>
        </div>
    )
}