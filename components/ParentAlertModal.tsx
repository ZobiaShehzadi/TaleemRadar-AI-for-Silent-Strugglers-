import React, { useState } from 'react';
import type { StudentAnalysis, Language } from '../types';

interface ParentAlertModalProps {
  student: StudentAnalysis | null;
  onClose: () => void;
  uiText: {
    parentAlert: string;
    parentAlertInstructions: string;
    contact: string;
    cancel: string;
    sendWhatsApp: string;
    sendSMS: string;
    englishMessage: string;
    urduMessage: string;
    copyReport: string;
    copied: string;
  };
  language: Language;
}

const ReportPreview: React.FC<{
  title: string;
  content: string;
  lang: Language;
  uiText: { copyReport: string; copied: string; };
}> = ({ title, content, lang, uiText }) => {
    const [copied, setCopied] = useState(false);
    
    const handleCopy = () => {
        navigator.clipboard.writeText(content).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
                <button
                    onClick={handleCopy}
                    className="bg-gray-200 text-gray-700 text-xs font-semibold py-1 px-3 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors"
                >
                    {copied ? uiText.copied : uiText.copyReport}
                </button>
            </div>
            <div 
              dir={lang === 'ur' ? 'rtl' : 'ltr'} 
              className={`p-3 bg-gray-50 border border-gray-200/80 rounded-md text-sm text-gray-700 whitespace-pre-wrap max-h-60 overflow-y-auto ${lang === 'ur' ? 'font-urdu' : 'font-mono'}`}
            >
                {content || "No message generated."}
            </div>
        </div>
    );
}

export const ParentAlertModal: React.FC<ParentAlertModalProps> = ({ student, onClose, uiText, language }) => {
  if (!student) return null;

  const handleWhatsApp = () => {
    const message = language === 'en' ? student.parentMessages.en : student.parentMessages.ur;
    const phone = student.parentContact.replace(/[^0-9]/g, ''); // Clean phone number
    const internationalPhone = phone.startsWith('92') ? phone : `92${phone.substring(1)}`;
    const url = `https://wa.me/${internationalPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };
  
  const handleSms = () => {
    alert("This is a simulation. In a real application, an SMS would be sent to the parent.");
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
                <svg className="h-6 w-6 text-teal-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
              </div>
              <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left rtl:sm:mr-4 rtl:sm:text-right">
                <h3 className="text-base font-semibold leading-6 text-gray-900" id="modal-title">{uiText.parentAlert}</h3>
                <div className="mt-1">
                  <p className="text-sm text-gray-500">{uiText.parentAlertInstructions}</p>
                </div>
              </div>
            </div>
            
            {/* Modal Content */}
            <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
              <div className="space-y-6">
                <div>
                  <dt className="text-sm font-medium text-gray-500">{uiText.contact}</dt>
                  <dd className="mt-1 text-sm text-gray-900">{student.name} (Parent/Guardian) - {student.parentContact}</dd>
                </div>

                <div className="space-y-4">
                    <ReportPreview 
                        title={uiText.englishMessage} 
                        content={student.parentMessages.en} 
                        lang="en" 
                        uiText={uiText} 
                    />
                     <hr />
                    <ReportPreview 
                        title={uiText.urduMessage} 
                        content={student.parentMessages.ur} 
                        lang="ur" 
                        uiText={uiText} 
                    />
                </div>
              </div>
            </div>
            
            {/* Modal Footer */}
            <div className="bg-gray-50/80 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 space-y-2 sm:space-y-0 sm:space-x-3 rtl:sm:space-x-reverse">
              <button onClick={handleWhatsApp} type="button" className="inline-flex w-full justify-center rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-700 sm:w-auto">
                {uiText.sendWhatsApp}
              </button>
              <button onClick={handleSms} type="button" className="inline-flex w-full justify-center rounded-md bg-teal-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 sm:w-auto">
                {uiText.sendSMS}
              </button>
              <button onClick={onClose} type="button" className="inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto">
                {uiText.cancel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};