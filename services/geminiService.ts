
import { GoogleGenAI, Type } from "@google/genai";
import { StudentAnalysis, Status } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // A simple check, though the environment should have it.
  console.error("API_KEY is not set in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const responseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING },
      name: { type: Type.STRING },
      parentContact: { type: Type.STRING },
      homeworkCompletion: { type: Type.NUMBER },
      attendance: { type: Type.NUMBER },
      scores: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            score: { type: Type.NUMBER },
            copywork: { type: Type.STRING, enum: ['Yes', 'No'] },
          },
          required: ['subject', 'score', 'copywork'],
        },
      },
      status: {
        type: Type.STRING,
        enum: ['Steady', 'LowAttention', 'AtRisk'],
      },
      weak_topics: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          description: "A subject and topic where the student's score is less than 7, formatted as '[Subject] - [Topic Name]'. Example: 'Math - Chapter 1-Sets'",
        },
      },
      insight_en: {
        type: Type.STRING,
        description: 'A short, actionable insight for the teacher in English (max 15 words). Example: "Struggling with Fractions and Poetry analysis."',
      },
      insight_ur: {
        type: Type.STRING,
        description: 'A short, actionable insight for the teacher in Urdu (max 15 words). Example: "کسور اور شاعری کے تجزیے میں مشکل کا سامنا ہے۔"',
      },
      parent_message_en: {
        type: Type.STRING,
        description: `A polite, collaborative, and well-structured report for the parent in English. The tone must be supportive and professional. The report MUST include: 1. A polite opening. 2. A summary of the student's attendance and overall copywork completion rate. 3. A clearly formatted, text-based table listing only the weak topics (scores below 7). The table must have columns for 'Subject', 'Score', and 'Copywork Done'. Use characters like '|' and '-' for formatting, suitable for chat apps. 4. A concluding section explaining that the school will provide extra support and requesting the parent's partnership. The message should end with a positive and encouraging sentence.`,
      },
      parent_message_ur: {
        type: Type.STRING,
        description: `A polite, professional, and encouraging report for parents in simple, modern, and easy-to-understand Urdu (آسان، جدید، اور دوستانہ اردو). The tone must be supportive. The report MUST include: 1. A polite opening. 2. A summary of the student's attendance (حاضری) and overall copywork completion rate (کاپی ورک). 3. A clearly formatted, text-based table listing only the weak topics (scores below 7). The table must have columns for 'مضمون' (Subject), 'اسکور' (Score), and 'کاپی ورک' (Copywork). Crucially, the names of subjects and chapters in this table must be written in English letters. Use characters like '|' and '-' for formatting, suitable for chat apps. 4. A concluding section requesting the parent's cooperation, for example: "ہم اسکول میں ان کمزور عنوانات پر خصوصی توجہ دیں گے۔ آپ سے گزارش ہے کہ گھر پر ان کی دہرائی اور کاپی ورک مکمل کروانے میں بچے کی مدد کریں۔" End with a positive and encouraging sentence.`,
      },
    },
    required: ['id', 'name', 'parentContact', 'status', 'weak_topics', 'insight_en', 'insight_ur', 'parent_message_en', 'parent_message_ur', 'homeworkCompletion', 'attendance', 'scores'],
  },
};

export const analyzeStudentData = async (data: string, classAndMonth: string): Promise<StudentAnalysis[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
        Analyze the following student performance data from a Pakistani school for ${classAndMonth}.
        The data is provided in a specific multi-block format.

        Data Format Description:
        - The data starts with a general attendance table. It has headers like 'Student Name', 'Parents Contact', and 'Attendance %'.
        - This is followed by multiple blocks, each for a different subject.
        - Each subject block begins with a line identifying the subject, like "Subject: Mathematics".
        - The subject block contains a table where rows are students and columns represent different tests for that subject.
        - For each test, there are two columns: one for the score (e.g., 'Chapter 1-Sets Test Score') and one for copywork status (e.g., 'Copywork Done'). The copywork status is 'Yes' or 'No'.
        - All test scores are out of 10.

        Data:
        ${data}

        For each student, perform the following steps:
        1.  First, parse the initial attendance table to get each student's name, parent contact, and attendance percentage.
        2.  Then, go through each subject block. For each student, find their scores and copywork status for all the tests listed in that block.
        3.  Consolidate all data for each student. Create a single 'scores' array for each student containing all their test results from all subjects. Each object in this array must be structured as { "subject": "[Subject Name] - [Chapter Name]", "score": SCORE, "copywork": "Yes" or "No" }. For example: { "subject": "Mathematics - Chapter 1-Sets", "score": 6, "copywork": "Yes" }.
        4.  Calculate their overall 'homeworkCompletion' percentage based on the total number of 'Yes' values for 'Copywork Done' across all subjects.
        5.  Classify their academic status based on scores:
            - 'Steady': All scores are 7 or above.
            - 'LowAttention': Some scores are 5 or 6.
            - 'AtRisk': One or more scores are below 5.
        6.  Identify all topics where the score is less than 7. Format these as '[Subject] - [Chapter Name]' and add to the 'weak_topics' array.
        7.  Provide a short, actionable insight for the teacher in both English and Urdu.
        8.  Create a polite, encouraging, and concise message for their parents in both English and Urdu. The message should be a complete, self-contained report as described in the schema, including the text-based table of weak topics.
        9.  Generate a unique ID for each student.
        10. Return the final result as a JSON array that strictly adheres to the provided schema. Ensure 'copywork' is correctly extracted and included for every score entry.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonString = response.text.trim();
    const parsedResponse = JSON.parse(jsonString);

    // Map the API response to our application's data structure
    return parsedResponse.map((item: any) => ({
      id: item.id,
      name: item.name,
      parentContact: item.parentContact,
      status: item.status as Status,
      homeworkCompletion: item.homeworkCompletion,
      attendance: item.attendance,
      scores: item.scores.map((s: any) => ({
          subject: s.subject,
          score: s.score,
          copywork: s.copywork === 'yes' ? 'Yes' : s.copywork, // Normalize to 'Yes'/'No'
      })),
      weakTopics: item.weak_topics || [],
      insights: {
        en: item.insight_en,
        ur: item.insight_ur,
      },
      parentMessages: {
        en: item.parent_message_en,
        ur: item.parent_message_ur,
      },
    }));

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to analyze student data.");
  }
};
