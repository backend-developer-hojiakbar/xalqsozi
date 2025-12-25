import React, { useState, useRef, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { generateDeepArticle, generateNewsImage } from '../services/geminiService';
import { AspectRatio, Category, NewsArticle, ArticleStatus, Language } from '../types';
import { 
  Wand2, Image as ImageIcon, Loader2, Save, BarChart3, FolderTree, Plus, Trash2, Edit2, Check, X, Search, Globe, Tag, Sparkles, ChevronRight,
  Landmark, TrendingUp, Users, Cpu, Trophy, Folder, Upload, Briefcase, Zap, Monitor, Layout, Music, Video, ImagePlus, Lock, LogOut, FileText, Eye, Calendar, ArrowLeft
} from 'lucide-react';

// --- MOCK DATA ---
const analyticsData = [
  { name: 'Du', visitors: 4000, views: 2400 },
  { name: 'Se', visitors: 3000, views: 1398 },
  { name: 'Ch', visitors: 2000, views: 9800 },
  { name: 'Pa', visitors: 2780, views: 3908 },
  { name: 'Ju', visitors: 1890, views: 4800 },
  { name: 'Sh', visitors: 2390, views: 3800 },
  { name: 'Ya', visitors: 3490, views: 4300 },
];

const INITIAL_ARTICLES: NewsArticle[] = [
  { 
    id: '1', 
    title: "Rossiya uchun diversiya tayyorlaganlikda ayblanayotgan ukrainalik Germaniyaga topshirildi", 
    category: "Jahon", 
    status: 'published', 
    views: 12500, 
    timestamp: '2023-12-22',
    summary: 'Germaniya hukumati...',
    content: 'Full article content here...'
  },
  { 
    id: '2', 
    title: "\"O'zavtoyo'l\" binosi 242 mlrd so'mga sotildi", 
    category: "O'zbekiston", 
    status: 'published', 
    views: 8900, 
    timestamp: '2023-12-21',
    summary: 'Toshkent shahrida joylashgan...',
    content: 'Full content...'
  },
  { 
    id: '3', 
    title: "Yangi yil bayrami tadbirlari rejalashtirilmoqda", 
    category: "Jamiyat", 
    status: 'draft', 
    views: 0, 
    timestamp: '2023-12-23',
    summary: 'Bayram oldi tayyorgarlik...',
    content: 'Draft content...'
  },
];

const PRESET_ICONS: Record<string, React.ElementType> = {
  Landmark, TrendingUp, Users, Cpu, Trophy, Folder, Briefcase, Zap, Globe, Monitor, Layout, Music, Video
};

// --- TYPES ---
type AdminView = 'dashboard' | 'news' | 'categories' | 'editor';

interface AdminPanelProps {
    language: Language;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ language }) => {
  // --- AUTH STATE ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);

  // --- APP STATE ---
  const [currentView, setCurrentView] = useState<AdminView>('dashboard');
  const [articles, setArticles] = useState<NewsArticle[]>(INITIAL_ARTICLES);
  const [categories, setCategories] = useState<Category[]>([
    { id: '1', name: 'Siyosat', count: 142, icon: 'Landmark' },
    { id: '2', name: 'Iqtisodiyot', count: 89, icon: 'TrendingUp' },
    { id: '3', name: 'Jamiyat', count: 215, icon: 'Users' },
    { id: '4', name: 'Texnologiya', count: 64, icon: 'Cpu' },
    { id: '5', name: 'Sport', count: 45, icon: 'Trophy' },
  ]);

  // --- EDITOR STATE ---
  const [editingArticle, setEditingArticle] = useState<NewsArticle | null>(null);
  const [editorForm, setEditorForm] = useState<Partial<NewsArticle>>({
      title: '', summary: '', content: '', category: 'Siyosat', status: 'draft', seoKeywords: []
  });
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiTopic, setAiTopic] = useState('');

  // --- CATEGORY STATE ---
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatIcon, setEditCatIcon] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- HANDLERS: AUTH ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'xalqsuzi1234') {
        setIsAuthenticated(true);
        setAuthError(false);
    } else {
        setAuthError(true);
    }
  };

  // --- HANDLERS: NEWS CRUD ---
  const handleEditArticle = (article: NewsArticle) => {
      setEditingArticle(article);
      setEditorForm({ ...article });
      setCurrentView('editor');
  };

  const handleCreateArticle = () => {
      setEditingArticle(null);
      setEditorForm({
          title: '', summary: '', content: '', category: categories[0]?.name || '', status: 'draft', views: 0, timestamp: new Date().toISOString().split('T')[0]
      });
      setCurrentView('editor');
  };

  const handleDeleteArticle = (id: string) => {
      if (window.confirm("Rostdan ham bu maqolani o'chirmoqchimisiz?")) {
          setArticles(prev => prev.filter(a => a.id !== id));
      }
  };

  const handleSaveArticle = () => {
      if (!editorForm.title) return alert("Sarlavha kiritilishi shart!");
      
      const newArticle: NewsArticle = {
          id: editingArticle ? editingArticle.id : Date.now().toString(),
          title: editorForm.title!,
          summary: editorForm.summary || '',
          content: editorForm.content || '',
          category: editorForm.category || 'Boshqa',
          status: editorForm.status || 'draft',
          views: editorForm.views || 0,
          timestamp: editorForm.timestamp || new Date().toISOString().split('T')[0],
          imageUrl: editorForm.imageUrl,
          seoTitle: editorForm.seoTitle,
          seoDescription: editorForm.seoDescription,
          seoKeywords: editorForm.seoKeywords
      };

      if (editingArticle) {
          setArticles(prev => prev.map(a => a.id === newArticle.id ? newArticle : a));
      } else {
          setArticles(prev => [newArticle, ...prev]);
      }
      setCurrentView('news');
  };

  // --- HANDLERS: AI ---
  const handleAiGenerate = async () => {
      if (!aiTopic) return;
      setIsAiGenerating(true);
      try {
          const textPromise = generateDeepArticle(aiTopic);
          const imagePromise = generateNewsImage(`News image regarding ${aiTopic}`, AspectRatio.LANDSCAPE);
          
          const [text, image] = await Promise.all([textPromise, imagePromise]);
          
          // Simple parsing (Mocking structure extraction)
          const title = aiTopic.charAt(0).toUpperCase() + aiTopic.slice(1); 
          const summary = text.substring(0, 150) + "...";

          setEditorForm(prev => ({
              ...prev,
              title: title,
              content: text,
              summary: summary,
              imageUrl: image || undefined,
              seoTitle: `${title} - Xalq So'zi`,
              seoDescription: summary,
              seoKeywords: aiTopic.split(' ')
          }));
      } catch (e) {
          alert("AI Xatolik yuz berdi");
      } finally {
          setIsAiGenerating(false);
      }
  };

  // --- HANDLERS: CATEGORIES ---
  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    setCategories([...categories, { id: Date.now().toString(), name: newCategoryName.trim(), count: 0, icon: 'Folder' }]);
    setNewCategoryName('');
  };
  const handleDeleteCategory = (id: string) => setCategories(categories.filter(c => c.id !== id));
  const startEditingCat = (cat: Category) => {
    setEditingCatId(cat.id);
    setEditCatName(cat.name);
    setEditCatIcon(cat.icon || 'Folder');
  };
  const saveEditCat = () => {
    if (!editCatName.trim() || !editingCatId) return;
    setCategories(categories.map(c => c.id === editingCatId ? { ...c, name: editCatName.trim(), icon: editCatIcon } : c));
    setEditingCatId(null);
  };

  // --- RENDER: LOGIN ---
  if (!isAuthenticated) {
      return (
          <div className="min-h-[80vh] flex items-center justify-center">
              <div className="glass-panel p-10 rounded-[2.5rem] w-full max-w-md relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl -mr-10 -mt-10"></div>
                  <div className="relative z-10 flex flex-col items-center">
                      <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-white mb-6 shadow-xl">
                          <Lock className="w-8 h-8" />
                      </div>
                      <h2 className="text-2xl font-black text-slate-800 mb-2">Admin Kirish</h2>
                      <p className="text-slate-500 mb-8 text-center">Xalq So'zi boshqaruv paneliga kirish uchun maxsus parolni kiriting.</p>
                      
                      <form onSubmit={handleLogin} className="w-full space-y-4">
                          <div className="relative">
                              <input 
                                  type="password" 
                                  value={passwordInput}
                                  onChange={(e) => setPasswordInput(e.target.value)}
                                  placeholder="Parol..."
                                  className={`w-full glass-input p-4 pl-12 rounded-xl outline-none transition-all ${authError ? 'border-red-500 bg-red-50' : ''}`}
                              />
                              <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                          </div>
                          {authError && <p className="text-red-500 text-sm font-bold text-center animate-pulse">Parol noto'g'ri!</p>}
                          <button type="submit" className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-blue-600 transition-all shadow-lg">
                              Kirish
                          </button>
                      </form>
                  </div>
              </div>
          </div>
      );
  }

  // --- RENDER: MAIN ADMIN ---
  return (
    <div className="py-6 pb-32 flex gap-8">
      {/* SIDEBAR */}
      <div className="hidden lg:flex flex-col w-64 shrink-0 gap-2">
          <div className="glass-panel p-6 rounded-[2rem] h-full flex flex-col">
               <div className="mb-8 px-2">
                   <h2 className="text-2xl font-black text-slate-800">Admin</h2>
                   <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Boshqaruv Markazi</p>
               </div>
               
               <nav className="space-y-2 flex-1">
                   {[
                       { id: 'dashboard', icon: BarChart3, label: 'Statistika' },
                       { id: 'news', icon: FileText, label: 'Yangiliklar' },
                       { id: 'categories', icon: FolderTree, label: 'Kategoriyalar' },
                   ].map(item => (
                       <button 
                           key={item.id}
                           onClick={() => setCurrentView(item.id as AdminView)}
                           className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${currentView === item.id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-white/50 hover:text-slate-900'}`}
                       >
                           <item.icon className="w-5 h-5" /> {item.label}
                       </button>
                   ))}
               </nav>

               <button onClick={() => setIsAuthenticated(false)} className="mt-auto flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-red-500 hover:bg-red-50 transition-all">
                   <LogOut className="w-5 h-5" /> Chiqish
               </button>
          </div>
      </div>

      {/* CONTENT AREA */}
      <div className="flex-1 min-w-0">
         
         {/* HEADER */}
         <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-black text-slate-800 hidden sm:block">
                {currentView === 'dashboard' && 'Statistika & Tahlil'}
                {currentView === 'news' && 'Yangiliklar Ro\'yxati'}
                {currentView === 'editor' && (editingArticle ? 'Yangilikni Tahrirlash' : 'Yangi Maqola')}
                {currentView === 'categories' && 'Kategoriyalar'}
            </h2>
            <h2 className="text-xl font-black text-slate-800 sm:hidden">Admin</h2>
            <div className="flex gap-3">
                 <span className="glass-card px-4 py-2 rounded-full text-sm font-bold text-blue-700 flex items-center gap-2">
                     <Sparkles className="w-4 h-4" /> AI Powered v2.1
                 </span>
            </div>
         </div>

         {/* VIEW: DASHBOARD */}
         {currentView === 'dashboard' && (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                 {/* KPI Cards */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <div className="glass-panel p-6 rounded-[2rem] relative overflow-hidden">
                         <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/10 rounded-full -mr-5 -mt-5"></div>
                         <p className="text-slate-500 font-bold text-sm">Jami Maqolalar</p>
                         <h3 className="text-4xl font-black text-slate-800 mt-2">{articles.length}</h3>
                         <span className="text-green-500 text-xs font-bold flex items-center gap-1 mt-2"><TrendingUp className="w-3 h-3" /> +12% o'sish</span>
                     </div>
                     <div className="glass-panel p-6 rounded-[2rem] relative overflow-hidden">
                         <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/10 rounded-full -mr-5 -mt-5"></div>
                         <p className="text-slate-500 font-bold text-sm">Umumiy Ko'rishlar</p>
                         <h3 className="text-4xl font-black text-slate-800 mt-2">{articles.reduce((a,b) => a + b.views, 0).toLocaleString()}</h3>
                         <span className="text-green-500 text-xs font-bold flex items-center gap-1 mt-2"><TrendingUp className="w-3 h-3" /> +24% o'sish</span>
                     </div>
                     <div className="glass-panel p-6 rounded-[2rem] relative overflow-hidden">
                         <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 rounded-full -mr-5 -mt-5"></div>
                         <p className="text-slate-500 font-bold text-sm">Oylik Tashrif</p>
                         <h3 className="text-4xl font-black text-slate-800 mt-2">45.2K</h3>
                         <span className="text-slate-400 text-xs font-bold mt-2">So'nggi 30 kun</span>
                     </div>
                 </div>

                 {/* Charts */}
                 <div className="glass-panel p-8 rounded-[2.5rem]">
                      <h3 className="text-lg font-bold text-slate-800 mb-6">Haftalik Dinamika</h3>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={analyticsData}>
                                <defs>
                                <linearGradient id="colorVis" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)'}} />
                                <Area type="monotone" dataKey="views" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorVis)" />
                            </AreaChart>
                        </ResponsiveContainer>
                      </div>
                 </div>
             </div>
         )}

         {/* VIEW: NEWS LIST */}
         {currentView === 'news' && (
             <div className="glass-panel p-6 rounded-[2.5rem] animate-in fade-in slide-in-from-bottom-4">
                 <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                     <div className="relative w-full max-w-md">
                         <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                         <input type="text" placeholder="Yangilik qidirish..." className="w-full glass-input pl-12 pr-4 py-3 rounded-xl outline-none" />
                     </div>
                     <button onClick={handleCreateArticle} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-600 transition-colors shadow-lg">
                         <Plus className="w-5 h-5" /> Yangi
                     </button>
                 </div>

                 <div className="overflow-x-auto">
                     <table className="w-full text-left border-collapse">
                         <thead>
                             <tr className="text-slate-400 text-sm border-b border-slate-200/50">
                                 <th className="py-4 font-bold uppercase tracking-wider pl-4">Sarlavha</th>
                                 <th className="py-4 font-bold uppercase tracking-wider hidden sm:table-cell">Kategoriya</th>
                                 <th className="py-4 font-bold uppercase tracking-wider hidden sm:table-cell">Holat</th>
                                 <th className="py-4 font-bold uppercase tracking-wider hidden md:table-cell">Sana</th>
                                 <th className="py-4 font-bold uppercase tracking-wider text-right pr-4">Amallar</th>
                             </tr>
                         </thead>
                         <tbody>
                             {articles.map(article => (
                                 <tr key={article.id} className="border-b border-slate-100/50 hover:bg-white/40 transition-colors group">
                                     <td className="py-4 pl-4 font-bold text-slate-800 max-w-xs truncate" title={article.title}>
                                         {article.title}
                                         <div className="sm:hidden mt-1 flex gap-2">
                                             <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded">{article.category}</span>
                                         </div>
                                     </td>
                                     <td className="py-4 hidden sm:table-cell">
                                         <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold uppercase">{article.category}</span>
                                     </td>
                                     <td className="py-4 hidden sm:table-cell">
                                         <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase flex items-center gap-1 w-fit ${article.status === 'published' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`}>
                                             <div className={`w-1.5 h-1.5 rounded-full ${article.status === 'published' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                                             {article.status === 'published' ? 'Chop etilgan' : 'Qoralama'}
                                         </span>
                                     </td>
                                     <td className="py-4 text-slate-500 text-sm font-medium hidden md:table-cell">{article.timestamp}</td>
                                     <td className="py-4 text-right pr-4">
                                         <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                             <button onClick={() => handleEditArticle(article)} className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-blue-500 hover:text-white transition-colors"><Edit2 className="w-4 h-4" /></button>
                                             <button onClick={() => handleDeleteArticle(article.id)} className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-colors"><Trash2 className="w-4 h-4" /></button>
                                         </div>
                                     </td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>
                 </div>
             </div>
         )}

         {/* VIEW: EDITOR */}
         {currentView === 'editor' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in zoom-in-95 duration-300">
                 {/* Main Form */}
                 <div className="lg:col-span-2 space-y-6">
                     <div className="glass-panel p-8 rounded-[2.5rem]">
                         <div className="flex justify-between items-center mb-6">
                            <button onClick={() => setCurrentView('news')} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-bold text-sm">
                                <ArrowLeft className="w-4 h-4" /> Bekor qilish
                            </button>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setEditorForm({...editorForm, status: 'draft'})}
                                    className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors ${editorForm.status === 'draft' ? 'bg-amber-100 border-amber-200 text-amber-700' : 'bg-white/50 text-slate-500'}`}
                                >
                                    Qoralama
                                </button>
                                <button 
                                    onClick={() => setEditorForm({...editorForm, status: 'published'})}
                                    className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors ${editorForm.status === 'published' ? 'bg-green-100 border-green-200 text-green-700' : 'bg-white/50 text-slate-500'}`}
                                >
                                    Chop etish
                                </button>
                            </div>
                         </div>

                         <div className="space-y-6">
                             <div>
                                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sarlavha</label>
                                 <input 
                                     type="text" 
                                     value={editorForm.title}
                                     onChange={e => setEditorForm({...editorForm, title: e.target.value})}
                                     placeholder="Maqola sarlavhasi..."
                                     className="w-full glass-input p-4 text-xl font-bold rounded-2xl outline-none"
                                 />
                             </div>

                             <div className="grid grid-cols-2 gap-6">
                                 <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Kategoriya</label>
                                    <select 
                                        value={editorForm.category}
                                        onChange={e => setEditorForm({...editorForm, category: e.target.value})}
                                        className="w-full glass-input p-3 rounded-xl outline-none bg-transparent font-medium"
                                    >
                                        {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                                    </select>
                                 </div>
                                 <div>
                                     <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sana</label>
                                     <input 
                                        type="date"
                                        value={editorForm.timestamp}
                                        onChange={e => setEditorForm({...editorForm, timestamp: e.target.value})}
                                        className="w-full glass-input p-3 rounded-xl outline-none font-medium text-slate-600"
                                     />
                                 </div>
                             </div>

                             <div>
                                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Qisqacha mazmun (Summary)</label>
                                 <textarea 
                                     rows={3}
                                     value={editorForm.summary}
                                     onChange={e => setEditorForm({...editorForm, summary: e.target.value})}
                                     className="w-full glass-input p-4 rounded-2xl outline-none text-sm leading-relaxed"
                                     placeholder="Qisqacha ta'rif..."
                                 />
                             </div>

                             <div>
                                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Asosiy Matn (HTML Support)</label>
                                 <textarea 
                                     rows={12}
                                     value={editorForm.content}
                                     onChange={e => setEditorForm({...editorForm, content: e.target.value})}
                                     className="w-full glass-input p-4 rounded-2xl outline-none text-base leading-relaxed font-normal"
                                     placeholder="Maqola matnini bu yerga yozing..."
                                 />
                             </div>
                         </div>
                     </div>
                 </div>

                 {/* Sidebar Tools */}
                 <div className="space-y-6">
                     {/* AI Generator Tool */}
                     <div className="glass-panel p-6 rounded-[2rem] bg-gradient-to-br from-white/60 to-blue-50/50 border-blue-100">
                         <div className="flex items-center gap-2 mb-4 text-blue-700 font-bold">
                             <Wand2 className="w-5 h-5" /> AI Yordamchi
                         </div>
                         <p className="text-xs text-slate-500 mb-4">Mavzuni kiriting va AI siz uchun sarlavha, matn va rasmni generatsiya qiladi.</p>
                         <input 
                            type="text" 
                            value={aiTopic}
                            onChange={e => setAiTopic(e.target.value)}
                            placeholder="Mavzu: masalan, Ekologiya..."
                            className="w-full glass-input p-3 rounded-xl text-sm mb-3 outline-none"
                         />
                         <button 
                            onClick={handleAiGenerate}
                            disabled={isAiGenerating || !aiTopic}
                            className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                         >
                             {isAiGenerating ? <Loader2 className="animate-spin w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                             Generatsiya
                         </button>
                     </div>

                     {/* Image Tool */}
                     <div className="glass-panel p-6 rounded-[2rem]">
                         <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Maqola Rasmi</label>
                         <div className="aspect-video bg-slate-100 rounded-xl mb-4 overflow-hidden relative group border border-slate-200">
                             {editorForm.imageUrl ? (
                                 <>
                                     <img src={editorForm.imageUrl} className="w-full h-full object-cover" />
                                     <button 
                                        onClick={() => setEditorForm({...editorForm, imageUrl: undefined})}
                                        className="absolute top-2 right-2 p-2 bg-white/80 rounded-lg text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                     >
                                         <Trash2 className="w-4 h-4" />
                                     </button>
                                 </>
                             ) : (
                                 <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                                     <ImageIcon className="w-10 h-10 mb-2 opacity-50" />
                                     <span className="text-xs font-medium">Rasm yuklanmagan</span>
                                 </div>
                             )}
                         </div>
                         <div className="flex gap-2">
                             <button className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors">Yuklash</button>
                             <button className="flex-1 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors">AI Art</button>
                         </div>
                     </div>

                     {/* SEO Tool */}
                     <div className="glass-panel p-6 rounded-[2rem]">
                         <div className="flex items-center gap-2 mb-4 text-slate-700 font-bold">
                             <Globe className="w-4 h-4" /> SEO Sozlamalari
                         </div>
                         <div className="space-y-3">
                             <input 
                                type="text"
                                placeholder="Meta Title"
                                value={editorForm.seoTitle || ''}
                                onChange={e => setEditorForm({...editorForm, seoTitle: e.target.value})}
                                className="w-full glass-input px-3 py-2 rounded-xl text-xs"
                             />
                             <textarea 
                                placeholder="Meta Description"
                                rows={3}
                                value={editorForm.seoDescription || ''}
                                onChange={e => setEditorForm({...editorForm, seoDescription: e.target.value})}
                                className="w-full glass-input px-3 py-2 rounded-xl text-xs"
                             />
                         </div>
                     </div>

                     <button 
                        onClick={handleSaveArticle}
                        className="w-full py-4 bg-slate-900 text-white rounded-[1.5rem] font-bold text-lg shadow-xl hover:bg-slate-800 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                     >
                         <Save className="w-5 h-5" /> Saqlash
                     </button>
                 </div>
             </div>
         )}

         {/* VIEW: CATEGORIES */}
         {currentView === 'categories' && (
             <div className="glass-panel rounded-[2.5rem] p-8 animate-in fade-in slide-in-from-bottom-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                     {categories.map((category) => (
                         <div key={category.id} className="glass-card p-4 rounded-2xl flex items-center justify-between group">
                            {editingCatId === category.id ? (
                                <div className="flex items-center gap-2 w-full">
                                    <input value={editCatName} onChange={e => setEditCatName(e.target.value)} className="glass-input p-2 rounded-lg text-sm w-full" autoFocus />
                                    <button onClick={saveEditCat} className="text-green-600"><Check className="w-4 h-4"/></button>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                                            {React.createElement(PRESET_ICONS[category.icon || 'Folder'] || Folder, { className: "w-5 h-5 text-slate-500" })}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-800">{category.name}</h4>
                                            <p className="text-xs text-slate-400">{category.count} maqola</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => startEditingCat(category)} className="p-1.5 hover:bg-slate-200 rounded-lg"><Edit2 className="w-3.5 h-3.5 text-slate-500"/></button>
                                        <button onClick={() => handleDeleteCategory(category.id)} className="p-1.5 hover:bg-red-100 rounded-lg"><Trash2 className="w-3.5 h-3.5 text-red-500"/></button>
                                    </div>
                                </>
                            )}
                         </div>
                     ))}
                 </div>
                 
                 <div className="flex flex-col sm:flex-row gap-4 border-t border-slate-100 pt-6">
                    <input 
                        type="text" 
                        value={newCategoryName} 
                        onChange={e => setNewCategoryName(e.target.value)} 
                        placeholder="Yangi kategoriya nomi..." 
                        className="glass-input px-6 py-4 rounded-2xl flex-1 font-medium outline-none"
                    />
                    <button onClick={handleAddCategory} className="bg-slate-900 text-white px-8 py-4 sm:py-0 rounded-2xl font-bold hover:bg-blue-600 transition-colors">
                        Qo'shish
                    </button>
                 </div>
             </div>
         )}

      </div>
    </div>
  );
};