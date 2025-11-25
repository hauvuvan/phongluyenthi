import React from 'react';
import { CheckCircle, XCircle, Lightbulb, FileText } from 'lucide-react';
import LatexText from './LatexText';
import { Question } from '../types';

interface QuestionUserViewProps {
  question: Question;
  index?: number;
  readOnly: boolean;
  userAnswerData?: any; // The answer data for read-only view
  userAnswers?: Record<string, any>; // The entire answer map for interactive view
  handleAnswerChange?: (qId: number | string, value: any, subId?: string) => void;
}

const QuestionUserView: React.FC<QuestionUserViewProps> = ({ 
  question, index, readOnly, userAnswerData, userAnswers, handleAnswerChange 
}) => {
  const isCorrect = (question: Question, answer: any) => {
    if (question.type === 'mc') return answer === question.correct;
    if (question.type === 'fb') return answer?.trim().toLowerCase() === String(question.correct).toLowerCase();
    if (question.type === 'tf') return question.subQuestions?.every(sub => (answer?.[sub.id] === 'true') === sub.correct);
    return false;
  };

  const getContainerClass = () => {
    if (!readOnly) return 'border-gray-200 dark:border-gray-700';
    const answer = userAnswerData || userAnswers?.[question.id];
    return isCorrect(question, answer) 
      ? 'border-green-200 bg-green-50/30 dark:bg-green-900/20 dark:border-green-800' 
      : 'border-red-200 bg-red-50/30 dark:bg-red-900/20 dark:border-red-800';
  };

  const getIndexClass = () => {
    if (!readOnly) return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200';
    const answer = userAnswerData || userAnswers?.[question.id];
    return isCorrect(question, answer) 
      ? 'bg-green-500 text-white' 
      : 'bg-red-500 text-white';
  };

  // --- RENDER GROUP / PASSAGE QUESTION VIEW ---
  if (question.type === 'group') {
      return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-12 transition-colors">
            <div className="flex flex-col lg:flex-row h-auto min-h-[500px]">
                {/* Left Side: Passage (Sticky) */}
                <div className="lg:w-1/2 bg-gray-50 dark:bg-gray-900 border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-gray-700 p-6">
                    <div className="lg:sticky lg:top-24">
                        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                             <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded-lg text-blue-700 dark:text-blue-300"><FileText size={20}/></div>
                             <h3 className="font-bold text-gray-800 dark:text-gray-100 text-lg">{question.text || "Văn bản / Dữ liệu chung"}</h3>
                        </div>
                        <div className="prose prose-sm md:prose-base max-w-none text-gray-800 dark:text-gray-200 leading-relaxed font-serif bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
                            <LatexText block>{question.textContent || ''}</LatexText>
                        </div>
                        {/* Mobile note */}
                        <div className="lg:hidden mt-2 text-center text-xs text-gray-400 italic">
                            (Cuộn xuống để xem câu hỏi)
                        </div>
                    </div>
                </div>

                {/* Right Side: Questions */}
                <div className="lg:w-1/2 p-6 bg-white dark:bg-gray-800 space-y-8">
                    {question.children?.map((child, idx) => (
                        <QuestionUserView 
                            key={child.id}
                            question={child}
                            index={(index || 0) + idx}
                            readOnly={readOnly}
                            userAnswers={userAnswers}
                            // Only pass specific answer data if in pure readonly mode (like dashboard preview)
                            // otherwise let the child extract from userAnswers
                            userAnswerData={readOnly && !userAnswers ? userAnswerData?.[child.id] : undefined}
                            handleAnswerChange={handleAnswerChange}
                        />
                    ))}
                    {(!question.children || question.children.length === 0) && (
                        <div className="text-center text-gray-400 dark:text-gray-500 py-10 italic">
                            Chưa có câu hỏi nào trong nhóm này.
                        </div>
                    )}
                </div>
            </div>
        </div>
      );
  }

  // --- RENDER SINGLE QUESTION VIEW ---
  return (
    <div id={`q-${question.id}`} className={`mb-8 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm border scroll-mt-24 transition-colors ${getContainerClass()}`}>
      <div className="flex gap-3">
        {index !== undefined && (
          <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${getIndexClass()}`}>
            {index + 1}
          </div>
        )}
        
        <div className="flex-grow">
          <div className="mb-2 text-[10px] text-gray-400 font-mono select-all">ID: {question.id}</div>

          {question.imageUrl && (
            <div className="mb-4">
              <img src={question.imageUrl} alt="Question visual" className="max-w-full h-auto max-h-80 rounded border border-gray-200 dark:border-gray-700" />
            </div>
          )}
          
          <div className="mb-4 text-gray-900 dark:text-gray-100 font-medium text-lg leading-relaxed whitespace-pre-wrap">
            <LatexText>{question.text}</LatexText>
          </div>
          
          {question.type === 'mc' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {question.options?.map((opt, idx) => {
                const val = ["A", "B", "C", "D"][idx];
                const isSelected = readOnly ? userAnswerData === val : userAnswers?.[question.id] === val;
                const isCorrectAnswer = question.correct === val;
                
                let containerStyle = "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"; 
                let textColor = "text-gray-700 dark:text-gray-300";
                let icon = null;
                
                if (readOnly) {
                  if (isSelected && isCorrectAnswer) { 
                    containerStyle = "border-green-500 bg-green-100 dark:bg-green-900/30 ring-1 ring-green-500 dark:ring-green-700"; 
                    textColor = "text-green-900 dark:text-green-200";
                    icon = <span className="text-green-700 dark:text-green-400 text-xs font-bold ml-auto flex items-center gap-1"><CheckCircle size={14}/> Đúng</span>; 
                  } else if (isSelected && !isCorrectAnswer) { 
                    containerStyle = "border-red-500 bg-red-100 dark:bg-red-900/30"; 
                    textColor = "text-red-900 dark:text-red-200";
                    icon = <span className="text-red-700 dark:text-red-400 text-xs font-bold ml-auto flex items-center gap-1"><XCircle size={14}/> Sai</span>; 
                  } else if (!isSelected && isCorrectAnswer) { 
                    containerStyle = "border-green-500 bg-green-50 dark:bg-green-900/10 border-dashed"; 
                    textColor = "text-green-800 dark:text-green-300";
                    icon = <span className="text-green-700 dark:text-green-400 text-xs font-bold ml-auto flex items-center gap-1"><CheckCircle size={14}/> Đáp án</span>; 
                  } else { 
                    // Improved visibility for unselected options
                    containerStyle = "border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-900/50"; 
                    textColor = "text-gray-500 dark:text-gray-500";
                  }
                } else if (isSelected) { 
                  containerStyle = "border-blue-600 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-600 dark:ring-blue-500"; 
                  textColor = "text-blue-900 dark:text-blue-200";
                }
                
                return (
                  <label key={idx} className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${containerStyle}`}>
                    <input 
                      type="radio" 
                      name={`q-${question.id}`} 
                      value={val} 
                      checked={isSelected || false} 
                      onChange={() => !readOnly && handleAnswerChange && handleAnswerChange(question.id, val)} 
                      disabled={readOnly} 
                      className="w-4 h-4 text-blue-600 hidden" // Hide default radio
                    />
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-3 bg-white dark:bg-gray-700 ${isSelected ? 'border-blue-600 dark:border-blue-500' : 'border-gray-400 dark:border-gray-500'}`}>
                        {isSelected && <div className="w-3 h-3 bg-blue-600 dark:bg-blue-500 rounded-full"></div>}
                    </div>
                    <span className={`font-bold w-6 flex-shrink-0 ${textColor}`}>{val}.</span>
                    <span className={`ml-1 flex-grow ${textColor}`}><LatexText>{opt}</LatexText></span>
                    {icon}
                  </label>
                );
              })}
            </div>
          )}
          
          {question.type === 'tf' && (
            <div className="mt-2 space-y-3">
              {question.subQuestions?.map((sub) => {
                const subAns = readOnly ? userAnswerData?.[sub.id] : userAnswers?.[question.id]?.[sub.id]; 
                return (
                  <div key={sub.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded border border-gray-200 dark:border-gray-700 relative overflow-hidden hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                    {readOnly && (
                      <div className={`absolute left-0 top-0 bottom-0 w-1 ${ (subAns === (sub.correct ? 'true' : 'false')) ? 'bg-green-500' : 'bg-red-500' }`}></div>
                    )}
                    <div className="mb-2 sm:mb-0 text-gray-900 dark:text-gray-200 mr-4 pl-2 flex-grow">
                      <span className="font-bold mr-2 text-gray-700 dark:text-gray-300">{sub.id})</span>
                      <LatexText>{sub.text}</LatexText>
                    </div>
                    <div className="flex gap-4 flex-shrink-0 items-center">
                      {['true', 'false'].map((val) => { 
                        const isChecked = subAns === val; 
                        const isCorrectVal = (val === 'true') === sub.correct; 
                        let labelClass = "text-gray-500 dark:text-gray-400"; 
                        if (readOnly) { 
                          if (isCorrectVal) labelClass = "text-green-700 dark:text-green-300 font-bold bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded border border-green-200 dark:border-green-800"; 
                          else if (isChecked) labelClass = "text-red-600 dark:text-red-400 font-bold line-through opacity-70"; 
                          else labelClass = "opacity-40"; 
                        } else if (isChecked) {
                          labelClass = "text-blue-700 dark:text-blue-300 font-bold"; 
                        }
                        return (
                          <label key={val} className={`flex items-center space-x-1 cursor-pointer ${labelClass}`}>
                            <input 
                              type="radio" 
                              name={`q-${question.id}-${sub.id}`} 
                              value={val} 
                              checked={isChecked} 
                              onChange={() => !readOnly && handleAnswerChange && handleAnswerChange(question.id, val, sub.id)} 
                              disabled={readOnly} 
                            />
                            <span>{val === 'true' ? 'Đúng' : 'Sai'}</span>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          
          {question.type === 'fb' && (
            <div className="mt-2">
              <input 
                type="text" 
                placeholder={readOnly ? "" : "Nhập đáp án..."} 
                className={`w-full md:w-1/2 p-3 border rounded-lg outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${readOnly ? (userAnswerData?.trim().toLowerCase() === String(question.correct).toLowerCase() ? "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-900 dark:text-green-200 font-bold" : "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-900 dark:text-red-200 decoration-wavy") : "border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500"}`} 
                value={readOnly ? (userAnswerData || '') : (userAnswers?.[question.id] || '')} 
                onChange={(e) => !readOnly && handleAnswerChange && handleAnswerChange(question.id, e.target.value)} 
                disabled={readOnly} 
              />
              {readOnly && userAnswerData?.trim().toLowerCase() !== String(question.correct).toLowerCase() && (
                <div className="mt-2 text-sm text-green-800 dark:text-green-200 bg-green-100 dark:bg-green-900/30 p-2 rounded inline-block border border-green-200 dark:border-green-800">
                  <span className="font-bold">Đáp án đúng:</span> {String(question.correct)}
                </div>
              )}
            </div>
          )}
          
          {readOnly && question.explanation && (
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 animate-fade-in-up">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2 text-blue-800 dark:text-blue-300 font-bold">
                  <Lightbulb size={18} className="text-yellow-500" /> Lời giải chi tiết
                </div>
                <div className="text-gray-800 dark:text-gray-200 leading-relaxed text-sm">
                  <LatexText>{question.explanation}</LatexText>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionUserView;