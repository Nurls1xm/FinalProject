'use client'
import { XIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "react-hot-toast"
import { useDispatch } from "react-redux"
import { addAddress } from "@/lib/features/address/addressSlice"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

const AddressModal = ({ setShowAddressModal }) => {

    const dispatch = useDispatch();
    const { data: session } = useSession();
    const router = useRouter();

    const [address, setAddress] = useState({
        name: '',
        email: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: 'Қазақстан',
        phone: '+7'
    })

    const handleAddressChange = (e) => {
        const { name, value } = e.target;
        
        // Handle phone number - keep +7 prefix and only allow digits
        if (name === 'phone') {
            // Remove all non-digit characters except +
            let cleaned = value.replace(/[^\d+]/g, '');
            
            // Ensure it starts with +7
            if (!cleaned.startsWith('+7')) {
                cleaned = '+7';
            }
            
            // Limit to +7 + 10 digits (total 12 characters)
            if (cleaned.length > 12) {
                cleaned = cleaned.slice(0, 12);
            }
            
            setAddress({
                ...address,
                [name]: cleaned
            });
        } else {
            setAddress({
                ...address,
                [name]: value
            });
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        // Проверка авторизации
        if (!session) {
            toast.error('Кіру керек');
            router.push('/login');
            return;
        }

        try {
            const userId = session.user.id;

            const response = await fetch('/api/address', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId,
                    ...address
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Ошибка сохранения адреса');
            }

            const savedAddress = await response.json();
            
            // Обновить Redux store с новым адресом
            dispatch(addAddress(savedAddress));
            
            setShowAddressModal(false);
            return Promise.resolve();
        } catch (error) {
            console.error('Ошибка:', error);
            throw error;
        }
    }

    return (
        <form onSubmit={e => toast.promise(handleSubmit(e), { 
            loading: 'Мекенжай сақталуда...', 
            success: 'Мекенжай сәтті сақталды!',
            error: 'Мекенжайды сақтау кезінде қате пайда болды'
        })} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm h-screen flex items-center justify-center">
            <div className="flex flex-col gap-5 text-slate-700 w-full max-w-sm mx-6 bg-white p-8 rounded-2xl shadow-2xl border border-slate-200">
                <h2 className="text-3xl font-normal">Жаңа мекенжай қосу</h2>
                <input name="name" onChange={handleAddressChange} value={address.name} className="p-2 px-4 outline-none border border-slate-300 rounded-full w-full focus:border-slate-500 transition" type="text" placeholder="Атыңызды енгізіңіз" required />
                <input name="email" onChange={handleAddressChange} value={address.email} className="p-2 px-4 outline-none border border-slate-300 rounded-full w-full focus:border-slate-500 transition" type="email" placeholder="Email мекенжайы" required />
                <input name="street" onChange={handleAddressChange} value={address.street} className="p-2 px-4 outline-none border border-slate-300 rounded-full w-full focus:border-slate-500 transition" type="text" placeholder="Көше" required />
                <div className="flex gap-4">
                    <input name="city" onChange={handleAddressChange} value={address.city} className="p-2 px-4 outline-none border border-slate-300 rounded-full w-full focus:border-slate-500 transition" type="text" placeholder="Қала" required />
                    <input name="state" onChange={handleAddressChange} value={address.state} className="p-2 px-4 outline-none border border-slate-300 rounded-full w-full focus:border-slate-500 transition" type="text" placeholder="Облыс" required />
                </div>
                <div className="flex gap-4">
                    <input name="zip" onChange={handleAddressChange} value={address.zip} className="p-2 px-4 outline-none border border-slate-300 rounded-full w-full focus:border-slate-500 transition" type="text" placeholder="Пошта індексі" maxLength="6" pattern="[0-9]{6}" required />
                    <input name="country" onChange={handleAddressChange} value={address.country} className="p-2 px-4 outline-none border border-slate-300 rounded-full w-full focus:border-slate-500 transition" type="text" placeholder="Ел" required readOnly />
                </div>
                <input name="phone" onChange={handleAddressChange} value={address.phone} className="p-2 px-4 outline-none border border-slate-300 rounded-full w-full focus:border-slate-500 transition" type="tel" placeholder="+7 XXX XXX XX XX" required minLength="12" />
                <button className="bg-slate-800 text-white text-sm font-medium py-2.5 rounded-full hover:bg-slate-900 active:scale-95 transition-all">Мекенжайды сақтау</button>
            </div>
            <XIcon size={30} className="absolute top-5 right-5 text-white hover:text-slate-300 cursor-pointer transition" onClick={() => setShowAddressModal(false)} />
        </form>
    )
}

export default AddressModal