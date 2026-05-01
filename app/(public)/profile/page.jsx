'use client'
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Calendar, MapPin, Package, Edit2, Save, X } from "lucide-react"
import Link from "next/link"
import toast from "react-hot-toast"
import PageTitle from "@/components/PageTitle"
import UserAvatar from "@/components/UserAvatar"

export default function Profile() {
    const { data: session, status, update } = useSession()
    const router = useRouter()
    const [isEditing, setIsEditing] = useState(false)
    const [addresses, setAddresses] = useState([])
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [emailNotifications, setEmailNotifications] = useState(true)
    
    // Модальные окна
    const [showPasswordModal, setShowPasswordModal] = useState(false)
    const [showNotificationsModal, setShowNotificationsModal] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    
    // Формы
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })
    const [deleteForm, setDeleteForm] = useState({
        password: ''
    })
    
    const [formData, setFormData] = useState({
        name: '',
        email: ''
    })

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login')
        }
    }, [status, router])

    useEffect(() => {
        if (session?.user) {
            setFormData({
                name: session.user.name || '',
                email: session.user.email || ''
            })
            loadUserData()
        }
    }, [session])

    const loadUserData = async () => {
        if (!session?.user?.id) {
            console.log('⚠️ Session немесе userId жоқ');
            return;
        }

        try {
            setLoading(true)
            
            console.log('=== ЗАГРУЗКА ДАННЫХ ПРОФИЛЯ ===');
            console.log('userId:', session.user.id);
            console.log('email:', session.user.email);
            
            // Загрузка адресов
            const addressRes = await fetch(`/api/address?userId=${session.user.id}`)
            console.log('Адреса response status:', addressRes.status);
            if (addressRes.ok) {
                const addressData = await addressRes.json()
                console.log('Адреса загружены:', addressData);
                const addressArray = addressData.addresses || addressData || [];
                console.log('Адреса массив:', addressArray.length, 'элементов');
                setAddresses(addressArray)
            } else {
                console.error('Ошибка загрузки адресов:', addressRes.status);
                setAddresses([]);
            }

            // Загрузка заказов
            const ordersRes = await fetch(`/api/orders?userId=${session.user.id}`)
            console.log('Заказы response status:', ordersRes.status);
            if (ordersRes.ok) {
                const ordersData = await ordersRes.json()
                console.log('Заказы загружены:', ordersData);
                const ordersArray = ordersData.orders || ordersData || [];
                console.log('Заказы массив:', ordersArray.length, 'элементов');
                setOrders(ordersArray)
            } else {
                console.error('Ошибка загрузки заказов:', ordersRes.status);
                setOrders([]);
            }

            // Загрузка настроек уведомлений
            const notifRes = await fetch(`/api/user/notifications?userId=${session.user.id}`)
            if (notifRes.ok) {
                const notifData = await notifRes.json()
                setEmailNotifications(notifData.emailNotifications)
            }
        } catch (error) {
            console.error('❌ Ошибка загрузки данных:', error)
            setAddresses([]);
            setOrders([]);
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleSave = async () => {
        try {
            const response = await fetch('/api/user/update-profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: session.user.id,
                    name: formData.name,
                    email: formData.email
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Профильді жаңарту сәтсіз аяқталды')
            }

            toast.success('Профиль сәтті жаңартылды!')
            
            // Обновляем сессию через next-auth update
            // Это триггерит jwt callback с trigger="update"
            await update({
                name: formData.name,
                email: formData.email
            })
            
            setIsEditing(false)
            
            // Перезагружаем страницу для полного обновления UI
            setTimeout(() => {
                window.location.reload()
            }, 500)
        } catch (error) {
            toast.error(error.message)
            console.error('Ошибка обновления профиля:', error)
        }
    }

    const handleCancel = () => {
        setFormData({
            name: session.user.name || '',
            email: session.user.email || ''
        })
        setIsEditing(false)
    }

    // Изменение пароля
    const handleChangePassword = async () => {
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            toast.error('Жаңа құпия сөздер сәйкес келмейді')
            return
        }

        if (passwordForm.newPassword.length < 6) {
            toast.error('Құпия сөз кемінде 6 таңбадан тұруы керек')
            return
        }

        try {
            const response = await fetch('/api/user/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: session.user.id,
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error)
            }

            toast.success('Құпия сөз сәтті өзгертілді!')
            setShowPasswordModal(false)
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Изменение настроек уведомлений
    const handleToggleNotifications = async () => {
        try {
            const newValue = !emailNotifications

            const response = await fetch('/api/user/notifications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: session.user.id,
                    emailNotifications: newValue
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error)
            }

            setEmailNotifications(newValue)
            toast.success('Баптаулар сәтті жаңартылды!')
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Удаление аккаунта
    const handleDeleteAccount = async () => {
        if (!deleteForm.password) {
            toast.error('Құпия сөзді енгізіңіз')
            return
        }

        try {
            const response = await fetch('/api/user/delete-account', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: session.user.id,
                    password: deleteForm.password
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error)
            }

            toast.success('Аккаунт сәтті жойылды')
            
            // Выход и редирект
            setTimeout(async () => {
                await signOut({ redirect: false })
                router.push('/')
            }, 1500)
        } catch (error) {
            toast.error(error.message)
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

    const joinDate = session.user.createdAt 
        ? new Date(session.user.createdAt).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit' })
        : new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit' })

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            <div className="max-w-7xl mx-auto px-6 py-12">
                <PageTitle 
                    heading="Менің профилім" 
                    text="Жеке ақпаратыңызды басқарыңыз"
                    linkText="Басты бетке оралу"
                />

                <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Левая колонка - Основная информация */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg p-8">
                            {/* Аватар */}
                            <div className="flex flex-col items-center">
                                <div className="relative">
                                    <UserAvatar size={120} />
                                </div>

                                {/* Имя и Email */}
                                <div className="mt-6 text-center w-full">
                                    {isEditing ? (
                                        <>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                className="w-full text-center text-2xl font-bold text-slate-800 border-b-2 border-indigo-300 focus:border-indigo-500 outline-none mb-2"
                                            />
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                className="w-full text-center text-slate-600 border-b-2 border-indigo-300 focus:border-indigo-500 outline-none"
                                            />
                                        </>
                                    ) : (
                                        <>
                                            <h2 className="text-2xl font-bold text-slate-800">{session.user.name}</h2>
                                            <p className="text-slate-600 mt-1">{formData.email}</p>
                                        </>
                                    )}
                                </div>

                                {/* Кнопки редактирования */}
                                <div className="mt-6 w-full space-y-2">
                                    {isEditing ? (
                                        <>
                                            <button
                                                onClick={handleSave}
                                                className="w-full bg-indigo-500 hover:bg-indigo-600 text-white py-3 rounded-full transition flex items-center justify-center gap-2"
                                            >
                                                <Save size={18} />
                                                Сақтау
                                            </button>
                                            <button
                                                onClick={handleCancel}
                                                className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 py-3 rounded-full transition flex items-center justify-center gap-2"
                                            >
                                                <X size={18} />
                                                Болдырмау
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white py-3 rounded-full transition flex items-center justify-center gap-2"
                                        >
                                            <Edit2 size={18} />
                                            Өңдеу
                                        </button>
                                    )}
                                </div>

                                {/* Дата регистрации */}
                                <div className="mt-6 pt-6 border-t border-slate-200 w-full">
                                    <div className="flex items-center justify-center gap-2 text-slate-600">
                                        <Calendar size={18} />
                                        <span className="text-sm">Тіркелген: {joinDate}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Статистика */}
                        <div className="mt-6 bg-white rounded-2xl shadow-lg p-6">
                            <h3 className="text-lg font-semibold text-slate-800 mb-4">Статистика</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-indigo-100 p-2 rounded-lg">
                                            <Package size={20} className="text-indigo-600" />
                                        </div>
                                        <span className="text-slate-600">Тапсырыстар</span>
                                    </div>
                                    <span className="text-xl font-bold text-slate-800">{orders.length}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-green-100 p-2 rounded-lg">
                                            <MapPin size={20} className="text-green-600" />
                                        </div>
                                        <span className="text-slate-600">Мекенжайлар</span>
                                    </div>
                                    <span className="text-xl font-bold text-slate-800">{addresses.length}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Правая колонка - Детальная информация */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Сохраненные адреса */}
                        <div className="bg-white rounded-2xl shadow-lg p-8">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                                    <MapPin size={24} className="text-indigo-500" />
                                    Сақталған мекенжайлар
                                </h3>
                                <Link
                                    href="/cart"
                                    className="text-indigo-500 hover:text-indigo-600 text-sm font-medium"
                                >
                                    + Жаңа қосу
                                </Link>
                            </div>

                            {addresses.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 justify-items-center">
                                    {addresses.map((address) => (
                                        <div
                                            key={address.id}
                                            className="border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition w-full"
                                        >
                                            <p className="font-semibold text-slate-800">{address.name}</p>
                                            <p className="text-sm text-slate-600 mt-1">{address.street}</p>
                                            <p className="text-sm text-slate-600">
                                                {address.city}, {address.state} {address.zip}
                                            </p>
                                            <p className="text-sm text-slate-600">{address.country}</p>
                                            <p className="text-sm text-slate-600 mt-2">{address.phone}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 text-slate-400">
                                    <MapPin size={48} className="mx-auto mb-4 opacity-50" />
                                    <p>Сақталған мекенжайлар жоқ</p>
                                    <Link
                                        href="/cart"
                                        className="inline-block mt-4 text-indigo-500 hover:text-indigo-600"
                                    >
                                        Мекенжай қосу
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Последние заказы */}
                        <div className="bg-white rounded-2xl shadow-lg p-8">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                                    <Package size={24} className="text-indigo-500" />
                                    Соңғы тапсырыстар
                                </h3>
                                <Link
                                    href="/orders"
                                    className="text-indigo-500 hover:text-indigo-600 text-sm font-medium"
                                >
                                    Барлығын көру →
                                </Link>
                            </div>

                            {orders.length > 0 ? (
                                <div className="space-y-4">
                                    {orders.slice(0, 3).map((order) => (
                                        <div
                                            key={order.id}
                                            className="border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition"
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-medium text-slate-600">
                                                    Тапсырыс #{order.id.slice(-8)}
                                                </span>
                                                <span
                                                    className={`text-xs px-3 py-1 rounded-full ${
                                                        order.status === 'DELIVERED'
                                                            ? 'bg-green-100 text-green-700'
                                                            : order.status === 'SHIPPED'
                                                            ? 'bg-blue-100 text-blue-700'
                                                            : order.status === 'PROCESSING'
                                                            ? 'bg-yellow-100 text-yellow-700'
                                                            : 'bg-slate-100 text-slate-700'
                                                    }`}
                                                >
                                                    {order.status}
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-600">
                                                {new Date(order.createdAt).toLocaleDateString('kk-KZ', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </p>
                                            <p className="text-lg font-semibold text-slate-800 mt-2">
                                                ₸{order.total.toLocaleString()}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 text-slate-400">
                                    <Package size={48} className="mx-auto mb-4 opacity-50" />
                                    <p>Тапсырыстар жоқ</p>
                                    <Link
                                        href="/shop"
                                        className="inline-block mt-4 text-indigo-500 hover:text-indigo-600"
                                    >
                                        Сатып алуды бастау
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Настройки аккаунта */}
                        <div className="bg-white rounded-2xl shadow-lg p-8">
                            <h3 className="text-xl font-semibold text-slate-800 mb-6">Тіркелгі параметрлері</h3>
                            <div className="space-y-4">
                                <button 
                                    onClick={() => setShowPasswordModal(true)}
                                    className="w-full text-left px-4 py-3 border border-slate-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition"
                                >
                                    <p className="font-medium text-slate-800">Құпия сөзді өзгерту</p>
                                    <p className="text-sm text-slate-600">Тіркелгі қауіпсіздігін басқару</p>
                                </button>
                                <button 
                                    onClick={() => setShowNotificationsModal(true)}
                                    className="w-full text-left px-4 py-3 border border-slate-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition"
                                >
                                    <p className="font-medium text-slate-800">Хабарландыру параметрлері</p>
                                    <p className="text-sm text-slate-600">
                                        Email хабарландырулар: {emailNotifications ? 'Қосулы' : 'Өшірулі'}
                                    </p>
                                </button>
                                <button 
                                    onClick={() => setShowDeleteModal(true)}
                                    className="w-full text-left px-4 py-3 border border-red-200 rounded-xl hover:border-red-300 hover:bg-red-50 transition text-red-600"
                                >
                                    <p className="font-medium">Аккаунтты жою</p>
                                    <p className="text-sm">Аккаунтты біржола жою</p>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Модальное окно - Изменение пароля */}
            {showPasswordModal && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
                        <h3 className="text-2xl font-semibold text-slate-800 mb-6">Құпия сөзді өзгерту</h3>
                        <div className="space-y-4">
                            <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Ағымдағы құпия сөз
                                    </label>
                                    <input
                                        type="password"
                                        value={passwordForm.currentPassword}
                                        onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                        placeholder="Ағымдағы құпия сөзді енгізіңіз"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Жаңа құпия сөз
                                    </label>
                                    <input
                                        type="password"
                                        value={passwordForm.newPassword}
                                        onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                        placeholder="Жаңа құпия сөзді енгізіңіз"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Құпия сөзді растау
                                    </label>
                                    <input
                                        type="password"
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                        placeholder="Жаңа құпия сөзді қайталаңыз"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={handleChangePassword}
                                    className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white py-3 rounded-lg transition font-medium"
                                >
                                    Сақтау
                                </button>
                                <button
                                    onClick={() => {
                                        setShowPasswordModal(false)
                                        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
                                    }}
                                    className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 py-3 rounded-lg transition font-medium"
                                >
                                    Болдырмау
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Модальное окно - Настройки уведомлений */}
                {showNotificationsModal && (
                    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
                            <h3 className="text-2xl font-semibold text-slate-800 mb-6">Хабарландыру параметрлері</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                    <div>
                                        <p className="font-medium text-slate-800">Email хабарландырулар</p>
                                        <p className="text-sm text-slate-600">Тапсырыстар туралы хабарламалар</p>
                                    </div>
                                    <button
                                        onClick={handleToggleNotifications}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                            emailNotifications ? 'bg-indigo-500' : 'bg-slate-300'
                                        }`}
                                    >
                                        <span
                                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                emailNotifications ? 'translate-x-6' : 'translate-x-1'
                                            }`}
                                        />
                                    </button>
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setShowNotificationsModal(false)}
                                    className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white py-3 rounded-lg transition font-medium"
                                >
                                    Жабу
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Модальное окно - Удаление аккаунта */}
                {showDeleteModal && (
                    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
                            <h3 className="text-2xl font-semibold text-red-600 mb-4">Аккаунтты жою</h3>
                            <p className="text-slate-600 mb-6">
                                Бұл әрекетті қайтару мүмкін емес. Барлық деректеріңіз біржола жойылады.
                            </p>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Растау үшін құпия сөзді енгізіңіз
                                    </label>
                                    <input
                                        type="password"
                                        value={deleteForm.password}
                                        onChange={(e) => setDeleteForm({password: e.target.value})}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                                        placeholder="Құпия сөзді енгізіңіз"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={handleDeleteAccount}
                                    className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-lg transition font-medium"
                                >
                                    Аккаунтты жою
                                </button>
                                <button
                                    onClick={() => {
                                        setShowDeleteModal(false)
                                        setDeleteForm({ password: '' })
                                    }}
                                    className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 py-3 rounded-lg transition font-medium"
                                >
                                    Болдырмау
                                </button>
                            </div>
                        </div>
                    </div>
                )}
        </div>
    )
}
