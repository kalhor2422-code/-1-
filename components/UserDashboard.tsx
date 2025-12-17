import React, { useState, useEffect } from 'react';
import { User, WheelScores, CategoryKey, WheelEntry, AdminSettings, Notification as UserNotification } from '../types';
import { CATEGORIES, DEFAULT_FEEDBACK_TEMPLATES, BRANDING_FOOTER, WELCOME_PAGE_TEXT } from '../constants';
import WheelCanvas from './WheelCanvas';
import { storageService } from '../services/storageService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';

interface UserDashboardProps {
  user: User;
  onLogout: () => void;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user, onLogout }) => {
  const [view, setView] = useState<'welcome' | 'input' | 'animation' | 'result' | 'history' | 'settings' | 'notifications'>('welcome');
  const [scores, setScores] = useState<WheelScores>({
    spirituality: 1, work: 1, health: 1, social: 1, family: 1, individual: 1
  });
  const [activeCategory, setActiveCategory] = useState<CategoryKey | null>(null);
  const [history, setHistory] = useState<WheelEntry[]>([]);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [analysisResult, setAnalysisResult] = useState<{ balanced: boolean; message: string; details: string[] } | null>(null);
  const [newPass, setNewPass] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>(storageService.getTheme() as any);
  const [expandedNotifId, setExpandedNotifId] = useState<string | null>(null);

  useEffect(() => {
    setHistory(storageService.getUserEntries(user.id));
    setNotifications(storageService.getUserNotifications(user.id));
    setSettings(storageService.getSettings());
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [user.id, theme]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    storageService.setTheme(next);
  };

  const handleScoreChange = (val: number) => {
    if (activeCategory) {
      setScores(prev => ({ ...prev, [activeCategory]: val }));
    }
  };

  const resetWheel = () => {
    setScores({
      spirituality: 1, work: 1, health: 1, social: 1, family: 1, individual: 1
    });
    setAnalysisResult(null);
    setActiveCategory(null);
    setView('input');
  };

  const analyzeWheel = () => {
    const values = Object.values(scores) as number[];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const diff = max - min;
    
    const templates = settings?.feedbackTemplates || DEFAULT_FEEDBACK_TEMPLATES;
    
    let mainMessage = '';
    let isBalanced = false;

    // A wheel is balanced if all sections are roughly equal. 
    // If all values are the same, diff is 0, so it's perfectly balanced.
    if (avg < 4) {
      mainMessage = templates.critical || templates.unbalanced;
      isBalanced = false;
    } else if (diff <= 1) { // More strict for "smooth" feel: if all equal or very close
      mainMessage = templates.balanced;
      isBalanced = true;
    } else if (diff <= 3) {
      mainMessage = templates.balanced;
      isBalanced = true;
    } else {
      mainMessage = templates.unbalanced;
      isBalanced = false;
    }

    const personalizedMessage = `${user.firstName} عزیز، ${mainMessage}`;

    const details: string[] = [];
    CATEGORIES.forEach(cat => {
      if (scores[cat.key] <= 3) {
        details.push(`بخش ${cat.label}: نیاز به توجه فوری برای بازیابی تعادل کلی زندگی.`);
      } else if (scores[cat.key] >= 8) {
        details.push(`بخش ${cat.label}: نقطه قوت شما که می‌تواند اهرمی برای بهبود سایر بخش‌ها باشد.`);
      }
    });

    return { balanced: isBalanced, message: personalizedMessage, details };
  };

  const startSimulation = () => {
    const analysis = analyzeWheel();
    setAnalysisResult(analysis);
    setView('animation');
    
    storageService.saveEntry({
      userId: user.id,
      date: new Date().toISOString(),
      scores: scores,
      feedback: analysis.message
    });
    
    setHistory(storageService.getUserEntries(user.id));
    setTimeout(() => setView('result'), 6000); 
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 4) {
      alert('رمز عبور باید حداقل ۴ کاراکتر باشد.');
      return;
    }
    storageService.updatePassword(user.id, newPass);
    alert('رمز عبور با موفقیت تغییر کرد.');
    setNewPass('');
  };

  const handleNotifClick = (id: string) => {
    if (expandedNotifId === id) {
      setExpandedNotifId(null);
    } else {
      setExpandedNotifId(id);
      storageService.markNotificationAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    }
  };

  const renderFormattedMessage = (message: string) => {
    let html = message
      .replace(/\[b\](.*?)\[\/b\]/g, '<strong>$1</strong>')
      .replace(/\[large\](.*?)\[\/large\]/g, '<span class="text-xl font-bold">$1</span>')
      .replace(/\[small\](.*?)\[\/small\]/g, '<span class="text-xs">$1</span>');
    
    return <div className="whitespace-pre-line" dangerouslySetInnerHTML={{ __html: html }} />;
  };

  const hasRatedAll = (Object.values(scores) as number[]).some(s => s > 1);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const historyData = history.slice(0, 10).reverse().map(entry => ({
    date: new Date(entry.date).toLocaleDateString('fa-IR'),
    average: ((Object.values(entry.scores) as number[]).reduce((a, b) => a + b, 0) / 6).toFixed(1),
    ...entry.scores
  }));

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <header className={`shadow-sm sticky top-0 z-50 ${theme === 'dark' ? 'bg-gray-800 border-b border-gray-700' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-indigo-500">چرخ زندگی</h1>
            <span className="text-sm opacity-60 hidden sm:inline">{user.firstName} {user.lastName}</span>
          </div>
          <div className="flex gap-1 items-center overflow-x-auto">
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" title="تغییر تم">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <button onClick={resetWheel} className={`px-3 py-1.5 rounded-md text-sm ${view === 'input' ? 'bg-indigo-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>چرخ جدید</button>
            <button onClick={() => setView('notifications')} className={`px-3 py-1.5 rounded-md text-sm relative ${view === 'notifications' ? 'bg-indigo-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              پیام‌ها
              {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full animate-pulse">{unreadCount}</span>}
            </button>
            <button onClick={() => setView('history')} className={`px-3 py-1.5 rounded-md text-sm ${view === 'history' ? 'bg-indigo-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>سوابق</button>
            <button onClick={() => setView('settings')} className={`px-3 py-1.5 rounded-md text-sm ${view === 'settings' ? 'bg-indigo-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>تنظیمات</button>
            <button onClick={onLogout} className="px-3 py-1.5 rounded-md text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">خروج</button>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-4xl mx-auto mt-8 px-4 w-full">
        {view === 'welcome' && (
          <div className={`rounded-3xl shadow-2xl p-10 animate-fade-in text-center flex flex-col items-center gap-8 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="w-24 h-24 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center text-5xl">🧭</div>
            <h2 className="text-3xl font-black text-indigo-500">{user.firstName} عزیز خوش آمدید!</h2>
            <p className="text-lg leading-loose opacity-80 max-w-2xl whitespace-pre-line font-medium">
              {WELCOME_PAGE_TEXT}
            </p>
            <button 
              onClick={() => setView('input')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-12 py-4 rounded-2xl font-bold text-xl shadow-xl transition-all hover:scale-105"
            >
              شروع ارزیابی چرخ زندگی
            </button>
          </div>
        )}

        {view === 'input' && (
          <div className={`rounded-2xl shadow-lg p-6 animate-fade-in ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <div className={`mb-6 p-4 rounded-lg text-sm leading-6 whitespace-pre-line ${theme === 'dark' ? 'bg-indigo-900/30 text-indigo-100' : 'bg-indigo-50 text-indigo-800'}`}>
              {settings?.introText}
            </div>
            <div className="flex flex-col md:flex-row items-center justify-center gap-8">
              <div className="relative">
                <WheelCanvas scores={scores} onSliceClick={setActiveCategory} size={320} />
              </div>
              <div className="w-full md:w-64 space-y-4">
                {activeCategory ? (
                  <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                    <h3 className="font-bold text-lg mb-2 text-indigo-500 border-b pb-2">{CATEGORIES.find(c => c.key === activeCategory)?.label}</h3>
                    <input type="range" min="1" max="10" value={scores[activeCategory]} onChange={(e) => handleScoreChange(Number(e.target.value))} className="w-full h-2 rounded-lg cursor-pointer accent-indigo-500" />
                    <div className="text-center font-bold text-2xl text-indigo-500 mt-2">{scores[activeCategory]}</div>
                  </div>
                ) : <div className="h-32 flex items-center justify-center opacity-40 text-sm text-center border-2 border-dashed rounded-xl">یک بخش را انتخاب کنید</div>}
                <button onClick={startSimulation} disabled={!hasRatedAll} className={`w-full py-3 rounded-xl font-bold text-white shadow-md transition-all ${hasRatedAll ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-gray-400 cursor-not-allowed'}`}>
                  {hasRatedAll ? 'ترسیم و بررسی چرخ' : 'شروع امتیازدهی'}
                </button>
              </div>
            </div>
          </div>
        )}

        {view === 'animation' && (
          <div className={`relative overflow-hidden h-[450px] rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="absolute top-8 left-0 right-0 text-center z-20">
              <h2 className="text-xl font-bold">درحال بررسی فیزیک حرکت چرخ زندگی شما...</h2>
              <p className="text-sm opacity-60 mt-2">{analysisResult?.balanced ? 'حرکت متعادل و روان' : 'هشدار: به دلیل عدم توازن، حرکت با لنگی مواجه است!'}</p>
            </div>
            
            {/* Road/Line */}
            <div className="absolute bottom-[98px] left-0 right-0 h-1 bg-gray-400 dark:bg-gray-600 z-10"></div>

            {/* Moving Container - aligned to touch the line */}
            <div className="absolute bottom-[100px] left-0 animate-move-right" style={{ width: '200px' }}>
              <div className={analysisResult?.balanced ? '' : 'limp-container'}>
                <div className={analysisResult?.balanced ? 'animate-roll-smooth' : 'animate-roll-limp'}>
                  <WheelCanvas scores={scores} onSliceClick={() => {}} size={200} readOnly />
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'result' && analysisResult && (
          <div className={`rounded-2xl shadow-lg p-8 animate-fade-in ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <div className={`p-6 rounded-xl text-center mb-6 border ${analysisResult.balanced ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-orange-500/10 text-orange-500 border-orange-500/20'}`}>
              <h2 className="text-2xl font-bold mb-4">نتیجه تحلیل تخصصی</h2>
              <p className="text-lg leading-relaxed">{analysisResult.message}</p>
            </div>
            <div className="space-y-4">
              <h3 className="font-bold opacity-70">پیشنهادات اصلاحی:</h3>
              <ul className="space-y-3">
                {analysisResult.details.map((detail, idx) => (
                  <li key={idx} className={`p-3 rounded-lg text-sm flex items-center gap-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {view === 'history' && (
          <div className="space-y-8 pb-10">
            <div className={`rounded-2xl shadow-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
              <h3 className="font-bold mb-6">تاریخچه تراز زندگی</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer>
                  <LineChart data={historyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
                    <XAxis dataKey="date" stroke={theme === 'dark' ? '#9ca3af' : '#4b5563'} />
                    <YAxis domain={[0, 10]} stroke={theme === 'dark' ? '#9ca3af' : '#4b5563'} />
                    <Tooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1f2937' : '#fff', borderRadius: '8px', border: 'none' }} />
                    <Line type="monotone" dataKey="average" stroke="#6366f1" strokeWidth={4} dot={{ r: 6, fill: '#6366f1' }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {view === 'notifications' && (
          <div className={`rounded-2xl shadow-lg p-8 animate-fade-in ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <h2 className="text-xl font-bold mb-6 text-indigo-500">صندوق پیام‌ها</h2>
            <div className="space-y-4">
              {notifications.length > 0 ? notifications.map(notif => (
                <div 
                  key={notif.id} 
                  onClick={() => handleNotifClick(notif.id)}
                  className={`p-5 rounded-2xl border-r-8 cursor-pointer transition-all hover:bg-opacity-90 ${theme === 'dark' ? 'bg-gray-700 border-indigo-500' : 'bg-indigo-50/50 border-indigo-600'} ${!notif.isRead ? 'ring-2 ring-indigo-400' : 'opacity-80'}`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs opacity-50">{new Date(notif.date).toLocaleString('fa-IR')}</span>
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] bg-indigo-200 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 px-3 py-1 rounded-full font-bold">{notif.type.toUpperCase()}</span>
                       {!notif.isRead && <span className="w-3 h-3 rounded-full bg-red-500 shadow-sm animate-pulse"></span>}
                    </div>
                  </div>
                  
                  <div className={`text-sm leading-loose ${expandedNotifId === notif.id ? '' : 'line-clamp-2'}`}>
                    {renderFormattedMessage(notif.message)}
                  </div>

                  {expandedNotifId === notif.id && (
                    <div className="mt-6 pt-4 border-t border-gray-500/20 animate-fade-in flex flex-col gap-4">
                      {notif.link && (
                        <a 
                          href={notif.link.startsWith('http') ? notif.link : `https://${notif.link}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 text-white font-bold text-sm bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-xl transition-all shadow-lg"
                          onClick={(e) => e.stopPropagation()}
                        >
                          🌐 مشاهده لینک پیوست
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )) : (
                <div className="text-center opacity-40 py-20 flex flex-col items-center">
                   <span className="text-5xl mb-4 text-indigo-300">📬</span>
                   <p className="italic">هیچ پیامی در صندوق ورودی شما نیست.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'settings' && (
          <div className={`rounded-2xl shadow-lg p-8 animate-fade-in ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <h2 className="text-xl font-bold mb-6">تنظیمات امنیت حساب</h2>
            <form onSubmit={handleUpdatePassword} className="max-w-xs space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 opacity-70">رمز عبور جدید</label>
                <input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="حداقل ۴ کاراکتر" className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`} />
              </div>
              <button type="submit" className="bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 transition-colors shadow-xl font-bold">ذخیره تغییرات</button>
            </form>
          </div>
        )}
      </main>

      <footer className="py-8 text-center text-gray-400 text-xs mt-auto font-medium opacity-60">
        {BRANDING_FOOTER}
      </footer>
    </div>
  );
};

export default UserDashboard;