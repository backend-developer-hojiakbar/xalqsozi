import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, ExternalLink, Clock, PlayCircle, ChevronRight, Eye, Share2, Zap, ArrowRight, SlidersHorizontal, X, Check, Calendar, FileText, Video, Filter, ArrowLeft, Sparkles, BrainCircuit, TrendingUp, Monitor, Trophy, Bookmark, Type, Minus, Plus, ThumbsUp, ThumbsDown, MessageCircle, Copy, ArrowUp, Maximize, User, Tag, Heart, Mic, Camera } from 'lucide-react';
import { searchNews } from '../services/geminiService';
import { SEOHead } from './SEOHead';
import { Language } from '../types';
import { CATEGORIES_DICT, TRANSLATIONS, toCyrillic } from '../utils/i18n';

// --- RICH MOCK DATA GENERATORS ---

const getMockAuthor = (lang: Language) => {
    return {
        name: "Aziza Umarova",
        role: lang === 'uz' ? "Siyosiy Tahlilchi" : lang === 'oz' ? "Сиёсий Таҳлилчи" : lang === 'ru' ? "Полит. Аналитик" : "Political Analyst",
        avatar: "https://picsum.photos/seed/author1/100/100"
    };
};

const getMainArticle = (lang: Language) => {
    const base = {
        id: 'main-2025',
        image: "https://picsum.photos/seed/ai2025/1200/800",
        views: 45200,
        time: "10:30",
        category: CATEGORIES_DICT["Texnologiya"][lang],
        author: getMockAuthor(lang),
        tags: ["AI", "Tech", "Toshkent", "Microsoft", "Google"]
    };

    if (lang === 'en') {
        return { ...base, title: "Uzbekistan becomes regional AI leader: 'AI Hub' opens in Tashkent", summary: "Today, on December 25, the largest Artificial Intelligence center in Central Asia began its work in Tashkent. Agreements worth $5 billion were signed with Google and Microsoft." };
    } else if (lang === 'ru') {
        return { ...base, title: "Узбекистан стал региональным лидером в сфере ИИ: В Ташкенте открылся 'AI Hub'", summary: "Сегодня, 25 декабря, в Ташкенте начал работу крупнейший в Центральной Азии центр искусственного интеллекта. Подписаны контракты с Google и Microsoft на $5 млрд." };
    } else if (lang === 'oz') {
        return { ...base, title: toCyrillic("O'zbekiston sun'iy intellekt bo'yicha mintaqaviy liderga aylandi: Toshkentda 'AI Hub' ochildi"), summary: toCyrillic("Bugun, 25-dekabr kuni Toshkent shahrida Markaziy Osiyodagi eng yirik Sun'iy Intellekt markazi o'z ishini boshladi.") };
    }
    return { ...base, title: "O'zbekiston sun'iy intellekt bo'yicha mintaqaviy liderga aylandi: Toshkentda 'AI Hub' ochildi", summary: "Bugun, 25-dekabr kuni Toshkent shahrida Markaziy Osiyodagi eng yirik Sun'iy Intellekt markazi o'z ishini boshladi. Prezident ishtirokida o'tgan marosimda Google va Microsoft bilan 5 mlrd dollarlik shartnomalar imzolandi." };
};

const getCategoryNews = (lang: Language, category: string, count: number, offset: number = 0) => {
    const items = [];
    for(let i = 0; i < count; i++) {
        items.push({
            id: `${category}-${i}-${offset}`,
            time: `${10 + i}:30`,
            category: category,
            title: lang === 'uz' ? `${category} sohasida yangi islohotlar: ${i+1}-bosqich boshlandi` : 
                   lang === 'ru' ? `Новые реформы в сфере ${category}: начался этап ${i+1}` :
                   lang === 'oz' ? toCyrillic(`${category} sohasida yangi islohotlar: ${i+1}-bosqich boshlandi`) :
                   `New reforms in ${category}: Stage ${i+1} started`,
            image: `https://picsum.photos/seed/${category}${i}${offset}/600/400`,
            views: 1200 + (i * 150)
        });
    }
    return items.map(item => ({...item, category: CATEGORIES_DICT[category][lang]}));
};

const getVideoNews = (lang: Language) => {
    return [1, 2, 3, 4, 5].map(i => ({
        id: `vid-${i}`,
        title: lang === 'uz' ? "Video: Voqea joyidan maxsus reportaj" : "Video: Special report from the scene",
        image: `https://picsum.photos/seed/video${i}/800/600`,
        duration: "04:20",
        views: 3400 * i
    }));
};

const getInterviews = (lang: Language) => {
    return [1, 2, 3, 4].map(i => ({
        id: `int-${i}`,
        author: { name: "Komil Allamjonov", role: "Expert" },
        title: lang === 'uz' ? "\"Biz kelajakni quramiz\" - Katta eksklyuziv intervyu" : "We build the future - Big exclusive interview",
        image: `https://picsum.photos/seed/person${i}/400/500`, // Portrait
        quote: "O'zgarishlar vaqti keldi..."
    }));
};

// MOCK COMMENTS for demo
const MOCK_COMMENTS = [
  { id: 1, user: "Jamshidbek", text: "Great news!", time: "10 min ago", likes: 12 },
];

interface NewsFrontendProps {
    activeCategory?: string;
    language: Language;
}

export const NewsFrontend: React.FC<NewsFrontendProps> = ({ activeCategory = "Barchasi", language }) => {
  const [query, setQuery] = useState('');
  const [aiResult, setAiResult] = useState<{text: string, sources: any[]} | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<any | null>(null);
  
  // States for viewing
  const [fontSize, setFontSize] = useState(18);
  const [readingProgress, setReadingProgress] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [likes, setLikes] = useState(0);
  const [comments, setComments] = useState(MOCK_COMMENTS);

  // Computed Data
  const t = TRANSLATIONS.ui;
  const mainArticle = useMemo(() => getMainArticle(language), [language]);
  
  // DENSE DATA BLOCKS
  const breakingNews = useMemo(() => [
      "O'zbekiston Jahon Savdo Tashkilotiga a'zo bo'ldi",
      "Toshkentda yangi metro liniyasi ishga tushdi",
      "Ilon Mask Samarqandga tashrif buyurdi",
      "Yangi soliq imtiyozlari e'lon qilindi"
  ], [language]);

  const latestList = useMemo(() => getCategoryNews(language, "Jamiyat", 10), [language]);
  const politicsNews = useMemo(() => getCategoryNews(language, "Siyosat", 6, 10), [language]);
  const economyNews = useMemo(() => getCategoryNews(language, "Iqtisodiyot", 6, 20), [language]);
  const societyNews = useMemo(() => getCategoryNews(language, "Jamiyat", 6, 30), [language]);
  const videoNews = useMemo(() => getVideoNews(language), [language]);
  const interviews = useMemo(() => getInterviews(language), [language]);

  const categoryKeys = Object.keys(CATEGORIES_DICT);

  // Scroll Listener
  useEffect(() => {
    const handleScroll = () => {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        const currentProgress = (window.scrollY / totalHeight) * 100;
        setReadingProgress(currentProgress);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    setAiResult(null);
    try {
        const res = await searchNews(query);
        setAiResult(res);
    } finally {
        setLoading(false);
    }
  };

  const handleArticleClick = (article: any) => {
    const enrichedArticle = {
        ...article,
        author: article.author || getMockAuthor(language),
        tags: article.tags || ["News", "Uzbekistan", article.category],
        image: article.image || `https://picsum.photos/seed/${article.id}/1200/800`,
        content: article.content || `
            <div class="space-y-6 leading-relaxed text-slate-700">
              <p class="first-letter:text-5xl first-letter:font-black first-letter:float-left first-letter:mr-3 first-letter:text-blue-600">
                <strong>${language === 'en' ? 'TASHKENT' : 'TOSHKENT'}, 25-dec.</strong> ${language === 'en' ? 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.' : 'Ushbu voqea 2025-yilning eng muhim yangiliklaridan biri sifatida baholanmoqda.'} 
              </p>
              <p>${language === 'ru' ? 'Подробности события...' : 'Voqea tafsilotlariga ko\'ra...'}</p>
              <h3 class="text-2xl font-bold text-slate-900 mt-8 mb-4">${t.polAnalysis[language]}</h3>
              <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
              <blockquote>"Bu tarixiy o'zgarishlarning boshlanishi."</blockquote>
              <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.</p>
            </div>
        `,
        title: article.title || article.summary
    };
    setSelectedArticle(enrichedArticle);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyLink = () => {
    alert("Copied!");
  };

  const renderArticleView = () => {
     if (!selectedArticle) return null;
     const readTime = 3;
     return (
        <div className="pb-32 animate-in fade-in slide-in-from-bottom-8 duration-700 relative">
             <SEOHead 
                title={selectedArticle.title}
                description={selectedArticle.summary || selectedArticle.title}
                image={selectedArticle.image}
            />
            <div className="fixed top-0 left-0 h-1.5 bg-slate-100 z-[60] w-full">
                <div className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-150 ease-out" style={{ width: `${readingProgress}%` }}></div>
            </div>
            <div className="container mx-auto max-w-5xl px-4 pt-6">
                <button onClick={() => setSelectedArticle(null)} className="mb-6 flex items-center gap-2 px-5 py-3 bg-white/80 backdrop-blur-md rounded-2xl shadow-sm hover:shadow-lg hover:bg-white transition-all text-slate-600 font-bold hover:text-blue-600 group border border-white/50 active:scale-95">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    </div>
                    {t.home[language]}
                </button>
            </div>
            <div className="container mx-auto max-w-5xl px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 relative">
                <div className="lg:col-span-8">
                     <div className="glass-panel rounded-[2.5rem] p-6 md:p-10 mb-10 relative overflow-hidden border border-white/60 shadow-2xl bg-white/80">
                         <div className="flex flex-wrap items-center gap-4 mb-8">
                            <span className="px-4 py-1.5 bg-blue-600 text-white text-xs font-bold uppercase tracking-widest rounded-full shadow-lg shadow-blue-500/30">{selectedArticle.category}</span>
                            <span className="flex items-center gap-2 text-slate-500 text-sm font-semibold bg-white/50 px-3 py-1 rounded-full"><Clock className="w-4 h-4" /> 25 Dek, 16:45</span>
                            <span className="flex items-center gap-2 text-slate-500 text-sm font-semibold bg-white/50 px-3 py-1 rounded-full"><Eye className="w-4 h-4" /> {selectedArticle.views}</span>
                         </div>
                         <h1 className="text-2xl md:text-3xl lg:text-5xl font-black text-slate-900 mb-8 leading-tight tracking-tight">{selectedArticle.title}</h1>
                         {/* Image & Content would go here similar to previous implementation */}
                         <div className="h-[200px] sm:h-[400px] w-full rounded-[2rem] overflow-hidden mb-10 shadow-xl relative group cursor-zoom-in" onClick={() => setLightboxOpen(true)}>
                            <img src={selectedArticle.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={selectedArticle.title} />
                         </div>
                         <div className="prose prose-lg prose-slate max-w-none text-slate-800 marker:text-blue-500" style={{ fontSize: `${fontSize}px` }}>
                            <div dangerouslySetInnerHTML={{ __html: selectedArticle.content }} />
                         </div>
                     </div>
                </div>
                <div className="lg:col-span-4 relative">
                     <div className="sticky top-32 glass-panel p-6 rounded-[2rem] border border-white/60 shadow-lg">
                        <h4 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-4">Ulashish</h4>
                        <div className="grid grid-cols-2 gap-3">
                             <button className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-white hover:bg-slate-50 text-slate-600 border border-slate-100 transition-all"><Share2 className="w-5 h-5" /> Share</button>
                             <button onClick={handleCopyLink} className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-white hover:bg-slate-50 text-slate-600 border border-slate-100 transition-all"><Copy className="w-5 h-5" /> Link</button>
                        </div>
                     </div>
                </div>
            </div>
        </div>
     );
  };

  if (selectedArticle) return renderArticleView();

  return (
    <div className="pb-20">
      <SEOHead title={t.home[language]} description="Xalq So'zi - Next Gen Platform" />

      {/* --- 1. NEWS TICKER (Yuguruvchi Satr) --- */}
      <div className="relative z-30 mb-6 mx-2 sm:mx-0">
          <div className="bg-slate-900 text-white rounded-xl overflow-hidden flex items-center shadow-lg">
              <div className="bg-blue-600 px-4 py-2.5 font-black text-xs uppercase tracking-widest shrink-0 z-10 shadow-md">
                  {t.breakingNews[language]}
              </div>
              <div className="flex-grow overflow-hidden relative h-9">
                  <div className="absolute whitespace-nowrap animate-marquee flex items-center h-full gap-8 px-4">
                      {breakingNews.map((news, i) => (
                          <span key={i} className="text-sm font-medium flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                              {news}
                          </span>
                      ))}
                  </div>
              </div>
          </div>
      </div>

      {/* --- 2. SEARCH BAR --- */}
      <div className="mb-8 max-w-4xl mx-auto relative z-30">
          <form onSubmit={handleSearch} className="relative z-10 flex items-center group">
            <div className="absolute left-4 text-slate-400">
                {loading ? <Sparkles className="w-5 h-5 animate-spin text-purple-600" /> : <BrainCircuit className="w-5 h-5 text-blue-500" />}
            </div>
            <input 
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder[language]}
                className="w-full glass-input pl-12 pr-24 py-3.5 rounded-2xl text-slate-800 placeholder-slate-400 outline-none shadow-sm focus:shadow-xl focus:shadow-purple-500/10 text-base font-medium transition-all bg-white/70"
            />
            <button type="submit" className="absolute right-2 px-4 py-1.5 bg-slate-900 text-white rounded-xl hover:bg-blue-600 transition-all shadow-md text-sm font-bold">
                {t.searchBtn[language]}
            </button>
          </form>
      </div>

      {/* --- AI RESULTS (Conditional) --- */}
      {aiResult && (
        <div className="mb-12 glass-panel rounded-[2rem] p-6 border border-white/60 animate-in fade-in slide-in-from-bottom-5">
            <div className="flex items-center gap-3 mb-4">
                <BrainCircuit className="w-6 h-6 text-purple-600" />
                <h3 className="font-black text-lg">{t.aiAnalysis[language]}</h3>
            </div>
            <div className="prose prose-sm max-w-none text-slate-700 bg-white/40 p-5 rounded-2xl">
                {aiResult.text}
            </div>
        </div>
      )}

      {/* ================================================================================= */}
      {/* ========================== MAIN CONTENT GRID (DENSE) ============================ */}
      {/* ================================================================================= */}
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
          
          {/* --- LEFT COL (MAIN STORY) - Span 6 --- */}
          <div className="lg:col-span-6">
              <article onClick={() => handleArticleClick(mainArticle)} className="h-[450px] sm:h-[550px] rounded-[2rem] overflow-hidden relative group cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-500">
                   <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent z-10"></div>
                   <img src={mainArticle.image} className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000" alt="Main" />
                   <div className="absolute top-4 left-4 z-20">
                       <span className="px-3 py-1 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg flex items-center gap-1">
                           <Zap className="w-3 h-3 fill-white" /> {t.editorsChoice[language]}
                       </span>
                   </div>
                   <div className="absolute bottom-0 p-6 sm:p-8 z-20">
                       <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight mb-3 drop-shadow-sm">{mainArticle.title}</h2>
                       <p className="text-slate-200 text-sm line-clamp-2 mb-4 opacity-90">{mainArticle.summary}</p>
                       <div className="flex items-center gap-4 text-slate-300 text-xs font-bold">
                           <span className="bg-white/20 backdrop-blur-md px-2 py-1 rounded-md text-white">{mainArticle.category}</span>
                           <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> 10:30</span>
                       </div>
                   </div>
              </article>
          </div>

          {/* --- MIDDLE COL (SUB STORIES GRID) - Span 3 --- */}
          <div className="lg:col-span-3 flex flex-col gap-4">
              {politicsNews.slice(0, 2).map((news) => (
                  <div key={news.id} onClick={() => handleArticleClick(news)} className="flex-1 rounded-[1.5rem] overflow-hidden relative group cursor-pointer shadow-md h-[265px]">
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent z-10"></div>
                      <img src={news.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={news.title} />
                      <div className="absolute bottom-0 p-4 z-20">
                          <span className="text-[10px] font-bold text-blue-300 uppercase mb-1 block">{news.category}</span>
                          <h3 className="text-sm font-bold text-white leading-snug line-clamp-3 group-hover:text-blue-200 transition-colors">{news.title}</h3>
                      </div>
                  </div>
              ))}
          </div>

          {/* --- RIGHT COL (LATEST LIST - STICKY) - Span 3 --- */}
          <div className="lg:col-span-3">
              <div className="glass-panel p-5 rounded-[2rem] h-full flex flex-col max-h-[550px]">
                  <h3 className="font-black text-lg text-slate-800 mb-4 flex items-center gap-2">
                      <div className="w-1.5 h-4 bg-blue-600 rounded-full"></div>
                      {t.latestNews[language]}
                  </h3>
                  <div className="overflow-y-auto pr-2 custom-scrollbar flex-1 space-y-4">
                      {latestList.map((item) => (
                          <div key={item.id} onClick={() => handleArticleClick(item)} className="group cursor-pointer border-b border-slate-100 pb-3 last:border-0">
                              <div className="flex items-center gap-2 mb-1">
                                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{item.time}</span>
                                  <span className="text-[10px] text-slate-400 font-medium uppercase truncate max-w-[80px]">{item.category}</span>
                              </div>
                              <h4 className="text-xs sm:text-sm font-bold text-slate-700 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                                  {item.title}
                              </h4>
                          </div>
                      ))}
                  </div>
                  <button className="mt-3 w-full py-2 bg-slate-50 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-100 transition-colors">
                      {t.allNews[language]}
                  </button>
              </div>
          </div>
      </div>

      {/* --- BANNER AD SPACE --- */}
      <div className="w-full h-24 sm:h-32 bg-slate-100 rounded-2xl mb-12 flex items-center justify-center relative overflow-hidden group cursor-pointer border border-slate-200">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <span className="text-slate-400 font-bold text-sm uppercase tracking-widest z-10 group-hover:scale-110 transition-transform">Reklama o'rni</span>
          <div className="absolute inset-0 border-2 border-dashed border-slate-300 rounded-2xl m-2 pointer-events-none"></div>
      </div>

      {/* --- 3. VIDEO NEWS STRIP (Dark Mode Look) --- */}
      <div className="bg-slate-900 rounded-[2.5rem] p-6 sm:p-8 mb-12 relative overflow-hidden shadow-2xl">
           <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>
           <div className="flex items-center justify-between mb-6 relative z-10">
               <h2 className="text-2xl font-black text-white flex items-center gap-3">
                   <div className="p-2 bg-red-600 rounded-full"><PlayCircle className="w-5 h-5 text-white fill-white" /></div>
                   {t.videoNews[language]}
               </h2>
               <button className="text-slate-400 text-sm font-bold hover:text-white transition-colors flex items-center gap-1">
                   Barchasi <ChevronRight className="w-4 h-4" />
               </button>
           </div>
           
           <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar relative z-10">
               {videoNews.map((vid, i) => (
                   <div key={vid.id} className="min-w-[280px] sm:min-w-[320px] group cursor-pointer relative rounded-2xl overflow-hidden aspect-video shadow-lg hover:scale-105 transition-transform duration-300">
                       <img src={vid.image} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="Vid" />
                       <div className="absolute inset-0 flex items-center justify-center">
                           <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/40 group-hover:scale-110 transition-transform">
                               <PlayCircle className="w-6 h-6 text-white fill-white" />
                           </div>
                       </div>
                       <div className="absolute bottom-2 right-2 bg-black/70 px-2 py-1 rounded text-xs font-bold text-white">{vid.duration}</div>
                       <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent">
                           <h4 className="text-white font-bold text-sm line-clamp-2 leading-snug">{vid.title}</h4>
                       </div>
                   </div>
               ))}
           </div>
      </div>

      {/* --- 4. CATEGORY BLOCKS (Politics vs Economy) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          
          {/* Block 1: Siyosat */}
          <div className="glass-panel p-6 rounded-[2rem] border-t-4 border-blue-600">
               <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center justify-between">
                   <span>{CATEGORIES_DICT['Siyosat'][language]}</span>
                   <ArrowRight className="w-5 h-5 text-blue-600 -rotate-45" />
               </h3>
               {/* Big Card */}
               <div className="mb-6 group cursor-pointer" onClick={() => handleArticleClick(politicsNews[0])}>
                   <div className="aspect-[16/9] rounded-2xl overflow-hidden mb-3 relative">
                        <img src={politicsNews[0].image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Pol" />
                        <span className="absolute bottom-2 left-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">{politicsNews[0].time}</span>
                   </div>
                   <h4 className="text-lg font-bold text-slate-800 leading-tight group-hover:text-blue-600 transition-colors">{politicsNews[0].title}</h4>
               </div>
               {/* List */}
               <div className="space-y-4">
                   {politicsNews.slice(1, 5).map(news => (
                       <div key={news.id} onClick={() => handleArticleClick(news)} className="flex gap-4 group cursor-pointer border-t border-slate-100 pt-3">
                           <div className="w-20 h-16 rounded-lg bg-slate-200 overflow-hidden shrink-0">
                               <img src={news.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                           </div>
                           <div>
                               <h5 className="text-sm font-bold text-slate-700 line-clamp-2 group-hover:text-blue-600 transition-colors leading-snug">{news.title}</h5>
                               <span className="text-xs text-slate-400 mt-1 block">{news.time}</span>
                           </div>
                       </div>
                   ))}
               </div>
          </div>

          {/* Block 2: Iqtisodiyot */}
          <div className="glass-panel p-6 rounded-[2rem] border-t-4 border-green-600">
               <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center justify-between">
                   <span>{CATEGORIES_DICT['Iqtisodiyot'][language]}</span>
                   <ArrowRight className="w-5 h-5 text-green-600 -rotate-45" />
               </h3>
               {/* Big Card */}
               <div className="mb-6 group cursor-pointer" onClick={() => handleArticleClick(economyNews[0])}>
                   <div className="aspect-[16/9] rounded-2xl overflow-hidden mb-3 relative">
                        <img src={economyNews[0].image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Eco" />
                        <span className="absolute bottom-2 left-2 bg-green-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">{economyNews[0].time}</span>
                   </div>
                   <h4 className="text-lg font-bold text-slate-800 leading-tight group-hover:text-green-600 transition-colors">{economyNews[0].title}</h4>
               </div>
               {/* List */}
               <div className="space-y-4">
                   {economyNews.slice(1, 5).map(news => (
                       <div key={news.id} onClick={() => handleArticleClick(news)} className="flex gap-4 group cursor-pointer border-t border-slate-100 pt-3">
                           <div className="w-20 h-16 rounded-lg bg-slate-200 overflow-hidden shrink-0">
                               <img src={news.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                           </div>
                           <div>
                               <h5 className="text-sm font-bold text-slate-700 line-clamp-2 group-hover:text-green-600 transition-colors leading-snug">{news.title}</h5>
                               <span className="text-xs text-slate-400 mt-1 block">{news.time}</span>
                           </div>
                       </div>
                   ))}
               </div>
          </div>
      </div>

      {/* --- 5. INTERVIEWS SECTION (Portrait Cards) --- */}
      <div className="mb-12">
          <div className="flex items-end justify-between mb-8 px-2">
              <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                  <Mic className="w-8 h-8 text-purple-600" /> {t.interviews[language]}
              </h2>
              <div className="h-px bg-slate-200 flex-grow ml-8 mb-2 hidden sm:block"></div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {interviews.map((item, i) => (
                  <div key={item.id} className="glass-card p-0 rounded-2xl overflow-hidden group cursor-pointer relative hover:-translate-y-2 transition-transform duration-500 shadow-lg">
                      <div className="aspect-[3/4] relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-10"></div>
                          <img src={item.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 grayscale group-hover:grayscale-0" alt="Interview" />
                          <div className="absolute top-4 left-4 z-20">
                              <div className="w-10 h-10 rounded-full border-2 border-white overflow-hidden shadow-md">
                                  <img src="https://picsum.photos/100/100" className="w-full h-full object-cover" />
                              </div>
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 p-5 z-20">
                               <span className="text-purple-300 text-[10px] font-black uppercase tracking-wider mb-2 block">{item.author.name}</span>
                               <h4 className="text-white font-bold text-lg leading-tight line-clamp-3 mb-2">
                                   "{item.title}"
                               </h4>
                               <p className="text-slate-300 text-xs italic line-clamp-2 opacity-80">{item.quote}</p>
                          </div>
                      </div>
                  </div>
              ))}
          </div>
      </div>

      {/* --- 6. MOST READ + SOCIETY (Sidebar Layout) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          
          {/* Main Content: Society (Grid) - Span 8 */}
          <div className="lg:col-span-8">
               <div className="glass-panel p-6 rounded-[2rem] h-full">
                   <h3 className="text-xl font-black text-slate-800 mb-6">{CATEGORIES_DICT['Jamiyat'][language]}</h3>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                       {societyNews.slice(0, 4).map(news => (
                           <div key={news.id} onClick={() => handleArticleClick(news)} className="group cursor-pointer">
                               <div className="aspect-video rounded-xl overflow-hidden mb-3 relative">
                                   <img src={news.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                   <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
                               </div>
                               <h4 className="font-bold text-slate-800 leading-snug group-hover:text-blue-600 transition-colors mb-2">{news.title}</h4>
                               <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                                   <span>{news.time}</span>
                                   <span className="flex items-center gap-1"><Eye className="w-3 h-3"/> {news.views}</span>
                               </div>
                           </div>
                       ))}
                   </div>
               </div>
          </div>

          {/* Sidebar: Most Read - Span 4 */}
          <div className="lg:col-span-4">
              <div className="glass-panel p-6 rounded-[2rem] sticky top-32">
                  <h3 className="font-black text-lg text-slate-800 mb-5 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-red-500" /> {t.mostRead[language]}
                  </h3>
                  <div className="space-y-0">
                      {[1, 2, 3, 4, 5].map((n, idx) => (
                          <div key={idx} className="flex gap-4 py-4 border-b border-slate-100 last:border-0 group cursor-pointer">
                              <span className="text-3xl font-black text-slate-200 group-hover:text-blue-200 transition-colors w-6 leading-none mt-1">{n}</span>
                              <div>
                                  <h4 className="text-sm font-bold text-slate-700 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                                      {language === 'en' ? "Major analysis of the economic reforms in 2025" : "2025-yilgi iqtisodiy islohotlarning katta tahlili va natijalari"}
                                  </h4>
                                  <span className="text-[10px] text-slate-400 mt-1 block font-medium">15 420 views</span>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      </div>

      {/* --- 7. PHOTO NEWS (Gallery Style) --- */}
      <div className="glass-panel p-0 rounded-[2.5rem] overflow-hidden mb-12 relative group">
          <div className="absolute inset-0 bg-black/40 z-10 transition-opacity group-hover:bg-black/20"></div>
          <img src="https://picsum.photos/seed/panorama/1400/500" className="w-full h-[300px] object-cover" />
          <div className="absolute bottom-0 left-0 p-8 z-20 max-w-2xl">
              <span className="bg-white text-black text-xs font-black uppercase px-3 py-1 rounded mb-3 inline-block">{t.photoNews[language]}</span>
              <h2 className="text-3xl text-white font-black leading-tight mb-2">Toshkentning tungi manzaralari: Yangi yil shukuhi</h2>
              <p className="text-white/80 text-sm font-medium">Poytaxt ko'chalari bayramona chiroqlar bilan bezatildi. Fotoreportaj.</p>
          </div>
          <div className="absolute top-6 right-6 z-20 bg-white/20 backdrop-blur-md p-3 rounded-full border border-white/50 text-white animate-pulse">
              <Camera className="w-6 h-6" />
          </div>
      </div>

    </div>
  );
};