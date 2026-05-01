const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Начало заполнения базы данных...');

  // Очистка существующих данных (опционально)
  // await prisma.rating.deleteMany();
  // await prisma.orderItem.deleteMany();
  // await prisma.order.deleteMany();
  // await prisma.product.deleteMany();
  // await prisma.store.deleteMany();
  // await prisma.address.deleteMany();
  // await prisma.coupon.deleteMany();
  // await prisma.user.deleteMany();

  // Создание пользователей
  const user1 = await prisma.user.upsert({
    where: { id: 'user_2example123456789' },
    update: {},
    create: {
      id: 'user_2example123456789',
      name: 'Ерлан Нұрланов',
      email: 'erlan@gocart.kz',
      image: '/assets/profile_pic1.jpg',
      cart: {},
    },
  });

  const user2 = await prisma.user.upsert({
    where: { id: 'user_2' },
    update: {},
    create: {
      id: 'user_2',
      name: 'Айгерім Сейтова',
      email: 'aigerim@gocart.kz',
      image: '/assets/profile_pic2.jpg',
      cart: {},
    },
  });

  console.log('✅ Пользователи созданы');

  // Создание магазина
  const store = await prisma.store.upsert({
    where: { id: 'store_example123' },
    update: {},
    create: {
      id: 'store_example123',
      userId: 'user_2example123456789',
      name: 'Бақытты дүкен',
      description: 'Бақытты дүкенде біз сауда-саттықтың қарапайым, ақылды және қанағаттанарлық болуы керек деп санаймыз.',
      username: 'happyshop',
      address: '3-қабат, Бақытты дүкен, Жаңа ғимарат, 123 көше, Алматы, Қазақстан',
      status: 'approved',
      isActive: true,
      logo: '/assets/happy_store.webp',
      email: 'happyshop@gocart.kz',
      contact: '+77771234567',
    },
  });

  console.log('✅ Магазин создан');

  // Создание товаров
  const products = [
    {
      id: 'prod_1',
      name: 'Заманауи үстел шамы',
      description: 'Заманауи дизайнмен жасалған үстел шамы. Кез келген бөлмеге өте қолайлы.',
      mrp: 18000,
      price: 12990,
      images: ['/assets/product_img1.png'],
      category: 'Безендіру',
      storeId: 'store_example123',
    },
    {
      id: 'prod_2',
      name: 'Ақылды динамик сұр',
      description: 'Заманауи дизайнмен жасалған ақылды динамик.',
      mrp: 25000,
      price: 18990,
      images: ['/assets/product_img2.png'],
      category: 'Динамиктер',
      storeId: 'store_example123',
    },
    {
      id: 'prod_3',
      name: 'Ақылды сағат ақ',
      description: 'Заманауи дизайнмен жасалған ақылды сағат.',
      mrp: 35000,
      price: 24990,
      images: ['/assets/product_img3.png'],
      category: 'Сағаттар',
      storeId: 'store_example123',
    },
    {
      id: 'prod_4',
      name: 'Сымсыз құлаққап',
      description: 'Заманауи дизайнмен жасалған сымсыз құлаққап.',
      mrp: 32000,
      price: 22990,
      images: ['/assets/product_img4.png'],
      category: 'Құлаққаптар',
      storeId: 'store_example123',
    },
    {
      id: 'prod_5',
      name: 'Ақылды сағат қара',
      description: 'Заманауи дизайнмен жасалған ақылды сағат.',
      mrp: 28000,
      price: 19990,
      images: ['/assets/product_img5.png'],
      category: 'Сағаттар',
      storeId: 'store_example123',
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {},
      create: product,
    });
  }

  console.log('✅ Товары созданы');

  // Создание купонов
  const coupons = [
    {
      code: 'NEW20',
      description: 'Жаңа пайдаланушыларға 20% жеңілдік',
      discount: 20,
      forNewUser: true,
      forMember: false,
      isPublic: false,
      expiresAt: new Date('2026-12-31'),
    },
    {
      code: 'OFF10',
      description: 'Барлық пайдаланушыларға 10% жеңілдік',
      discount: 10,
      forNewUser: false,
      forMember: false,
      isPublic: true,
      expiresAt: new Date('2026-12-31'),
    },
  ];

  for (const coupon of coupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {},
      create: coupon,
    });
  }

  console.log('✅ Купоны созданы');

  // Создание адреса
  const address = await prisma.address.create({
    data: {
      userId: 'user_2example123456789',
      name: 'Ерлан Нұрланов',
      email: 'erlan@gocart.kz',
      street: 'Абай даңғылы 123',
      city: 'Алматы',
      state: 'Алматы облысы',
      zip: '050000',
      country: 'Қазақстан',
      phone: '+77771234567',
    },
  });

  console.log('✅ Адрес создан');

  console.log('🎉 База данных успешно заполнена!');
}

main()
  .catch((e) => {
    console.error('❌ Ошибка при заполнении базы данных:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
