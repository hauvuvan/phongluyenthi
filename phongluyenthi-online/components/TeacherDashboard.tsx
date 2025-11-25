import React, { useState } from 'react';
import { 
  FileText, Layers, Users, LogOut, CheckSquare, Plus, Edit, Trash2, Eye, 
  BarChart2, Save, Search, ExternalLink, X, ArrowLeft, TrendingUp, Award, AlertTriangle, UserPlus, Download,
  Layout, Moon, Sun
} from 'lucide-react';
import Button from './Button';
import Badge from './Badge';
import QuestionEditor from './QuestionEditor';
import QuestionUserView from './QuestionUserView';
import LatexText from './LatexText';
import { AppUser, Exam, Question, ExamResult } from '../types';

interface TeacherDashboardProps {
  currentUser: AppUser;
  handleLogout: () => void;
  exams: Exam[];
  users: AppUser[];
  dataActions: any;
  results: ExamResult[];
  toggleTheme: () => void;
  isDarkMode: boolean;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ 
  currentUser, handleLogout, exams, users, dataActions, results, toggleTheme, isDarkMode 
}) => {
    const [activeTab, setActiveTab] = useState<'exams' | 'questions' | 'users'>('exams');
    const [view, setView] = useState<'list' | 'edit' | 'preview' | 'analytics'>('list');
    
    // Exam State
    const [editingExam, setEditingExam] = useState<Partial<Exam> | null>(null);
    const [previewExam, setPreviewExam] = useState<Exam | null>(null);
    const [previewAnswers, setPreviewAnswers] = useState<Record<string, any>>({});
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    
    // Delete Confirmation State
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [examToDelete, setExamToDelete] = useState<Exam | null>(null);

    // Question Delete Confirmation State
    const [isDeleteQuestionConfirmOpen, setIsDeleteQuestionConfirmOpen] = useState(false);
    const [questionToDelete, setQuestionToDelete] = useState<(Question & { examId?: string }) | null>(null);
    
    // Question Bank State
    const [qFilterSubject, setQFilterSubject] = useState('All');
    const [qSearch, setQSearch] = useState('');
    const [editingBankQuestion, setEditingBankQuestion] = useState<(Question & { examId?: string }) | null>(null); 
    const [viewingBankQuestion, setViewingBankQuestion] = useState<Question | null>(null); 
    const [isAddingBankQuestion, setIsAddingBankQuestion] = useState(false);
    
    // Question Type Selection State
    const [isTypeSelectModalOpen, setIsTypeSelectModalOpen] = useState(false);
    const [addQuestionTarget, setAddQuestionTarget] = useState<'exam' | 'bank'>('exam');

    // User Management State
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<AppUser | null>(null); 
    const [userFormData, setUserFormData] = useState({ name: '', email: '', password: '', role: 'student' });
    
    // Analytics State
    const [analyzingExam, setAnalyzingExam] = useState<Exam | null>(null);

    // --- UTILS ---
    const generateQuestionId = () => {
      const randomNum = Math.floor(Math.random() * 100000);
      return `TLOT${randomNum.toString().padStart(5, '0')}`;
    };

    const deepCloneQuestion = (q: Question): Question => {
        const newId = generateQuestionId();
        if (q.type === 'group' && q.children) {
            return {
                ...q,
                id: newId,
                children: q.children.map(child => deepCloneQuestion(child))
            };
        }
        return { ...q, id: newId };
    };

    // --- EXAM ACTIONS ---

    const handleSaveExam = async () => {
      if (!editingExam) return;
      if(editingExam.id) {
          await dataActions.updateExam(editingExam as Exam);
      } else {
          await dataActions.addExam(editingExam as Exam);
      }
      setView('list');
    };

    const handleImportQuestion = (question: Question) => {
      if (!editingExam) return;
      const newQuestion = deepCloneQuestion(question);
      setEditingExam(prev => ({
        ...prev,
        questions: [...(prev?.questions || []), newQuestion]
      }));
      setIsImportModalOpen(false);
    };

    // Delete Exam Handlers
    const confirmDeleteExam = (exam: Exam) => {
        setExamToDelete(exam);
        setIsDeleteConfirmOpen(true);
    };

    const performDeleteExam = async () => {
        if (examToDelete) {
            await dataActions.deleteExam(examToDelete.id);
            setIsDeleteConfirmOpen(false);
            setExamToDelete(null);
        }
    };

    // --- ADD NEW QUESTION FLOW ---
    
    const openAddQuestionModal = (target: 'exam' | 'bank') => {
        setAddQuestionTarget(target);
        setIsTypeSelectModalOpen(true);
    };

    const handleCreateNewQuestion = (type: 'single' | 'group') => {
        const id = generateQuestionId();
        let newQ: Question;

        // Logic to inherit subject from the Exam if we are adding to an Exam
        const defaultSubject = (addQuestionTarget === 'exam' && editingExam?.subject) 
            ? editingExam.subject 
            : "";

        if (type === 'group') {
            newQ = {
                id,
                type: 'group',
                text: 'Chủ đề nhóm / Tiêu đề bài đọc',
                topic: '',
                subject: defaultSubject,
                textContent: '',
                children: [],
                correct: false // Not used for group but satisfies type
            };
        } else {
            newQ = {
                id,
                type: "mc",
                topic: "",
                subject: defaultSubject,
                text: "",
                options: ["", "", "", ""],
                correct: "A",
                subQuestions: [
                    {id:"a",text:"",correct:true},
                    {id:"b",text:"",correct:false},
                    {id:"c",text:"",correct:true},
                    {id:"d",text:"",correct:false}
                ]
            };
        }

        if (addQuestionTarget === 'bank') {
            setEditingBankQuestion(newQ);
            setIsAddingBankQuestion(true);
        } else {
            setEditingExam(prev => ({
                ...prev,
                questions: [...(prev?.questions || []), newQ]
            }));
        }
        setIsTypeSelectModalOpen(false);
    };


    // --- QUESTION BANK ACTIONS ---

    const handleSaveBankQuestion = async (updatedQ: Question & { examId?: string }) => {
        if (isAddingBankQuestion) {
           // Logic to add to a "General Question Bank" exam container
           let generalBank = exams.find(e => e.title === "Ngân hàng câu hỏi chung");
           
           if (!generalBank) {
             // Create if not exists
             const newBank: Exam = {
               id: `bank-${Date.now()}`,
               title: "Ngân hàng câu hỏi chung",
               subject: "Khác",
               duration: 0,
               questions: []
             };
             await dataActions.addExam(newBank);
             // Update immediately
              await dataActions.updateExam({ ...newBank, questions: [updatedQ] });
           } else {
             await dataActions.updateExam({ 
               ...generalBank, 
               questions: [...generalBank.questions, updatedQ] 
             });
           }
           setIsAddingBankQuestion(false);
        } else {
          // Editing existing
          if (!updatedQ.examId) { alert("Lỗi: Không tìm thấy đề thi gốc!"); return; }
          
          const targetExam = exams.find(e => e.id === updatedQ.examId);
          if (targetExam) {
              const newQuestions = targetExam.questions.map(q => q.id === updatedQ.id ? updatedQ : q);
              await dataActions.updateExam({ ...targetExam, questions: newQuestions });
          }
        }
        
        setEditingBankQuestion(null);
    };

    const handleDeleteBankQuestion = (question: Question & { examId?: string, examTitle?: string }) => {
        if (!question.examId) return;

        // Restriction logic: Only delete if it belongs to "General Question Bank"
        if (question.examTitle !== "Ngân hàng câu hỏi chung") {
            // This alert is a fallback in case the UI condition fails or is bypassed
            alert(`Không thể xóa! Câu hỏi này đang nằm trong đề thi "${question.examTitle}".\nĐể xóa câu hỏi này, vui lòng vào chỉnh sửa đề thi tương ứng.`);
            return;
        }

        setQuestionToDelete(question);
        setIsDeleteQuestionConfirmOpen(true);
    };

    const performDeleteQuestion = async () => {
        if (questionToDelete && questionToDelete.examId) {
             const bankExam = exams.find(e => e.id === questionToDelete.examId);
             if (bankExam) {
                 const newQuestions = bankExam.questions.filter(q => q.id !== questionToDelete.id);
                 await dataActions.updateExam({ ...bankExam, questions: newQuestions });
             }
             setIsDeleteQuestionConfirmOpen(false);
             setQuestionToDelete(null);
        }
    };

    // --- USER ACTIONS ---

    const handleDeleteUser = async (userId: string) => {
      if(window.confirm('Bạn có chắc muốn xóa người dùng này không?')) {
        await dataActions.deleteAppUser(userId);
      }
    };

    const handleSaveUser = async () => {
        if(!userFormData.name || !userFormData.email || !userFormData.password) {
            alert("Vui lòng điền đầy đủ thông tin");
            return;
        }
        if (editingUser) {
            await dataActions.updateAppUser({ ...editingUser, ...userFormData });
        } else {
            if(users.find(u => u.email === userFormData.email)) { 
                alert("Email này đã tồn tại!"); 
                return;
            }
            await dataActions.addAppUser(userFormData);
        }
        setIsUserModalOpen(false);
        setEditingUser(null);
        setUserFormData({ name: '', email: '', password: '', role: 'student' });
    };

    const openAddUserModal = () => { setEditingUser(null); setUserFormData({ name: '', email: '', password: '', role: 'student' }); setIsUserModalOpen(true); };
    const openEditUserModal = (user: AppUser) => { setEditingUser(user); setUserFormData({ name: user.name, email: user.email, password: user.password || '', role: user.role }); setIsUserModalOpen(true); };

    // --- RENDER FUNCTIONS ---

    const renderAnalyticsView = () => {
        if (!analyzingExam) return null;
        
        const examResults = results.filter(r => r.examId === analyzingExam.id);
        
        const totalAttempts = examResults.length;
        const avgScore = totalAttempts > 0 ? (examResults.reduce((sum, r) => sum + r.score, 0) / totalAttempts).toFixed(2) : 0;
        const maxScore = totalAttempts > 0 ? Math.max(...examResults.map(r => r.score)) : 0;
        const minScore = totalAttempts > 0 ? Math.min(...examResults.map(r => r.score)) : 0;

        // Score distribution
        const distribution = [0, 0, 0, 0, 0]; // 0-2, 2-4, 4-6, 6-8, 8-10
        examResults.forEach(r => {
            const idx = Math.min(Math.floor(r.score / 2), 4);
            distribution[idx]++;
        });

        const maxDistCount = Math.max(...distribution, 1);

        return (
            <div className="p-6 max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <button onClick={() => setView('list')} className="text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 flex items-center gap-2 mb-2"><ArrowLeft size={16}/> Quay lại danh sách</button>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Thống kê: {analyzingExam.title}</h2>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 transition-colors">
                        <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full text-blue-600 dark:text-blue-400"><Users size={24}/></div>
                        <div><div className="text-sm text-gray-500 dark:text-gray-400">Lượt thi</div><div className="text-2xl font-bold text-gray-900 dark:text-white">{totalAttempts}</div></div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 transition-colors">
                        <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full text-green-600 dark:text-green-400"><TrendingUp size={24}/></div>
                        <div><div className="text-sm text-gray-500 dark:text-gray-400">Điểm trung bình</div><div className="text-2xl font-bold text-gray-900 dark:text-white">{avgScore}</div></div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 transition-colors">
                        <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-full text-yellow-600 dark:text-yellow-400"><Award size={24}/></div>
                        <div><div className="text-sm text-gray-500 dark:text-gray-400">Điểm cao nhất</div><div className="text-2xl font-bold text-gray-900 dark:text-white">{maxScore}</div></div>
                    </div>
                     <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 transition-colors">
                        <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-full text-red-600 dark:text-red-400"><AlertTriangle size={24}/></div>
                        <div><div className="text-sm text-gray-500 dark:text-gray-400">Điểm thấp nhất</div><div className="text-2xl font-bold text-gray-900 dark:text-white">{minScore}</div></div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
                        <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Phổ điểm</h3>
                        <div className="flex items-end justify-between h-48 gap-2">
                            {distribution.map((count, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                                    <div className="text-xs font-bold text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">{count}</div>
                                    <div className="w-full bg-blue-100 dark:bg-blue-900/50 rounded-t-lg relative overflow-hidden group-hover:bg-blue-200 dark:group-hover:bg-blue-800 transition-colors" style={{ height: `${(count / maxDistCount) * 100}%` }}></div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">{i*2}-{(i+1)*2}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
                         <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Bảng xếp hạng</h3>
                         <div className="overflow-y-auto max-h-48 space-y-2">
                            {examResults.sort((a,b) => b.score - a.score).map((r, idx) => (
                                <div key={r.id || idx} className="flex justify-between items-center p-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                                    <div className="flex items-center gap-3">
                                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${idx < 3 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>{idx + 1}</span>
                                        <span className="font-medium text-sm text-gray-900 dark:text-gray-200">{r.userName}</span>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-blue-600 dark:text-blue-400">{r.score}đ</div>
                                        <div className="text-xs text-gray-400">{Math.floor(r.timeTaken/60)}p {r.timeTaken%60}s</div>
                                    </div>
                                </div>
                            ))}
                            {examResults.length === 0 && <div className="text-center text-gray-400 py-4">Chưa có dữ liệu</div>}
                         </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderExamsTab = () => {
      if (view === 'analytics') return renderAnalyticsView();
      if (view === 'preview' && previewExam) {
        return (
          <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors">
              <header className="bg-white dark:bg-gray-800 shadow-sm h-14 flex items-center px-4 justify-between flex-shrink-0 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-3">
                      <Button variant="ghost" onClick={() => setView('list')} className="dark:text-gray-300 dark:hover:bg-gray-700"><ArrowLeft/></Button>
                      <h2 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2"><Eye size={20} className="text-blue-600 dark:text-blue-400"/> Xem thử: {previewExam.title}</h2>
                  </div>
                  <Button variant="secondary" onClick={() => setView('list')} className="dark:bg-gray-700 dark:text-white dark:border-gray-600">Đóng</Button>
              </header>
              <div className="flex-1 overflow-y-auto p-6">
                  <div className="max-w-4xl mx-auto">
                      {previewExam.questions.map((q, idx) => (
                          <QuestionUserView 
                              key={q.id} 
                              question={q} 
                              index={idx} 
                              readOnly={false} 
                              userAnswers={previewAnswers} 
                              handleAnswerChange={(qId, value, subId) => setPreviewAnswers(prev => subId ? { ...prev, [qId]: { ...(prev[qId] || {}), [subId]: value } } : { ...prev, [qId]: value })} 
                          />
                      ))}
                  </div>
              </div>
          </div>
        );
      }
      
      if (view === 'edit' && editingExam) {
        const allQuestions = exams.flatMap(e => e.questions.map(q => ({...q, examTitle: e.title})));
        
        return (
          <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900 relative transition-colors">
            {/* Import Question Modal */}
            {isImportModalOpen && (
              <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl transition-colors">
                   <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900 rounded-t-xl">
                      <h3 className="font-bold text-lg flex items-center gap-2 text-gray-900 dark:text-white"><Download size={20} className="text-blue-600 dark:text-blue-400"/> Nhập câu hỏi từ đề khác</h3>
                      <button onClick={() => setIsImportModalOpen(false)} className="text-gray-500 hover:text-red-500 dark:text-gray-400"><X size={24}/></button>
                   </div>
                   <div className="p-4 flex gap-4 border-b dark:border-gray-700">
                      <div className="relative flex-1">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18}/>
                          <input className="w-full pl-10 p-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Tìm kiếm nội dung..." autoFocus />
                      </div>
                   </div>
                   <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-900">
                      {allQuestions.map((q, idx) => (
                         <div key={`${q.id}-${idx}`} className="bg-white dark:bg-gray-800 p-3 rounded border border-gray-200 dark:border-gray-700 hover:border-blue-300 cursor-pointer flex justify-between items-center group" onClick={() => handleImportQuestion(q)}>
                             <div className="flex-1 mr-4">
                                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-2"><Badge>{q.type}</Badge> {q.examTitle}</div>
                                <div className="text-sm font-medium line-clamp-1 text-gray-900 dark:text-white"><LatexText>{q.text}</LatexText></div>
                             </div>
                             <Button size="sm" variant="ghost" className="dark:text-gray-300 dark:hover:bg-gray-700"><Plus size={16}/></Button>
                         </div>
                      ))}
                   </div>
                </div>
              </div>
            )}

            <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 sticky top-0 z-20 flex justify-between items-center shadow-sm transition-colors">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" onClick={() => setView('list')} className="dark:text-gray-300 dark:hover:bg-gray-700"><ArrowLeft/></Button>
                    <h2 className="font-bold text-lg text-gray-900 dark:text-white">{editingExam.id ? 'Biên tập đề thi' : 'Tạo đề thi mới'}</h2>
                </div>
                <Button variant="success" onClick={handleSaveExam}><Save size={18}/> Lưu Đề</Button>
            </header>
            
            <div className="flex-1 overflow-y-auto p-6 max-w-5xl mx-auto w-full space-y-6">
               <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
                   <h3 className="font-bold text-gray-700 dark:text-gray-200 mb-4 flex items-center gap-2"><FileText size={18}/> Thông tin chung</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="col-span-2">
                           <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Tên đề thi</label>
                           <input className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" value={editingExam.title} onChange={e => setEditingExam({...editingExam, title: e.target.value})} />
                       </div>
                       <div>
                           <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Môn học</label>
                           <select className="w-full border p-2 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" value={editingExam.subject} onChange={e => setEditingExam({...editingExam, subject: e.target.value})}>
                               <option value="Toán">Toán</option>
                               <option value="Vật Lý">Vật Lý</option>
                               <option value="Hóa Học">Hóa Học</option>
                               <option value="Tiếng Anh">Tiếng Anh</option>
                               <option value="Khác">Khác</option>
                           </select>
                       </div>
                       <div>
                           <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Thời gian (phút)</label>
                           <input type="number" className="w-full border p-2 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" value={editingExam.duration} onChange={e => setEditingExam({...editingExam, duration: parseInt(e.target.value) || 0})} />
                       </div>
                   </div>
               </div>
               
               <div className="space-y-4">
                   <div className="flex justify-between items-center">
                       <h3 className="font-bold text-gray-700 dark:text-gray-200">Câu hỏi ({editingExam.questions?.length || 0})</h3>
                       <div className="flex gap-2">
                           <Button variant="secondary" size="sm" onClick={() => setIsImportModalOpen(true)} className="dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"><Download size={16}/> Từ ngân hàng</Button>
                           <Button variant="primary" size="sm" onClick={() => openAddQuestionModal('exam')}><Plus size={16}/> Thêm câu hỏi</Button>
                       </div>
                   </div>
                   
                   {editingExam.questions?.map((q, idx) => (
                       <QuestionEditor 
                           key={q.id || idx} 
                           index={idx} 
                           question={q} 
                           onChange={(newQ) => { 
                               const nQ = [...(editingExam.questions || [])]; 
                               nQ[idx] = newQ; 
                               setEditingExam({...editingExam, questions: nQ}); 
                           }} 
                           onDelete={() => { 
                               const nQ = (editingExam.questions || []).filter((_, i) => i !== idx); 
                               setEditingExam({...editingExam, questions: nQ}); 
                           }} 
                       />
                   ))}
                   
                   {(!editingExam.questions || editingExam.questions.length === 0) && (
                       <div className="text-center py-10 bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400">
                           Chưa có câu hỏi nào. Hãy thêm câu hỏi mới.
                       </div>
                   )}
               </div>
            </div>
          </div>
        );
      }

      return (
        <div className="p-6 relative">
          {/* DELETE CONFIRMATION MODAL */}
          {isDeleteConfirmOpen && examToDelete && (
              <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-2xl max-w-sm w-full animate-fade-in-up transition-colors">
                      <div className="text-center mb-6">
                          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
                              <Trash2 size={32} />
                          </div>
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Xóa đề thi?</h3>
                          <p className="text-gray-500 dark:text-gray-400">Bạn có chắc chắn muốn xóa đề thi <b>{examToDelete.title}</b>? Hành động này không thể hoàn tác.</p>
                      </div>
                      <div className="flex gap-3">
                          <Button variant="secondary" className="flex-1 dark:bg-gray-700 dark:text-white dark:border-gray-600" onClick={() => setIsDeleteConfirmOpen(false)}>Hủy</Button>
                          <Button variant="danger" className="flex-1" onClick={performDeleteExam}>Xóa ngay</Button>
                      </div>
                  </div>
              </div>
          )}

          <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Danh sách đề thi</h2>
              <Button onClick={() => { setEditingExam({ title: "Đề thi mới", subject: "Toán", tags: [], duration: 45, questions: [] }); setView('edit'); }}>
                  <Plus size={18}/> Tạo đề mới
              </Button>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden border border-gray-200 dark:border-gray-700 transition-colors">
              <table className="w-full text-left">
                  <thead className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
                      <tr>
                          <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Tên đề thi</th>
                          <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Môn</th>
                          <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Câu hỏi</th>
                          <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Thời gian</th>
                          <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-right">Hành động</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {exams.filter(e => e.title !== "Ngân hàng câu hỏi chung").map(exam => (
                          <tr key={exam.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                              <td className="p-4 font-medium text-gray-900 dark:text-white">{exam.title}</td>
                              <td className="p-4"><Badge>{exam.subject}</Badge></td>
                              <td className="p-4 text-gray-600 dark:text-gray-400">{exam.questions.length}</td>
                              <td className="p-4 text-gray-600 dark:text-gray-400">{exam.duration}p</td>
                              <td className="p-4 flex justify-end gap-2">
                                  <Button variant="ghost" size="sm" onClick={() => { setAnalyzingExam(exam); setView('analytics'); }} title="Thống kê" className="dark:hover:bg-gray-700"><BarChart2 size={16} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800"/></Button>
                                  <Button variant="ghost" size="sm" onClick={() => { setPreviewExam(exam); setPreviewAnswers({}); setView('preview'); }} title="Xem thử" className="dark:hover:bg-gray-700"><Eye size={16} className="text-gray-600 dark:text-gray-400 hover:text-blue-600"/></Button>
                                  <Button variant="ghost" size="sm" onClick={() => { setEditingExam(JSON.parse(JSON.stringify(exam))); setView('edit'); }} title="Chỉnh sửa" className="dark:hover:bg-gray-700"><Edit size={16} className="text-blue-600 dark:text-blue-400"/></Button>
                                  <Button variant="ghost" size="sm" onClick={() => confirmDeleteExam(exam)} title="Xóa" className="dark:hover:bg-gray-700"><Trash2 size={16} className="text-red-500 dark:text-red-400"/></Button>
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
              {exams.filter(e => e.title !== "Ngân hàng câu hỏi chung").length === 0 && <div className="p-8 text-center text-gray-500 dark:text-gray-400">Chưa có đề thi nào.</div>}
          </div>
        </div>
      );
    };

    const renderQuestionsTab = () => {
      const allQuestions = exams.flatMap(e => e.questions.map(q => ({
          ...q, 
          examId: e.id, 
          examTitle: e.title, 
          subject: q.subject || e.subject 
      })));
      
      const filteredQuestions = allQuestions.filter(q => {
        const matchSubject = qFilterSubject === 'All' || q.subject === qFilterSubject;
        // Search by Text, ID, or Topic
        const matchSearch = 
            q.text.toLowerCase().includes(qSearch.toLowerCase()) || 
            (q.topic && q.topic.toLowerCase().includes(qSearch.toLowerCase())) ||
            String(q.id).toLowerCase().includes(qSearch.toLowerCase());
        
        return matchSubject && matchSearch;
      });
      const subjects = ['All', ...new Set(exams.map(e => e.subject))];

      return (
        <div className="p-6 relative">
           {editingBankQuestion && (
               <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
                   <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl transition-colors">
                       <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900 rounded-t-xl">
                           <h3 className="font-bold text-lg flex items-center gap-2 text-gray-900 dark:text-white"><Edit size={20} className="text-blue-600 dark:text-blue-400"/> {isAddingBankQuestion ? 'Thêm câu hỏi vào ngân hàng' : 'Sửa câu hỏi'}</h3>
                           <button onClick={() => setEditingBankQuestion(null)} className="text-gray-500 hover:text-red-500 dark:text-gray-400"><X size={24}/></button>
                       </div>
                       <div className="p-6 overflow-y-auto bg-white dark:bg-gray-800">
                           <QuestionEditor question={editingBankQuestion} onChange={(q) => setEditingBankQuestion({...q, examId: editingBankQuestion.examId})} hideDelete={true} />
                       </div>
                       <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 rounded-b-xl flex justify-end gap-3">
                           <Button variant="secondary" onClick={() => setEditingBankQuestion(null)} className="dark:bg-gray-700 dark:text-white dark:border-gray-600">Hủy bỏ</Button>
                           <Button onClick={() => handleSaveBankQuestion(editingBankQuestion)}>Lưu thay đổi</Button>
                       </div>
                   </div>
               </div>
           )}
           
           {viewingBankQuestion && (
               <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
                   <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl transition-colors">
                       <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900 rounded-t-xl">
                           <h3 className="font-bold text-lg flex items-center gap-2 text-gray-900 dark:text-white"><Eye size={20} className="text-blue-600 dark:text-blue-400"/> Chi tiết câu hỏi</h3>
                           <button onClick={() => setViewingBankQuestion(null)} className="text-gray-500 hover:text-red-500 dark:text-gray-400"><X size={24}/></button>
                       </div>
                       <div className="p-6 overflow-y-auto bg-white dark:bg-gray-800">
                           <QuestionUserView question={viewingBankQuestion} readOnly={true} userAnswerData={viewingBankQuestion.correct} />
                       </div>
                       <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 rounded-b-xl flex justify-end">
                           <Button onClick={() => setViewingBankQuestion(null)} className="dark:bg-gray-700 dark:text-white dark:border-gray-600">Đóng</Button>
                       </div>
                   </div>
               </div>
           )}

           {/* DELETE QUESTION CONFIRMATION MODAL */}
           {isDeleteQuestionConfirmOpen && questionToDelete && (
               <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
                   <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-2xl max-w-sm w-full animate-fade-in-up transition-colors">
                       <div className="text-center mb-6">
                           <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
                               <Trash2 size={32} />
                           </div>
                           <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Xóa câu hỏi?</h3>
                           <p className="text-gray-500 dark:text-gray-400">Bạn có chắc chắn muốn xóa câu hỏi <b>{questionToDelete.id}</b> khỏi ngân hàng chung? Hành động này không thể hoàn tác.</p>
                       </div>
                       <div className="flex gap-3">
                           <Button variant="secondary" className="flex-1 dark:bg-gray-700 dark:text-white dark:border-gray-600" onClick={() => setIsDeleteQuestionConfirmOpen(false)}>Hủy</Button>
                           <Button variant="danger" className="flex-1" onClick={performDeleteQuestion}>Xóa ngay</Button>
                       </div>
                   </div>
               </div>
           )}
           
           <div className="flex justify-between items-center mb-6">
               <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Ngân hàng câu hỏi ({allQuestions.length})</h2>
               <Button onClick={() => openAddQuestionModal('bank')}><Plus size={18}/> Thêm câu hỏi</Button>
           </div>
           
           <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm mb-6 flex gap-4 border border-gray-200 dark:border-gray-700 transition-colors">
               <div className="relative flex-1">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                   <input type="text" placeholder="Tìm kiếm theo ID, Nội dung, Chủ đề..." className="w-full pl-10 p-2 border rounded outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" value={qSearch} onChange={e => setQSearch(e.target.value)} />
               </div>
               <select className="border p-2 rounded outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" value={qFilterSubject} onChange={e => setQFilterSubject(e.target.value)}>
                   {subjects.map(s => <option key={s} value={s}>{s === 'All' ? 'Tất cả môn' : s}</option>)}
               </select>
           </div>
           
           <div className="space-y-4">
               {filteredQuestions.map((q, idx) => (
                   <div key={`${q.id}-${idx}`} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow group relative">
                       <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button onClick={() => setViewingBankQuestion(q)} className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-400" title="Xem chi tiết"><Eye size={18}/></button>
                           <button onClick={() => { setEditingBankQuestion(q); setIsAddingBankQuestion(false); }} className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-yellow-100 dark:hover:bg-yellow-900 text-yellow-600 dark:text-yellow-400" title="Chỉnh sửa"><Edit size={18}/></button>
                           {/* Only show delete if it is in the General Bank */}
                           {q.examTitle === "Ngân hàng câu hỏi chung" && (
                             <button onClick={() => handleDeleteBankQuestion(q)} className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-red-100 dark:hover:bg-red-900 text-red-500 dark:text-red-400" title="Xóa câu hỏi"><Trash2 size={18}/></button>
                           )}
                       </div>
                       <div className="flex justify-between items-center mb-3">
                           <div className="flex items-center gap-3">
                               <span className="font-bold text-gray-400 dark:text-gray-500 text-lg">#{idx + 1}</span>
                               <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-mono px-2 py-1 rounded">ID: {q.id}</span>
                               <Badge color="blue">{q.subject}</Badge>
                               <Badge color="gray">{q.type === 'mc' ? 'Trắc nghiệm' : (q.type === 'tf' ? 'Đúng/Sai' : (q.type === 'group' ? 'Chùm câu hỏi' : 'Điền khuyết'))}</Badge>
                           </div>
                       </div>
                       <div className="text-gray-800 dark:text-gray-200 text-base mb-3 line-clamp-2"><LatexText>{q.text}</LatexText></div>
                       <div className="text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-700 pt-2 mt-2 flex justify-between">
                           <span>Đáp án: <span className="font-bold text-green-600 dark:text-green-400">{typeof q.correct === 'string' ? q.correct : 'Theo ý nhỏ'}</span></span>
                           <span className="italic text-gray-400 flex items-center gap-1"><ExternalLink size={10}/> Nguồn: {q.examTitle}</span>
                       </div>
                   </div>
               ))} 
               {filteredQuestions.length === 0 && <div className="text-center py-10 text-gray-500 dark:text-gray-400">Không tìm thấy câu hỏi nào.</div>}
           </div>
        </div>
      );
    };

    const renderUsersTab = () => (
        <div className="p-6 relative">
           {isUserModalOpen && (
               <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
                   <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-md flex flex-col shadow-2xl transition-colors">
                       <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900 rounded-t-xl">
                           <h3 className="font-bold text-lg flex items-center gap-2 text-gray-900 dark:text-white">{editingUser ? <Edit size={20}/> : <UserPlus size={20}/>} {editingUser ? 'Sửa người dùng' : 'Thêm người dùng'}</h3>
                           <button onClick={() => setIsUserModalOpen(false)} className="text-gray-500 hover:text-red-500 dark:text-gray-400"><X size={24}/></button>
                       </div>
                       <div className="p-6 space-y-4">
                           <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Họ và tên</label>
                               <input className="w-full border p-2 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500" value={userFormData.name} onChange={e => setUserFormData({...userFormData, name: e.target.value})} />
                           </div>
                           <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                               <input className="w-full border p-2 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500" value={userFormData.email} onChange={e => setUserFormData({...userFormData, email: e.target.value})} disabled={!!editingUser} />
                           </div>
                           <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mật khẩu</label>
                               <input className="w-full border p-2 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500" value={userFormData.password} onChange={e => setUserFormData({...userFormData, password: e.target.value})} placeholder="Nhập mật khẩu mới" />
                           </div>
                           <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Vai trò</label>
                               <select className="w-full border p-2 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500" value={userFormData.role} onChange={e => setUserFormData({...userFormData, role: e.target.value})}>
                                   <option value="student">Học sinh</option>
                                   <option value="teacher">Giáo viên (Admin)</option>
                               </select>
                           </div>
                       </div>
                       <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 rounded-b-xl flex justify-end gap-3">
                           <Button variant="secondary" onClick={() => setIsUserModalOpen(false)} className="dark:bg-gray-700 dark:text-white dark:border-gray-600">Hủy bỏ</Button>
                           <Button onClick={handleSaveUser}>Lưu</Button>
                       </div>
                   </div>
               </div>
           )}
           <div className="flex justify-between items-center mb-6">
               <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Quản lý người dùng</h2>
               <Button onClick={openAddUserModal}><UserPlus size={18}/> Thêm người dùng</Button>
           </div>
           <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden border border-gray-200 dark:border-gray-700 transition-colors">
               <table className="w-full text-left">
                   <thead className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
                       <tr>
                           <th className="p-4 text-gray-600 dark:text-gray-300">Họ tên</th>
                           <th className="p-4 text-gray-600 dark:text-gray-300">Email</th>
                           <th className="p-4 text-gray-600 dark:text-gray-300">Vai trò</th>
                           <th className="p-4 text-gray-600 dark:text-gray-300 text-right">Hành động</th>
                       </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                       {users.map(u => (
                           <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                               <td className="p-4 font-medium flex items-center gap-2 text-gray-900 dark:text-white">
                                   <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xs">{u.name.charAt(0)}</div>{u.name}
                               </td>
                               <td className="p-4 text-gray-600 dark:text-gray-400">{u.email}</td>
                               <td className="p-4"><Badge color={u.role === 'teacher' ? 'green' : 'blue'}>{u.role === 'teacher' ? 'Giáo viên' : 'Học sinh'}</Badge></td>
                               <td className="p-4 text-right flex justify-end gap-2">
                                   <Button variant="ghost" size="sm" onClick={() => openEditUserModal(u)} className="dark:hover:bg-gray-700"><Edit size={16} className="text-blue-600 dark:text-blue-400"/></Button>
                                   {u.role !== 'teacher' && <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(u.id)} className="dark:hover:bg-gray-700"><Trash2 size={16} className="text-red-500 dark:text-red-400"/></Button>}
                               </td>
                           </tr>
                       ))}
                   </tbody>
               </table>
           </div>
        </div>
    );

    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-950 font-sans flex flex-col transition-colors">
        {/* Type Selection Modal */}
        {isTypeSelectModalOpen && (
            <div className="fixed inset-0 z-[60] bg-black bg-opacity-60 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-2xl max-w-lg w-full transition-colors">
                    <h3 className="text-xl font-bold text-center mb-6 text-gray-900 dark:text-white">Chọn loại câu hỏi muốn tạo</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => handleCreateNewQuestion('single')} className="flex flex-col items-center p-6 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-blue-500 hover:bg-blue-50 dark:hover:border-blue-500 dark:hover:bg-blue-900/20 transition-all group">
                            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                                <FileText size={32} />
                            </div>
                            <h4 className="font-bold text-gray-800 dark:text-white mb-2">Câu hỏi đơn</h4>
                            <p className="text-center text-sm text-gray-500 dark:text-gray-400">Trắc nghiệm, Đúng/Sai, Điền khuyết</p>
                        </button>
                        <button onClick={() => handleCreateNewQuestion('group')} className="flex flex-col items-center p-6 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 dark:hover:border-indigo-500 dark:hover:bg-indigo-900/20 transition-all group">
                            <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-4 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                                <Layers size={32} />
                            </div>
                            <h4 className="font-bold text-gray-800 dark:text-white mb-2">Câu hỏi chùm</h4>
                            <p className="text-center text-sm text-gray-500 dark:text-gray-400">Bài đọc hiểu, Đề thi tổ hợp</p>
                        </button>
                    </div>
                    <div className="mt-6 text-center">
                        <button onClick={() => setIsTypeSelectModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 underline">Hủy bỏ</button>
                    </div>
                </div>
            </div>
        )}

        <header className="bg-white dark:bg-gray-800 text-gray-800 dark:text-white p-4 shadow-sm flex justify-between items-center sticky top-0 z-30 border-b border-gray-200 dark:border-gray-700 transition-colors">
            <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-2 rounded text-white"><CheckSquare size={20}/></div>
                <div>
                    <h1 className="text-xl font-bold">Khu Vực Quản Trị</h1>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Xin chào, {currentUser.name}</p>
                </div>
            </div>
            <div className="flex items-center gap-2">
                 <button 
                  onClick={toggleTheme} 
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                >
                  {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <Button variant="ghost" onClick={handleLogout} className="text-red-500 dark:text-red-400 dark:hover:bg-gray-700"><LogOut size={18}/> Đăng xuất</Button>
            </div>
        </header>
        <div className="flex flex-1 overflow-hidden">
           <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex-shrink-0 hidden md:flex flex-col transition-colors">
               <nav className="p-4 space-y-2">
                   <button onClick={() => { setActiveTab('exams'); setView('list'); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'exams' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                       <FileText size={20} /> Quản lý Đề thi
                   </button>
                   <button onClick={() => setActiveTab('questions')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'questions' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                       <Layers size={20} /> Ngân hàng câu hỏi
                   </button>
                   <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'users' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                       <Users size={20} /> Quản lý Người dùng
                   </button>
               </nav>
           </aside>
           <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-around p-2 z-40 transition-colors">
               <button onClick={() => { setActiveTab('exams'); setView('list'); }} className={`flex flex-col items-center p-2 ${activeTab === 'exams' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}><FileText size={20}/><span className="text-[10px]">Đề thi</span></button>
               <button onClick={() => setActiveTab('questions')} className={`flex flex-col items-center p-2 ${activeTab === 'questions' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}><Layers size={20}/><span className="text-[10px]">Câu hỏi</span></button>
               <button onClick={() => setActiveTab('users')} className={`flex flex-col items-center p-2 ${activeTab === 'users' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}><Users size={20}/><span className="text-[10px]">Người dùng</span></button>
           </div>
           <main className="flex-1 overflow-y-auto pb-20 md:pb-0 bg-gray-50 dark:bg-gray-900 transition-colors">
               {activeTab === 'exams' && renderExamsTab()}
               {activeTab === 'questions' && renderQuestionsTab()}
               {activeTab === 'users' && renderUsersTab()}
           </main>
        </div>
      </div>
    );
  };

export default TeacherDashboard;