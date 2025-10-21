import React, { useRef, useState } from 'react';
import { SAMPLE_DATA, EXCEL_FORMAT_GUIDE_TEXT } from '../constants';
import type { Language } from '../types';

interface DataInputProps {
  value: string;
  onValueChange: (value: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  uiText: any;
  language: Language;
}

const ExcelFormatGuide: React.FC<{ language: Language; uiText: any }> = ({ language, uiText }) => {
    const [isOpen, setIsOpen] = useState(false);
    const guideText = EXCEL_FORMAT_GUIDE_TEXT[language];

    return (
        <div className="my-4 border border-gray-200/80 rounded-lg">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-3 bg-gray-50/50 hover:bg-gray-100/70 focus:outline-none"
                aria-expanded={isOpen}
            >
                <span className="font-semibold text-sm text-gray-700">{uiText.excelFormatGuide}</span>
                <svg
                    className={`w-5 h-5 text-gray-500 transform transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div className="p-4 bg-white text-sm text-gray-600 space-y-2">
                    <p className="font-medium">{guideText.title}</p>
                    <ul className="list-disc list-inside space-y-1">
                        {guideText.line0 && <li className="font-semibold text-teal-700">{guideText.line0}</li>}
                        <li>{guideText.line1} <br /><code className="text-xs bg-gray-100 text-gray-800 p-1 rounded">{guideText.line1_example}</code></li>
                        <li>{guideText.line2} <br /><code className="text-xs bg-gray-100 text-gray-800 p-1 rounded">{guideText.line2_example}</code></li>
                        <li>{guideText.line3} <br /><code className="text-xs bg-gray-100 text-gray-800 p-1 rounded">{guideText.line3_example}</code></li>
                    </ul>
                </div>
            )}
        </div>
    );
};


export const DataInput: React.FC<DataInputProps> = ({ value, onValueChange, onAnalyze, isLoading, uiText, language }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      alert(`File "${event.target.files[0].name}" selected. Sample data has been loaded for demonstration.`);
      onValueChange(SAMPLE_DATA);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200/80 shadow-sm h-full flex flex-col">
      <h2 className="text-xl font-semibold text-gray-800 mb-2">{uiText.pasteData}</h2>
      
      <ExcelFormatGuide language={language} uiText={uiText} />

      <textarea
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={uiText.dataInstructions}
        className="w-full flex-grow p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-shadow text-sm resize-none"
        rows={10}
      />
      <button
        onClick={onAnalyze}
        disabled={isLoading || !value.trim()}
        className="mt-4 w-full bg-teal-600 text-white font-semibold py-3 px-4 rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:bg-teal-300 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-100 flex items-center justify-center"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {uiText.analyzing}
          </>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 -ml-1 mr-2 rtl:mr-0 rtl:-mr-1 rtl:ml-2">
                <path fillRule="evenodd" d="M9.422 2.23a.75.75 0 01.912.285l.394.813a.75.75 0 00.648.402h.858a.75.75 0 01.69.967l-.234.878a.75.75 0 00.323.73l.764.51a.75.75 0 01-.01 1.28l-.94.423a.75.75 0 00-.51.658l-.13.97a.75.75 0 01-1.16.59l-.738-.553a.75.75 0 00-.782 0l-.738.553a.75.75 0 01-1.16-.59l-.13-.97a.75.75 0 00-.51-.658l-.94-.423a.75.75 0 01-.01-1.28l.764-.51a.75.75 0 00.323-.73l-.234-.878a.75.75 0 01.69-.967h.858a.75.75 0 00.648-.402l.394-.813a.75.75 0 01.285-.285zM5.25 10.5a.75.75 0 01.75-.75h.008a.75.75 0 01.75.75v.008a.75.75 0 01-.75.75h-.008a.75.75 0 01-.75-.75v-.008zm4.5 4.5a.75.75 0 01.75-.75h.008a.75.75 0 01.75.75v.008a.75.75 0 01-.75.75h-.008a.75.75 0 01-.75-.75v-.008zM14.25 10.5a.75.75 0 01.75-.75h.008a.75.75 0 01.75.75v.008a.75.75 0 01-.75.75h-.008a.75.75 0 01-.75-.75v-.008z" clipRule="evenodd" />
            </svg>
            {uiText.analyze}
          </>
        )}
      </button>
    </div>
  );
};