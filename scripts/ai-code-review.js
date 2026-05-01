#!/usr/bin/env node

/**
 * AI Code Review Script для GoCart
 * Анализирует весь репозиторий и генерирует отчет о качестве кода
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Загрузка переменных окружения из .env файла / .env файлынан айнымалыларды жүктеу
try {
    const envPath = path.join(__dirname, '..', '.env');
    if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf-8');
        envContent.split('\n').forEach(line => {
            line = line.trim();
            if (line && !line.startsWith('#') && line.includes('=')) {
                const [key, ...valueParts] = line.split('=');
                const value = valueParts.join('=').replace(/^["']|["']$/g, '');
                if (key && !process.env[key]) {
                    process.env[key] = value;
                }
            }
        });
        console.log('✅ .env файлы жүктелді');
    }
} catch (error) {
    console.log('⚠️  .env файлын жүктеу қатесі:', error.message);
}

// Конфигурация / Баптау
const CONFIG = {
    // Папки для анализа
    includeDirs: [
        'app',
        'components',
        'lib',
        'prisma',
        'scripts',
        'monitoring'
    ],
    // Папки для игнорирования
    excludeDirs: [
        'node_modules',
        '.next',
        'out',
        'build',
        '.git',
        'backups',
        'prometheus/data',
        'grafana/data'
    ],
    // Расширения файлов для анализа
    fileExtensions: ['.js', '.jsx', '.ts', '.tsx', '.json', '.prisma', '.yml', '.yaml', '.sh'],
    // Максимальный размер файла (в байтах)
    maxFileSize: 500000, // 500KB
    // AI API конфигурация
    aiApiUrl: process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions',
    aiApiKey: process.env.AI_API_KEY || process.env.OPENAI_API_KEY,
    aiModel: process.env.AI_MODEL || 'gpt-4',
    // Telegram уведомления
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
    telegramChatId: process.env.TELEGRAM_CHAT_ID,
    // Выходные файлы
    outputDir: 'ai-reports',
    reportFile: 'code-review-report.md',
    jsonFile: 'code-review-data.json'
};

// Цвета для консоли
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

// Логирование / Логтау
function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

// Получение списка файлов для анализа / Талдауға арналған файлдар тізімін алу
function getFilesToAnalyze() {
    log('\n📂 Репозиторийді сканерлеу...', 'cyan');
    
    const files = [];
    
    function scanDirectory(dir) {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            const relativePath = path.relative(process.cwd(), fullPath);
            
            // Проверка на исключенные папки / Алынып тасталған қалталарды тексеру
            if (CONFIG.excludeDirs.some(excluded => relativePath.includes(excluded))) {
                continue;
            }
            
            if (entry.isDirectory()) {
                scanDirectory(fullPath);
            } else if (entry.isFile()) {
                const ext = path.extname(entry.name);
                if (CONFIG.fileExtensions.includes(ext)) {
                    const stats = fs.statSync(fullPath);
                    if (stats.size <= CONFIG.maxFileSize) {
                        files.push({
                            path: relativePath,
                            size: stats.size,
                            extension: ext
                        });
                    }
                }
            }
        }
    }
    
    // Сканируем указанные директории / Көрсетілген қалталарды сканерлеу
    for (const dir of CONFIG.includeDirs) {
        if (fs.existsSync(dir)) {
            scanDirectory(dir);
        }
    }
    
    log(`✅ Талдауға ${files.length} файл табылды`, 'green');
    return files;
}

// Анализ файла с помощью статических правил / Статикалық ережелер арқылы файлды талдау
function analyzeFileStatically(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const issues = [];
    const lines = content.split('\n');
    
    // Правило 1: Проверка на console.log / Ереже 1: console.log тексеру
    lines.forEach((line, index) => {
        if (line.includes('console.log') && !line.trim().startsWith('//')) {
            issues.push({
                line: index + 1,
                severity: 'warning',
                message: 'console.log табылды - production алдында жою керек',
                rule: 'no-console'
            });
        }
    });
    
    // Правило 2: Проверка на TODO/FIXME / Ереже 2: TODO/FIXME тексеру
    lines.forEach((line, index) => {
        if (line.includes('TODO') || line.includes('FIXME')) {
            issues.push({
                line: index + 1,
                severity: 'info',
                message: 'TODO/FIXME комментарийі табылды',
                rule: 'todo-comment'
            });
        }
    });
    
    // Правило 3: Длинные строки / Ереже 3: Ұзын жолдар
    lines.forEach((line, index) => {
        if (line.length > 120) {
            issues.push({
                line: index + 1,
                severity: 'warning',
                message: `Жол тым ұзын (${line.length} таңба)`,
                rule: 'max-line-length'
            });
        }
    });
    
    // Правило 4: Проверка на хардкод секретов / Ереже 4: Хардкод құпия сөздерді тексеру
    const secretPatterns = [
        /password\s*=\s*['"][^'"]+['"]/i,
        /api[_-]?key\s*=\s*['"][^'"]+['"]/i,
        /secret\s*=\s*['"][^'"]+['"]/i,
        /token\s*=\s*['"][^'"]+['"]/i
    ];
    
    lines.forEach((line, index) => {
        secretPatterns.forEach(pattern => {
            if (pattern.test(line) && !line.includes('process.env')) {
                issues.push({
                    line: index + 1,
                    severity: 'error',
                    message: '⚠️ ҚҰПИЯ СӨЗДЕРДІҢ АҒУЫ МҮМКІН - хардкод credentials',
                    rule: 'no-hardcoded-secrets'
                });
            }
        });
    });
    
    // Правило 5: Проверка на использование var / Ереже 5: var қолдануды тексеру
    lines.forEach((line, index) => {
        if (/\bvar\s+/.test(line) && !line.trim().startsWith('//')) {
            issues.push({
                line: index + 1,
                severity: 'warning',
                message: 'let/const орнына var қолданылуда',
                rule: 'no-var'
            });
        }
    });
    
    return issues;
}

// Анализ с помощью AI (если доступен API ключ) / AI көмегімен талдау (API кілті қолжетімді болса)
async function analyzeWithAI(files) {
    if (!CONFIG.aiApiKey) {
        log('⚠️  AI API кілті баптал мады, AI-талдауды өткізіп жіберу', 'yellow');
        return null;
    }
    
    log('\n🤖 AI-код талдауын іске қосу...', 'magenta');
    
    // Подготовка данных для AI
    const codeSnippets = files.slice(0, 10).map(file => {
        const content = fs.readFileSync(file.path, 'utf-8');
        return {
            path: file.path,
            content: content.substring(0, 2000) // Первые 2000 символов
        };
    });
    
    const prompt = `Проанализируй следующие файлы из Next.js e-commerce проекта GoCart и предоставь краткий отчет:

${codeSnippets.map(s => `\n### ${s.path}\n\`\`\`\n${s.content}\n\`\`\``).join('\n')}

Предоставь анализ в формате:
1. Общая оценка качества кода (1-10)
2. Основные проблемы (топ-3)
3. Рекомендации по улучшению (топ-3)
4. Оценка безопасности (1-10)

Ответ на русском языке, кратко и по делу.`;
    
    try {
        const https = require('https');
        const url = require('url');
        
        const apiUrl = new URL(CONFIG.aiApiUrl);
        const postData = JSON.stringify({
            model: CONFIG.aiModel,
            messages: [
                {
                    role: 'system',
                    content: 'Ты опытный code reviewer, специализирующийся на Next.js, React и Node.js.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            max_tokens: 1000,
            temperature: 0.3
        });
        
        return new Promise((resolve, reject) => {
            const options = {
                hostname: apiUrl.hostname,
                port: apiUrl.port || 443,
                path: apiUrl.pathname,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${CONFIG.aiApiKey}`,
                    'Content-Length': Buffer.byteLength(postData)
                }
            };
            
            const req = https.request(options, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    try {
                        const response = JSON.parse(data);
                        if (response.choices && response.choices[0]) {
                            resolve(response.choices[0].message.content);
                        } else {
                            resolve(null);
                        }
                    } catch (e) {
                        log(`❌ AI жауабын талдау қатесі: ${e.message}`, 'red');
                        resolve(null);
                    }
                });
            });
            
            req.on('error', (e) => {
                log(`❌ AI сұранысы қатесі: ${e.message}`, 'red');
                resolve(null);
            });
            
            req.write(postData);
            req.end();
        });
    } catch (error) {
        log(`❌ AI-талдау қатесі: ${error.message}`, 'red');
        return null;
    }
}

// Получение Git информации
function getGitInfo() {
    try {
        const branch = execSync('git rev-parse --abbrev-ref HEAD').toString().trim();
        const commit = execSync('git rev-parse --short HEAD').toString().trim();
        const author = execSync('git log -1 --pretty=format:"%an"').toString().trim();
        const date = execSync('git log -1 --pretty=format:"%ad"').toString().trim();
        
        return { branch, commit, author, date };
    } catch (error) {
        return { branch: 'unknown', commit: 'unknown', author: 'unknown', date: 'unknown' };
    }
}

// Генерация отчета / Есеп жасау
function generateReport(files, analysisResults, aiAnalysis, gitInfo) {
    log('\n📝 Есеп жасау...', 'cyan');
    
    // Создаем директорию для отчетов / Есептер үшін қалта жасау
    if (!fs.existsSync(CONFIG.outputDir)) {
        fs.mkdirSync(CONFIG.outputDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString();
    const totalIssues = analysisResults.reduce((sum, r) => sum + r.issues.length, 0);
    const errorCount = analysisResults.reduce((sum, r) => 
        sum + r.issues.filter(i => i.severity === 'error').length, 0);
    const warningCount = analysisResults.reduce((sum, r) => 
        sum + r.issues.filter(i => i.severity === 'warning').length, 0);
    const infoCount = analysisResults.reduce((sum, r) => 
        sum + r.issues.filter(i => i.severity === 'info').length, 0);
    
    // Markdown отчет / Markdown есеп
    let report = `# 🔍 AI Код Тексеру Есебі - GoCart

**Күні:** ${new Date().toLocaleString('kk-KZ')}  
**Git Branch:** ${gitInfo.branch}  
**Commit:** ${gitInfo.commit}  
**Автор:** ${gitInfo.author}  
**Репозиторий:** https://github.com/Nurls1xm/FinalProject.git

---

## 📊 Статистика

- **Барлығы талданған файлдар:** ${files.length}
- **Барлығы табылған мәселелер:** ${totalIssues}
  - 🔴 Қателер: ${errorCount}
  - 🟡 Ескертулер: ${warningCount}
  - 🔵 Ақпарат: ${infoCount}

---

## 🎯 Сапа бағасы

`;

    if (errorCount === 0 && warningCount === 0) {
        report += `### ✅ ӨТЕ ЖАҚСЫ!\nКод сапа стандарттарына сәйкес келеді.\n\n`;
    } else if (errorCount === 0 && warningCount < 10) {
        report += `### ✅ ЖАҚСЫ\nШағын мәселелер табылды.\n\n`;
    } else if (errorCount < 5) {
        report += `### ⚠️ НАЗАР АУДАРУ ҚАЖЕТ\nТүзету қажет мәселелер табылды.\n\n`;
    } else {
        report += `### ❌ СЫНИ\nДереу түзету қажет маңызды мәселелер табылды!\n\n`;
    }

    // AI анализ / AI талдау
    if (aiAnalysis) {
        report += `## 🤖 AI Талдауы\n\n${aiAnalysis}\n\n---\n\n`;
    }

    // Детальные проблемы / Толық мәселелер
    if (totalIssues > 0) {
        report += `## 📋 Толық есеп\n\n`;
        
        // Группируем по severity / Severity бойынша топтау
        const errorFiles = analysisResults.filter(r => r.issues.some(i => i.severity === 'error'));
        const warningFiles = analysisResults.filter(r => r.issues.some(i => i.severity === 'warning'));
        
        if (errorFiles.length > 0) {
            report += `### 🔴 Сыни қателер\n\n`;
            errorFiles.forEach(result => {
                const errors = result.issues.filter(i => i.severity === 'error');
                if (errors.length > 0) {
                    report += `#### \`${result.file}\`\n\n`;
                    errors.forEach(issue => {
                        report += `- **Жол ${issue.line}:** ${issue.message} \`[${issue.rule}]\`\n`;
                    });
                    report += `\n`;
                }
            });
        }
        
        if (warningFiles.length > 0 && warningFiles.length <= 20) {
            report += `### 🟡 Ескертулер\n\n`;
            warningFiles.forEach(result => {
                const warnings = result.issues.filter(i => i.severity === 'warning');
                if (warnings.length > 0) {
                    report += `#### \`${result.file}\`\n\n`;
                    warnings.slice(0, 5).forEach(issue => {
                        report += `- **Жол ${issue.line}:** ${issue.message} \`[${issue.rule}]\`\n`;
                    });
                    if (warnings.length > 5) {
                        report += `- *...және тағы ${warnings.length - 5} ескерту*\n`;
                    }
                    report += `\n`;
                }
            });
        }
    }

    report += `---

## 💡 Ұсыныстар және түзету жолдары

### 1. 🔴 Құпия сөздерді қауіпсіз сақтау

**Мәселе:** Хардкод құпия сөздер, API кілттері, токендер кодта тікелей жазылған.

**Неге қауіпті:** 
- Git репозиторийінде сақталады
- Кез келген адам көре алады
- Қауіпсіздік тәуекелі

**Қалай түзету:**

\`\`\`javascript
// ❌ ДҰРЫС ЕМЕС - Хардкод
const apiKey = "sk-1234567890abcdef";
const dbPassword = "mypassword123";
const token = "ghp_abcdefghijklmnop";

// ✅ ДҰРЫС - .env файлын қолдану
const apiKey = process.env.API_KEY;
const dbPassword = process.env.DB_PASSWORD;
const token = process.env.GITHUB_TOKEN;
\`\`\`

**.env файлына қосу:**
\`\`\`bash
API_KEY=sk-1234567890abcdef
DB_PASSWORD=mypassword123
GITHUB_TOKEN=ghp_abcdefghijklmnop
\`\`\`

**.gitignore-ге қосу:**
\`\`\`
.env
.env.local
*.key
credentials.json
\`\`\`

---

### 2. 🟡 console.log жою

**Мәселе:** Production кодында console.log қалған.

**Неге жою керек:**
- Өнімділікті төмендетеді
- Қауіпсіздік ақпаратын ашады
- Браузер консолін ластайды

**Қалай түзету:**

\`\`\`javascript
// ❌ ДҰРЫС ЕМЕС
console.log('User data:', userData);
console.log('API response:', response);
console.error('Error:', error);

// ✅ ДҰРЫС - Жою немесе logger қолдану
// Опция 1: Толығымен жою
// (жоғарыдағы жолдарды жою)

// Опция 2: Logger қолдану
import logger from '@/lib/logger';
logger.debug('User data:', userData);
logger.info('API response:', response);
logger.error('Error:', error);

// Опция 3: Development-та ғана
if (process.env.NODE_ENV === 'development') {
  console.log('Debug info:', data);
}
\`\`\`

**Барлық console.log табу:**
\`\`\`bash
# Барлық файлдарда іздеу
grep -r "console.log" app/ components/ lib/

# Автоматты жою (сақ болыңыз!)
# sed -i '/console.log/d' файл.js
\`\`\`

---

### 3. 🟡 var орнына let/const қолдану

**Мәселе:** Ескі \`var\` синтаксисі қолданылуда.

**Неге өзгерту керек:**
- \`var\` function scope (қауіпті)
- \`let/const\` block scope (қауіпсіз)
- Қазіргі заманғы стандарт

**Қалай түзету:**

\`\`\`javascript
// ❌ ДҰРЫС ЕМЕС
var count = 0;
var userName = 'John';
var isActive = true;

// ✅ ДҰРЫС
const count = 0;           // Өзгермейтін мән
let userName = 'John';     // Өзгеретін мән
const isActive = true;     // Өзгермейтін мән

// Мысал: Цикл
// ❌ ДҰРЫС ЕМЕС
for (var i = 0; i < 10; i++) {
  // ...
}

// ✅ ДҰРЫС
for (let i = 0; i < 10; i++) {
  // ...
}
\`\`\`

**Автоматты түзету:**
\`\`\`bash
# ESLint автоматты түзету
npm run lint -- --fix
\`\`\`

---

### 4. 🟡 Ұзын жолдарды бөлу

**Мәселе:** 120 таңбадан ұзын жолдар.

**Неге бөлу керек:**
- Оқуға қиын
- Code review қиындайды
- Экранға сыймайды

**Қалай түзету:**

\`\`\`javascript
// ❌ ДҰРЫС ЕМЕС - Ұзын жол
const message = "This is a very long string that exceeds the maximum line length and should be split into multiple lines for better readability";

// ✅ ДҰРЫС - Бірнеше жолға бөлу
const message = 
  "This is a very long string that exceeds the maximum " +
  "line length and should be split into multiple lines " +
  "for better readability";

// Немесе template literals
const message = \`
  This is a very long string that exceeds the maximum
  line length and should be split into multiple lines
  for better readability
\`.trim();

// Функция параметрлері
// ❌ ДҰРЫС ЕМЕС
function createUser(firstName, lastName, email, phoneNumber, address, city, country, postalCode) {
  // ...
}

// ✅ ДҰРЫС
function createUser(
  firstName,
  lastName,
  email,
  phoneNumber,
  address,
  city,
  country,
  postalCode
) {
  // ...
}

// Немесе объект қолдану
function createUser({ firstName, lastName, email, phoneNumber, address }) {
  // ...
}
\`\`\`

---

### 5. 🔵 TODO/FIXME аяқтау

**Мәселе:** Аяқталмаған TODO/FIXME комментарийлер.

**Қалай түзету:**

\`\`\`javascript
// ❌ TODO қалдырмау
// TODO: Implement this feature
function processPayment() {
  // Empty function
}

// ✅ ДҰРЫС - Іске асыру
function processPayment(amount, currency) {
  // Validate input
  if (!amount || amount <= 0) {
    throw new Error('Invalid amount');
  }
  
  // Process payment
  const result = paymentGateway.charge({
    amount,
    currency: currency || 'KZT'
  });
  
  return result;
}

// Егер уақыт болмаса - Issue жасау
// GitHub Issue: #123 - Implement payment processing
function processPayment() {
  throw new Error('Not implemented yet. See issue #123');
}
\`\`\`

---

### 6. 📝 ESLint ережелерін орындау

**Қалай тексеру:**
\`\`\`bash
# Lint тексеру
npm run lint

# Автоматты түзету
npm run lint -- --fix
\`\`\`

**Жалпы ережелер:**
- Тырнақшалар: бір түрін қолдану (' немесе ")
- Жолдың соңында ; қою
- Indent: 2 немесе 4 бос орын
- Бос жолдар: функциялар арасында

---

### 7. 🧪 Unit тесттер қосу

**Неге қажет:**
- Қателерді ерте табу
- Refactoring қауіпсіз
- Құжаттама ретінде

**Мысал тест:**
\`\`\`javascript
// utils/formatPrice.test.js
import { formatPrice } from './formatPrice';

describe('formatPrice', () => {
  test('форматтайды теңгемен', () => {
    expect(formatPrice(1000)).toBe('1,000 ₸');
  });
  
  test('0 мәнін өңдейді', () => {
    expect(formatPrice(0)).toBe('0 ₸');
  });
  
  test('үлкен сандарды өңдейді', () => {
    expect(formatPrice(1000000)).toBe('1,000,000 ₸');
  });
});
\`\`\`

**Тесттерді іске қосу:**
\`\`\`bash
npm test
\`\`\`

---

### 8. 📖 JSDoc құжаттама

**Күрделі функцияларды құжаттау:**

\`\`\`javascript
/**
 * Пайдаланушы профилін жаңартады
 * 
 * @param {string} userId - Пайдаланушы ID
 * @param {Object} data - Жаңарту деректері
 * @param {string} data.name - Жаңа аты
 * @param {string} data.email - Жаңа email
 * @returns {Promise<User>} Жаңартылған пайдаланушы
 * @throws {Error} Егер пайдаланушы табылмаса
 * 
 * @example
 * const user = await updateUserProfile('123', {
 *   name: 'Нұрлан',
 *   email: 'nurlan@example.com'
 * });
 */
async function updateUserProfile(userId, data) {
  // Implementation
}
\`\`\`

---

### 9. 🔧 Жалпы түзету тәртібі

**1-қадам: Сыни қателерді түзету (🔴)**
\`\`\`bash
# Құпия сөздерді .env-ке көшіру
# Хардкод credentials жою
\`\`\`

**2-қадам: Ескертулерді түзету (🟡)**
\`\`\`bash
# console.log жою
npm run lint -- --fix
\`\`\`

**3-қадам: TODO аяқтау (🔵)**
\`\`\`bash
# TODO функцияларды іске асыру
# Немесе GitHub Issues жасау
\`\`\`

**4-қадам: Тестілеу**
\`\`\`bash
npm run lint
npm test
npm run build
\`\`\`

**5-қадам: Commit және Push**
\`\`\`bash
git add .
git commit -m "fix: Resolve code review issues"
git push origin main
\`\`\`

---

### 10. 📚 Пайдалы ресурстар

**Құжаттама:**
- Next.js: https://nextjs.org/docs
- React: https://react.dev
- Prisma: https://www.prisma.io/docs

**Құралдар:**
- ESLint: https://eslint.org
- Prettier: https://prettier.io
- Jest: https://jestjs.io

**Best Practices:**
- Clean Code принциптері
- SOLID принциптері
- DRY (Don't Repeat Yourself)
- KISS (Keep It Simple, Stupid)

---

**Жасалды:** AI Код Тексеру Боты  
**Нұсқа:** 1.0.0
`;

    // Сохраняем Markdown отчет / Markdown есепті сақтау
    const reportPath = path.join(CONFIG.outputDir, CONFIG.reportFile);
    fs.writeFileSync(reportPath, report);
    
    // Создаем TXT версию для Telegram / Telegram үшін TXT нұсқасын жасау
    const txtReport = report
        .replace(/^#+ /gm, '')
        .replace(/\*\*/g, '')
        .replace(/`/g, '')
        .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1');
    
    const txtPath = path.join(CONFIG.outputDir, 'code-review-report.txt');
    fs.writeFileSync(txtPath, txtReport);
    
    // Сохраняем JSON данные / JSON деректерді сақтау
    const jsonData = {
        timestamp,
        gitInfo,
        statistics: {
            totalFiles: files.length,
            totalIssues,
            errorCount,
            warningCount,
            infoCount
        },
        files: analysisResults,
        aiAnalysis
    };
    
    const jsonPath = path.join(CONFIG.outputDir, CONFIG.jsonFile);
    fs.writeFileSync(jsonPath, JSON.stringify(jsonData, null, 2));
    
    log(`✅ Есеп сақталды: ${reportPath}`, 'green');
    log(`✅ TXT есеп: ${txtPath}`, 'green');
    log(`✅ JSON деректері: ${jsonPath}`, 'green');
    
    return { report, reportPath, txtPath, jsonData };
}

// Отправка уведомления в Telegram / Telegram-ға хабарландыру жіберу
async function sendTelegramNotification(summary) {
    if (!CONFIG.telegramBotToken || !CONFIG.telegramChatId) {
        log('⚠️  Telegram бапталмаған, хабарландыруды өткізіп жіберу', 'yellow');
        return;
    }
    
    const message = `🔍 <b>AI Код Тексеру - GoCart</b>

📊 <b>Статистика:</b>
• Файлдар: ${summary.totalFiles}
• Мәселелер: ${summary.totalIssues}
  🔴 Қателер: ${summary.errorCount}
  🟡 Ескертулер: ${summary.warningCount}

🎯 <b>Баға:</b> ${summary.quality}

📎 Толық есеп файлда қоса берілген`;

    try {
        const https = require('https');
        const FormData = require('form-data');
        
        // Сначала отправляем текстовое сообщение / Алдымен мәтіндік хабарламаны жіберу
        const querystring = require('querystring');
        const textData = querystring.stringify({
            chat_id: CONFIG.telegramChatId,
            text: message,
            parse_mode: 'HTML'
        });
        
        await new Promise((resolve, reject) => {
            const options = {
                hostname: 'api.telegram.org',
                port: 443,
                path: `/bot${CONFIG.telegramBotToken}/sendMessage`,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Content-Length': Buffer.byteLength(textData)
                }
            };
            
            const req = https.request(options, (res) => {
                res.on('data', () => {});
                res.on('end', () => resolve());
            });
            
            req.on('error', reject);
            req.write(textData);
            req.end();
        });
        
        // Затем отправляем файл / Содан кейін файлды жіберу
        if (summary.txtPath && fs.existsSync(summary.txtPath)) {
            const form = new FormData();
            form.append('chat_id', CONFIG.telegramChatId);
            form.append('document', fs.createReadStream(summary.txtPath));
            form.append('caption', '📄 AI Код Тексеру - Толық Есеп');
            
            await new Promise((resolve, reject) => {
                form.submit(`https://api.telegram.org/bot${CONFIG.telegramBotToken}/sendDocument`, (err, res) => {
                    if (err) {
                        reject(err);
                    } else {
                        res.on('data', () => {});
                        res.on('end', () => resolve());
                    }
                });
            });
            
            log('✅ Telegram хабарландыруы және файл жіберілді', 'green');
        } else {
            log('✅ Telegram хабарландыруы жіберілді', 'green');
        }
        
    } catch (error) {
        log(`❌ Telegram-ға жіберу қатесі: ${error.message}`, 'red');
    }
}

// Главная функция / Негізгі функция
async function main() {
    log('\n' + '='.repeat(60), 'bright');
    log('🚀 AI КОД ТЕКСЕРУ - GOCART ЖОБАСЫ', 'bright');
    log('='.repeat(60) + '\n', 'bright');
    
    try {
        // 1. Получаем список файлов / Файлдар тізімін алу
        const files = getFilesToAnalyze();
        
        if (files.length === 0) {
            log('❌ Талдауға файлдар табылмады', 'red');
            process.exit(1);
        }
        
        // 2. Статический анализ / Статикалық талдау
        log('\n🔍 Статикалық талдауды іске қосу...', 'cyan');
        const analysisResults = [];
        
        for (const file of files) {
            const issues = analyzeFileStatically(file.path);
            if (issues.length > 0) {
                analysisResults.push({
                    file: file.path,
                    issues
                });
            }
        }
        
        log(`✅ Статикалық талдау аяқталды`, 'green');
        
        // 3. AI анализ (опционально) / AI талдау (қосымша)
        const aiAnalysis = await analyzeWithAI(files);
        
        // 4. Git информация / Git ақпараты
        const gitInfo = getGitInfo();
        
        // 5. Генерация отчета / Есеп жасау
        const { report, reportPath, txtPath, jsonData } = generateReport(
            files,
            analysisResults,
            aiAnalysis,
            gitInfo
        );
        
        // 6. Вывод в консоль / Консольге шығару
        log('\n' + '='.repeat(60), 'bright');
        log('📊 ТАЛДАУ НӘТИЖЕЛЕРІ', 'bright');
        log('='.repeat(60), 'bright');
        log(`Талданған файлдар: ${files.length}`, 'cyan');
        log(`Табылған мәселелер: ${jsonData.statistics.totalIssues}`, 'yellow');
        log(`  🔴 Қателер: ${jsonData.statistics.errorCount}`, 'red');
        log(`  🟡 Ескертулер: ${jsonData.statistics.warningCount}`, 'yellow');
        log(`  🔵 Ақпарат: ${jsonData.statistics.infoCount}`, 'blue');
        log('='.repeat(60) + '\n', 'bright');
        
        // 7. Отправка в Telegram / Telegram-ға жіберу
        const quality = jsonData.statistics.errorCount === 0 && jsonData.statistics.warningCount === 0 
            ? '✅ ӨТЕ ЖАҚСЫ' 
            : jsonData.statistics.errorCount === 0 
            ? '✅ ЖАҚСЫ' 
            : jsonData.statistics.errorCount < 5 
            ? '⚠️ НАЗАР АУДАРУ ҚАЖЕТ' 
            : '❌ СЫНИ';
        
        await sendTelegramNotification({
            totalFiles: files.length,
            totalIssues: jsonData.statistics.totalIssues,
            errorCount: jsonData.statistics.errorCount,
            warningCount: jsonData.statistics.warningCount,
            quality,
            reportPath,
            txtPath
        });
        
        // 8. Код выхода / Шығу коды
        if (jsonData.statistics.errorCount > 0) {
            log('❌ Сыни қателер табылды!', 'red');
            process.exit(1);
        } else {
            log('✅ Талдау сәтті аяқталды!', 'green');
            process.exit(0);
        }
        
    } catch (error) {
        log(`\n❌ ҚАТЕ: ${error.message}`, 'red');
        console.error(error);
        process.exit(1);
    }
}

// Запуск
if (require.main === module) {
    main();
}

module.exports = { analyzeFileStatically, getFilesToAnalyze };
