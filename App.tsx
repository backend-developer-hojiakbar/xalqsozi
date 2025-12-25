import React, { useState, useEffect } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { NewsFrontend } from './components/NewsFrontend';
import { ViewMode, Language } from './types';
import { TRANSLATIONS, CATEGORIES_DICT, PRIMARY_CATS, SECONDARY_CATS, toCyrillic } from './utils/i18n';
import { LayoutDashboard, Menu, X, Globe, ChevronRight, Sparkles, Mail, Phone, MapPin, Facebook, Instagram, Twitter, Youtube, Send, ChevronDown } from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewMode>(ViewMode.PUBLIC);
  const [activeCategory, setActiveCategory] = useState<string>("Barchasi");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState<Language>('uz');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  // Categories Keys (Logic remains in Latin keys, UI is translated)
  const categoryKeys = Object.keys(CATEGORIES_DICT);

  // Translations Helper
  const t = TRANSLATIONS.ui;

  // Handle Scroll Effect for Dynamic Island
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCategoryClick = (catKey: string) => {
    setActiveCategory(catKey);
    setCurrentView(ViewMode.PUBLIC);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsMobileMenuOpen(false);
  };

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    setIsLangMenuOpen(false);
    setIsMobileMenuOpen(false);
  };

  const getLangLabel = (l: Language) => {
      switch(l) {
          case 'uz': return "O'zbek";
          case 'oz': return "Ўзбек";
          case 'ru': return "Русский";
          case 'en': return "English";
      }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-800">
      
      {/* --- TWO ROW NAVIGATION --- */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex flex-col items-center pointer-events-none">
        
        {/* ROW 1: PRIMARY (Dynamic Island Style) */}
        <div className={`transition-all duration-700 ease-out w-full flex justify-center ${isScrolled ? 'pt-2' : 'pt-4 sm:pt-6'}`}>
             <div className={`glass-panel pointer-events-auto transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) flex items-center justify-between px-3 sm:px-6 py-2.5 sm:py-3 rounded-[2rem] shadow-2xl border border-white/40 ${isScrolled ? 'w-[98%] max-w-[1400px] xl:w-[92%] bg-white/90 backdrop-blur-2xl' : 'w-[98%] max-w-6xl bg-white/60 backdrop-blur-xl animate-float'}`}>
                
                {/* Logo Area */}
                <div 
                    className="flex items-center gap-2 sm:gap-3 cursor-pointer group active:scale-95 transition-transform flex-shrink-0" 
                    onClick={() => { setCurrentView(ViewMode.PUBLIC); setActiveCategory("Barchasi"); }}
                >
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-[#1A2F50] to-[#2a4570] rounded-xl sm:rounded-2xl flex items-center justify-center text-white font-black text-sm sm:text-lg tracking-tighter shadow-lg shadow-blue-900/20 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                    XS
                  </div>
                  <div className="flex flex-col hidden sm:flex">
                    <span className="text-base sm:text-xl font-bold text-slate-800 leading-none tracking-tight group-hover:text-blue-700 transition-colors">
                      {language === 'oz' ? toCyrillic("Xalq So'zi") : "Xalq So'zi"}
                    </span>
                    <span className="text-[8px] sm:text-[9px] text-slate-500 font-semibold tracking-[0.2em] uppercase opacity-70 group-hover:opacity-100 transition-opacity">
                      AI Platform
                    </span>
                  </div>
                </div>

                {/* Desktop Menu - PRIMARY Categories (Dynamic Island) */}
                <div className="hidden lg:flex items-center gap-1 mx-4 bg-white/30 p-1.5 rounded-full border border-white/20 backdrop-blur-md overflow-x-auto hide-scrollbar flex-grow mask-linear-fade max-w-2xl justify-center">
                   <div className="flex items-center gap-1 min-w-max px-2">
                      {PRIMARY_CATS.map((catKey) => (
                        <button 
                            key={catKey}
                            onClick={() => handleCategoryClick(catKey)}
                            className={`px-3 py-1.5 sm:px-5 sm:py-2 text-xs sm:text-sm font-bold rounded-full whitespace-nowrap transition-all duration-300 ${activeCategory === catKey ? 'bg-white text-blue-700 shadow-md scale-105 ring-1 ring-blue-100' : 'text-slate-600 hover:bg-white/60 hover:text-slate-900 hover:shadow-sm'}`}
                        >
                            {CATEGORIES_DICT[catKey][language]}
                        </button>
                      ))}
                   </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                   {/* Language Switcher Desktop */}
                   <div className="relative hidden md:block">
                        <button 
                            onClick={() => setIsLangMenuOpen(!isLangMenuOpen)} 
                            className="flex items-center gap-1.5 px-3 py-2 bg-white/50 rounded-full hover:bg-white transition-colors text-xs font-bold text-slate-700 border border-transparent hover:border-slate-200"
                        >
                            <Globe className="w-3.5 h-3.5" />
                            {language.toUpperCase()}
                            <ChevronDown className="w-3 h-3 opacity-50" />
                        </button>
                        {isLangMenuOpen && (
                            <div className="absolute top-full right-0 mt-2 w-32 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2">
                                {(['uz', 'oz', 'ru', 'en'] as Language[]).map(l => (
                                    <button 
                                        key={l}
                                        onClick={() => changeLanguage(l)}
                                        className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-blue-50 transition-colors ${language === l ? 'text-blue-600 bg-blue-50/50' : 'text-slate-600'}`}
                                    >
                                        {getLangLabel(l)}
                                    </button>
                                ))}
                            </div>
                        )}
                   </div>

                   <button 
                    onClick={() => setCurrentView(ViewMode.ADMIN)}
                    className={`flex items-center gap-2 text-xs sm:text-sm font-bold px-3 py-2 sm:px-4 sm:py-2.5 rounded-full transition-all duration-300 shadow-lg hover:scale-105 active:scale-95 ${currentView === ViewMode.ADMIN ? 'bg-slate-800 text-white shadow-slate-500/30' : 'bg-white/50 text-slate-700 hover:bg-white hover:shadow-xl'}`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> 
                    <span className="hidden md:inline">{t.admin[language]}</span>
                  </button>
                   
                   <div className="lg:hidden">
                        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 sm:p-2.5 bg-white/50 rounded-xl text-slate-700 active:scale-90 transition-transform hover:bg-white">
                             {isMobileMenuOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
                        </button>
                   </div>
                </div>
            </div>
        </div>

        {/* ROW 2: SECONDARY (Glass Strip) - Distinct Design */}
        <div className={`w-full flex justify-center mt-2 sm:mt-3 pointer-events-auto transition-all duration-500 animate-in slide-in-from-top-4 fade-in ${isScrolled ? 'opacity-0 -translate-y-10 pointer-events-none hidden' : 'opacity-100 translate-y-0'}`}>
             <div className="w-[95%] max-w-5xl bg-white/40 backdrop-blur-md border border-white/30 rounded-xl sm:rounded-2xl shadow-lg flex items-center overflow-x-auto hide-scrollbar py-1 px-1">
                 <div className="flex items-center gap-2 px-2 min-w-max mx-auto">
                    {SECONDARY_CATS.map((catKey, idx) => (
                        <button 
                            key={catKey}
                            onClick={() => handleCategoryClick(catKey)}
                            className={`px-3 py-1.5 sm:px-4 sm:py-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider rounded-lg transition-all duration-300 flex items-center gap-1 ${activeCategory === catKey ? 'bg-slate-800 text-white shadow-md transform scale-105' : 'text-slate-600 hover:bg-white/60 hover:text-blue-600'}`}
                            style={{ animationDelay: `${idx * 50}ms` }}
                        >
                            {CATEGORIES_DICT[catKey][language]}
                        </button>
                    ))}
                 </div>
             </div>
        </div>

      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
          <div className="fixed inset-0 z-40 bg-white/95 backdrop-blur-3xl pt-32 px-6 lg:hidden animate-in fade-in slide-in-from-top-10 duration-300 overflow-y-auto">
             
             {/* Mobile Language Switcher */}
             <div className="mb-6 grid grid-cols-4 gap-2">
                {(['uz', 'oz', 'ru', 'en'] as Language[]).map(l => (
                    <button 
                        key={l}
                        onClick={() => changeLanguage(l)}
                        className={`py-2 rounded-xl text-xs font-bold border transition-colors ${language === l ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-100'}`}
                    >
                        {l.toUpperCase()}
                    </button>
                ))}
             </div>

             <div className="flex flex-col gap-1 pb-20">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 mt-2">Asosiy</h4>
                {PRIMARY_CATS.map((catKey, idx) => (
                    <button 
                        key={catKey}
                        onClick={() => handleCategoryClick(catKey)}
                        className={`text-lg font-bold py-3 px-4 rounded-2xl flex justify-between items-center group animate-in slide-in-from-bottom-4 fade-in transition-colors ${activeCategory === catKey ? 'bg-blue-50 text-blue-600' : 'text-slate-700 hover:bg-slate-50'}`}
                        style={{ animationDelay: `${idx * 30}ms` }}
                    >
                        {CATEGORIES_DICT[catKey][language]}
                        <ChevronRight className={`w-5 h-5 transition-all ${activeCategory === catKey ? 'text-blue-600 translate-x-1' : 'text-gray-300 group-hover:text-slate-500'}`} />
                    </button>
                ))}
                
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 mt-6">Qo'shimcha</h4>
                {SECONDARY_CATS.map((catKey, idx) => (
                    <button 
                        key={catKey}
                        onClick={() => handleCategoryClick(catKey)}
                        className={`text-base font-medium py-2.5 px-4 rounded-xl flex justify-between items-center group animate-in slide-in-from-bottom-4 fade-in transition-colors ${activeCategory === catKey ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'}`}
                        style={{ animationDelay: `${idx * 30 + 100}ms` }}
                    >
                        {CATEGORIES_DICT[catKey][language]}
                        <ChevronRight className={`w-4 h-4 transition-all ${activeCategory === catKey ? 'text-blue-600 translate-x-1' : 'text-gray-300 group-hover:text-slate-500'}`} />
                    </button>
                ))}
             </div>
          </div>
      )}

      {/* Content */}
      <main className="flex-grow pt-36 sm:pt-48 px-2 sm:px-6">
        <div className="max-w-[1400px] mx-auto transition-all duration-500 ease-in-out">
            {currentView === ViewMode.PUBLIC && <NewsFrontend activeCategory={activeCategory} language={language} />}
            {currentView === ViewMode.ADMIN && <AdminPanel language={language} />}
        </div>
      </main>

      {/* RICH FOOTER */}
      <footer className="mt-20 pb-8 px-4 sm:px-6">
        <div className="glass-panel rounded-[2.5rem] p-8 md:p-14 max-w-[1400px] mx-auto relative overflow-hidden transition-all duration-500 hover:shadow-[0_20px_60px_rgba(0,0,0,0.05)] border border-white/60">
            
            {/* Background Decorative Elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none"></div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16 relative z-10">
                
                {/* Brand & Newsletter */}
                <div className="lg:col-span-5 space-y-8">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-slate-900 to-slate-700 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-xl transform group-hover:rotate-6 transition-transform">XS</div>
                            <div>
                                <span className="block text-2xl font-black text-slate-800 tracking-tight leading-none">
                                    {language === 'oz' ? toCyrillic("XALQ SO'ZI") : "XALQ SO'ZI"}
                                </span>
                                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-[0.2em]">Next Gen Platform</span>
                            </div>
                        </div>
                        <p className="text-slate-500 text-base leading-relaxed max-w-md font-medium">
                            {t.footerDesc[language]}
                        </p>
                    </div>

                    <div className="glass-card p-2 rounded-2xl flex items-center max-w-md border-blue-100/50 focus-within:ring-2 ring-blue-500/20 transition-all shadow-sm">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0 ml-1">
                             <Mail className="w-5 h-5" />
                        </div>
                        <input 
                            type="email" 
                            placeholder={t.emailPlaceholder[language]}
                            className="bg-transparent border-none outline-none text-sm font-medium text-slate-700 placeholder-slate-400 w-full px-4"
                        />
                        <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-600 transition-colors shadow-lg flex items-center gap-2">
                            <span className="hidden sm:inline">{t.subscribe[language]}</span>
                            <Send className="w-3 h-3" />
                        </button>
                    </div>
                </div>

                {/* Links Sections */}
                <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-8">
                    {/* Column 1 */}
                    <div>
                        <h4 className="font-bold text-slate-800 mb-6 text-lg tracking-tight">{t.sections[language]}</h4>
                        <ul className="space-y-4">
                            {['Siyosat', 'Iqtisodiyot', 'Jamiyat', 'Texnologiya', 'Sport', 'Madaniyat'].map(item => (
                                <li key={item}>
                                    <a href="#" className="text-slate-500 hover:text-blue-600 font-medium text-sm transition-colors flex items-center gap-2 group">
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-blue-600 transition-colors"></div>
                                        {CATEGORIES_DICT[item][language]}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Column 2 */}
                    <div>
                        <h4 className="font-bold text-slate-800 mb-6 text-lg tracking-tight">{t.about[language]}</h4>
                        <ul className="space-y-4">
                            {[1, 2, 3].map(i => (
                                <li key={i}>
                                    <a href="#" className="text-slate-500 hover:text-blue-600 font-medium text-sm transition-colors block">
                                        Link {i}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Column 3: Contact */}
                    <div>
                        <h4 className="font-bold text-slate-800 mb-6 text-lg tracking-tight">{t.contact[language]}</h4>
                        <ul className="space-y-5 mb-8">
                            <li className="flex items-start gap-3 text-slate-500 text-sm font-medium group cursor-pointer hover:text-slate-800 transition-colors">
                                <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                                    <MapPin className="w-4 h-4 text-blue-600" />
                                </div>
                                <span className="leading-snug">Toshkent, 100000</span>
                            </li>
                            <li className="flex items-center gap-3 text-slate-500 text-sm font-medium group cursor-pointer hover:text-slate-800 transition-colors">
                                <div className="p-2 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors">
                                    <Phone className="w-4 h-4 text-green-600" />
                                </div>
                                <span>+998 71 233-12-45</span>
                            </li>
                            <li className="flex items-center gap-3 text-slate-500 text-sm font-medium group cursor-pointer hover:text-slate-800 transition-colors">
                                <div className="p-2 bg-purple-50 rounded-lg group-hover:bg-purple-100 transition-colors">
                                    <Mail className="w-4 h-4 text-purple-600" />
                                </div>
                                <span>info@xalqsozi.uz</span>
                            </li>
                        </ul>

                        <div className="flex gap-3">
                            {[
                                { icon: Globe, label: 'Web' }, 
                                { icon: Twitter, label: 'Twitter' },
                                { icon: Instagram, label: 'Instagram' },
                                { icon: Youtube, label: 'Youtube' }
                            ].map((social, i) => (
                                <a key={i} href="#" title={social.label} className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white hover:-translate-y-1 transition-all shadow-sm">
                                    <social.icon className="w-4 h-4" />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent w-full mb-8 relative z-10"></div>

            {/* Bottom Bar */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                <span className="text-slate-400 text-sm font-medium">&copy; 2025 Xalq So'zi. {t.rights[language]}</span>

                {/* ZiyrakAI Badge */}
                <div className="glass-card px-5 py-2 rounded-full flex items-center gap-3 border-blue-100 bg-white/50 hover:bg-white transition-colors cursor-help">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-xs font-bold text-slate-600">
                        Powered by <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent text-sm">ZiyrakAI 2.0</span>
                    </span>
                </div>

                {/* Developers */}
                <div className="flex items-center gap-6">
                     <a href="https://cdcgroup.uz" target="_blank" className="group flex items-center gap-2">
                         <div className="text-right">
                             <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Design by</span>
                             <span className="block text-xs font-bold text-slate-700 group-hover:text-blue-600 transition-colors">CDCGroup</span>
                         </div>
                     </a>
                     <div className="w-px h-8 bg-slate-200"></div>
                     <a href="#" className="group flex items-center gap-2">
                         <div className="text-left">
                             <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Developed by</span>
                             <span className="block text-xs font-bold text-slate-700 group-hover:text-purple-600 transition-colors">CraDev</span>
                         </div>
                     </a>
                </div>
            </div>
        </div>
      </footer>
    </div>
  );
}