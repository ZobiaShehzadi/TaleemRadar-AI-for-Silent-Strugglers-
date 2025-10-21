import React from 'react';
import type { Language } from '../types';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  uiText: {
    title: string;
    subtitle: string;
    english: string;
    urdu: string;
  };
}

const Logo: React.FC = () => (
    <svg width="40" height="40" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M24 44C35.0457 44 44 35.0457 44 24C44 12.9543 35.0457 4 24 4C12.9543 4 4 12.9543 4 24C4 35.0457 12.9543 44 24 44Z" stroke="#0D9488" strokeWidth="4" strokeLinejoin="round"/>
        <path d="M24 36C30.6274 36 36 30.6274 36 24C36 17.3726 30.6274 12 24 12C17.3726 12 12 17.3726 12 24C12 30.6274 17.3726 36 24 36Z" stroke="#FBBF24" strokeWidth="4" strokeLinejoin="round"/>
        <path d="M4 24H7" stroke="#0D9488" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M41 24H44" stroke="#0D9488" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M24 4V7" stroke="#0D9488" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M24 41V44" stroke="#0D9488" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);


const LanguageButton: React.FC<{
  onClick: () => void;
  isActive: boolean;
  children: React.ReactNode;
}> = ({ onClick, isActive, children }) => (
  <button
    onClick={onClick}
    className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all duration-200 ${
      isActive
        ? 'bg-white text-teal-600 shadow-sm'
        : 'bg-transparent text-gray-600 hover:bg-white/60'
    }`}
  >
    {children}
  </button>
);

export const Header: React.FC<HeaderProps> = ({ language, onLanguageChange, uiText }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg shadow-sm border-b border-gray-200/80">
      <div className="container mx-auto px-4 md:px-8 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Logo />
          <div>
            <h1 className="text-xl font-bold text-gray-800">{uiText.title}</h1>
            <p className="text-xs text-gray-500">{uiText.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 rtl:space-x-reverse bg-gray-100/80 p-1 rounded-lg ring-1 ring-inset ring-gray-200/80">
           <LanguageButton onClick={() => onLanguageChange('en')} isActive={language === 'en'}>
            {uiText.english}
          </LanguageButton>
          <LanguageButton onClick={() => onLanguageChange('ur')} isActive={language === 'ur'}>
            {uiText.urdu}
          </LanguageButton>
        </div>
      </div>
    </header>
  );
};