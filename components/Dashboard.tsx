import React, { useMemo } from 'react';
import type { StudentAnalysis, Language, Filter } from '../types';
import { Status } from '../types';
import { StudentCard } from './StudentCard';

interface DashboardProps {
  results: StudentAnalysis[];
  filteredResults: StudentAnalysis[];
  isLoading: boolean;
  error: string | null;
  onShowAlert: (student: StudentAnalysis) => void;
  uiText: any;
  language: Language;
  activeFilter: Filter;
  onFilterChange: (filter: Filter) => void;
  classAndMonth: string;
  onOpenTeacherReports: () => void;
}

const statusConfig = {
    [Status.Steady]: { text: 'steady', color: 'green' },
    [Status.LowAttention]: { text: 'lowAttention', color: 'yellow' },
    [Status.AtRisk]: { text: 'atRisk', color: 'red' },
};

const AtRiskIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
);
const LowAttentionIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.432 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
);
const SteadyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.286zm0 13.036h.008v.008h-.008v-.008z" /></svg>
);


const colorClasses: Record<string, { bg: string, text: string }> = {
    red: { bg: 'bg-red-100', text: 'text-red-600' },
    yellow: { bg: 'bg-yellow-100', text: 'text-yellow-600' },
    green: { bg: 'bg-green-100', text: 'text-green-600' },
};

const SummaryCard: React.FC<{ title: string; count: number; color: string; icon: React.ReactNode }> = ({ title, count, color, icon }) => (
    <div className={`bg-white border border-gray-200/80 rounded-lg p-4 flex items-center space-x-4 rtl:space-x-reverse transition-all duration-200 transform hover:-translate-y-1 hover:shadow-lg`}>
        <div className={`rounded-full p-3 ${colorClasses[color].bg} ${colorClasses[color].text}`}>
            {icon}
        </div>
        <div>
            <p className={`text-sm font-medium text-gray-500`}>{title}</p>
            <p className={`text-3xl font-bold text-gray-800`}>{count}</p>
        </div>
    </div>
);


const FilterButton: React.FC<{ text: string; onClick: () => void; isActive: boolean }> = ({ text, onClick, isActive }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            isActive ? 'bg-teal-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-200/50'
        }`}
    >
        {text}
    </button>
);


export const Dashboard: React.FC<DashboardProps> = ({ results, filteredResults, isLoading, error, onShowAlert, uiText, language, activeFilter, onFilterChange, classAndMonth, onOpenTeacherReports }) => {
  const summaryCounts = useMemo(() => {
    return results.reduce((acc, student) => {
      acc[student.status] = (acc[student.status] || 0) + 1;
      return acc;
    }, {} as Record<Status, number>);
  }, [results]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4 mt-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-200 p-4 rounded-lg shadow animate-pulse">
              <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-300 rounded w-1/4 mb-4"></div>
              <div className="h-8 bg-gray-300 rounded w-full"></div>
            </div>
          ))}
        </div>
      );
    }

    if (error) {
      return <p className="text-center text-red-600 bg-red-100 p-4 rounded-md mt-6">{error}</p>;
    }

    if (results.length === 0) {
      return (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">{uiText.dashboardTitle}</h3>
          <p className="mt-1 text-sm text-gray-500">{uiText.noData}</p>
        </div>
      );
    }
    
    return (
      <>
        {/* Summary Section */}
        <div className="mb-6">
            <h3 className="text-md font-semibold text-gray-600 mb-3">{uiText.classSummary}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <SummaryCard title={uiText.atRisk} count={summaryCounts.AtRisk || 0} color="red" icon={<AtRiskIcon />} />
                <SummaryCard title={uiText.lowAttention} count={summaryCounts.LowAttention || 0} color="yellow" icon={<LowAttentionIcon />} />
                <SummaryCard title={uiText.steady} count={summaryCounts.Steady || 0} color="green" icon={<SteadyIcon />} />
            </div>
        </div>
        
        {/* Filters */}
        <div className="flex items-center space-x-2 rtl:space-x-reverse bg-gray-100 p-1 rounded-lg ring-1 ring-inset ring-gray-200/80 mb-6">
          <FilterButton text={uiText.allStudents} onClick={() => onFilterChange('All')} isActive={activeFilter === 'All'} />
          {Object.values(Status).map(status => (
            <FilterButton 
              key={status}
              text={uiText[statusConfig[status].text]}
              onClick={() => onFilterChange(status)}
              isActive={activeFilter === status}
            />
          ))}
        </div>
        
        {/* Student List */}
        <div className="space-y-4">
          {filteredResults.map(student => (
            <StudentCard 
              key={student.id} 
              student={student} 
              onShowAlert={onShowAlert} 
              uiText={uiText} 
              language={language}
            />
          ))}
        </div>
      </>
    );
  };
  
  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200/80 shadow-sm min-h-full">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-1">{uiText.dashboardTitle}</h2>
          {classAndMonth && <p className="text-sm font-medium text-teal-600 mb-4">{uiText.analysisFor} {classAndMonth}</p>}
        </div>
        {results.length > 0 && !isLoading && (
            <button
                onClick={onOpenTeacherReports}
                className="bg-white text-gray-800 text-sm font-semibold py-2 px-4 rounded-lg border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors shadow-sm flex-shrink-0"
            >
                {uiText.generateTeacherReports}
            </button>
        )}
      </div>

      <div className={!classAndMonth ? 'mt-4' : ''}>
        {renderContent()}
      </div>
    </div>
  );
};