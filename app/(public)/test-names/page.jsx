'use client'
import { useState, useEffect } from 'react'
import { runTests, getUniqueName, getInitials, formatUserName } from '@/lib/utils/nameUtils'
import PageTitle from '@/components/PageTitle'

export default function TestNamesPage() {
    const [testResults, setTestResults] = useState(null)
    const [customTest, setCustomTest] = useState({
        firstName: 'Нурислам',
        lastName: 'Жуматаев',
        fullName: 'Нурислам Жуматаев Нурислам Жуматаев'
    })
    const [customResult, setCustomResult] = useState('')

    useEffect(() => {
        // Запускаем тесты при загрузке
        const results = runTests()
        setTestResults(results)
    }, [])

    const handleCustomTest = () => {
        const result = getUniqueName(
            customTest.firstName,
            customTest.lastName,
            customTest.fullName
        )
        setCustomResult(result)
    }

    const examples = [
        {
            title: 'Пример 1: Дублирование имени и фамилии',
            input: { firstName: 'Нурислам', lastName: 'Жуматаев', fullName: 'Нурислам Жуматаев Нурислам Жуматаев' },
            output: 'Нурислам Жуматаев'
        },
        {
            title: 'Пример 2: Только fullName с дублями',
            input: { firstName: '', lastName: '', fullName: 'Нурислам Нурислам Жуматаев Жуматаев' },
            output: 'Нурислам Жуматаев'
        },
        {
            title: 'Пример 3: Тройное имя',
            input: { firstName: 'Нурислам', lastName: 'Жуматаев', fullName: 'Нурислам Ерланұлы Жуматаев' },
            output: 'Нурислам Ерланұлы Жуматаев'
        },
        {
            title: 'Пример 4: Английское имя',
            input: { firstName: 'John', lastName: 'Doe', fullName: 'John Doe John Doe' },
            output: 'John Doe'
        },
        {
            title: 'Пример 5: Только firstName',
            input: { firstName: 'Нурислам', lastName: '', fullName: '' },
            output: 'Нурислам'
        }
    ]

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            <div className="max-w-7xl mx-auto px-6 py-12">
                <PageTitle 
                    heading="Тестирование утилиты имен" 
                    text="Проверка функции устранения дублирования"
                    linkText="Басты бетке оралу"
                />

                {/* Результаты автоматических тестов */}
                <div className="mt-12 bg-white rounded-2xl shadow-lg p-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">
                        📊 Результаты автоматических тестов
                    </h2>
                    {testResults && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                    <p className="text-sm text-green-600 mb-1">Пройдено</p>
                                    <p className="text-3xl font-bold text-green-700">{testResults.passed}</p>
                                </div>
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                    <p className="text-sm text-red-600 mb-1">Провалено</p>
                                    <p className="text-3xl font-bold text-red-700">{testResults.failed}</p>
                                </div>
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <p className="text-sm text-blue-600 mb-1">Всего</p>
                                    <p className="text-3xl font-bold text-blue-700">{testResults.total}</p>
                                </div>
                            </div>
                            <p className="text-sm text-slate-600">
                                Откройте консоль браузера (F12) для просмотра детальных результатов
                            </p>
                        </div>
                    )}
                </div>

                {/* Примеры использования */}
                <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">
                        💡 Примеры использования
                    </h2>
                    <div className="space-y-6">
                        {examples.map((example, index) => {
                            const result = getUniqueName(
                                example.input.firstName,
                                example.input.lastName,
                                example.input.fullName
                            )
                            const initials = getInitials(result)
                            
                            return (
                                <div key={index} className="border border-slate-200 rounded-lg p-6">
                                    <h3 className="font-semibold text-slate-800 mb-4">{example.title}</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-sm text-slate-600 mb-2">Входные данные:</p>
                                            <div className="bg-slate-50 rounded p-3 text-sm font-mono">
                                                <p>firstName: "{example.input.firstName}"</p>
                                                <p>lastName: "{example.input.lastName}"</p>
                                                <p>fullName: "{example.input.fullName}"</p>
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-slate-600 mb-2">Результат:</p>
                                            <div className="bg-green-50 rounded p-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold">
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-slate-800">{result}</p>
                                                        <p className="text-xs text-slate-500">Инициалы: {initials}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Интерактивный тест */}
                <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">
                        🧪 Интерактивный тест
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                firstName (Имя)
                            </label>
                            <input
                                type="text"
                                value={customTest.firstName}
                                onChange={(e) => setCustomTest({ ...customTest, firstName: e.target.value })}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                placeholder="Нурислам"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                lastName (Фамилия)
                            </label>
                            <input
                                type="text"
                                value={customTest.lastName}
                                onChange={(e) => setCustomTest({ ...customTest, lastName: e.target.value })}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                placeholder="Жуматаев"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                fullName (Полное имя)
                            </label>
                            <input
                                type="text"
                                value={customTest.fullName}
                                onChange={(e) => setCustomTest({ ...customTest, fullName: e.target.value })}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                placeholder="Нурислам Жуматаев Нурислам Жуматаев"
                            />
                        </div>
                        <button
                            onClick={handleCustomTest}
                            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-3 rounded-full transition"
                        >
                            Проверить
                        </button>
                        {customResult && (
                            <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-6">
                                <p className="text-sm text-green-600 mb-2">Результат:</p>
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xl font-bold">
                                        {getInitials(customResult)}
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-slate-800">{customResult}</p>
                                        <p className="text-sm text-slate-600">Инициалы: {getInitials(customResult)}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Документация */}
                <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">
                        📚 Документация
                    </h2>
                    <div className="prose max-w-none">
                        <h3 className="text-lg font-semibold text-slate-800 mb-3">Функции:</h3>
                        <div className="space-y-4">
                            <div className="bg-slate-50 rounded-lg p-4">
                                <code className="text-sm font-mono text-indigo-600">
                                    getUniqueName(firstName, lastName, fullName)
                                </code>
                                <p className="text-sm text-slate-600 mt-2">
                                    Возвращает уникальное имя без дублирования
                                </p>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-4">
                                <code className="text-sm font-mono text-indigo-600">
                                    getInitials(name)
                                </code>
                                <p className="text-sm text-slate-600 mt-2">
                                    Возвращает инициалы (например, "НЖ")
                                </p>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-4">
                                <code className="text-sm font-mono text-indigo-600">
                                    formatUserName(user)
                                </code>
                                <p className="text-sm text-slate-600 mt-2">
                                    Форматирует имя пользователя для отображения
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
