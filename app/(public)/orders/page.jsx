'use client'
import PageTitle from "@/components/PageTitle"
import { useEffect, useState } from "react"
import OrderItem from "@/components/OrderItem"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Trash2, Package } from "lucide-react"
import toast from "react-hot-toast"
import Link from "next/link"

export default function Orders() {
    const { data: session, status } = useSession()
    const router = useRouter()
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [showClearModal, setShowClearModal] = useState(false)

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login')
        }
    }, [status, router])

    useEffect(() => {
        if (session?.user?.id) {
            loadOrders()
        }
    }, [session])

    const loadOrders = async () => {
        if (!session?.user?.id) return

        try {
            setLoading(true)
            const response = await fetch(`/api/orders?userId=${session.user.id}`)
            
            if (response.ok) {
                const data = await response.json()
                setOrders(data.orders || [])
            } else {
                console.error('Ошибка загрузки заказов')
            }
        } catch (error) {
            console.error('Ошибка загрузки заказов:', error)
            toast.error('Тапсырыстарды жүктеу кезінде қате пайда болды')
        } finally {
            setLoading(false)
        }
    }

    const handleClearHistory = async () => {
        if (!session?.user?.id) return

        try {
            const response = await fetch('/api/orders/clear', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: session.user.id
                })
            })

            if (response.ok) {
                setOrders([])
                toast.success('Тапсырыстар тарихы тазартылды')
                setShowClearModal(false)
            } else {
                const data = await response.json()
                toast.error(data.error || 'Қате пайда болды')
            }
        } catch (error) {
            console.error('Ошибка очистки истории:', error)
            toast.error('Тарихты тазарту кезінде қате пайда болды')
        }
    }

    if (status === 'loading' || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
            </div>
        )
    }

    if (!session) {
        return null
    }

    return (
        <div className="min-h-[70vh] mx-6">
            {orders.length > 0 ? (
                <div className="my-20 max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <PageTitle 
                            heading="Менің тапсырыстарым" 
                            text={`Барлығы ${orders.length} тапсырыс`} 
                            linkText={'Басты бетке оралу'} 
                        />
                        <button
                            onClick={() => setShowClearModal(true)}
                            className="flex items-center gap-2 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-full transition duration-200 hover:scale-105"
                        >
                            <Trash2 size={18} />
                            Тарихты тазарту
                        </button>
                    </div>

                    <table className="w-full max-w-5xl text-slate-500 table-auto border-separate border-spacing-y-12 border-spacing-x-4">
                        <thead>
                            <tr className="max-sm:text-sm text-slate-600 max-md:hidden">
                                <th className="text-left">Өнім</th>
                                <th className="text-center">Жалпы баға</th>
                                <th className="text-left">Мекенжай</th>
                                <th className="text-left">Күйі</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <OrderItem order={order} key={order.id} />
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="min-h-[80vh] mx-6 flex flex-col items-center justify-center text-slate-400">
                    <Package size={80} className="mb-6 opacity-50" />
                    <h1 className="text-2xl sm:text-4xl font-semibold mb-4">Тапсырыстар жоқ</h1>
                    <p className="text-slate-500 mb-8">Сіз әлі ешқандай тапсырыс жасамадыңыз</p>
                    <Link
                        href="/shop"
                        className="px-8 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-full transition duration-200 hover:scale-105"
                    >
                        Сатып алуды бастау
                    </Link>
                </div>
            )}

            {/* Модальное окно подтверждения */}
            {showClearModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
                        <div className="flex items-center justify-center mb-6">
                            <div className="bg-red-100 p-4 rounded-full">
                                <Trash2 size={32} className="text-red-600" />
                            </div>
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800 text-center mb-4">
                            Тарихты тазарту?
                        </h3>
                        <p className="text-slate-600 text-center mb-8">
                            Барлық тапсырыстар тарихы біржола жойылады. Бұл әрекетті қайтару мүмкін емес.
                        </p>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setShowClearModal(false)}
                                className="flex-1 px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-full transition"
                            >
                                Болдырмау
                            </button>
                            <button
                                onClick={handleClearHistory}
                                className="flex-1 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-full transition"
                            >
                                Тазарту
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}