export enum Status {
  Steady = 'Steady',
  LowAttention = 'LowAttention',
  AtRisk = 'AtRisk',
}

export interface StudentAnalysis {
  id: string;
  name: string;
  status: Status;
  parentContact: string;
  homeworkCompletion: number;
  attendance: number;
  scores: { subject: string; score: number; copywork: 'Yes' | 'No' }[];
  weakTopics: string[]; 
  insights: {
    en: string;
    ur: string;
  };
  parentMessages: {
    en: string;
    ur: string;
  };
}

export type Language = 'en' | 'ur';

export type Filter = Status | 'All';