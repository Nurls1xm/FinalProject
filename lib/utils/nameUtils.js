/**
 * Утилита для работы с именами пользователей
 * Устраняет дублирование имени и фамилии
 */

/**
 * Получает уникальное имя без дублирования
 * @param {string} firstName - Имя
 * @param {string} lastName - Фамилия
 * @param {string} fullName - Полное имя
 * @returns {string} - Уникальное имя без дублей
 */
export function getUniqueName(firstName = '', lastName = '', fullName = '') {
  // Нормализация: убираем лишние пробелы и приводим к единому виду
  const normalize = (str) => {
    if (!str) return '';
    return str.trim().replace(/\s+/g, ' ');
  };

  const first = normalize(firstName);
  const last = normalize(lastName);
  const full = normalize(fullName);

  // Случай 1: Если fullName пустое, используем firstName + lastName
  if (!full) {
    const parts = [first, last].filter(Boolean);
    return parts.join(' ');
  }

  // Случай 2: Если firstName и lastName пустые, используем fullName
  if (!first && !last) {
    return full;
  }

  // Случай 3: Разбиваем fullName на части
  const fullParts = full.split(' ').filter(Boolean);
  
  // Случай 4: Если fullName уже содержит firstName и lastName, используем fullName
  const firstInFull = first && fullParts.some(part => 
    part.toLowerCase() === first.toLowerCase()
  );
  const lastInFull = last && fullParts.some(part => 
    part.toLowerCase() === last.toLowerCase()
  );

  if (firstInFull && lastInFull) {
    // fullName уже содержит оба компонента, используем его
    return full;
  }

  // Случай 5: Собираем уникальные части
  const uniqueParts = [];
  const seen = new Set();

  // Добавляем части из fullName
  fullParts.forEach(part => {
    const lowerPart = part.toLowerCase();
    if (!seen.has(lowerPart)) {
      seen.add(lowerPart);
      uniqueParts.push(part);
    }
  });

  // Добавляем firstName, если его нет
  if (first && !seen.has(first.toLowerCase())) {
    uniqueParts.unshift(first);
    seen.add(first.toLowerCase());
  }

  // Добавляем lastName, если его нет
  if (last && !seen.has(last.toLowerCase())) {
    uniqueParts.push(last);
    seen.add(last.toLowerCase());
  }

  return uniqueParts.join(' ');
}

/**
 * Получает инициалы из имени
 * @param {string} name - Полное имя
 * @returns {string} - Инициалы (например, "НЖ")
 */
export function getInitials(name) {
  if (!name) return '';
  
  const parts = name.trim().split(' ').filter(Boolean);
  
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  
  // Берем первую букву первого и последнего слова
  const first = parts[0].charAt(0).toUpperCase();
  const last = parts[parts.length - 1].charAt(0).toUpperCase();
  
  return first + last;
}

/**
 * Получает короткое имя (только имя без фамилии)
 * @param {string} fullName - Полное имя
 * @returns {string} - Короткое имя
 */
export function getShortName(fullName) {
  if (!fullName) return '';
  
  const parts = fullName.trim().split(' ').filter(Boolean);
  return parts[0] || '';
}

/**
 * Форматирует имя для отображения
 * @param {Object} user - Объект пользователя
 * @param {string} user.name - Полное имя
 * @param {string} user.firstName - Имя
 * @param {string} user.lastName - Фамилия
 * @param {string} user.email - Email (fallback)
 * @returns {string} - Отформатированное имя
 */
export function formatUserName(user) {
  if (!user) return 'Пайдаланушы';
  
  const { name, firstName, lastName, email } = user;
  
  // Если есть только name (без firstName и lastName), обрабатываем дубли в нем
  if (name && !firstName && !lastName) {
    // Разбиваем name на части и удаляем дубли
    const parts = name.trim().split(' ').filter(Boolean);
    const uniqueParts = [];
    const seen = new Set();
    
    parts.forEach(part => {
      const lowerPart = part.toLowerCase();
      if (!seen.has(lowerPart)) {
        seen.add(lowerPart);
        uniqueParts.push(part);
      }
    });
    
    return uniqueParts.join(' ') || (email ? email.split('@')[0] : 'Пайдаланушы');
  }
  
  // Пытаемся получить уникальное имя из firstName, lastName, name
  const uniqueName = getUniqueName(firstName, lastName, name);
  
  // Если имя пустое, используем email или дефолтное значение
  if (!uniqueName) {
    return email ? email.split('@')[0] : 'Пайдаланушы';
  }
  
  return uniqueName;
}

// ============================================================================
// ТЕСТЫ
// ============================================================================

/**
 * Запускает тесты для проверки функции getUniqueName
 */
export function runTests() {
  const tests = [
    // Тест 1: Нет дублей
    {
      name: 'Нет дублей',
      input: { firstName: 'Нурислам', lastName: 'Жуматаев', fullName: '' },
      expected: 'Нурислам Жуматаев'
    },
    
    // Тест 2: Имя полностью повторяется дважды
    {
      name: 'Имя повторяется дважды',
      input: { firstName: 'Нурислам', lastName: 'Жуматаев', fullName: 'Нурислам Жуматаев Нурислам Жуматаев' },
      expected: 'Нурислам Жуматаев'
    },
    
    // Тест 3: Фамилия повторяется
    {
      name: 'Фамилия повторяется',
      input: { firstName: 'Нурислам', lastName: 'Жуматаев', fullName: 'Нурислам Жуматаев Жуматаев' },
      expected: 'Нурислам Жуматаев'
    },
    
    // Тест 4: fullName = firstName
    {
      name: 'fullName = firstName',
      input: { firstName: 'Нурислам', lastName: '', fullName: 'Нурислам' },
      expected: 'Нурислам'
    },
    
    // Тест 5: fullName содержит firstName и lastName
    {
      name: 'fullName содержит firstName и lastName',
      input: { firstName: 'Нурислам', lastName: 'Жуматаев', fullName: 'Нурислам Жуматаев' },
      expected: 'Нурислам Жуматаев'
    },
    
    // Тест 6: Только fullName
    {
      name: 'Только fullName',
      input: { firstName: '', lastName: '', fullName: 'Нурислам Жуматаев' },
      expected: 'Нурислам Жуматаев'
    },
    
    // Тест 7: Пустые значения
    {
      name: 'Пустые значения',
      input: { firstName: '', lastName: '', fullName: '' },
      expected: ''
    },
    
    // Тест 8: Только firstName
    {
      name: 'Только firstName',
      input: { firstName: 'Нурислам', lastName: '', fullName: '' },
      expected: 'Нурислам'
    },
    
    // Тест 9: Только lastName
    {
      name: 'Только lastName',
      input: { firstName: '', lastName: 'Жуматаев', fullName: '' },
      expected: 'Жуматаев'
    },
    
    // Тест 10: Разный регистр
    {
      name: 'Разный регистр',
      input: { firstName: 'нурислам', lastName: 'ЖУМАТАЕВ', fullName: 'Нурислам Жуматаев' },
      expected: 'Нурислам Жуматаев'
    },
    
    // Тест 11: Лишние пробелы
    {
      name: 'Лишние пробелы',
      input: { firstName: '  Нурислам  ', lastName: '  Жуматаев  ', fullName: '  Нурислам   Жуматаев  ' },
      expected: 'Нурислам Жуматаев'
    },
    
    // Тест 12: Английские имена
    {
      name: 'Английские имена',
      input: { firstName: 'John', lastName: 'Doe', fullName: 'John Doe John Doe' },
      expected: 'John Doe'
    },
    
    // Тест 13: Китайские имена
    {
      name: 'Китайские имена',
      input: { firstName: '李', lastName: '明', fullName: '李明' },
      expected: '李明'
    },
    
    // Тест 14: Тройное имя
    {
      name: 'Тройное имя',
      input: { firstName: 'Нурислам', lastName: 'Жуматаев', fullName: 'Нурислам Ерланұлы Жуматаев' },
      expected: 'Нурислам Ерланұлы Жуматаев'
    },
    
    // Тест 15: fullName с дополнительными частями
    {
      name: 'fullName с дополнительными частями',
      input: { firstName: 'Нурислам', lastName: 'Жуматаев', fullName: 'Нурислам Ерланұлы Жуматаев Нурислам' },
      expected: 'Нурислам Ерланұлы Жуматаев'
    }
  ];

  console.log('🧪 Запуск тестов getUniqueName...\n');
  
  let passed = 0;
  let failed = 0;

  tests.forEach((test, index) => {
    const { firstName, lastName, fullName } = test.input;
    const result = getUniqueName(firstName, lastName, fullName);
    const success = result === test.expected;

    if (success) {
      passed++;
      console.log(`✅ Тест ${index + 1}: ${test.name}`);
    } else {
      failed++;
      console.log(`❌ Тест ${index + 1}: ${test.name}`);
      console.log(`   Ожидалось: "${test.expected}"`);
      console.log(`   Получено:  "${result}"`);
    }
  });

  console.log(`\n📊 Результаты: ${passed} пройдено, ${failed} провалено из ${tests.length}`);
  
  return { passed, failed, total: tests.length };
}

// Экспорт для использования в тестах
export default {
  getUniqueName,
  getInitials,
  getShortName,
  formatUserName,
  runTests
};
