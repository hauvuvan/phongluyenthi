import React, { useState } from 'react';
import { ChevronLeft, BookOpen, AlertCircle, User, Mail, Lock, Moon, Sun } from 'lucide-react';
import Button from './Button';
import { AppUser } from '../types';

interface AuthScreenProps {
  onLogin: (user: AppUser) => void;
  onBack: () => void;
  appUsers: AppUser[];
  registerUser: (u: Omit<AppUser, 'id'>) => Promise<AppUser>;
  initialIsLogin?: boolean;
  loadingData?: boolean;
  toggleTheme: () => void;
  isDarkMode: boolean;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ 
  onLogin, onBack, appUsers, registerUser, initialIsLogin = true, loadingData, toggleTheme, isDarkMode 
}) => {
  const [isLogin, setIsLogin] = useState(initialIsLogin);
  const [formData, setFormData] = useState({ email: '', password: '', name: '' });
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setProcessing(true);
    
    // Simulate network delay for UX
    await new Promise(r => setTimeout(r, 500));

    try {
        if (isLogin) {
            if (loadingData) throw new Error('Đang tải dữ liệu hệ thống, vui lòng đợi...');
            const user = appUsers.find(u => u.email.toLowerCase() === formData.email.toLowerCase() && u.password === formData.password);
            if (user) onLogin(user);
            else throw new Error('Email hoặc mật khẩu không chính xác!');
        } else {
            if (loadingData) throw new Error('Đang tải dữ liệu hệ thống, vui lòng đợi...');
            if (appUsers.find(u => u.email.toLowerCase() === formData.email.toLowerCase())) throw new Error('Email này đã được đăng ký!');
            const newUser = await registerUser({ ...formData, role: 'student' });
            onLogin(newUser);
        }
    } catch (err: any) {
        setError(err.message);
    } finally {
        setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4 font-sans relative transition-colors duration-200">
      <div className="absolute top-4 left-4 right-4 flex justify-between">
          <button onClick={onBack} className="flex items-center text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium">
            <ChevronLeft size={20} /> Quay lại trang chủ
          </button>
          <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">
             {isDarkMode ? <Sun size={20}/> : <Moon size={20}/>}
          </button>
      </div>
      
      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100 dark:border-gray-700 transition-colors">
        <div className="text-center mb-8">
          <div className="bg-blue-100 dark:bg-blue-900/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600 dark:text-blue-400">
            <BookOpen size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Phongluyenthi.com</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">{isLogin ? 'Đăng nhập để tiếp tục' : 'Tạo tài khoản học sinh mới'}</p>
        </div>
        
        {error && (
          <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4 text-sm flex items-center gap-2 animate-pulse border border-red-100 dark:border-red-800">
            <AlertCircle size={16}/>{error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Họ và tên</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input required type="text" className="w-full pl-10 p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500" placeholder="Nguyễn Văn A" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input required type="email" className="w-full pl-10 p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500" placeholder="email@example.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mật khẩu</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input required type="password" className="w-full pl-10 p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500" placeholder="••••••••" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
            </div>
          </div>
          <Button type="submit" className="w-full py-3" disabled={processing || loadingData} loading={processing}>
            {loadingData ? 'Đang kết nối...' : (isLogin ? 'Đăng Nhập' : 'Đăng Ký')}
          </Button>
        </form>
        <div className="mt-6 text-center text-sm">
          <span className="text-gray-500 dark:text-gray-400">{isLogin ? 'Học sinh mới?' : 'Đã có tài khoản?'}</span>
          <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="ml-2 text-blue-600 dark:text-blue-400 font-bold hover:underline">
            {isLogin ? 'Đăng ký ngay' : 'Đăng nhập'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;