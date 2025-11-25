
import React, { useState, useEffect } from 'react';
import { 
  BookOpen, LogOut, Search, Clock, ChevronLeft, Menu, AlertTriangle, XCircle, 
  Trophy, FileQuestion, ArrowRight, Sun, Moon, Home, History, Settings, Layout, X,
  Save, Lock, User
} from 'lucide-react';
import Button from './Button';
import Badge from './Badge';
import QuestionUserView from './QuestionUserView';
import LatexText from './LatexText';
import { AppUser, Exam, ExamResult, Question } from '../types';

interface StudentDashboardProps {
  currentUser: AppUser;
  handleLogout: () => void;
  exams: Exam[];
  results: ExamResult[];
  dataActions: any;
  toggleTheme: () => void;
  isDarkMode: boolean;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ 
  currentUser, handleLogout, exams, results, dataActions, toggleTheme, isDarkMode 
}) => {
    // Views: 'exam' is the taking mode, others are dashboard modes
    const [view, setView] = useState<'home' | 'history' | 'settings' | 'exam' | 'result' | 'question-detail'>('home');
    
    // Exam Taking State
    const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
    const [viewingQuestion, setViewingQuestion] = useState<Question | null>(null);
    const [timeLeft, setTimeLeft] = useState(0);
    const [userAnswers, setUserAnswers] = useState<Record<string, any>>({});
    const [examResult, setExamResult] = useState<{ raw: number; max: number; final: string } | null>(null);
    const [showExamSidebar, setShowExamSidebar] = useState(false); // For question nav in exam
    const [isSubmitConfirmOpen, setIsSubmitConfirmOpen] = useState(false);

    // Dashboard State
    const [searchQuery, setSearchQuery] = useState('');
    const [filterSubject, setFilterSubject] = useState('All'); 
    const [isMainSidebarOpen, setIsMainSidebarOpen] = useState(false); // For main nav

    // Settings State
    const [settingsForm, setSettingsForm] = useState({
        name: currentUser.name,
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
    });
    const [settingsMessage, setSettingsMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

    // Reset Settings form when view changes or user updates
    useEffect(() => {
        if (view === 'settings') {
            setSettingsForm({
                name: currentUser.name,
                currentPassword: '',
                newPassword: '',
                confirmNewPassword: ''
            });
            setSettingsMessage(null);
        }
    }, [view, currentUser]);

    // Helper to flatten questions including those inside groups
    const getFlattenedQuestions = (questions: Question[]): Question[] => {
      let flat: Question[] = [];
      questions.forEach(q => {
        if (q.type === 'group' && q.children) {
          flat = [...flat, ...q.children];
        } else {
          flat.push(q);
        }
      });
      return flat;
    };

    const calculateScore = () => {
      if (!selectedExam) return { raw: 0, max: 0, final: "0" };
      
      const flatQuestions = getFlattenedQuestions(selectedExam.questions);
      let raw = 0;
      const max = flatQuestions.length;

      flatQuestions.forEach(q => {
        if (q.type === 'mc') { if (userAnswers[q.id] === q.correct) raw++; }
        else if (q.type === 'fb') { if (userAnswers[q.id]?.trim().toLowerCase() === String(q.correct).toLowerCase()) raw++; }
        else if (q.type === 'tf') { 
          let correctSub = 0; 
          q.subQuestions?.forEach(sub => { 
            if ((userAnswers[q.id]?.[sub.id] === 'true') === sub.correct) correctSub++; 
          }); 
          if (correctSub === (q.subQuestions?.length || 0)) raw++; 
        }
      });
      return { raw, max, final: max > 0 ? ((raw / max) * 10).toFixed(2) : "0" };
    };

    const processSubmission = () => {
        if (!selectedExam) return;
        const score = calculateScore();
        const timeTaken = (selectedExam.duration * 60) - timeLeft;
        dataActions.addResult({
            examId: selectedExam.id,
            userId: currentUser.id,
            userName: currentUser.name,
            score: parseFloat(score.final),
            timeTaken,
            submittedAt: Date.now()
        });
        setExamResult(score);
        setView('result');
        setIsSubmitConfirmOpen(false);
    };

    const handleSubmit = (force = false) => {
      if (force) {
          processSubmission();
      } else {
          setIsSubmitConfirmOpen(true);
      }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSettingsMessage(null);
        
        // Validation
        if (!settingsForm.name.trim()) {
            setSettingsMessage({ type: 'error', text: 'Tên hiển thị không được để trống.' });
            return;
        }

        // Prepare update object
        const updatedUser: AppUser = {
            ...currentUser,
            name: settingsForm.name
        };

        // Password change logic
        if (settingsForm.newPassword) {
            if (settingsForm.currentPassword !== currentUser.password) {
                 setSettingsMessage({ type: 'error', text: 'Mật khẩu hiện tại không chính xác.' });
                 return;
            }
            if (settingsForm.newPassword.length < 6) {
                 setSettingsMessage({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
                 return;
            }
            if (settingsForm.newPassword !== settingsForm.confirmNewPassword) {
                 setSettingsMessage({ type: 'error', text: 'Xác nhận mật khẩu mới không khớp.' });
                 return;
            }
            updatedUser.password = settingsForm.newPassword;
        }

        try {
            await dataActions.updateAppUser(updatedUser);
            setSettingsMessage({ type: 'success', text: 'Cập nhật thông tin thành công!' });
            setSettingsForm(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmNewPassword: '' }));
        } catch (error) {
            setSettingsMessage({ type: 'error', text: 'Đã có lỗi xảy ra khi cập nhật.' });
        }
    };

    useEffect(() => {
        if (view === 'exam' && timeLeft === 0) {
            handleSubmit(true); 
        }
    }, [timeLeft, view]);

    useEffect(() => { 
        let timer: any; 
        if (view === 'exam' && timeLeft > 0) { 
            timer = setInterval(() => { 
                setTimeLeft(p => Math.max(0, p - 1)); 
            }, 1000); 
        } 
        return () => clearInterval(timer); 
    }, [view, timeLeft]);

    const startExam = (exam: Exam) => { 
      setSelectedExam(exam); 
      setTimeLeft(exam.duration * 60); 
      setUserAnswers({}); 
      setExamResult(null); 
      setView('exam'); 
    };

    const getLeaderboard = () => {
        if(!selectedExam) return [];
        
        const allExamResults = results.filter(r => r.examId === selectedExam.id);
        const firstAttemptsMap = new Map();
        
        allExamResults.forEach(r => {
            if (!firstAttemptsMap.has(r.userId)) {
                firstAttemptsMap.set(r.userId, r);
            } else {
                const current = firstAttemptsMap.get(r.userId);
                if (r.submittedAt < current.submittedAt) {
                    firstAttemptsMap.set(r.userId, r);
                }
            }
        });
        
        const uniqueResults = Array.from(firstAttemptsMap.values());

        return uniqueResults.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            if (a.timeTaken !== b.timeTaken) return a.timeTaken - b.timeTaken;
            return a.submittedAt - b.submittedAt;
        });
    };

    const handleViewQuestion = (q: Question) => {
      setViewingQuestion(q);
      setView('question-detail');
    };

    // Calculate start indices for groups to number correctly in split screen
    const getGroupStartIndex = (examQuestions: Question[], currentQuestionIndex: number) => {
       let count = 0;
       for (let i = 0; i < currentQuestionIndex; i++) {
         const q = examQuestions[i];
         if (q.type === 'group' && q.children) {
           count += q.children.length;
         } else {
           count++;
         }
       }
       return count;
    };

    // --- RENDER HELPERS FOR DASHBOARD ---

    const renderSidebar = () => {
      const navItems = [
        { id: 'home', label: 'Trang chủ', icon: Home },
        { id: 'history', label: 'Lịch sử làm bài', icon: History },
        { id: 'settings', label: 'Cài đặt', icon: Settings },
      ];

      return (
        <>
           {/* Mobile Overlay */}
           {isMainSidebarOpen && (
             <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMainSidebarOpen(false)}></div>
           )}

           <aside className={`fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-50 transform transition-transform duration-300 md:translate-x-0 md:static ${isMainSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
              <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2 font-bold text-xl text-blue-600 dark:text-blue-400">
                    <BookOpen size={24}/> Phongluyenthi
                  </div>
                  <button onClick={() => setIsMainSidebarOpen(false)} className="md:hidden ml-auto text-gray-500"><X size={20}/></button>
              </div>
              
              <div className="p-4 space-y-1">
                {navItems.map(item => (
                  <button 
                    key={item.id}
                    onClick={() => { setView(item.id as any); setIsMainSidebarOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${view === item.id ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                  >
                    <item.icon size={20} /> {item.label}
                  </button>
                ))}
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3 px-4 py-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-700 dark:text-blue-300 font-bold">
                        {currentUser.name.charAt(0)}
                    </div>
                    <div className="overflow-hidden">
                        <div className="text-sm font-bold text-gray-900 dark:text-white truncate">{currentUser.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Học sinh</div>
                    </div>
                </div>
                <Button variant="ghost" className="w-full justify-start text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={handleLogout}>
                    <LogOut size={18} /> Đăng xuất
                </Button>
              </div>
           </aside>
        </>
      );
    };

    const renderDashboardHeader = () => (
      <header className="bg-white dark:bg-gray-800 shadow-sm h-16 flex items-center px-4 justify-between sticky top-0 z-30 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-4">
           <button onClick={() => setIsMainSidebarOpen(true)} className="md:hidden p-2 text-gray-600 dark:text-gray-300">
              <Menu size={24} />
           </button>
           <h2 className="text-lg font-bold text-gray-800 dark:text-white">
              {view === 'home' && 'Danh sách đề thi'}
              {view === 'history' && 'Lịch sử làm bài'}
              {view === 'settings' && 'Cài đặt tài khoản'}
              {view === 'question-detail' && 'Chi tiết câu hỏi'}
           </h2>
        </div>
        <div className="flex items-center gap-3">
             <button 
                onClick={toggleTheme} 
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>
        </div>
      </header>
    );

    const renderHome = () => {
      const visibleExams = exams.filter(e => e.title !== "Ngân hàng câu hỏi chung");
      const subjects = ['All', ...new Set(visibleExams.map(e => e.subject))];
      const filtered = visibleExams.filter(e => {
          const matchSub = filterSubject === 'All' || e.subject === filterSubject;
          const matchSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase());
          return matchSub && matchSearch;
      });

      // Find specific question by ID (searching across ALL exams, including hidden ones)
      const allQuestions = exams.flatMap(e => {
        const flatQs: any[] = [];
        e.questions.forEach(q => {
          if (q.type === 'group' && q.children) {
             q.children.forEach(child => flatQs.push({...child, examTitle: e.title}));
          } else {
             flatQs.push({...q, examTitle: e.title});
          }
        });
        return flatQs;
      });
      const foundQuestion = searchQuery.trim() ? allQuestions.find(q => String(q.id) === searchQuery.trim()) : null;

      return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
           {/* Filters */}
           <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="flex-1 relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
                 <input className="w-full pl-10 p-3 border rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700" placeholder="Tìm kiếm đề thi hoặc nhập ID câu hỏi..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
                 {subjects.map(s => (
                   <button key={s} onClick={() => setFilterSubject(s)} className={`whitespace-nowrap px-4 py-3 rounded-xl text-sm font-medium transition-all border ${filterSubject===s ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                     {s==='All'?'Tất cả':s}
                   </button>
                 ))}
              </div>
           </div>

           {/* ID Search Result */}
           {foundQuestion && (
             <div className="mb-8 animate-fade-in-up">
               <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                 <Search size={20} className="text-blue-600 dark:text-blue-400"/> Kết quả tìm kiếm ID: {searchQuery}
               </h3>
               <div 
                 className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800 cursor-pointer hover:shadow-md transition-all flex justify-between items-center group"
                 onClick={() => handleViewQuestion(foundQuestion)}
               >
                 <div>
                   <div className="flex items-center gap-2 mb-2">
                     <Badge color="blue">Câu hỏi #{foundQuestion.id}</Badge>
                     <span className="text-sm text-gray-500 dark:text-gray-400">Trong đề: {foundQuestion.examTitle}</span>
                   </div>
                   <div className="font-medium text-gray-800 dark:text-gray-200 line-clamp-2"><LatexText>{foundQuestion.text}</LatexText></div>
                 </div>
                 <div className="bg-white dark:bg-gray-800 p-2 rounded-full shadow-sm text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                   <ArrowRight size={20} />
                 </div>
               </div>
             </div>
           )}

           {/* Exam Grid */}
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {filtered.map(e => (
               <div key={e.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 dark:border-gray-700 flex flex-col group">
                 <div className="flex-1 mb-4">
                   <div className="flex justify-between items-start mb-3">
                     <Badge>{e.subject}</Badge>
                     <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 bg-gray-50 dark:bg-gray-700 px-2 py-1 rounded-lg"><Clock size={14}/> {e.duration}p</span>
                   </div>
                   <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{e.title}</h3>
                   <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1"><FileQuestion size={14}/> {getFlattenedQuestions(e.questions).length} câu hỏi</span>
                   </div>
                 </div>
                 <Button onClick={() => startExam(e)} className="w-full">Vào thi ngay</Button>
               </div>
             ))}
             {filtered.length === 0 && (
                 <div className="col-span-full text-center py-20">
                    <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                        <Search size={32}/>
                    </div>
                    <p className="text-gray-500 dark:text-gray-400">Không tìm thấy đề thi phù hợp.</p>
                 </div>
             )}
           </div>
        </div>
      );
    };

    const renderHistory = () => {
       const myResults = results.filter(r => r.userId === currentUser.id).sort((a,b) => b.submittedAt - a.submittedAt);
       
       return (
          <div className="p-4 md:p-8 max-w-5xl mx-auto w-full">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                 <table className="w-full text-left">
                     <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                         <tr>
                             <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Đề thi</th>
                             <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Điểm số</th>
                             <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Thời gian làm</th>
                             <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Ngày thi</th>
                             <th className="p-4 font-semibold text-gray-600 dark:text-gray-300"></th>
                         </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                         {myResults.map(r => {
                             const exam = exams.find(e => e.id === r.examId);
                             return (
                                 <tr key={r.id || Math.random()} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                     <td className="p-4 font-medium text-gray-900 dark:text-white">{exam?.title || 'Đề thi đã bị xóa'}</td>
                                     <td className="p-4">
                                         <span className={`font-bold ${r.score >= 8 ? 'text-green-600' : (r.score >= 5 ? 'text-blue-600' : 'text-red-600')}`}>
                                             {r.score}/10
                                         </span>
                                     </td>
                                     <td className="p-4 text-gray-600 dark:text-gray-400">{Math.floor(r.timeTaken/60)}p {r.timeTaken%60}s</td>
                                     <td className="p-4 text-gray-600 dark:text-gray-400">{new Date(r.submittedAt).toLocaleDateString('vi-VN')}</td>
                                     <td className="p-4 text-right">
                                         <Badge color="gray">Đã hoàn thành</Badge>
                                     </td>
                                 </tr>
                             );
                         })}
                     </tbody>
                 </table>
                 {myResults.length === 0 && (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                            <History size={24}/>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">Bạn chưa làm bài thi nào.</p>
                        {/* REMOVED "Vào thi ngay" BUTTON HERE */}
                    </div>
                 )}
              </div>
          </div>
       );
    };

    const renderSettings = () => (
        <div className="p-4 md:p-8 max-w-2xl mx-auto w-full">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-6">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Cập nhật thông tin</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Thay đổi họ tên và mật khẩu của bạn</p>
                </div>
                
                {settingsMessage && (
                    <div className={`mx-6 mt-6 p-3 rounded-lg flex items-center gap-2 text-sm ${settingsMessage.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800' : 'bg-red-100 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800'}`}>
                        {settingsMessage.type === 'success' ? <div className="w-2 h-2 rounded-full bg-green-500"></div> : <AlertTriangle size={16}/>}
                        {settingsMessage.text}
                    </div>
                )}

                <form onSubmit={handleUpdateProfile} className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Họ và tên hiển thị</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input 
                                type="text" 
                                className="w-full pl-10 p-3 border rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 outline-none" 
                                value={settingsForm.name} 
                                onChange={e => setSettingsForm({...settingsForm, name: e.target.value})}
                                required
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                         <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-4">Đổi mật khẩu (Bỏ trống nếu không đổi)</h4>
                         
                         <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Mật khẩu hiện tại</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input 
                                        type="password" 
                                        className="w-full pl-10 p-3 border rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 outline-none" 
                                        placeholder="••••••••"
                                        value={settingsForm.currentPassword}
                                        onChange={e => setSettingsForm({...settingsForm, currentPassword: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Mật khẩu mới</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input 
                                        type="password" 
                                        className="w-full pl-10 p-3 border rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 outline-none" 
                                        placeholder="Mật khẩu mới (ít nhất 6 ký tự)"
                                        value={settingsForm.newPassword}
                                        onChange={e => setSettingsForm({...settingsForm, newPassword: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Xác nhận mật khẩu mới</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input 
                                        type="password" 
                                        className="w-full pl-10 p-3 border rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 outline-none" 
                                        placeholder="Nhập lại mật khẩu mới"
                                        value={settingsForm.confirmNewPassword}
                                        onChange={e => setSettingsForm({...settingsForm, confirmNewPassword: e.target.value})}
                                    />
                                </div>
                            </div>
                         </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <Button type="submit" className="px-6">
                            <Save size={18} /> Lưu thay đổi
                        </Button>
                    </div>
                </form>
            </div>

            <div className="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Giao diện</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Tùy chỉnh trải nghiệm sử dụng</p>
                </div>
                <div className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${isDarkMode ? 'bg-gray-700 text-yellow-400' : 'bg-blue-100 text-blue-600'}`}>
                            {isDarkMode ? <Moon size={20}/> : <Sun size={20}/>}
                        </div>
                        <div>
                            <div className="font-medium text-gray-900 dark:text-white">Chế độ tối (Dark Mode)</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">{isDarkMode ? 'Đang bật' : 'Đang tắt'}</div>
                        </div>
                    </div>
                    <button 
                        onClick={toggleTheme}
                        className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${isDarkMode ? 'bg-blue-600' : 'bg-gray-300'}`}
                    >
                        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-200 ease-in-out ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </button>
                </div>
            </div>
        </div>
    );

    // --- MAIN RENDER LOGIC ---

    // 1. Dashboard Mode (Home, History, Settings, Details)
    if (['home', 'history', 'settings', 'question-detail'].includes(view)) {
        return (
            <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 font-sans transition-colors duration-200">
                {renderSidebar()}
                <div className="flex-1 flex flex-col min-w-0">
                    {renderDashboardHeader()}
                    <main className="flex-1 overflow-y-auto">
                        {view === 'home' && renderHome()}
                        {view === 'history' && renderHistory()}
                        {view === 'settings' && renderSettings()}
                        
                        {/* Question Detail View reused inside Dashboard layout */}
                        {view === 'question-detail' && viewingQuestion && (
                             <div className="p-4 md:p-8 max-w-4xl mx-auto w-full">
                                <Button variant="ghost" onClick={() => setView('home')} className="mb-4 dark:text-gray-300 dark:hover:bg-gray-700"><ChevronLeft/> Quay lại</Button>
                                <QuestionUserView 
                                    question={viewingQuestion} 
                                    readOnly={true} 
                                    userAnswerData={viewingQuestion.correct} 
                                />
                             </div>
                        )}
                    </main>
                </div>
            </div>
        );
    }

    // 2. Exam Mode (Taking Exam)
    if (!selectedExam) return null; // Safety check

    // Use flattened list for sidebar navigation in exam
    const flatQuestionsList = getFlattenedQuestions(selectedExam.questions);

    return (
      <div className="h-screen flex flex-col bg-gray-100 dark:bg-gray-950 overflow-hidden font-sans relative transition-colors">
        {isSubmitConfirmOpen && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-fade-in-up transition-colors">
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4"><AlertTriangle size={32} /></div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Xác nhận nộp bài?</h3>
                        <p className="text-gray-500 dark:text-gray-400">Bạn có chắc chắn muốn kết thúc bài thi? Hãy kiểm tra kỹ các câu trả lời trước khi nộp.</p>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="secondary" className="flex-1 dark:bg-gray-700 dark:text-white dark:border-gray-600" onClick={() => setIsSubmitConfirmOpen(false)}>Quay lại</Button>
                        <Button className="flex-1" onClick={() => handleSubmit(true)}>Nộp ngay</Button>
                    </div>
                </div>
            </div>
        )}

        <header className="bg-white dark:bg-gray-800 shadow z-20 h-16 flex items-center px-4 justify-between flex-shrink-0 border-b border-gray-200 dark:border-gray-700 transition-colors">
           <div className="flex items-center gap-3">
             {/* If looking at result, allow exit. If taking exam, confirm exit. */}
             {view === 'result' ? (
                <Button variant="ghost" onClick={() => setView('home')} className="dark:text-gray-300 dark:hover:bg-gray-700"><ChevronLeft/></Button>
             ) : (
                <div className="w-8"></div> // Spacer
             )}
             <h2 className="font-bold text-gray-800 dark:text-white truncate max-w-xs md:max-w-md">{selectedExam.title}</h2>
           </div>
           <div className="flex items-center gap-3">
             <div className={`px-3 py-1 rounded font-bold text-lg tabular-nums ${view === 'result' ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300' : (timeLeft<300 ? 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300 animate-pulse' : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400')}`}>
               {view === 'result' ? 'Đã Nộp' : `${Math.floor(timeLeft/60).toString().padStart(2,'0')}:${(timeLeft%60).toString().padStart(2,'0')}`}
             </div>
             <button className="md:hidden p-2 text-gray-600 dark:text-gray-300" onClick={() => setShowExamSidebar(!showExamSidebar)}><Menu/></button>
           </div>
        </header>
        <div className="flex-1 flex overflow-hidden relative">
           <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 max-w-5xl mx-auto w-full">
              {selectedExam.questions.map((q, idx) => {
                 // Calculate starting index for this question block (important for Groups)
                 const startIndex = getGroupStartIndex(selectedExam.questions, idx);
                 return (
                    <QuestionUserView 
                      key={q.id} 
                      question={q} 
                      index={startIndex} // Pass the visual start index 
                      readOnly={view === 'result'} 
                      userAnswerData={view === 'result' ? userAnswers[q.id] : null} 
                      userAnswers={userAnswers} 
                      handleAnswerChange={(qId, value, subId) => setUserAnswers(p => subId ? {...p, [qId]: {...(p[qId]||{}), [subId]:value}} : {...p, [qId]: value})} 
                    />
                 );
              })}
           </div>
           
           <div className={`fixed inset-y-0 right-0 w-80 bg-white dark:bg-gray-800 shadow-2xl transform transition-transform duration-300 z-30 flex flex-col md:relative md:transform-none md:w-72 md:shadow-none md:border-l dark:border-gray-700 ${showExamSidebar ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}`}>
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex flex-col gap-4">
                 <div className="flex justify-between items-center">
                   <h3 className="font-bold text-gray-700 dark:text-gray-200">Phiếu trả lời</h3>
                   <button onClick={() => setShowExamSidebar(false)} className="md:hidden text-gray-500 dark:text-gray-400"><XCircle/></button>
                 </div>
                 {view === 'result' && examResult && (
                    <div className="flex flex-col gap-3">
                        <div className="text-center bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800 shadow-inner">
                           <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Điểm số của bạn</div>
                           <div className="text-4xl font-bold text-blue-600 dark:text-blue-400">{examResult.final}<span className="text-lg text-gray-400 font-normal">/10</span></div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg p-3 shadow-sm">
                            <h4 className="font-bold text-sm flex items-center gap-2 mb-2 text-yellow-600 dark:text-yellow-400 border-b dark:border-gray-700 pb-1"><Trophy size={16}/> Bảng Xếp Hạng</h4>
                            <div className="space-y-2 max-h-48 overflow-y-auto text-sm">
                                {getLeaderboard().slice(0, 5).map((res, idx) => (
                                    <div key={res.id} className={`flex justify-between items-center p-2 rounded ${res.userId === currentUser.id ? 'bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800' : 'odd:bg-gray-50 dark:odd:bg-gray-700/50'}`}>
                                        <div className="flex items-center gap-2">
                                            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${idx===0?'bg-yellow-400 text-white':(idx===1?'bg-gray-300 text-white':(idx===2?'bg-amber-600 text-white':'bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300'))}`}>{idx+1}</span>
                                            <span className="truncate w-24 font-medium text-gray-900 dark:text-gray-200">{res.userName}</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold text-blue-600 dark:text-blue-400">{res.score}</div>
                                            <div className="text-[10px] text-gray-400">{Math.floor(res.timeTaken/60)}p {res.timeTaken%60}s</div>
                                        </div>
                                    </div>
                                ))}
                                {getLeaderboard().length === 0 && <div className="text-center text-gray-400 text-xs py-2">Chưa có xếp hạng</div>}
                            </div>
                        </div>
                    </div>
                 )}
              </div>
              <div className="flex-1 overflow-y-auto p-4 grid grid-cols-5 gap-2 content-start bg-white dark:bg-gray-800">
                 {flatQuestionsList.map((q, idx) => { 
                    let st = "bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-blue-400 dark:hover:border-blue-500"; 
                    if (view === 'result') { 
                        const isCorrect = q.type === 'mc' ? userAnswers[q.id] === q.correct : (q.type==='fb' ? userAnswers[q.id]?.trim().toLowerCase()===String(q.correct).toLowerCase() : false); 
                        let finalCorrect = isCorrect;
                        if(q.type === 'tf') {
                            finalCorrect = q.subQuestions?.every(sub => (userAnswers[q.id]?.[sub.id] === 'true') === sub.correct) || false;
                        }
                        st = finalCorrect ? "bg-green-500 text-white border-green-600" : "bg-red-500 text-white border-red-600"; 
                    } else if (userAnswers[q.id]) st = "bg-blue-600 text-white border-blue-600 shadow-md"; 
                    
                    return <a href={`#q-${q.id}`} key={q.id} className={`h-10 w-10 flex items-center justify-center rounded-full border text-sm font-bold transition-all ${st}`}>{idx+1}</a> 
                 })}
              </div>
              <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                 {view === 'result' ? (<Button onClick={() => setView('home')} className="w-full font-sans dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600">Thoát</Button>) : <Button onClick={() => handleSubmit(false)} className="w-full py-3 shadow-lg font-sans">Nộp Bài</Button>}
              </div>
           </div>
        </div>
      </div>
    );
};

export default StudentDashboard;
