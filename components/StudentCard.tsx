import React from 'react';
import { StudentAnalysis, Status, Language } from '../types';

interface StudentCardProps {
  student: StudentAnalysis;
  onShowAlert: (student: StudentAnalysis) => void;
  uiText: any;
  language: Language;
}

const statusStyles: { [key in Status]: { bg: string; text: string; label: keyof any; ring: string, border: string } } = {
  [Status.Steady]: { bg: 'bg-green-50/70', text: 'text-green-800', ring: 'ring-green-600/20', border: 'border-green-200/80', label: 'steady' },
  [Status.LowAttention]: { bg: 'bg-yellow-50/70', text: 'text-yellow-800', ring: 'ring-yellow-600/20', border: 'border-yellow-300/80', label: 'lowAttention' },
  [Status.AtRisk]: { bg: 'bg-red-50/70', text: 'text-red-800', ring: 'ring-red-600/20', border: 'border-red-200/80', label: 'atRisk' },
};

export const StudentCard: React.FC<StudentCardProps> = ({ student, onShowAlert, uiText, language }) => {
  const style = statusStyles[student.status];

  return (
    <div className={`${style.bg} rounded-xl shadow-sm p-4 transition-all ring-1 ring-inset ${style.ring} hover:shadow-lg hover:ring-teal-500/30`}>
        <div className="flex items-start justify-between gap-4">
            <div className="flex-grow">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{student.name}</h3>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style.bg} ${style.text} ring-1 ring-inset ${style.ring}`}>
                    {uiText[style.label]}
                  </span>
                </div>
                <p className={`${style.text} text-sm`}>
                  <span className="font-semibold">{uiText.aiInsight}: </span>
                  {student.insights[language]}
                </p>
            </div>
            <div className="flex-shrink-0 mt-1">
                <button
                  onClick={() => onShowAlert(student)}
                  className="w-full sm:w-auto bg-white text-gray-800 text-sm font-semibold py-2 px-4 rounded-lg border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors shadow-sm"
                >
                  {uiText.notifyParent}
                </button>
            </div>
        </div>
      
        {student.weakTopics && student.weakTopics.length > 0 && (
            <div className={`mt-4 pt-4 border-t ${style.border}`}>
                <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wider">{uiText.weakTopics}</h4>
                <div className="flex flex-wrap gap-2 mt-2">
                    {student.weakTopics.map((topic, index) => (
                        <span key={index} className="text-xs font-medium bg-white text-gray-700 px-2.5 py-1 rounded-full border border-gray-200/80">
                            {topic}
                        </span>
                    ))}
                </div>
            </div>
        )}
    </div>
  );
};