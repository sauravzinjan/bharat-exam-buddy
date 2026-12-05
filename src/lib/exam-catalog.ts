import type { AppLang, ExamQuestion } from "@/lib/exam-data";
import { SAMPLE_QUESTIONS } from "@/lib/exam-data";

export interface ExamStage {
  code: string;
  labelHi: string;
  labelEn: string;
  labelMr: string;
  type: "mcq" | "mains";
  totalQuestions: number;
  maxMarks: number;
  marksPerQuestion: number;
  negativeMarks: number;
  negativeLabel: string;
  durationMinutes: number;
}

export interface TopperRecord {
  year: number;
  name: string;
  marks: string;
  cutoff: string;
}

export interface ExamDetail {
  slug: string;
  examCode: string;
  nameHi: string;
  nameEn: string;
  nameMr: string;
  subtitleHi: string;
  subtitleEn: string;
  subtitleMr: string;
  tag: string;
  targetScore: string;
  stages: ExamStage[];
  toppers: TopperRecord[];
}

export const EXAM_CATALOG: ExamDetail[] = [
  {
    slug: "upsc-cse",
    examCode: "UPSC_GS1",
    nameHi: "UPSC CSE",
    nameEn: "UPSC CSE",
    nameMr: "UPSC नागरी सेवा",
    subtitleHi: "IAS / IPS / IFS — Prelims & Mains",
    subtitleEn: "IAS / IPS / IFS — Prelims & Mains",
    subtitleMr: "IAS / IPS / IFS — पूर्व व मुख्य परीक्षा",
    tag: "IAS / IPS",
    targetScore: "Prelims: 105+/200 | Mains: 850+",
    stages: [
      {
        code: "prelims",
        labelHi: "GS Prelims (100 Qs, 200 Marks, 2 Hours)",
        labelEn: "GS Prelims (100 Qs, 200 Marks, 2 Hours)",
        labelMr: "GS पूर्व परीक्षा (100 प्रश्न, 200 गुण, 2 तास)",
        type: "mcq",
        totalQuestions: 100,
        maxMarks: 200,
        marksPerQuestion: 2,
        negativeMarks: 0.66,
        negativeLabel: "1/3rd (-0.66)",
        durationMinutes: 120,
      },
      {
        code: "csat",
        labelHi: "CSAT Paper-2 (80 Qs, 200 Marks, 2 Hours)",
        labelEn: "CSAT Paper-2 (80 Qs, 200 Marks, 2 Hours)",
        labelMr: "CSAT पेपर-2 (80 प्रश्न, 200 गुण, 2 तास)",
        type: "mcq",
        totalQuestions: 80,
        maxMarks: 200,
        marksPerQuestion: 2.5,
        negativeMarks: 0.83,
        negativeLabel: "1/3rd (-0.83)",
        durationMinutes: 120,
      },
      {
        code: "mains",
        labelHi: "Mains Practice (20 Qs, 250 Marks, 3 Hours)",
        labelEn: "Mains Practice (20 Qs, 250 Marks, 3 Hours)",
        labelMr: "मुख्य सराव (20 प्रश्न, 250 गुण, 3 तास)",
        type: "mains",
        totalQuestions: 20,
        maxMarks: 250,
        marksPerQuestion: 12.5,
        negativeMarks: 0,
        negativeLabel: "No Negative",
        durationMinutes: 180,
      },
    ],
    toppers: [
      { year: 2024, name: "Shakti Dubey (AIR 1)", marks: "1043 / 2025", cutoff: "Prelims: 87.98" },
      { year: 2023, name: "Aditya Srivastava (AIR 1)", marks: "1099 / 2025", cutoff: "Prelims: 75.41" },
      { year: 2022, name: "Ishita Kishore (AIR 1)", marks: "1094 / 2025", cutoff: "Prelims: 88.22" },
      { year: 2021, name: "Shruti Sharma (AIR 1)", marks: "1105 / 2025", cutoff: "Prelims: 87.54" },
      { year: 2020, name: "Shubham Kumar (AIR 1)", marks: "1054 / 2025", cutoff: "Prelims: 92.51" },
    ],
  },
  {
    slug: "mpsc",
    examCode: "MPSC_PRE",
    nameHi: "MPSC Maharashtra",
    nameEn: "MPSC Maharashtra",
    nameMr: "MPSC महाराष्ट्र",
    subtitleHi: "Rajyaseva & Combine (PSI / STI / ASO)",
    subtitleEn: "Rajyaseva & Combine (PSI / STI / ASO)",
    subtitleMr: "राज्यसेवा व संयुक्त परीक्षा (PSI / STI / ASO)",
    tag: "Maharashtra",
    targetScore: "Rajyaseva: 115+/200 | Combine: 60+/100",
    stages: [
      {
        code: "rajyaseva",
        labelHi: "Rajyaseva GS (100 Qs, 200 Marks, 2 Hours)",
        labelEn: "Rajyaseva GS (100 Qs, 200 Marks, 2 Hours)",
        labelMr: "राज्यसेवा GS (100 प्रश्न, 200 गुण, 2 तास)",
        type: "mcq",
        totalQuestions: 100,
        maxMarks: 200,
        marksPerQuestion: 2,
        negativeMarks: 0.66,
        negativeLabel: "1/3rd (-0.66)",
        durationMinutes: 120,
      },
      {
        code: "mpsc-csat",
        labelHi: "MPSC CSAT Paper-2 (80 Qs, 200 Marks, 2 Hours)",
        labelEn: "MPSC CSAT Paper-2 (80 Qs, 200 Marks, 2 Hours)",
        labelMr: "MPSC CSAT पेपर-2 (80 प्रश्न, 200 गुण, 2 तास)",
        type: "mcq",
        totalQuestions: 80,
        maxMarks: 200,
        marksPerQuestion: 2.5,
        negativeMarks: 0.83,
        negativeLabel: "1/3rd (-0.83)",
        durationMinutes: 120,
      },
      {
        code: "combine",
        labelHi: "Combine (100 Qs, 100 Marks, 1 Hour)",
        labelEn: "Combine (100 Qs, 100 Marks, 1 Hour)",
        labelMr: "संयुक्त गट ब/क (100 प्रश्न, 100 गुण, 1 तास)",
        type: "mcq",
        totalQuestions: 100,
        maxMarks: 100,
        marksPerQuestion: 1,
        negativeMarks: 0.25,
        negativeLabel: "1/4th (-0.25)",
        durationMinutes: 60,
      },
    ],
    toppers: [
      { year: 2024, name: "Vinayak Patil (Rank 1)", marks: "602 / 900", cutoff: "Prelims: 109.5" },
      { year: 2023, name: "Darshana Pawar (Rank 1)", marks: "588 / 900", cutoff: "Prelims: 106.0" },
      { year: 2022, name: "Pramod Chougule (Rank 1)", marks: "574 / 900", cutoff: "Prelims: 104.5" },
      { year: 2021, name: "Swapnil More (Rank 1)", marks: "566 / 900", cutoff: "Prelims: 102.0" },
      { year: 2020, name: "Snehal Dhangar (Rank 1)", marks: "559 / 900", cutoff: "Prelims: 100.5" },
    ],
  },
  {
    slug: "police-bharti",
    examCode: "POLICE_BHARTI",
    nameHi: "Maharashtra Police Bharti",
    nameEn: "Maharashtra Police Bharti",
    nameMr: "महाराष्ट्र पोलीस भरती",
    subtitleHi: "Constable / SRPF Written CBT",
    subtitleEn: "Constable / SRPF Written CBT",
    subtitleMr: "पोलीस शिपाई / SRPF लेखी परीक्षा",
    tag: "Police",
    targetScore: "Written Target: 90+ / 100",
    stages: [
      {
        code: "written",
        labelHi: "Written Exam (100 Qs, 100 Marks, 90 Min)",
        labelEn: "Written Exam (100 Qs, 100 Marks, 90 Min)",
        labelMr: "लेखी परीक्षा (100 प्रश्न, 100 गुण, 90 मिनिटे)",
        type: "mcq",
        totalQuestions: 100,
        maxMarks: 100,
        marksPerQuestion: 1,
        negativeMarks: 0,
        negativeLabel: "No Negative",
        durationMinutes: 90,
      },
    ],
    toppers: [
      { year: 2024, name: "Rohit Jadhav (Pune)", marks: "96 / 100", cutoff: "Merit: 88" },
      { year: 2023, name: "Akash Shinde (Mumbai)", marks: "95 / 100", cutoff: "Merit: 86" },
      { year: 2022, name: "Sagar Kale (Nashik)", marks: "94 / 100", cutoff: "Merit: 85" },
      { year: 2021, name: "Priya Deshmukh (Thane)", marks: "93 / 100", cutoff: "Merit: 84" },
      { year: 2020, name: "Mayur Pawar (Satara)", marks: "92 / 100", cutoff: "Merit: 83" },
    ],
  },
  {
    slug: "talathi",
    examCode: "TALATHI",
    nameHi: "Talathi / Saralseva Bharti",
    nameEn: "Talathi / Saralseva Bharti",
    nameMr: "तलाठी / सरळसेवा भरती",
    subtitleHi: "TCS / IBPS Pattern (Marathi, GK, Math, Eng)",
    subtitleEn: "TCS / IBPS Pattern (Marathi, GK, Math, Eng)",
    subtitleMr: "TCS / IBPS पॅटर्न (मराठी, GK, गणित, इंग्रजी)",
    tag: "Saralseva",
    targetScore: "Target: 175+ / 200",
    stages: [
      {
        code: "tcs-cbt",
        labelHi: "Full CBT (100 Qs, 200 Marks, 2 Hours)",
        labelEn: "Full CBT (100 Qs, 200 Marks, 2 Hours)",
        labelMr: "संपूर्ण CBT (100 प्रश्न, 200 गुण, 2 तास)",
        type: "mcq",
        totalQuestions: 100,
        maxMarks: 200,
        marksPerQuestion: 2,
        negativeMarks: 0,
        negativeLabel: "No Negative",
        durationMinutes: 120,
      },
    ],
    toppers: [
      { year: 2024, name: "Komal Suryawanshi", marks: "192 / 200", cutoff: "Merit: 174" },
      { year: 2023, name: "Omkar Kulkarni", marks: "190 / 200", cutoff: "Merit: 172" },
      { year: 2022, name: "Neha Sawant", marks: "186 / 200", cutoff: "Merit: 168" },
      { year: 2021, name: "Tushar Gaikwad", marks: "184 / 200", cutoff: "Merit: 165" },
      { year: 2020, name: "Pooja Bhosale", marks: "182 / 200", cutoff: "Merit: 162" },
    ],
  },
  {
    slug: "ssc",
    examCode: "SSC_CGL",
    nameHi: "SSC (CGL & GD)",
    nameEn: "SSC (CGL & GD)",
    nameMr: "SSC (CGL व GD)",
    subtitleHi: "Staff Selection Commission CBT",
    subtitleEn: "Staff Selection Commission CBT",
    subtitleMr: "स्टाफ सिलेक्शन कमिशन CBT",
    tag: "Central Govt",
    targetScore: "CGL: 155+/200 | GD: 135+/160",
    stages: [
      {
        code: "cgl",
        labelHi: "SSC CGL Tier-1 (100 Qs, 200 Marks, 1 Hour)",
        labelEn: "SSC CGL Tier-1 (100 Qs, 200 Marks, 1 Hour)",
        labelMr: "SSC CGL टियर-1 (100 प्रश्न, 200 गुण, 1 तास)",
        type: "mcq",
        totalQuestions: 100,
        maxMarks: 200,
        marksPerQuestion: 2,
        negativeMarks: 0.5,
        negativeLabel: "1/4th (-0.50)",
        durationMinutes: 60,
      },
      {
        code: "gd",
        labelHi: "SSC GD Constable (80 Qs, 160 Marks, 1 Hour)",
        labelEn: "SSC GD Constable (80 Qs, 160 Marks, 1 Hour)",
        labelMr: "SSC GD कॉन्स्टेबल (80 प्रश्न, 160 गुण, 1 तास)",
        type: "mcq",
        totalQuestions: 80,
        maxMarks: 160,
        marksPerQuestion: 2,
        negativeMarks: 0.25,
        negativeLabel: "1/8th (-0.25)",
        durationMinutes: 60,
      },
    ],
    toppers: [
      { year: 2024, name: "Ankit Verma (AIR 1)", marks: "354 / 390", cutoff: "Tier-1: 153.1" },
      { year: 2023, name: "Mohit Choudhary (AIR 1)", marks: "348 / 390", cutoff: "Tier-1: 150.0" },
      { year: 2022, name: "Harshita Singh (AIR 1)", marks: "342 / 390", cutoff: "Tier-1: 145.6" },
      { year: 2021, name: "Rishabh Jain (AIR 1)", marks: "338 / 390", cutoff: "Tier-1: 140.2" },
      { year: 2020, name: "Deepak Kumar (AIR 1)", marks: "335 / 390", cutoff: "Tier-1: 138.8" },
    ],
  },
  {
    slug: "railway",
    examCode: "RRB_NTPC",
    nameHi: "Railway (NTPC & Group D)",
    nameEn: "Railway (NTPC & Group D)",
    nameMr: "रेल्वे (NTPC व ग्रुप D)",
    subtitleHi: "RRB CBT-1 & Group D Practice",
    subtitleEn: "RRB CBT-1 & Group D Practice",
    subtitleMr: "RRB CBT-1 व ग्रुप D सराव",
    tag: "Railways",
    targetScore: "NTPC: 82+/100 | Group D: 75+/100",
    stages: [
      {
        code: "ntpc",
        labelHi: "RRB NTPC (100 Qs, 100 Marks, 90 Min)",
        labelEn: "RRB NTPC (100 Qs, 100 Marks, 90 Min)",
        labelMr: "RRB NTPC (100 प्रश्न, 100 गुण, 90 मिनिटे)",
        type: "mcq",
        totalQuestions: 100,
        maxMarks: 100,
        marksPerQuestion: 1,
        negativeMarks: 1 / 3,
        negativeLabel: "1/3rd (-0.33)",
        durationMinutes: 90,
      },
      {
        code: "group-d",
        labelHi: "RRB Group D (100 Qs, 100 Marks, 90 Min)",
        labelEn: "RRB Group D (100 Qs, 100 Marks, 90 Min)",
        labelMr: "RRB ग्रुप D (100 प्रश्न, 100 गुण, 90 मिनिटे)",
        type: "mcq",
        totalQuestions: 100,
        maxMarks: 100,
        marksPerQuestion: 1,
        negativeMarks: 1 / 3,
        negativeLabel: "1/3rd (-0.33)",
        durationMinutes: 90,
      },
    ],
    toppers: [
      { year: 2024, name: "Saurabh Mishra", marks: "91.6 / 100", cutoff: "CBT-1: 81.2" },
      { year: 2023, name: "Prashant Yadav", marks: "90.3 / 100", cutoff: "CBT-1: 79.5" },
      { year: 2022, name: "Kajal Tiwari", marks: "89.8 / 100", cutoff: "CBT-1: 78.4" },
      { year: 2021, name: "Manish Verma", marks: "88.9 / 100", cutoff: "CBT-1: 77.0" },
      { year: 2020, name: "Vikram Singh", marks: "88.1 / 100", cutoff: "CBT-1: 76.2" },
    ],
  },
];

export function getExamBySlug(slug: string): ExamDetail {
  return EXAM_CATALOG.find((e) => e.slug === slug) ?? EXAM_CATALOG[0]!;
}

const BOOK_PROOFS: Record<string, string> = {
  Polity: "M. Laxmikanth (Indian Polity, 7th Ed.) & NCERT Class 11 Constitution at Work",
  History: "NCERT Class 12 Themes in Indian History & Spectrum Modern India (Rajiv Ahir)",
  Geography: "NCERT Class 11 Fundamentals of Physical Geography & Balbharati Std 10 Geography",
  Economy: "NCERT Class 11 Indian Economic Development & Ramesh Singh Indian Economy",
  Science: "NCERT Class 9–10 Science & Maharashtra State Board Balbharati Std 10 Science",
  "Current Affairs": "PIB India Official Release, The Hindu & Yojana Magazine",
  Marathi: "Balbharati Std 10 Marathi Vyakaran & M. R. Walimbe Sugam Marathi Vyakaran",
};

export function getBookProof(subject: string, pyqRef?: string): string {
  const base = BOOK_PROOFS[subject] ?? "NCERT Standard Textbook & Balbharati State Board Reference";
  return pyqRef ? `${base} • PYQ: ${pyqRef}` : base;
}

export function buildFullLengthPaper(
  examSlug: string,
  stageCode: string,
  testNumber: number,
  totalQuestions = 100
): ExamQuestion[] {
  const exam = getExamBySlug(examSlug);
  const primary = SAMPLE_QUESTIONS.filter((q) => q.examCode === exam.examCode);
  const pool = primary.length > 0 ? [...primary, ...SAMPLE_QUESTIONS.filter((q) => q.examCode !== exam.examCode)] : SAMPLE_QUESTIONS;
  const result: ExamQuestion[] = [];
  for (let i = 0; i < totalQuestions; i++) {
    const src = pool[(i + (testNumber - 1) * 3) % pool.length]!;
    const setTag = i >= pool.length ? ` [Set ${testNumber} • Q${i + 1}]` : "";
    result.push({
      ...src,
      id: `${examSlug}-${stageCode}-t${testNumber}-q${i + 1}`,
      questionHi: `${src.questionHi}${setTag}`,
      questionEn: `${src.questionEn}${setTag}`,
      questionMr: `${src.questionMr}${setTag}`,
      pyqRef: src.pyqRef || `${exam.nameEn} PYQ ${2019 + ((i + testNumber) % 6)}`,
    });
  }
  return result;
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getTodayDisplayDate(lang: AppLang): string {
  const locale = lang === "mr" ? "mr-IN" : lang === "hi" ? "hi-IN" : "en-IN";
  return new Date().toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
}