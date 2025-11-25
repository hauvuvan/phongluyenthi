
import React, { useState } from 'react';
import { ChevronLeft, Facebook, Youtube, MessageCircle, Mail, Send, Phone, MapPin, CheckCircle } from 'lucide-react';
import Button from './Button';

interface ContactPageProps {
  onBack: () => void;
  isDarkMode: boolean;
}

const ContactPage: React.FC<ContactPageProps> = ({ onBack, isDarkMode }) => {
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSent(true);
    setTimeout(() => setIsSent(false), 3000);
    setFormState({ name: '', email: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 font-sans text-gray-800 dark:text-gray-100 transition-colors duration-200">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center">
          <button onClick={onBack} className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors">
            <ChevronLeft size={20} /> Quay lại trang chủ
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">Liên hệ với chúng tôi</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn. Hãy kết nối qua các kênh mạng xã hội hoặc gửi tin nhắn trực tiếp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column: Contact Info & Socials */}
          <div className="space-y-8">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-8 rounded-2xl border border-blue-100 dark:border-blue-800">
              <h3 className="text-xl font-bold text-blue-900 dark:text-blue-100 mb-6">Kênh hỗ trợ trực tuyến</h3>
              <div className="space-y-4">
                <a href="https://www.facebook.com/hauhoctap/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all group border border-gray-100 dark:border-gray-700">
                  <div className="bg-blue-600 text-white p-3 rounded-full group-hover:scale-110 transition-transform">
                    <Facebook size={24} />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 dark:text-white">Facebook</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Hậu học tập</div>
                  </div>
                </a>

                <a href="https://zalo.me/0916183934" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all group border border-gray-100 dark:border-gray-700">
                  <div className="bg-blue-500 text-white p-3 rounded-full group-hover:scale-110 transition-transform">
                    <div className="font-bold text-xs">Zalo</div>
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 dark:text-white">Zalo Support</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">0916.183.934</div>
                  </div>
                </a>

                <a href="https://www.youtube.com/@hauhoctap26" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all group border border-gray-100 dark:border-gray-700">
                  <div className="bg-red-600 text-white p-3 rounded-full group-hover:scale-110 transition-transform">
                    <Youtube size={24} />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 dark:text-white">YouTube</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Hậu học tập Official</div>
                  </div>
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-4 text-gray-600 dark:text-gray-400 pl-2">
               <div className="flex items-center gap-3">
                  <Mail size={20} className="text-blue-600 dark:text-blue-400"/>
                  <span>support@phongluyenthi.com</span>
               </div>
               <div className="flex items-center gap-3">
                  <MapPin size={20} className="text-blue-600 dark:text-blue-400"/>
                  <span>Hà Nội, Việt Nam</span>
               </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Gửi tin nhắn cho chúng tôi</h3>
            
            {isSent ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10 animate-fade-in-up">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle size={32} />
                    </div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">Đã gửi thành công!</h4>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">Cảm ơn bạn đã liên hệ. Chúng tôi sẽ phản hồi sớm nhất.</p>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Họ và tên</label>
                    <input 
                        required 
                        type="text" 
                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white" 
                        placeholder="Nhập họ tên của bạn" 
                        value={formState.name}
                        onChange={e => setFormState({...formState, name: e.target.value})}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                    <input 
                        required 
                        type="email" 
                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white" 
                        placeholder="email@example.com" 
                        value={formState.email}
                        onChange={e => setFormState({...formState, email: e.target.value})}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nội dung</label>
                    <textarea 
                        required 
                        rows={4} 
                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white resize-none" 
                        placeholder="Bạn cần hỗ trợ gì?" 
                        value={formState.message}
                        onChange={e => setFormState({...formState, message: e.target.value})}
                    ></textarea>
                </div>
                <Button type="submit" className="w-full py-3 mt-2">
                    <Send size={18} /> Gửi tin nhắn
                </Button>
                </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ContactPage;
