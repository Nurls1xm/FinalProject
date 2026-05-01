'use client'
import { useSession } from "next-auth/react"
import { formatUserName } from "@/lib/utils/nameUtils"

export default function TestNameFix() {
    const { data: session } = useSession()

    if (!session) {
        return <div className="p-8">Войдите в систему</div>
    }

    const formattedName = formatUserName(session.user)

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">Тест исправления имени</h1>
            
            <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg shadow">
                    <h2 className="font-semibold mb-2">Исходные данные из session:</h2>
                    <pre className="bg-slate-100 p-3 rounded text-sm overflow-auto">
                        {JSON.stringify(session.user, null, 2)}
                    </pre>
                </div>

                <div className="bg-white p-4 rounded-lg shadow">
                    <h2 className="font-semibold mb-2">session.user.name (как есть):</h2>
                    <p className="text-lg bg-red-50 p-3 rounded border border-red-200">
                        "{session.user.name}"
                    </p>
                </div>

                <div className="bg-white p-4 rounded-lg shadow">
                    <h2 className="font-semibold mb-2">formatUserName(session.user) (исправленное):</h2>
                    <p className="text-lg bg-green-50 p-3 rounded border border-green-200">
                        "{formattedName}"
                    </p>
                </div>

                <div className="bg-white p-4 rounded-lg shadow">
                    <h2 className="font-semibold mb-2">Проверка:</h2>
                    {session.user.name === formattedName ? (
                        <p className="text-red-600">❌ Имя НЕ исправлено (одинаковые)</p>
                    ) : (
                        <p className="text-green-600">✅ Имя исправлено (разные)</p>
                    )}
                </div>
            </div>

            <div className="mt-6 bg-yellow-50 border border-yellow-200 p-4 rounded">
                <h3 className="font-semibold mb-2">⚠️ Важно:</h3>
                <p className="text-sm">
                    Если имя все еще дублируется, нужно:
                </p>
                <ol className="list-decimal ml-5 mt-2 text-sm space-y-1">
                    <li>Выйти из системы (Шығу)</li>
                    <li>Очистить кэш браузера (Ctrl+Shift+Delete)</li>
                    <li>Войти заново</li>
                </ol>
                <p className="text-sm mt-2">
                    Это нужно потому что старое имя сохранено в JWT токене.
                </p>
            </div>
        </div>
    )
}
