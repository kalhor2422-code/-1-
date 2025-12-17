import React, { useState, useEffect } from 'react';
import { User, AdminSettings } from '../types';
import { storageService } from '../services/storageService';
import { CATEGORIES, BRANDING_FOOTER } from '../constants';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [tab, setTab] = useState<'users' | 'settings' | 'notifications' | 'stats'>('stats');
  const [users, setUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [allEntries, setAllEntries] = useState<any[]>([]);
  
  const [targetUserId, setTargetUserId] = useState<string>('all');
  const [notifType, setNotifType] = useState<'sms' | 'email' | 'whatsapp' | 'push'>('sms');
  const [notifMsg, setNotifMsg] = useState('');
  const [notifLink, setNotifLink] = useState('');
  const [notifSent, setNotifSent] = useState(false);

  useEffect(() => {
    setUsers(storageService.getAllUsers());
    setSettings(storageService.getSettings());
    setAllEntries(storageService.getAllEntries());
  }, []);

  const handleSaveSettings = () => {
    if(settings) {
      storageService.updateSettings(settings);
      alert('تغییرات با موفقیت ذخیره شد.');
    }
  };

  const insertTag = (tagOpen: string, tagClose: string) => {
    const textarea = document.getElementById('notifTextarea') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);
    const selection = text.substring(start, end);

    const newText = before + tagOpen + selection + tagClose + after;
    setNotifMsg(newText);
    
    // Focus back
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + tagOpen.length, start + tagOpen.length + selection.length);
    }, 10);
  };

  const exportToExcel = () => {
    const headers = ['نام', 'نام خانوادگی', 'موبایل', 'ایمیل', 'سن', 'تاریخ عضویت'];
    const rows = users.map(u => [
      u.firstName,
      u.lastName,
      u.mobile,
      u.email,
      u.age,
      new Date(u.registeredAt).toLocaleDateString('fa-IR')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `users_export_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { 
      type: notifType, 
      message: notifMsg, 
      link: notifLink || undefined 
    };

    if(targetUserId === 'all') {
      users.forEach(u => {
        if (u.role !== 'ADMIN') storageService.sendNotification({ ...payload, userId: u.id });
      });
    } else {
      storageService.sendNotification({ ...payload, userId: targetUserId });
    }
    setNotifSent(true);
    setTimeout(() => setNotifSent(false), 3000);
    setNotifMsg('');
    setNotifLink('');
  };

  const categoryAverages = CATEGORIES.map(cat => {
    const sum = allEntries.reduce((acc, entry) => acc + entry.scores[cat.key], 0);
    const avg = allEntries.length ? (sum / allEntries.length).toFixed(1) : 0;
    return { name: cat.label, avg: Number(avg) };
  });

  return (
    <div className="flex h-screen bg-gray-100 font-sans" dir="rtl">
      <aside className="w-64 bg-gray-900 text-white flex flex-col shadow-2xl">
        <div className="p-8 text-2xl font-black border-b border-gray-800 text-indigo-400">پنل مدیریت</div>
        <nav className="flex-1 p-6 space-y-3">
          <button onClick={() => setTab('stats')} className={`w-full text-right px-4 py-3 rounded-xl transition-all ${tab === 'stats' ? 'bg-indigo-600 shadow-lg' : 'hover:bg-gray-800'}`}>📊 آمار و گزارشات</button>
          <button onClick={() => setTab('users')} className={`w-full text-right px-4 py-3 rounded-xl transition-all ${tab === 'users' ? 'bg-indigo-600 shadow-lg' : 'hover:bg-gray-800'}`}>👥 کاربران</button>
          <button onClick={() => setTab('settings')} className={`w-full text-right px-4 py-3 rounded-xl transition-all ${tab === 'settings' ? 'bg-indigo-600 shadow-lg' : 'hover:bg-gray-800'}`}>⚙️ تنظیمات محتوا</button>
          <button onClick={() => setTab('notifications')} className={`w-full text-right px-4 py-3 rounded-xl transition-all ${tab === 'notifications' ? 'bg-indigo-600 shadow-lg' : 'hover:bg-gray-800'}`}>🔔 ارسال پیام</button>
        </nav>
        <div className="p-6 border-t border-gray-800">
          <button onClick={onLogout} className="w-full text-red-400 hover:text-red-300 font-bold py-2 rounded-lg hover:bg-red-900/20 transition-all">خروج از پنل</button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-10 flex flex-col bg-gray-50">
        {tab === 'stats' && (
          <div className="space-y-8 animate-fade-in">
            <h2 className="text-3xl font-black text-gray-800">گزارشات آماری کل سیستم</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <div className="text-gray-400 text-sm mb-2 font-bold uppercase tracking-widest">کل کاربران ثبت‌نامی</div>
                <div className="text-5xl font-black text-indigo-600">{users.filter(u => u.role !== 'ADMIN').length}</div>
              </div>
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <div className="text-gray-400 text-sm mb-2 font-bold uppercase tracking-widest">تعداد ارزیابی‌های انجام شده</div>
                <div className="text-5xl font-black text-emerald-500">{allEntries.length}</div>
              </div>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 h-96">
              <h3 className="font-bold text-gray-600 mb-6 flex items-center gap-2">
                <span className="w-2 h-6 bg-indigo-500 rounded-full"></span>
                میانگین امتیازات سیستمی در هر حوزه
              </h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryAverages}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                  <Bar dataKey="avg" fill="#6366f1" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {tab === 'settings' && settings && (
          <div className="max-w-4xl space-y-8 animate-fade-in pb-20">
            <h2 className="text-3xl font-black text-gray-800">مدیریت محتوای ارزیابی</h2>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-500 mb-2">متن مقدمه (صفحه امتیازدهی)</label>
                <textarea rows={4} value={settings.introText} onChange={e => setSettings({...settings, introText: e.target.value})} className="w-full p-4 border rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50" />
              </div>
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-bold text-indigo-500 mb-2">تحلیل وضعیت متعادل (سبز)</label>
                  <textarea rows={3} value={settings.feedbackTemplates.balanced} onChange={e => setSettings({...settings, feedbackTemplates: {...settings.feedbackTemplates, balanced: e.target.value}})} className="w-full p-4 border rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-orange-500 mb-2">تحلیل وضعیت نامتعادل (نارنجی)</label>
                  <textarea rows={3} value={settings.feedbackTemplates.unbalanced} onChange={e => setSettings({...settings, feedbackTemplates: {...settings.feedbackTemplates, unbalanced: e.target.value}})} className="w-full p-4 border rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-red-500 mb-2">تحلیل وضعیت بحرانی (قرمز)</label>
                  <textarea rows={3} value={settings.feedbackTemplates.critical} onChange={e => setSettings({...settings, feedbackTemplates: {...settings.feedbackTemplates, critical: e.target.value}})} className="w-full p-4 border rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50" />
                </div>
              </div>
              <button onClick={handleSaveSettings} className="bg-indigo-600 text-white px-10 py-4 rounded-2xl hover:bg-indigo-700 shadow-xl font-bold transition-all hover:scale-105">ذخیره تنظیمات سیستم</button>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-black text-gray-800">بانک اطلاعات کاربران</h2>
              <button onClick={exportToExcel} className="bg-emerald-600 text-white px-6 py-3 rounded-2xl hover:bg-emerald-700 flex items-center gap-2 shadow-lg transition-all font-bold">
                <span>📊 خروجی اکسل (CSV)</span>
              </button>
            </div>
            <div className="bg-white shadow-sm rounded-3xl overflow-hidden border border-gray-100">
               <table className="min-w-full divide-y divide-gray-100">
                 <thead className="bg-gray-50">
                   <tr>
                     <th className="px-8 py-5 text-right text-xs font-bold text-gray-400 uppercase tracking-widest">اطلاعات کاربر</th>
                     <th className="px-8 py-5 text-right text-xs font-bold text-gray-400 uppercase tracking-widest">شماره تماس</th>
                     <th className="px-8 py-5 text-right text-xs font-bold text-gray-400 uppercase tracking-widest">تاریخ عضویت</th>
                   </tr>
                 </thead>
                 <tbody className="bg-white divide-y divide-gray-50">
                   {users.filter(u => u.role !== 'ADMIN').map(u => (
                     <tr key={u.id} className="hover:bg-indigo-50/30 transition-colors">
                       <td className="px-8 py-5">
                          <div className="font-bold text-gray-800">{u.firstName} {u.lastName}</div>
                          <div className="text-xs text-gray-400">{u.email}</div>
                       </td>
                       <td className="px-8 py-5 text-gray-600 font-mono">{u.mobile}</td>
                       <td className="px-8 py-5 text-gray-500 text-sm">{new Date(u.registeredAt).toLocaleDateString('fa-IR')}</td>
                     </tr>
                   ))}
                 </tbody>
               </table>
            </div>
          </div>
        )}

        {tab === 'notifications' && (
          <div className="max-w-3xl bg-white p-10 rounded-3xl shadow-sm border border-gray-100 animate-fade-in">
            <h2 className="text-2xl font-black mb-6 text-gray-800 flex items-center gap-2">
               <span className="text-indigo-500">📣</span>
               ارسال پیام با فرمت پیشرفته
            </h2>
            {notifSent && <div className="mb-6 bg-emerald-50 text-emerald-700 p-4 rounded-2xl border border-emerald-100 text-sm font-bold">پیام با موفقیت در صف ارسال قرار گرفت.</div>}
            <form onSubmit={handleSendNotification} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-500 mb-2">گیرنده پیام</label>
                  <select value={targetUserId} onChange={e => setTargetUserId(e.target.value)} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50">
                    <option value="all">همه کاربران (عمومی)</option>
                    {users.filter(u => u.role !== 'ADMIN').map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.mobile})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-500 mb-2">کانال ارسال</label>
                  <select value={notifType} onChange={e => setNotifType(e.target.value as any)} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50">
                    <option value="push">صندوق پیام اپلیکیشن</option>
                    <option value="sms">سرویس پیامک</option>
                    <option value="email">پست الکترونیک</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-500 mb-2">لینک پیوست (دلخواه)</label>
                <input type="text" value={notifLink} onChange={e => setNotifLink(e.target.value)} placeholder="مثال: https://maktabekamal.ir" className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50" />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-bold text-gray-500">متن پیام (پشتیبانی از اینتر و فرمت‌بندی)</label>
                  <div className="flex gap-2">
                     <button type="button" onClick={() => insertTag('[b]', '[/b]')} className="bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded-md text-xs font-bold" title="ضخیم">B</button>
                     <button type="button" onClick={() => insertTag('[large]', '[/large]')} className="bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded-md text-xs font-bold" title="بزرگ">L</button>
                     <button type="button" onClick={() => insertTag('[small]', '[/small]')} className="bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded-md text-xs font-bold" title="کوچک">S</button>
                  </div>
                </div>
                <textarea 
                  id="notifTextarea"
                  value={notifMsg} 
                  onChange={e => setNotifMsg(e.target.value)} 
                  placeholder="پیام خود را اینجا بنویسید..." 
                  className="w-full p-4 border rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50 font-medium" 
                  rows={6} 
                  required 
                />
                <p className="text-[10px] text-gray-400 mt-2">نکته: برای اعمال استایل، متن را انتخاب کرده و روی دکمه‌های بالا کلیک کنید. خطوط جدید (اینتر) به صورت خودکار اعمال می‌شوند.</p>
              </div>

              <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl hover:bg-indigo-700 transition-all shadow-xl font-black text-lg">ارسال پیام نهایی</button>
            </form>
          </div>
        )}

        <footer className="mt-auto py-10 text-center text-gray-400 text-xs font-bold opacity-50">
          {BRANDING_FOOTER}
        </footer>
      </main>
    </div>
  );
};

export default AdminDashboard;