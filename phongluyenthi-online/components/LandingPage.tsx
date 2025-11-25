
import React from 'react';
import { BookOpen, Star, ArrowRight, CheckCircle, Layout, Award, Globe, Moon, Sun } from 'lucide-react';
import Button from './Button';

interface LandingPageProps {
  onLoginClick: () => void;
  onRegisterClick: () => void;
  onContactClick: () => void;
  toggleTheme: () => void;
  isDarkMode: boolean;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick, onRegisterClick, onContactClick, toggleTheme, isDarkMode }) => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 font-sans text-gray-800 dark:text-gray-100 flex flex-col transition-colors duration-200">
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-lg"><BookOpen size={28} /></div>
            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Phongluyenthi.com</span>
          </div>
          <div className="flex items-center gap-4">
             <button 
              onClick={toggleTheme} 
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <Button variant="ghost" onClick={onRegisterClick} className="hidden md:flex dark:text-gray-200 dark:hover:bg-gray-800">Đăng ký</Button>
            <Button onClick={onLoginClick}>Đăng nhập</Button>
          </div>
        </div>
      </header>
      
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 -z-10 transition-colors duration-200"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-semibold border border-blue-200 dark:border-blue-800">
              <Star size={14} className="fill-current" /> Nền tảng luyện thi số 1
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight">
              Chinh phục kỳ thi <br /><span className="text-blue-600 dark:text-blue-400">ĐGNL & THPT</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-lg">
              Nền tảng ôn thi trực tuyến số 1 Việt Nam với ngân hàng đề thi phong phú và công nghệ chấm điểm tự động.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" onClick={onRegisterClick} className="shadow-xl shadow-blue-200 dark:shadow-blue-900/20">
                Đăng ký miễn phí <ArrowRight size={20} />
              </Button>
              <Button size="lg" variant="secondary" onClick={onLoginClick} className="dark:bg-gray-800 dark:text-white dark:border-gray-700 dark:hover:bg-gray-700">
                Vào thi ngay
              </Button>
            </div>
          </div>
          <div className="relative lg:h-[600px] flex items-center justify-center">
             <div className="relative bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 max-w-md w-full transform rotate-[-2deg] transition-colors">
                <div className="flex items-center gap-4 mb-6 border-b border-gray-100 dark:border-gray-700 pb-4">
                   <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-600 dark:text-green-400"><CheckCircle size={24}/></div>
                   <div><div className="font-bold text-gray-900 dark:text-white">Kết quả bài thi</div><div className="text-sm text-gray-500 dark:text-gray-400">Vừa xong</div></div><div className="ml-auto text-2xl font-bold text-blue-600 dark:text-blue-400">9.5/10</div>
                </div>
                <div className="space-y-3"><div className="h-2 bg-gray-100 dark:bg-gray-700 rounded w-3/4"></div><div className="h-2 bg-gray-100 dark:bg-gray-700 rounded w-1/2"></div></div>
             </div>
          </div>
        </div>
      </section>

      <section id="stats" className="py-20 bg-white dark:bg-gray-900 border-y border-gray-100 dark:border-gray-800 transition-colors">
         <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div><div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">500+</div><div className="text-gray-600 dark:text-gray-400 font-medium">Đề thi chất lượng</div></div>
            <div><div className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">10k+</div><div className="text-gray-600 dark:text-gray-400 font-medium">Học sinh tham gia</div></div>
            <div><div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-2">1M+</div><div className="text-gray-600 dark:text-gray-400 font-medium">Lượt làm bài</div></div>
            <div><div className="text-4xl font-bold text-green-600 dark:text-green-400 mb-2">24/7</div><div className="text-gray-600 dark:text-gray-400 font-medium">Hỗ trợ trực tuyến</div></div>
         </div>
      </section>

      <section id="features" className="py-24 bg-gray-50 dark:bg-gray-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4">
           <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Tại sao chọn Phongluyenthi.com?</h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Chúng tôi cung cấp bộ công cụ toàn diện giúp học sinh ôn luyện hiệu quả và giáo viên quản lý dễ dàng.</p>
           </div>
           <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: <Layout className="text-blue-600 dark:text-blue-400" size={32} />, title: "Giao diện hiện đại", desc: "Trải nghiệm làm bài thi mượt mà trên mọi thiết bị, từ điện thoại đến máy tính." },
                { icon: <Award className="text-yellow-500" size={32} />, title: "Chấm điểm tức thì", desc: "Biết ngay kết quả sau khi nộp bài. Xem đáp án chi tiết và hướng dẫn giải." },
                { icon: <Globe className="text-green-500" size={32} />, title: "Kho đề phong phú", desc: "Hàng ngàn đề thi từ các trường chuyên, sở giáo dục trên cả nước được cập nhật liên tục." }
              ].map((feat, idx) => (
                 <div key={idx} className="bg-white dark:bg-gray-700 p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow dark:shadow-none border border-transparent dark:border-gray-600">
                    <div className="w-14 h-14 bg-gray-50 dark:bg-gray-600 rounded-xl flex items-center justify-center mb-6">{feat.icon}</div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{feat.title}</h3>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{feat.desc}</p>
                 </div>
              ))}
           </div>
        </div>
      </section>

      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 py-12 mt-auto transition-colors">
         <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
               <BookOpen size={24} className="text-blue-600 dark:text-blue-400"/>
               <span className="font-bold text-gray-900 dark:text-gray-100">Phongluyenthi.com</span>
            </div>
            <div className="text-gray-500 dark:text-gray-400 text-sm">
               © 2025 Phongluyenthi.com. Nền tảng luyện thi thông minh.
            </div>
            <div className="flex gap-6 text-gray-600 dark:text-gray-400">
               <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400">Điều khoản</a>
               <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400">Bảo mật</a>
               <button onClick={onContactClick} className="hover:text-blue-600 dark:hover:text-blue-400">Liên hệ</button>
            </div>
         </div>
      </footer>
    </div>
  );
};

export default LandingPage;
