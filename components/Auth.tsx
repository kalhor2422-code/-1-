import React, { useState } from 'react';
import { storageService } from '../services/storageService';
import { User } from '../types';
import { BRANDING_FOOTER } from '../constants';

interface AuthProps {
  onLogin: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  
  // Login State
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [age, setAge] = useState<number | ''>('');

  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = storageService.login(identifier, password);
    if (user) {
      onLogin(user);
    } else {
      setError('نام کاربری یا رمز عبور اشتباه است.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !mobile || !email || !age || !regPassword) {
      setError('لطفاً همه فیلدها را پر کنید.');
      return;
    }
    const user = storageService.register({
      firstName, lastName, mobile, email, age: Number(age), password: regPassword
    });
    onLogin(user);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 transition-colors">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-indigo-600 p-6 text-white text-center">
          <h1 className="text-3xl font-bold mb-2">چرخ زندگی</h1>
          <p className="text-indigo-100">خودشناسی و تعادل در زندگی</p>
        </div>

        <div className="p-8">
          <div className="flex justify-center mb-6">
            <div className="bg-gray-100 p-1 rounded-lg flex">
              <button 
                onClick={() => setIsRegister(false)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${!isRegister ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500'}`}
              >
                ورود
              </button>
              <button 
                onClick={() => setIsRegister(true)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${isRegister ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500'}`}
              >
                ثبت نام
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-md text-sm text-center border border-red-200">
              {error}
            </div>
          )}

          {!isRegister ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">نام کاربری (ایمیل یا موبایل)</label>
                <input 
                  type="text" 
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="نام کاربری"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">رمز عبور</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="رمز عبور"
                />
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-colors">
                ورود به حساب
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input 
                  type="text" 
                  placeholder="نام" 
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                <input 
                  type="text" 
                  placeholder="نام خانوادگی" 
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <input 
                type="tel" 
                placeholder="شماره موبایل" 
                value={mobile}
                onChange={e => setMobile(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <input 
                type="email" 
                placeholder="ایمیل" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <input 
                type="password" 
                placeholder="رمز عبور انتخابی" 
                value={regPassword}
                onChange={e => setRegPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <input 
                type="number" 
                placeholder="سن" 
                value={age}
                onChange={e => setAge(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-colors mt-2">
                ثبت نام رایگان
              </button>
            </form>
          )}
        </div>
      </div>
      <footer className="mt-8 text-gray-400 text-xs font-medium">
        {BRANDING_FOOTER}
      </footer>
    </div>
  );
};

export default Auth;