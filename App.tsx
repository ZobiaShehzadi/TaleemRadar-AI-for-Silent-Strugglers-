import React, { useState, useCallback, useMemo } from 'react';
import { Header } from './components/Header';
import { DataInput } from './components/DataInput';
import { Dashboard } from './components/Dashboard';
import { ParentAlertModal } from './components/ParentAlertModal';
import { TeacherReportModal } from './components/TeacherReportModal';
import { UI_TEXT, SAMPLE_DATA } from './constants';
import { analyzeStudentData } from './services/geminiService';
import { isGoogleSheetUrl, fetchGoogleSheetData } from './services/googleSheetService';
import type { Language, StudentAnalysis, Filter } from './types';

function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [studentData, setStudentData] = useState<string>(SAMPLE_DATA);
  const [analysisResults, setAnalysisResults] = useState<StudentAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentAnalysis | null>(null);
  const [activeFilter, setActiveFilter] = useState<Filter>('All');
  const [classAndMonth, setClassAndMonth] = useState<string>('');
  const [isTeacherReportModalOpen, setIsTeacherReportModalOpen] = useState<boolean>(false);


  const uiText = UI_TEXT[language];

  const handleAnalyze = useCallback(async () => {
    const trimmedInput = studentData.trim();
    if (!trimmedInput) return;

    setIsLoading(true);
    setError(null);
    setAnalysisResults([]);
    setActiveFilter('All');
    
    let csvData: string;

    try {
      if (isGoogleSheetUrl(trimmedInput)) {
        csvData = await fetchGoogleSheetData(trimmedInput);
      } else {
        csvData = trimmedInput;
      }

      const lines = csvData.trim().split('\n');
      const headerLine = lines.shift() || '';
      const studentCsvData = lines.join('\n');
      setClassAndMonth(headerLine);
      
      if (!studentCsvData) {
        throw new Error("No student data found after header.");
      }

      const results = await analyzeStudentData(studentCsvData, headerLine);
      setAnalysisResults(results);
    } catch (err: any) {
      if (err.message.includes("Google Sheet")) {
        setError(uiText.googleSheetError);
      } else {
        setError(uiText.error);
      }
      console.error("Analysis failed:", err);
    } finally {
      setIsLoading(false);
    }
  }, [studentData, uiText.error, uiText.googleSheetError]);
  
  const handleShowAlert = (student: StudentAnalysis) => {
    setSelectedStudent(student);
  };

  const handleCloseAlert = () => {
    setSelectedStudent(null);
  };
  
  const handleOpenTeacherReports = () => {
    setIsTeacherReportModalOpen(true);
  };

  const handleCloseTeacherReports = () => {
    setIsTeacherReportModalOpen(false);
  };

  const filteredResults = useMemo(() => {
    if (activeFilter === 'All') {
      return analysisResults;
    }
    return analysisResults.filter(student => student.status === activeFilter);
  }, [analysisResults, activeFilter]);

  return (
    <div 
      className={`min-h-screen bg-gray-50 ${language === 'ur' ? 'font-urdu' : 'font-sans'}`}
      dir={language === 'ur' ? 'rtl' : 'ltr'}
    >
      <Header 
        language={language} 
        onLanguageChange={setLanguage}
        uiText={uiText} 
      />
      <main className="container mx-auto px-4 py-8 md:px-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-2">
            <DataInput 
              value={studentData}
              onValueChange={setStudentData}
              onAnalyze={handleAnalyze}
              isLoading={isLoading}
              uiText={uiText}
              language={language}
            />
          </div>
          <div className="lg:col-span-3">
            <Dashboard 
              results={analysisResults}
              filteredResults={filteredResults}
              isLoading={isLoading}
              error={error}
              onShowAlert={handleShowAlert}
              uiText={uiText}
              language={language}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              classAndMonth={classAndMonth}
              onOpenTeacherReports={handleOpenTeacherReports}
            />
          </div>
        </div>
      </main>
      <ParentAlertModal 
        student={selectedStudent}
        onClose={handleCloseAlert}
        uiText={uiText}
        language={language}
      />
      <TeacherReportModal
        isOpen={isTeacherReportModalOpen}
        onClose={handleCloseTeacherReports}
        analysisResults={analysisResults}
        uiText={uiText}
        language={language}
        classAndMonth={classAndMonth}
      />
    </div>
  );
}

export default App;