import React, { useMemo, useState } from 'react';
import type { StudentAnalysis, Language } from '../types';
import { NOTO_NASTALIQ_URDU_BASE64 } from '../constants';


interface TeacherReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysisResults: StudentAnalysis[];
  uiText: any;
  language: Language;
  classAndMonth: string;
}

type TeacherReportData = {
    [subject: string]: {
        studentName: string;
        topic: string;
        score: number;
        totalMarks: number;
        copywork: 'Yes' | 'No';
    }[];
}

// Add jspdf to the global window interface for TypeScript
declare global {
    interface Window {
        jspdf: any;
    }
}

const CopyButton: React.FC<{ textToCopy: string, uiText: any }> = ({ textToCopy, uiText }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(textToCopy).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <button
            onClick={handleCopy}
            className="bg-gray-200 text-gray-700 text-xs font-semibold py-1 px-3 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors"
        >
            {copied ? uiText.copied : uiText.copyReport}
        </button>
    );
};


export const TeacherReportModal: React.FC<TeacherReportModalProps> = ({ isOpen, onClose, analysisResults, uiText, language, classAndMonth }) => {
  if (!isOpen) return null;

  const teacherReports = useMemo<TeacherReportData>(() => {
    const reports: TeacherReportData = {};
    analysisResults.forEach(student => {
      if (student.weakTopics && student.weakTopics.length > 0) {
        student.weakTopics.forEach(fullTopic => {
          const [subject, ...topicParts] = fullTopic.split(' - ');
          const topic = topicParts.join(' - ');
          
          const scoreItem = student.scores.find(s => s.subject === fullTopic);
          
          if (scoreItem) {
            const { score, copywork } = scoreItem;
            if (!reports[subject]) {
                reports[subject] = [];
            }
            const totalMarks = 10;
            reports[subject].push({ studentName: student.name, topic, score, totalMarks, copywork });
          }
        });
      }
    });
    return reports;
  }, [analysisResults]);

  const generateReportText = (subject: string, students: { studentName: string; topic: string; score: number; totalMarks: number; copywork: 'Yes' | 'No' }[]) => {
    const header = language === 'ur' 
      ? `*${subject} ${uiText.reportFor} - ${classAndMonth}*`
      : `*${uiText.reportFor} ${subject} - ${classAndMonth}*`;
      
    const studentList = students.map(s => `- ${s.studentName} (${s.topic}) - Score: ${s.score}/${s.totalMarks} - Copywork: ${s.copywork}`).join('\n');
    return `${header}\n${uiText.studentsNeedingSupport}\n${studentList}`;
  };

   const handleDownloadPdf = (subject: string, students: { studentName: string; topic: string; score: number; totalMarks: number, copywork: 'Yes' | 'No' }[]) => {
    const { jsPDF } = window.jspdf;
    if (!jsPDF) {
        alert("PDF generation library is not available. Please try again later.");
        console.error("jspdf not loaded on window.");
        return;
    }
    const doc = new jsPDF();

    doc.addFileToVFS('NotoNastaliqUrdu-Regular.ttf', NOTO_NASTALIQ_URDU_BASE64);
    doc.addFont('NotoNastaliqUrdu-Regular.ttf', 'NotoNastaliqUrdu', 'normal');

    const title = language === 'ur'
        ? `${classAndMonth} - ${subject} ${uiText.reportFor}`
        : `${uiText.reportFor} ${subject} - ${classAndMonth}`;
    const subtitle = uiText.studentsNeedingSupport;
    let y = 20;

    if (language === 'ur') {
        doc.setFont('NotoNastaliqUrdu');
        doc.setR2L(true);
        
        doc.setFontSize(16);
        doc.text(title, doc.internal.pageSize.getWidth() - 15, y);
        y += 10;
        
        doc.setFontSize(12);
        doc.text(subtitle, doc.internal.pageSize.getWidth() - 15, y);
        y += 10;

        students.forEach(s => {
            const copyworkUrdu = s.copywork === 'Yes' ? 'ہاں' : 'نہیں';
            const studentLine = `کاپی ورک: ${copyworkUrdu} - اسکور: ${s.score}/${s.totalMarks} - (${s.topic}) ${s.studentName} -`;
            doc.text(studentLine, doc.internal.pageSize.getWidth() - 20, y);
            y += 8;
        });

    } else { // English
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(16);
        doc.text(title, 15, y);
        y += 10;
        
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(12);
        doc.text(subtitle, 15, y);
        y += 10;

        students.forEach(s => {
            const studentLine = `- ${s.studentName} (${s.topic}) - Score: ${s.score}/${s.totalMarks} - Copywork: ${s.copywork}`;
            doc.text(studentLine, 20, y);
            y += 8;
        });
    }

    const filename = `${subject}-Report-${classAndMonth.replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
    doc.save(filename);
  };


  return (
    <div className="relative z-50" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          <div className={`relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-2xl ${language === 'ur' ? 'font-urdu' : 'font-sans'}`} dir={language === 'ur' ? 'rtl' : 'ltr'}>
            
            {/* Modal Header */}
            <div className="bg-gray-50/80 px-4 py-4 sm:px-6 sm:flex sm:items-start border-b border-gray-200/80">
               <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-teal-100 sm:mx-0 sm:h-10 sm:w-10">
                  <svg className="h-6 w-6 text-teal-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.75h16.5m-16.5 4.5h16.5m-16.5 4.5h16.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
              </div>
              <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left rtl:sm:mr-4 rtl:sm:text-right">
                <h3 className="text-base font-semibold leading-6 text-gray-900" id="modal-title">{uiText.teacherReportsTitle}</h3>
                <div className="mt-1">
                  <p className="text-sm text-gray-500">{uiText.teacherReportsDescription}</p>
                </div>
              </div>
            </div>
            
            {/* Modal Content */}
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {Object.keys(teacherReports).length > 0 ? (
                  // FIX: Replaced Object.entries with Object.keys for more robust type inference.
                  Object.keys(teacherReports).map((subject) => {
                    const students = teacherReports[subject];
                    return (
                      <div key={subject} className="rounded-lg border border-gray-200/80 bg-gray-50/50 p-4">
                          <div className="flex justify-between items-center mb-3">
                              <h4 className="font-semibold text-gray-800">{language === 'ur' ? `${subject} ${uiText.reportFor}` : `${uiText.reportFor} ${subject}`}</h4>
                               <div className="flex items-center gap-2">
                                  <CopyButton textToCopy={generateReportText(subject, students)} uiText={uiText} />
                                  <button
                                      onClick={() => handleDownloadPdf(subject, students)}
                                      className="bg-red-600 text-white text-xs font-semibold py-1 px-3 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                                  >
                                      {uiText.downloadPDF}
                                  </button>
                               </div>
                          </div>
                          <ul className="space-y-1 text-sm">
                              <li className="flex items-start font-semibold text-gray-800 text-xs uppercase tracking-wider pb-1 border-b border-gray-200">
                                  <span className="w-2/5">{uiText.studentName}</span>
                                  <span className="w-2/5">{uiText.topic}</span>
                                  <span className="w-1/5 text-center">{uiText.copywork}</span>
                                  <span className="w-1/5 text-right rtl:text-left">{uiText.score}</span>
                              </li>
                              {students.map((student, index) => (
                                  <li key={index} className="flex items-start text-gray-700 pt-1.5">
                                      <span className="font-medium w-2/5 truncate">{student.studentName}</span>
                                      <span className="text-gray-500 w-2/5">{student.topic}</span>
                                      <span className={`font-semibold w-1/5 text-center ${student.copywork === 'Yes' ? 'text-green-600' : 'text-red-600'}`}>{student.copywork}</span>
                                      <span className="font-semibold text-gray-800 w-1/5 text-right rtl:text-left">{student.score} / {student.totalMarks}</span>
                                  </li>
                              ))}
                          </ul>
                      </div>
                    )
                  })
                ) : (
                    <p className="text-center text-gray-500 py-4">{uiText.noWeaknessesFound}</p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50/80 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
              <button onClick={onClose} type="button" className="inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto">
                {uiText.close}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};