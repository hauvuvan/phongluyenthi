import React from 'react';
import { Trash2, ImageIcon, Lightbulb, Plus, Layers, FileText } from 'lucide-react';
import Button from './Button';
import LatexText from './LatexText';
import { Question } from '../types';

interface QuestionEditorProps {
  question: Question;
  index?: number;
  onChange: (q: Question) => void;
  onDelete?: () => void;
  hideDelete?: boolean;
  isChild?: boolean;
}

const SUBJECTS = ["Toán", "Vật Lý", "Hóa Học", "Tiếng Anh", "Sinh Học", "Lịch Sử", "Địa Lý", "GDCD", "Khác"];

const QuestionEditor: React.FC<QuestionEditorProps> = ({ 
  question, index, onChange, onDelete, hideDelete = false, isChild = false 
}) => {
  const handleChange = (field: keyof Question, value: any) => onChange({ ...question, [field]: value });

  // --- GROUP QUESTION LOGIC ---
  const handleAddChildQuestion = () => {
    const newChild: Question = {
      id: `child-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: "mc",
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
    const currentChildren = question.children || [];
    handleChange('children', [...currentChildren, newChild]);
  };

  const handleUpdateChild = (childIdx: number, updatedChild: Question) => {
    const newChildren = [...(question.children || [])];
    newChildren[childIdx] = updatedChild;
    handleChange('children', newChildren);
  };

  const handleDeleteChild = (childIdx: number) => {
    if(window.confirm("Xóa câu hỏi thành phần này?")) {
        const newChildren = (question.children || []).filter((_, i) => i !== childIdx);
        handleChange('children', newChildren);
    }
  };

  // --- RENDER GROUP EDITOR ---
  if (question.type === 'group') {
    return (
      <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-xl border-2 border-indigo-200 dark:border-indigo-800 mb-6 relative shadow-sm transition-colors">
        {/* Header for Group */}
        <div className="flex justify-between items-center mb-4 border-b border-indigo-200 dark:border-indigo-800 pb-3">
            <div className="flex items-center gap-3">
                <div className="bg-indigo-600 text-white p-2 rounded-lg">
                    <Layers size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-indigo-900 dark:text-indigo-200 text-lg">Câu hỏi chùm / Bài đọc</h3>
                    <div className="text-xs text-indigo-600 dark:text-indigo-400">ID: {question.id}</div>
                </div>
            </div>
            {!hideDelete && onDelete && (
                <Button variant="danger" size="sm" onClick={onDelete}><Trash2 size={16}/> Xóa Chùm</Button>
            )}
        </div>

        {/* 1. Passage Content */}
        <div className="mb-6 bg-white dark:bg-gray-800 p-4 rounded-lg border border-indigo-100 dark:border-gray-700 shadow-inner">
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                <FileText size={16} /> Nội dung bài đọc / Dữ liệu chung
            </label>
            <textarea 
                className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-mono min-h-[150px] text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600" 
                placeholder="Nhập nội dung văn bản, bài đọc hoặc dữ liệu dùng chung cho các câu hỏi bên dưới..."
                value={question.textContent || ''} 
                onChange={(e) => handleChange('textContent', e.target.value)} 
            />
            {question.textContent && (
                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-900 rounded border border-gray-200 dark:border-gray-700 text-sm max-h-40 overflow-y-auto text-gray-800 dark:text-gray-200">
                    <span className="font-bold text-xs text-gray-500 dark:text-gray-400 uppercase mb-1 block">Preview nội dung:</span>
                    <LatexText>{question.textContent}</LatexText>
                </div>
            )}
            
            {/* Title and Subject for the group */}
            <div className="mt-3 flex flex-col md:flex-row gap-3">
                <div className="w-full md:w-1/4">
                    <select 
                        className="w-full border p-2 rounded text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 focus:ring-1 focus:ring-indigo-500 outline-none"
                        value={question.subject || ''} 
                        onChange={(e) => handleChange('subject', e.target.value)}
                    >
                        <option value="">-- Chọn Môn --</option>
                        {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div className="flex-1">
                    <input 
                        type="text" 
                        className="w-full border p-2 rounded text-sm focus:ring-1 focus:ring-indigo-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" 
                        placeholder="Tiêu đề (tùy chọn, VD: Read the passage...)" 
                        value={question.text} 
                        onChange={(e) => handleChange('text', e.target.value)} 
                    />
                </div>
            </div>
        </div>

        {/* 2. Child Questions List */}
        <div className="space-y-4">
            <div className="flex justify-between items-end mb-2">
                <label className="text-sm font-bold text-indigo-900 dark:text-indigo-200 uppercase tracking-wide">
                    Danh sách câu hỏi thành phần ({question.children?.length || 0})
                </label>
            </div>

            {question.children?.map((child, idx) => (
                <QuestionEditor 
                    key={child.id || idx}
                    index={idx} // This will show 1, 2, 3 inside the group
                    question={child}
                    onChange={(updated) => handleUpdateChild(idx, updated)}
                    onDelete={() => handleDeleteChild(idx)}
                    isChild={true} // Pass flag to style child differently
                />
            ))}

            {(!question.children || question.children.length === 0) && (
                <div className="text-center py-8 border-2 border-dashed border-indigo-300 dark:border-indigo-700 rounded-lg bg-indigo-50/50 dark:bg-indigo-900/10 text-indigo-400">
                    Chưa có câu hỏi thành phần nào.
                </div>
            )}

            <Button onClick={handleAddChildQuestion} className="w-full border-2 border-dashed border-indigo-300 dark:border-indigo-700 bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-gray-700 hover:border-indigo-500 py-3">
                <Plus size={20} /> Thêm câu hỏi đơn vào nhóm này
            </Button>
        </div>
      </div>
    );
  }

  // --- SINGLE QUESTION EDITOR (Default) ---
  return (
    <div className={`rounded-lg border mb-4 shadow-sm relative group transition-all ${isChild ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 ml-4 border-l-4 border-l-blue-400' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
      {!hideDelete && onDelete && (
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <Button variant="danger" size="sm" onClick={onDelete}><Trash2 size={14}/></Button>
        </div>
      )}
      
      <div className="p-4">
        <div className="flex gap-4 mb-3">
            {index !== undefined && (
                <div className={`w-12 h-12 rounded flex items-center justify-center font-bold border shrink-0 ${isChild ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600'}`}>
                    {index + 1}
                </div>
            )}
            
            <div className="flex-1 space-y-3">
            <div className="flex flex-col md:flex-row gap-2">
                <select 
                    className="border p-2 rounded text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 min-w-[140px]" 
                    value={question.type} 
                    onChange={(e) => handleChange('type', e.target.value)}
                >
                    <option value="mc">Trắc nghiệm</option>
                    <option value="tf">Đúng / Sai</option>
                    <option value="fb">Điền đáp án</option>
                    {/* Don't allow nesting groups inside groups */}
                    {!isChild && <option value="group">Câu hỏi chùm</option>}
                </select>
                
                {/* Subject Selector - Hide if it is a child question */}
                {!isChild && (
                    <select 
                        className="border p-2 rounded text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 min-w-[120px]"
                        value={question.subject || ''} 
                        onChange={(e) => handleChange('subject', e.target.value)}
                    >
                        <option value="">-- Môn --</option>
                        {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                )}
                
                <input 
                    type="text" 
                    className="border p-2 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 flex-1" 
                    placeholder="Chủ đề/Tag (VD: Hàm số)" 
                    value={question.topic || ''} 
                    onChange={(e) => handleChange('topic', e.target.value)} 
                />
            </div>
            
            <div>
                <input 
                type="text" 
                className="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" 
                placeholder="Nhập câu hỏi (dùng $...$ cho công thức)" 
                value={question.text} 
                onChange={(e) => handleChange('text', e.target.value)} 
                />
                <div className="mt-1 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 p-2 rounded text-gray-800 dark:text-gray-200 min-h-[1.5rem] flex gap-2">
                    <span className="font-bold text-xs text-blue-600 dark:text-blue-400 uppercase shrink-0 pt-0.5">Preview:</span>
                    <div className="break-words w-full"><LatexText>{question.text || "Nội dung hiển thị..."}</LatexText></div>
                </div>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <ImageIcon size={16} />
                <input 
                type="text" 
                className="flex-1 border-b border-gray-200 dark:border-gray-600 focus:border-blue-500 outline-none bg-transparent py-1 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500" 
                placeholder="URL ảnh (nếu có)..." 
                value={question.imageUrl || ''} 
                onChange={(e) => handleChange('imageUrl', e.target.value)} 
                />
            </div>

            {question.type === 'mc' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                {question.options?.map((opt, idx) => { 
                    const label = ["A", "B", "C", "D"][idx]; 
                    return (
                    <div key={idx} className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                        <span 
                            className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold cursor-pointer border transition-colors ${question.correct === label ? 'bg-green-600 text-white border-green-700 shadow-sm' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600'}`} 
                            onClick={() => handleChange('correct', label)}
                        >
                            {label}
                        </span>
                        <input 
                            value={opt} 
                            onChange={(e) => { 
                            const newOpts = [...(question.options || [])]; 
                            newOpts[idx] = e.target.value; 
                            handleChange('options', newOpts); 
                            }} 
                            className="flex-1 border p-2 rounded text-sm font-mono bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 focus:ring-1 focus:ring-blue-500 outline-none" 
                            placeholder={`Lựa chọn ${label} (LaTeX OK)`} 
                        />
                        </div>
                        <div className="pl-10 text-xs text-gray-600 dark:text-gray-400 truncate h-4 opacity-70">
                        <LatexText>{opt}</LatexText>
                        </div>
                    </div>
                    )
                })}
                </div>
            )}

            {question.type === 'fb' && (
                <div className="flex items-center gap-2 mt-2 bg-green-50 dark:bg-green-900/20 p-2 rounded border border-green-100 dark:border-green-800">
                <span className="text-sm font-bold text-green-800 dark:text-green-300">Đáp án đúng:</span>
                <input 
                    type="text" 
                    value={question.correct as string} 
                    onChange={(e) => handleChange('correct', e.target.value)} 
                    className="border p-2 rounded text-sm w-full md:w-1/2 border-green-300 dark:border-green-700 bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-medium focus:ring-1 focus:ring-green-500 outline-none" 
                    placeholder="Nhập đáp án chính xác..."
                />
                </div>
            )}

            {question.type === 'tf' && (
                <div className="space-y-2 pl-4 border-l-4 border-gray-200 dark:border-gray-700 mt-2">
                {question.subQuestions?.map((sub, sIdx) => (
                    <div key={sub.id} className="flex flex-col gap-1">
                    <div className="flex gap-2 items-center">
                        <span className="font-mono font-bold text-gray-500 dark:text-gray-400 w-6">{sub.id})</span>
                        <input 
                        value={sub.text} 
                        onChange={(e) => { 
                            const newSubs = [...(question.subQuestions || [])]; 
                            newSubs[sIdx].text = e.target.value; 
                            handleChange('subQuestions', newSubs); 
                        }} 
                        className="flex-1 border p-1.5 rounded text-sm font-mono bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 focus:ring-1 focus:ring-blue-500 outline-none" 
                        placeholder="Nhập ý nhỏ (LaTeX OK)" 
                        />
                        <select 
                        value={sub.correct ? 'true' : 'false'} 
                        onChange={(e) => { 
                            const newSubs = [...(question.subQuestions || [])]; 
                            newSubs[sIdx].correct = e.target.value === 'true'; 
                            handleChange('subQuestions', newSubs); 
                        }} 
                        className={`border p-1.5 rounded text-xs font-bold ${sub.correct ? 'text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900 border-green-300 dark:border-green-700' : 'text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900 border-red-300 dark:border-red-700'}`}
                        >
                        <option value="true">Đúng</option>
                        <option value="false">Sai</option>
                        </select>
                    </div>
                    </div>
                ))}
                </div>
            )}
            
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                <div className="flex items-start gap-2">
                    <Lightbulb className="text-yellow-500 mt-1 shrink-0" size={18} />
                    <div className="flex-1">
                    <textarea 
                        className="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-yellow-400 outline-none font-mono min-h-[60px] bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" 
                        placeholder="Nhập lời giải... (Hỗ trợ LaTeX $...$)" 
                        value={question.explanation || ''} 
                        onChange={(e) => handleChange('explanation', e.target.value)} 
                    />
                    {question.explanation && (
                        <div className="mt-2 bg-yellow-50 dark:bg-yellow-900/20 p-2 rounded text-sm border border-yellow-200 dark:border-yellow-800 text-gray-800 dark:text-gray-200">
                        <span className="font-bold text-xs text-yellow-700 dark:text-yellow-500 uppercase mb-1 block">Preview Lời giải:</span>
                        <LatexText>{question.explanation}</LatexText>
                        </div>
                    )}
                    </div>
                </div>
            </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionEditor;