# GoCart - Электрондық коммерция платформасы

## Жоба туралы

GoCart - Next.js, React және TypeScript негізінде жасалған заманауи электрондық коммерция платформасы. Жоба DevOps практикаларын қолдана отырып, отказоустойчивую, қауіпсіз және масштабталатын серверлік орта құруға арналған.

## Жобаның мақсаты

Заманауи DevOps-практикаларды қолдана отырып, веб-қосымша үшін отказоустойчивую, қорғалған және масштабталатын серверлік ортаны әзірлеу.

## Техникалық стек

**Frontend:**
- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Redux Toolkit

**Backend:**
- Node.js 18+
- PostgreSQL 15
- Prisma ORM
- Redis

**DevOps:**
- Docker & Docker Compose
- Nginx (Reverse Proxy)
- Prometheus & Grafana
- AlertManager
- Terraform
- Ansible

**Қауіпсіздік:**
- UFW Firewall
- Fail2Ban
- SSL/TLS (Let's Encrypt)
- SSH Hardening

## Жобаның модульдері

### Аяқталған модульдер (86/100 балл)

1. Фундамент (ОС) - 5 балл
   - Linux (Ubuntu/Debian)
   - Node.js 18+
   - Негізгі пакеттер

2. Қауіпсіздік және Желі - 10 балл
   - SSH Hardening
   - SSL/TLS сертификаттары
   - UFW Firewall
   - Nginx Reverse Proxy
   - Fail2Ban
   - Автоматты резервтік көшірме

3. Деректер (БД) - 20 балл
   - PostgreSQL 15
   - Prisma ORM
   - Миграциялар
   - Seed деректері
   - Қашықтан қол жеткізу

4. Әзірлеу (App) - 25 балл
   - Next.js қосымшасы
   - Қазақ тіліндегі интерфейс
   - Себет және төлем функционалы
   - Responsive дизайн

5. Контейнерлеу - 9 балл
   - Docker конфигурациясы
   - Docker Compose
   - Multi-stage build
   - Nginx, PostgreSQL, Redis

6. Нұсқаны басқару - 6 балл
   - Git репозиторийі
   - GitHub интеграциясы
   - .gitignore конфигурациясы

7. Бақылау - 11 балл
   - Prometheus (метрикаларды жинау)
   - Grafana (визуализация)
   - Node Exporter (жүйелік метрикалар)
   - AlertManager (ескертулер)
   - Telegram Bot (хабарландырулар)

### Әзірлеу кезеңінде

8. Интеллектуалды қабат - 9 балл
   - AI-ассистент интеграциясы
   - OpenAI API

9. Автоматтандыру (IaC) - 5 балл
   - Terraform
   - Ansible

## Жылдам бастау

### Алдын ала талаптар

- Node.js 18 немесе жоғары
- Docker және Docker Compose
- Git
- npm немесе yarn

### Орнату

1. Репозиторийді клондау:
```bash
git clone <repository-url>
cd gocart
```

2. Тәуелділіктерді орнату:
```bash
npm install
```

3. Орта айнымалыларын конфигурациялау:
```bash
cp .env.example .env
# .env файлын өңдеп, нақты мәндерді орнатыңыз
```

4. Әзірлеу режимінде іске қосу:
```bash
npm run dev
```

5. Браузерде ашу:
```
http://localhost:3000
```

## Docker арқылы іске қосу

### Барлық қызметтерді іске қосу

```bash
# Docker контейнерлерін іске қосу
./docker/start.sh

# Немесе қолмен
docker-compose up -d
```

### Деректер базасын баптау

```bash
# Деректер базасын инициализациялау
./scripts/db-setup.sh

# Prisma Studio ашу (GUI)
npm run prisma:studio
```

### Қауіпсіздікті баптау

```bash
# Қауіпсіздік параметрлерін орнату (sudo қажет)
sudo ./scripts/security-setup.sh

# SSL сертификаттарын баптау
sudo ./docker/nginx/ssl-setup.sh
```

### Бақылауды іске қосу

```bash
# Telegram ботын жасау (BotFather арқылы)
# Chat ID алу (userinfobot арқылы)
# .env файлына қосу:
# TELEGRAM_BOT_TOKEN=your_token
# TELEGRAM_CHAT_ID=your_chat_id

# Бақылауды іске қосу
cd monitoring
./start-monitoring.sh
```

## Қолжетімді командалар

### Әзірлеу

```bash
npm run dev              # Әзірлеу режимі
npm run build            # Production құрастыру
npm run start            # Production іске қосу
npm run lint             # Кодты тексеру
```

### Prisma

```bash
npm run prisma:generate  # Клиентті генерациялау
npm run prisma:migrate   # Миграция жасау
npm run prisma:seed      # Деректермен толтыру
npm run prisma:studio    # GUI ашу
npm run db:push          # Өзгерістерді қолдану
```

### Docker

```bash
docker-compose up -d     # Барлық қызметтерді іске қосу
docker-compose down      # Тоқтату
docker-compose logs -f   # Логтарды қарау
docker-compose restart   # Қайта іске қосу
docker-compose ps        # Статус
```

## Жобаның құрылымы

```
gocart/
├── app/                    # Next.js қосымшасы
│   ├── (public)/          # Ашық беттер
│   ├── admin/             # Әкімші панелі
│   └── store/             # Сатушы панелі
├── components/            # React компоненттері
├── lib/                   # Redux store, Prisma
├── prisma/                # Деректер базасы
│   ├── schema.prisma     # БД схемасы
│   └── seed.js           # Тестілік деректер
├── docker/                # Docker конфигурациялары
│   ├── nginx/            # Nginx конфигурациясы
│   ├── postgres/         # PostgreSQL инициализациясы
│   └── start.sh          # Іске қосу скрипті
├── scripts/               # Утилиталар
│   ├── db-setup.sh       # БД баптау
│   └── security-setup.sh # Қауіпсіздік баптау
├── monitoring/            # Бақылау жүйесі
│   ├── prometheus/       # Prometheus конфигурациясы
│   ├── grafana/          # Grafana дашбордтары
│   ├── alertmanager/     # Ескертулер
│   └── telegram-bot/     # Telegram бот
├── docker-compose.yml     # Оркестрация
├── Dockerfile            # Қосымша образы
└── .env.example          # Орта айнымалылары мысалы
```

## Қолжетімді қызметтер

### Әзірлеу

- Қосымша: http://localhost:3000
- Prisma Studio: http://localhost:5555

### Production

- Nginx (Reverse Proxy): http://localhost
- PostgreSQL: localhost:5432
- Redis: localhost:6379

### Бақылау

- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001 (admin/admin2747)
- AlertManager: http://localhost:9093
- Node Exporter: http://localhost:9100/metrics
- cAdvisor: http://localhost:8080

## Негізгі функциялар

- Көп тілді интерфейс (Қазақ тілі)
- Redux арқылы себет
- Анимацияланған төлем визуализациясы
- Responsive дизайн
- Мекенжай модальдық терезелері
- Форма валидациясы
- Телефон нөмірлерін форматтау (+7)
- Өнім каталогы
- Іздеу функциясы
- Пайдаланушы аутентификациясы (әзірлеу кезеңінде)

## Қауіпсіздік

### Іске асырылған

- SSH Hardening (root login өшірілген)
- UFW Firewall (22, 80, 443 порттары)
- Fail2Ban (брутфорс шабуылдарынан қорғау)
- SSL/TLS сертификаттары
- Nginx Security Headers
- Rate Limiting
- Автоматты резервтік көшірме
- Артықшылықсыз пайдаланушы

### Ұсыныстар

1. Барлық әдепкі парольдерді өзгертіңіз
2. SSL сертификатын баптаңыз
3. Firewall қосыңыз
4. Fail2Ban баптаңыз
5. Автоматты резервтік көшірмелерді баптаңыз
6. Логтарды тұрақты тексеріңіз

## Бақылау және ескертулер

### Автоматты ескертулер

Жүйе Telegram арқылы автоматты түрде хабарландырады:

**Сыни (бірден):**
- CPU > 95% (2 минуттан артық)
- Жад > 95% (2 минуттан артық)
- Диск < 5% (1 минуттан артық)
- Қызмет қолжетімсіз
- Деректер базасы қолжетімсіз

**Ескертулер:**
- CPU > 80% (5 минуттан артық)
- Жад > 85% (5 минуттан артық)
- Диск < 15% (5 минуттан артық)
- Жоғары қате жиілігі
- Баяу сұраулар

### Telegram Bot командалары

```
/start - Бастау
/status - Барлық қызметтердің статусы
/metrics - Ағымдағы метрикалар
/cpu - Процессор жүктемесі
/memory - Жад пайдалануы
/disk - Бос орын
/containers - Docker контейнерлерінің статусы
/alerts - Белсенді ескертулер
/help - Көмек
```

## Резервтік көшірме

### Автоматты

- Кесте: Күн сайын таңғы 2:00-де
- Сақтау: 7 күн
- Орналасу: /var/backups/gocart/

### Қолмен

```bash
# Резервтік көшірме жасау
sudo /usr/local/bin/gocart-backup.sh

# Қалпына келтіру
psql -U gocart_user -d gocart_db < backup.sql
```

## Мәселелерді шешу

### Docker контейнері іске қоспайды

```bash
docker-compose down
docker-compose up -d
docker-compose logs
```

### Деректер базасына қосылу қатесі

1. DATABASE_URL тексеріңіз .env файлында
2. PostgreSQL статусын тексеріңіз: `docker ps | grep postgres`
3. Логтарды қараңыз: `docker logs gocart-postgres`

### Prisma Client табылмады

```bash
npm run prisma:generate
```

### Telegram бот жауап бермейді

1. Токен мен Chat ID тексеріңіз .env файлында
2. Логтарды қараңыз: `docker logs gocart-telegram-bot`
3. Бот іске қосылғанын тексеріңіз: `docker ps | grep telegram`

## Өнімділік

### Оптимизация

- Redis кэштеуді пайдаланыңыз
- Nginx-те Gzip қосыңыз
- Суреттерді оптимизациялаңыз
- Статикалық файлдар үшін CDN пайдаланыңыз
- БД-да индекстерді баптаңыз

## Келесі қадамдар

1. AI-ассистентті қосу (9 балл)
   - OpenAI API интеграциясы
   - Қолдау чат-боты

2. Автоматтандыру (5 балл)
   - Terraform инфрақұрылымы
   - Ansible конфигурациясы

## Үлес қосу

Бұл білім беру жобасы. Үлес қосқыңыз келсе:

1. Репозиторийді fork жасаңыз
2. Feature branch жасаңыз
3. Өзгерістерді commit жасаңыз
4. Branch-ке push жасаңыз
5. Pull Request ашыңыз

## Лицензия

Бұл жоба білім беру мақсатында жасалған.

## Байланыс

- Email: admin@gocart.kz
- Телефон: +7 777 123 4567
- Мекенжай: Алматы, Қазақстан

## Авторлар

- Әзірлеуші: Nurls1xm
- Оқу орны: Astana IT University
- Курс: Серверлік инфрақұрылымды жобалау және іске асыру

---

Жоба статусы: Белсенді әзірлеу
Соңғы жаңарту: 2026 жылдың 29 сәуірі
Нұсқа: 1.0.0
