'use client'
import { Search, ShoppingCart, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useSession, signOut } from "next-auth/react";
import UserAvatar from "./UserAvatar";

const Navbar = () => {

    const router = useRouter();
    const { data: session, status } = useSession();

    const [search, setSearch] = useState('')
    const [showUserMenu, setShowUserMenu] = useState(false)
    const cartCount = useSelector(state => state.cart.total)

    const handleSearch = (e) => {
        e.preventDefault()
        router.push(`/shop?search=${search}`)
    }

    const handleLogout = async () => {
        await signOut({ redirect: false })
        router.push('/')
        router.refresh()
    }
    
    const scrollToSection = (sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
            const targetPosition = element.getBoundingClientRect().top + window.pageYOffset;
            const startPosition = window.pageYOffset;
            const distance = targetPosition - startPosition;
            const duration = 2500; // 2.5 секунд - баяу және плавно
            let start = null;

            const animation = (currentTime) => {
                if (start === null) start = currentTime;
                const timeElapsed = currentTime - start;
                const run = ease(timeElapsed, startPosition, distance, duration);
                window.scrollTo(0, run);
                if (timeElapsed < duration) requestAnimationFrame(animation);
            };

            // Easing функциясы - плавная анимация
            const ease = (t, b, c, d) => {
                t /= d / 2;
                if (t < 1) return c / 2 * t * t + b;
                t--;
                return -c / 2 * (t * (t - 2) - 1) + b;
            };

            requestAnimationFrame(animation);
        }
    };

    return (
        <nav className="relative bg-white">
            <div className="mx-6">
                <div className="flex items-center justify-between max-w-7xl mx-auto py-4 transition-all">

                    <Link href="/" className="relative text-4xl font-semibold text-slate-700">
                        <span className="text-green-600">go</span>cart<span className="text-green-600 text-5xl leading-0">.</span>
                        <p className="absolute text-xs font-semibold -top-1 -right-8 px-3 p-0.5 rounded-full flex items-center gap-2 text-white bg-green-500">
                            plus
                        </p>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden sm:flex items-center gap-4 lg:gap-8 text-slate-600">
                        <Link href="/">Басты бет</Link>
                        <Link href="/shop">Дүкен</Link>
                        <button onClick={() => scrollToSection('about')} className="hover:text-slate-800 transition">Біз туралы</button>
                        <button onClick={() => scrollToSection('contact')} className="hover:text-slate-800 transition">Байланыс</button>

                        <form onSubmit={handleSearch} className="hidden xl:flex items-center w-xs text-sm gap-2 bg-slate-100 px-4 py-3 rounded-full">
                            <Search size={18} className="text-slate-600" />
                            <input className="w-full bg-transparent outline-none placeholder-slate-600" type="text" placeholder="Өнімдерді іздеу" value={search} onChange={(e) => setSearch(e.target.value)} required />
                        </form>

                        <Link href="/cart" className="relative flex items-center gap-2 text-slate-600">
                            <ShoppingCart size={18} />
                            Себет
                            <span className={`absolute -top-1 left-3 text-[8px] text-white size-3.5 rounded-full flex items-center justify-center ${cartCount > 0 ? 'bg-green-600' : 'bg-slate-600'}`}>{cartCount}</span>
                        </Link>

                        {status === 'loading' ? (
                            <div className="px-8 py-2 bg-slate-200 animate-pulse rounded-full">
                                <span className="invisible">Кіру</span>
                            </div>
                        ) : session ? (
                            <div className="relative">
                                <button
                                    onClick={() => setShowUserMenu(!showUserMenu)}
                                    className="flex items-center gap-2 hover:opacity-80 transition"
                                >
                                    <UserAvatar size={40} />
                                </button>
                                
                                {showUserMenu && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50">
                                        {/* User Info Header */}
                                        <div className="px-4 py-3 border-b border-slate-200">
                                            <p className="text-sm text-slate-600 truncate">
                                                {session.user.email}
                                            </p>
                                        </div>
                                        
                                        <Link 
                                            href="/profile" 
                                            className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                            onClick={() => setShowUserMenu(false)}
                                        >
                                            Профиль
                                        </Link>
                                        <Link 
                                            href="/orders" 
                                            className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                            onClick={() => setShowUserMenu(false)}
                                        >
                                            Тапсырыстар
                                        </Link>
                                        <hr className="my-2" />
                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-slate-100 flex items-center gap-2"
                                        >
                                            <LogOut size={16} />
                                            Шығу
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link href="/login" className="px-8 py-2 bg-indigo-500 hover:bg-indigo-600 transition text-white rounded-full">
                                Кіру
                            </Link>
                        )}

                    </div>

                    {/* Mobile Menu */}
                    <div className="sm:hidden flex items-center gap-3">
                        <Link href="/cart" className="relative">
                            <ShoppingCart size={20} className="text-slate-600" />
                            <span className={`absolute -top-1 -right-1 text-[8px] text-white size-3.5 rounded-full flex items-center justify-center ${cartCount > 0 ? 'bg-green-600' : 'bg-slate-600'}`}>{cartCount}</span>
                        </Link>
                        {status === 'loading' ? (
                            <div className="px-7 py-1.5 bg-slate-200 animate-pulse rounded-full">
                                <span className="invisible text-sm">Кіру</span>
                            </div>
                        ) : session ? (
                            <div className="relative">
                                <button
                                    onClick={() => setShowUserMenu(!showUserMenu)}
                                    className="hover:opacity-80 transition"
                                >
                                    <UserAvatar size={32} />
                                </button>
                                
                                {showUserMenu && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50">
                                        {/* User Info Header */}
                                        <div className="px-4 py-3 border-b border-slate-200">
                                            <p className="text-sm text-slate-600 truncate">
                                                {session.user.email}
                                            </p>
                                        </div>
                                        
                                        <Link 
                                            href="/profile" 
                                            className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                            onClick={() => setShowUserMenu(false)}
                                        >
                                            Профиль
                                        </Link>
                                        <Link 
                                            href="/orders" 
                                            className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                            onClick={() => setShowUserMenu(false)}
                                        >
                                            Тапсырыстар
                                        </Link>
                                        <hr className="my-2" />
                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-slate-100 flex items-center gap-2"
                                        >
                                            <LogOut size={16} />
                                            Шығу
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link href="/login" className="px-7 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-sm transition text-white rounded-full inline-block">
                                Кіру
                            </Link>
                        )}
                    </div>
                </div>
                
                {/* Mobile Search Bar */}
                <form onSubmit={handleSearch} className="xl:hidden max-w-7xl mx-auto flex items-center text-sm gap-2 bg-slate-100 px-4 py-3 rounded-full mb-4">
                    <Search size={18} className="text-slate-600" />
                    <input className="w-full bg-transparent outline-none placeholder-slate-600" type="text" placeholder="Өнімдерді іздеу" value={search} onChange={(e) => setSearch(e.target.value)} required />
                </form>
            </div>
            <hr className="border-gray-300" />
        </nav>
    )
}

export default Navbar
