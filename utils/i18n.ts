import { Language } from '../types';

// Transliteration Map (Latin -> Cyrillic)
const latToCyr: Record<string, string> = {
  "a": "а", "b": "б", "d": "д", "e": "э", "f": "ф", "g": "г", "h": "ҳ", "i": "и", "j": "ж", "k": "к", "l": "л", "m": "м", "n": "н", "o": "о", "p": "п", "q": "қ", "r": "р", "s": "с", "t": "т", "u": "у", "v": "в", "x": "х", "y": "й", "z": "з",
  "o'": "ў", "g'": "ғ", "sh": "ш", "ch": "ч", "ng": "нг", "ye": "е", "yo": "ё", "yu": "ю", "ya": "я",
  "A": "А", "B": "Б", "D": "Д", "E": "Э", "F": "Ф", "G": "Г", "H": "Ҳ", "I": "И", "J": "Ж", "K": "К", "L": "Л", "M": "М", "N": "Н", "O": "О", "P": "П", "Q": "Қ", "R": "Р", "S": "С", "T": "Т", "U": "У", "V": "В", "X": "Х", "Y": "Й", "Z": "З",
  "O'": "Ў", "G'": "Ғ", "Sh": "Ш", "Ch": "Ч", "Ng": "Нг", "Ye": "Е", "Yo": "Ё", "Yu": "Ю", "Ya": "Я"
};

export const toCyrillic = (text: string): string => {
  let res = text;
  // Handle compound letters first
  res = res.replace(/Sh/g, "Ш").replace(/sh/g, "ш")
           .replace(/Ch/g, "Ч").replace(/ch/g, "ч")
           .replace(/Ng/g, "Нг").replace(/ng/g, "нг")
           .replace(/O'/g, "Ў").replace(/o'/g, "ў")
           .replace(/G'/g, "Ғ").replace(/g'/g, "ғ")
           .replace(/Ye/g, "Е").replace(/ye/g, "е")
           .replace(/Yo/g, "Ё").replace(/yo/g, "ё")
           .replace(/Yu/g, "Ю").replace(/yu/g, "ю")
           .replace(/Ya/g, "Я").replace(/ya/g, "я");

  return res.split('').map(char => latToCyr[char] || char).join('');
};

export const CATEGORIES_DICT: Record<string, Record<Language, string>> = {
  "Barchasi": { uz: "Barchasi", oz: "Барчаси", ru: "Все", en: "All" },
  "O'zbekiston": { uz: "O'zbekiston", oz: "Ўзбекистон", ru: "Узбекистан", en: "Uzbekistan" },
  "Jahon": { uz: "Jahon", oz: "Жаҳон", ru: "Мир", en: "World" },
  "Siyosat": { uz: "Siyosat", oz: "Сиёсат", ru: "Политика", en: "Politics" },
  "Iqtisodiyot": { uz: "Iqtisodiyot", oz: "Иқтисодиёт", ru: "Экономика", en: "Economy" },
  "Jamiyat": { uz: "Jamiyat", oz: "Жамият", ru: "Общество", en: "Society" },
  "Huquq": { uz: "Huquq", oz: "Ҳуқуқ", ru: "Право", en: "Law" },
  "Texnologiya": { uz: "Texnologiya", oz: "Технология", ru: "Технологии", en: "Technology" },
  "Avto": { uz: "Avto", oz: "Авто", ru: "Авто", en: "Auto" },
  "Sport": { uz: "Sport", oz: "Спорт", ru: "Спорт", en: "Sport" },
  "Madaniyat": { uz: "Madaniyat", oz: "Маданият", ru: "Культура", en: "Culture" },
  "Salomatlik": { uz: "Salomatlik", oz: "Саломатлик", ru: "Здоровье", en: "Health" },
  "Ta'lim": { uz: "Ta'lim", oz: "Таълим", ru: "Образование", en: "Education" },
  "Turizm": { uz: "Turizm", oz: "Туризм", ru: "Туризм", en: "Tourism" },
  "Ekologiya": { uz: "Ekologiya", oz: "Экология", ru: "Экология", en: "Ecology" },
  "Intervyu": { uz: "Intervyu", oz: "Интервью", ru: "Интервью", en: "Interview" },
  "Multimedia": { uz: "Multimedia", oz: "Мультимедиа", ru: "Мультимедиа", en: "Multimedia" },
};

// Define Primary Categories for the Top Row (Dynamic Island)
export const PRIMARY_CATS = ["Barchasi", "O'zbekiston", "Jahon", "Siyosat", "Iqtisodiyot", "Jamiyat"];

// The rest will be Secondary
export const SECONDARY_CATS = Object.keys(CATEGORIES_DICT).filter(key => !PRIMARY_CATS.includes(key));

export const TRANSLATIONS = {
  ui: {
    admin: { uz: "Admin", oz: "Админ", ru: "Админ", en: "Admin" },
    searchPlaceholder: { uz: "Izlash...", oz: "Излаш...", ru: "Поиск...", en: "Search..." },
    searchBtn: { uz: "Izlash", oz: "Излаш", ru: "Найти", en: "Search" },
    filter: { uz: "Filter", oz: "Фильтр", ru: "Фильтр", en: "Filter" },
    readMore: { uz: "O'qish", oz: "Ўқиш", ru: "Читать", en: "Read" },
    subscribe: { uz: "Obuna", oz: "Обуна", ru: "Подписаться", en: "Subscribe" },
    emailPlaceholder: { uz: "Elektron pochta...", oz: "Электрон почта...", ru: "Email адрес...", en: "Email address..." },
    footerDesc: { 
      uz: "O'zbekiston va jahon yangiliklarini sun'iy intellekt yordamida tahlil qiluvchi zamonaviy axborot portali.",
      oz: "Ўзбекистон ва жаҳон янгиликларини сунъий интеллект ёрдамида таҳлил қилувчи замонавий ахборот портали.",
      ru: "Современный информационный портал, анализирующий новости Узбекистана и мира с помощью искусственного интеллекта.",
      en: "A modern information portal analyzing news from Uzbekistan and the world using artificial intelligence."
    },
    sections: { uz: "Bo'limlar", oz: "Бўлимлар", ru: "Разделы", en: "Sections" },
    about: { uz: "Loyiha", oz: "Лойиҳа", ru: "Проект", en: "Project" },
    contact: { uz: "Bog'lanish", oz: "Боғланиш", ru: "Контакты", en: "Contact" },
    rights: { uz: "Barcha huquqlar himoyalangan.", oz: "Барча ҳуқуқлар ҳимояланган.", ru: "Все права защищены.", en: "All rights reserved." },
    home: { uz: "Bosh sahifa", oz: "Бош саҳифа", ru: "Главная", en: "Home" },
    readTime: { uz: "daqiqa o'qish", oz: "дақиқа ўқиш", ru: "мин. чтения", en: "min read" },
    comments: { uz: "Izohlar", oz: "Изоҳлар", ru: "Комментарии", en: "Comments" },
    share: { uz: "Ulashish", oz: "Улашиш", ru: "Поделиться", en: "Share" },
    save: { uz: "Saqlash", oz: "Сақлаш", ru: "Сохранить", en: "Save" },
    weekTop: { uz: "Hafta Muhimi", oz: "Ҳафта Муҳими", ru: "Топ Недели", en: "Weekly Top" },
    related: { uz: "Mavzuga doir", oz: "Мавзуга доир", ru: "По теме", en: "Related" },
    results: { uz: "Natijalar", oz: "Натижалар", ru: "Результаты", en: "Results" },
    latestNews: { uz: "So'nggi xabarlar", oz: "Сўнгги хабарлар", ru: "Последние новости", en: "Latest News" },
    editorsChoice: { uz: "Muharrir tanlovi", oz: "Муҳаррир танлови", ru: "Выбор редакции", en: "Editor's Choice" },
    shorts: { uz: "Qisqa Xabarlar", oz: "Қисқа Хабарлар", ru: "Короткие новости", en: "Shorts" },
    techWorld: { uz: "Texnologiya Olami", oz: "Технология Олами", ru: "Мир Технологий", en: "Tech World" },
    polAnalysis: { uz: "Siyosiy Tahlil", oz: "Сиёсий Таҳлил", ru: "Политанализ", en: "Politics" },
    sport: { uz: "Sport", oz: "Спорт", ru: "Спорт", en: "Sport" },
    aiAnalysis: { uz: "AI Tahliliy Xulosa", oz: "AI Таҳлилий Хулоса", ru: "Анализ ИИ", en: "AI Analysis" },
    sources: { uz: "Foydalanilgan Manbalar", oz: "Фойдаланилган Манбалар", ru: "Источники", en: "Sources" },
    aiLoading: { uz: "Sun'iy Intellekt tahlil qilmoqda...", oz: "Сунъий Интеллект таҳлил қилмоқда...", ru: "Искусственный интеллект анализирует...", en: "Artificial Intelligence is analyzing..." },
    breakingNews: { uz: "Tezkor Xabarlar", oz: "Тезкор Хабарлар", ru: "Срочные новости", en: "Breaking News" },
    mostRead: { uz: "Eng ko'p o'qilgan", oz: "Энг кўп ўқилган", ru: "Самые читаемые", en: "Most Read" },
    videoNews: { uz: "Video Yangiliklar", oz: "Видео Янгиликлар", ru: "Видео Новости", en: "Video News" },
    interviews: { uz: "Intervyu va Tahlil", oz: "Интервью ва Таҳлил", ru: "Интервью и Анализ", en: "Interviews & Analysis" },
    photoNews: { uz: "Kun Fotosi", oz: "Кун Фотоси", ru: "Фото Дня", en: "Photo of the Day" },
    allNews: { uz: "Barcha yangiliklar", oz: "Барча янгиликлар", ru: "Все новости", en: "All news" }
  }
};