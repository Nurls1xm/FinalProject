import gs_logo from "./gs_logo.jpg"
import happy_store from "./happy_store.webp"
import upload_area from "./upload_area.svg"
import hero_model_img from "./hero_model_img.png"
import hero_product_img1 from "./hero_product_img1.png"
import hero_product_img2 from "./hero_product_img2.png"
import product_img1 from "./product_img1.png"
import product_img2 from "./product_img2.png"
import product_img3 from "./product_img3.png"
import product_img4 from "./product_img4.png"
import product_img5 from "./product_img5.png"
import product_img6 from "./product_img6.png"
import product_img7 from "./product_img7.png"
import product_img8 from "./product_img8.png"
import product_img9 from "./product_img9.png"
import product_img10 from "./product_img10.png"
import product_img11 from "./product_img11.png"
import product_img12 from "./product_img12.png"
import { ClockFadingIcon, HeadsetIcon, SendIcon } from "lucide-react";
import profile_pic1 from "./profile_pic1.jpg"
import profile_pic2 from "./profile_pic2.jpg"
import profile_pic3 from "./profile_pic3.jpg"

export const assets = {
    upload_area, hero_model_img,
    hero_product_img1, hero_product_img2, gs_logo,
    product_img1, product_img2, product_img3, product_img4, product_img5, product_img6,
    product_img7, product_img8, product_img9, product_img10, product_img11, product_img12,
}

export const categories = ["Құлаққаптар", "Динамиктер", "Сағаттар", "Смартфондар", "Тышқан", "Безендіру"];

export const dummyRatingsData = [
    { id: "rat_1", rating: 4.2, review: "Алғашында күмәнданғанмын, бірақ бұл өнім менің ойлағаннан да жақсы болып шықты. Сапасы жоғары, пайдалануға оңай және уәде етілгеннің бәрін орындайды. Достарыма ұсынып қойдым және болашақта тағы да сатып аламын.", user: { name: 'Кристин Уотсон', image: profile_pic1 }, productId: "prod_1", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Bluetooth динамиктері', category:'Электроника', id:'prod_1'} },
    { id: "rat_2", rating: 5.0, review: "Бұл өнім керемет. Мен оны жақсы көремін! Сіз оны өте қарапайым етіп жасадыңыз. Менің жаңа сайтым ескісімен салыстырғанда әлдеқайда жылдам және пайдалануға оңай.", user: { name: 'Дженни Уилсон', image: profile_pic2 }, productId: "prod_2", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Bluetooth динамиктері', category:'Электроника', id:'prod_1'} },
    { id: "rat_3", rating: 4.1, review: "Бұл өнім таңғажайып. Мен оны жақсы көремін! Сіз оны өте қарапайым етіп жасадыңыз. Менің жаңа сайтым ескісімен салыстырғанда әлдеқайда жылдам және пайдалануға оңай.", user: { name: 'Бесси Купер', image: profile_pic3 }, productId: "prod_3", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Bluetooth динамиктері', category:'Электроника', id:'prod_1'} },
    { id: "rat_4", rating: 5.0, review: "Бұл өнім керемет. Мен оны жақсы көремін! Сіз оны өте қарапайым етіп жасадыңыз. Менің жаңа сайтым ескісімен салыстырғанда әлдеқайда жылдам және пайдалануға оңай.", user: { name: 'Кристин Уотсон', image: profile_pic1 }, productId: "prod_4", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Bluetooth динамиктері', category:'Электроника', id:'prod_1'} },
    { id: "rat_5", rating: 4.3, review: "Жалпы алғанда, мен бұл сатып алудан өте қанағаттанамын. Сипатталғандай жұмыс істейді және берік сезіледі. Бес жұлдыз бермеуімнің жалғыз себебі - кішкене мәселе болды (мысалы, орнату күтілгеннен ұзағырақ уақыт алды немесе қаптама сәл зақымдалған). Дегенмен, сенімді нұсқа іздеген кез келген адамға ұсынамын.", user: { name: 'Дженни Уилсон', image: profile_pic2 }, productId: "prod_5", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Bluetooth динамиктері', category:'Электроника', id:'prod_1'} },
    { id: "rat_6", rating: 5.0, review: "Бұл өнім керемет. Мен оны жақсы көремін! Сіз оны өте қарапайым етіп жасадыңыз. Менің жаңа сайтым ескісімен салыстырғанда әлдеқайда жылдам және пайдалануға оңай.", user: { name: 'Бесси Купер', image: profile_pic3 }, productId: "prod_6", createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)', product: { name: 'Bluetooth динамиктері', category:'Электроника', id:'prod_1'} },
]

export const dummyStoreData = {
    id: "store_1",
    userId: "user_1",
    name: "Бақытты дүкен",
    description: "Бақытты дүкенде біз сауда-саттықтың қарапайым, ақылды және қанағаттанарлық болуы керек деп санаймыз. Соңғы сән үрдістерін, жоғары сапалы электрониканы, үй заттарын немесе бірегей өмір салты өнімдерін іздесеңіз де - бізде бәрі бір цифрлық шатыр астында.",
    username: "happyshop",
    address: "3-қабат, Бақытты дүкен, Жаңа ғимарат, 123 көше, c сектор, Алматы, Қазақстан",
    status: "approved",
    isActive: true,
    logo: happy_store,
    email: "happyshop@example.com",
    contact: "+7 777 123 4567",
    createdAt: "2025-09-04T09:04:16.189Z",
    updatedAt: "2025-09-04T09:04:44.273Z",
    user: {
        id: "user_31dOriXqC4TATvc0brIhlYbwwc5",
        name: "Great Stack",
        email: "user.greatstack@gmail.com",
        image: gs_logo,
    }
}

export const productDummyData = [
    {
        id: "prod_1",
        name: "Заманауи үстел шамы",
        description: "Заманауи дизайнмен жасалған үстел шамы. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған. Аудио тәжірибеңізді осы құлаққаппен жақсартыңыз. 50 сағат үздіксіз ойнату уақытымен таза дыбыс әлеміне енуіңізге мүмкіндік береді.",
        mrp: 18000,
        price: 12990,
        images: [product_img1, product_img2, product_img3, product_img4],
        category: "Decoration",
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        rating: dummyRatingsData,
        createdAt: 'Sat Jul 29 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 29 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_2",
        name: "Ақылды динамик сұр",
        description: "Заманауи дизайнмен жасалған ақылды динамик. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған.",
        mrp: 25000,
        price: 18990,
        images: [product_img2],
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        category: "Speakers",
        rating: dummyRatingsData,
        createdAt: 'Sat Jul 28 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 28 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_3",
        name: "Ақылды сағат ақ",
        description: "Заманауи дизайнмен жасалған ақылды сағат. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған.",
        mrp: 35000,
        price: 24990,
        images: [product_img3],
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        category: "Watch",
        rating: dummyRatingsData,
        createdAt: 'Sat Jul 27 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 27 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_4",
        name: "Сымсыз құлаққап",
        description: "Заманауи дизайнмен жасалған сымсыз құлаққап. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған.",
        mrp: 32000,
        price: 22990,
        images: [product_img4],
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        category: "Headphones",
        rating: dummyRatingsData,
        createdAt: 'Sat Jul 26 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 26 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_5",
        name: "Ақылды сағат қара",
        description: "Заманауи дизайнмен жасалған ақылды сағат. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған.",
        mrp: 28000,
        price: 19990,
        images: [product_img5],
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        category: "Watch",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 25 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 25 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_6",
        name: "Қауіпсіздік камерасы",
        description: "Заманауи дизайнмен жасалған қауіпсіздік камерасы. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған.",
        mrp: 45000,
        price: 32990,
        images: [product_img6],
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        category: "Camera",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 25 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 25 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_7",
        name: "iPad үшін ақылды қалам",
        description: "Заманауи дизайнмен жасалған iPad үшін ақылды қалам. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған.",
        mrp: 55000,
        price: 42990,
        images: [product_img7],
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        category: "Pen",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 24 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 24 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_8",
        name: "Үй кинотеатры",
        description: "Заманауи дизайнмен жасалған үй кинотеатры. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған.",
        mrp: 85000,
        price: 64990,
        images: [product_img8],
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        category: "Theater",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 23 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 23 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_9",
        name: "Apple сымсыз құлаққаптар",
        description: "Заманауи дизайнмен жасалған Apple сымсыз құлаққаптар. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған.",
        mrp: 75000,
        price: 55990,
        images: [product_img9],
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        category: "Earbuds",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 22 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 22 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_10",
        name: "Apple ақылды сағат",
        description: "Заманауи дизайнмен жасалған Apple ақылды сағат. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған.",
        mrp: 250000,
        price: 189990,
        images: [product_img10],
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        category: "Watch",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 21 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 21 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_11",
        name: "RGB ойын тышқаны",
        description: "Заманауи дизайнмен жасалған RGB ойын тышқаны. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған.",
        mrp: 22000,
        price: 14990,
        images: [product_img11],
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        category: "Mouse",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 20 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 20 2025 14:51:25 GMT+0530 (India Standard Time)',
    },
    {
        id: "prod_12",
        name: "Ақылды үй тазалағыш робот",
        description: "Заманауи дизайнмен жасалған ақылды үй тазалағыш робот. Кез келген бөлмеге өте қолайлы. Жоғары сапалы материалдардан жасалған және өмір бойы кепілдікпен жабдықталған.",
        mrp: 180000,
        price: 129990,
        images: [product_img12],
        storeId: "seller_1",
        inStock: true,
        store: dummyStoreData,
        category: "Cleaner",
        rating: [...dummyRatingsData,...dummyRatingsData],
        createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)',
        updatedAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)',
    }
];

export const ourSpecsData = [
    { title: "Тегін жеткізу", description: "Әрбір тапсырысқа жылдам, тегін жеткізуден ләззат алыңыз - ешқандай шарт жоқ, тек сенімді жеткізу.", icon: SendIcon, accent: '#05DF72' },
    { title: "7 күн оңай қайтару", description: "Пікіріңіз өзгерді ме? Уайымдамаңыз. Кез келген тауарды 7 күн ішінде қайтарыңыз.", icon: ClockFadingIcon, accent: '#FF8904' },
    { title: "24/7 тұтынушыларды қолдау", description: "Біз сіз үшін мұндамыз. Тұтынушыларды қолдау қызметімізден маман көмегін алыңыз.", icon: HeadsetIcon, accent: '#A684FF' }
]

export const addressDummyData = {
    id: "addr_1",
    userId: "user_1",
    name: "Ерлан Нұрланов",
    email: "erlan@example.com",
    street: "Абай даңғылы 123",
    city: "Алматы",
    state: "Алматы облысы",
    zip: "050000",
    country: "Қазақстан",
    phone: "+77771234567",
    createdAt: 'Sat Jul 19 2025 14:51:25 GMT+0530 (India Standard Time)',
}

export const couponDummyData = [
    { code: "NEW20", description: "Жаңа пайдаланушыларға 20% жеңілдік", discount: 20, forNewUser: true, forMember: false, isPublic: false, expiresAt: "2026-12-31T00:00:00.000Z", createdAt: "2025-08-22T08:35:31.183Z" },
    { code: "NEW10", description: "Жаңа пайдаланушыларға 10% жеңілдік", discount: 10, forNewUser: true, forMember: false, isPublic: false, expiresAt: "2026-12-31T00:00:00.000Z", createdAt: "2025-08-22T08:35:50.653Z" },
    { code: "OFF20", description: "Барлық пайдаланушыларға 20% жеңілдік", discount: 20, forNewUser: false, forMember: false, isPublic: false, expiresAt: "2026-12-31T00:00:00.000Z", createdAt: "2025-08-22T08:42:00.811Z" },
    { code: "OFF10", description: "Барлық пайдаланушыларға 10% жеңілдік", discount: 10, forNewUser: false, forMember: false, isPublic: false, expiresAt: "2026-12-31T00:00:00.000Z", createdAt: "2025-08-22T08:42:21.279Z" },
    { code: "PLUS10", description: "Мүшелерге 10% жеңілдік", discount: 10, forNewUser: false, forMember: true, isPublic: false, expiresAt: "2027-03-06T00:00:00.000Z", createdAt: "2025-08-22T11:38:20.194Z" }
]

export const dummyUserData = {
    id: "user_31dQbH27HVtovbs13X2cmqefddM",
    name: "GreatStack",
    email: "greatstack@example.com",
    image: gs_logo,
    cart: {}
}

export const orderDummyData = [
    {
        id: "cmemm75h5001jtat89016h1p3",
        total: 31980,
        status: "DELIVERED",
        userId: "user_31dQbH27HVtovbs13X2cmqefddM",
        storeId: "cmemkqnzm000htat8u7n8cpte",
        addressId: "cmemm6g95001ftat8omv9b883",
        isPaid: false,
        paymentMethod: "COD",
        createdAt: "2025-08-22T09:15:03.929Z",
        updatedAt: "2025-08-22T09:15:50.723Z",
        isCouponUsed: true,
        coupon: dummyRatingsData[2],
        orderItems: [
            { orderId: "cmemm75h5001jtat89016h1p3", productId: "cmemlydnx0017tat8h3rg92hz", quantity: 1, price: 12990, product: productDummyData[0], },
            { orderId: "cmemm75h5001jtat89016h1p3", productId: "cmemlxgnk0015tat84qm8si5v", quantity: 1, price: 18990, product: productDummyData[1], }
        ],
        address: addressDummyData,
        user: dummyUserData
    },
    {
        id: "cmemm6jv7001htat8vmm3gxaf",
        total: 67970,
        status: "DELIVERED",
        userId: "user_31dQbH27HVtovbs13X2cmqefddM",
        storeId: "cmemkqnzm000htat8u7n8cpte",
        addressId: "cmemm6g95001ftat8omv9b883",
        isPaid: false,
        paymentMethod: "COD",
        createdAt: "2025-08-22T09:14:35.923Z",
        updatedAt: "2025-08-22T09:15:52.535Z",
        isCouponUsed: true,
        coupon: couponDummyData[0],
        orderItems: [
            { orderId: "cmemm6jv7001htat8vmm3gxaf", productId: "cmemm1f3y001dtat8liccisar", quantity: 1, price: 24990, product: productDummyData[2], },
            { orderId: "cmemm6jv7001htat8vmm3gxaf", productId: "cmemm0nh2001btat8glfvhry1", quantity: 1, price: 22990, product: productDummyData[3], },
            { orderId: "cmemm6jv7001htat8vmm3gxaf", productId: "cmemlz8640019tat8kz7emqca", quantity: 1, price: 19990, product: productDummyData[4], }
        ],
        address: addressDummyData,
        user: dummyUserData
    }
]

export const storesDummyData = [
    {
        id: "cmemkb98v0001tat8r1hiyxhn",
        userId: "user_31dOriXqC4TATvc0brIhlYbwwc5",
        name: "GreatStack",
        description: "GreatStack - бұл кодтау және технологияға байланысты тауарларды сатып алуға болатын білім беру нарығы",
        username: "greatstack",
        address: "123 Maplewood Drive Алматы, Қазақстан",
        status: "approved",
        isActive: true,
        logo: gs_logo,
        email: "greatstack@example.com",
        contact: "+7 777 123 4567",
        createdAt: "2025-08-22T08:22:16.189Z",
        updatedAt: "2025-08-22T08:22:44.273Z",
        user: dummyUserData,
    },
    {
        id: "cmemkqnzm000htat8u7n8cpte",
        userId: "user_31dQbH27HVtovbs13X2cmqefddM",
        name: "Бақытты дүкен",
        description: "Бақытты дүкенде біз сауда-саттықтың қарапайым, ақылды және қанағаттанарлық болуы керек деп санаймыз. Соңғы сән үрдістерін, жоғары сапалы электрониканы, үй заттарын немесе бірегей өмір салты өнімдерін іздесеңіз де - бізде бәрі бір цифрлық шатыр астында.",
        username: "happyshop",
        address: "3-қабат, Бақытты дүкен, Жаңа ғимарат, 123 көше, c сектор, Алматы, Қазақстан",
        status: "approved",
        isActive: true,
        logo: happy_store,
        email: "happyshop@example.com",
        contact: "+7 777 123 4567",
        createdAt: "2025-08-22T08:34:15.155Z",
        updatedAt: "2025-08-22T08:34:47.162Z",
        user: dummyUserData,
    }
]

export const dummyAdminDashboardData = {
    "orders": 6,
    "stores": 2,
    "products": 12,
    "revenue": "1456890",
    "allOrders": [
        { "createdAt": "2025-08-20T08:46:58.239Z", "total": 55990 },
        { "createdAt": "2025-08-22T08:46:21.818Z", "total": 42990 },
        { "createdAt": "2025-08-22T08:45:59.587Z", "total": 32990 },
        { "createdAt": "2025-08-23T09:15:03.929Z", "total": 189990 },
        { "createdAt": "2025-08-23T09:14:35.923Z", "total": 129990 },
        { "createdAt": "2025-08-23T11:44:29.713Z", "total": 64990 },
        { "createdAt": "2025-08-24T09:15:03.929Z", "total": 189990 },
        { "createdAt": "2025-08-24T09:14:35.923Z", "total": 129990 },
        { "createdAt": "2025-08-24T11:44:29.713Z", "total": 64990 },
        { "createdAt": "2025-08-24T11:56:29.713Z", "total": 22990 },
        { "createdAt": "2025-08-25T11:44:29.713Z", "total": 64990 },
        { "createdAt": "2025-08-25T09:15:03.929Z", "total": 189990 },
        { "createdAt": "2025-08-25T09:14:35.923Z", "total": 129990 },
        { "createdAt": "2025-08-25T11:44:29.713Z", "total": 64990 },
        { "createdAt": "2025-08-25T11:56:29.713Z", "total": 22990 },
        { "createdAt": "2025-08-25T11:30:29.713Z", "total": 42990 }
    ]
}

export const dummyStoreDashboardData = {
    "ratings": dummyRatingsData,
    "totalOrders": 2,
    "totalEarnings": 99950,
    "totalProducts": 5
}