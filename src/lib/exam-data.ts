export type AppLang = "hi" | "en";

export interface ExamPattern {
  code: string;
  name: string;
  nameHi: string;
  totalQuestions: number;
  maxMarks: number;
  marksPerQuestion: number;
  negativeMarks: number;
  negativeLabel: string;
  negativeLabelHi: string;
  durationMinutes: number;
  tag: string;
}

export interface ExamQuestion {
  id: string;
  examCode: string;
  subject: string;
  questionHi: string;
  questionEn: string;
  optionsHi: [string, string, string, string];
  optionsEn: [string, string, string, string];
  correctIndex: number;
  explanationHi: string;
  explanationEn: string;
  pyqRef?: string;
}

export interface ExamResultSummary {
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  score: number;
  maxMarks: number;
  accuracy: number;
  percentile: number;
  estimatedRank: number;
  subjectBreakdown: Record<string, { total: number; correct: number; wrong: number }>;
}

export const EXAM_PATTERNS: ExamPattern[] = [
  {
    code: "UPSC_GS1",
    name: "UPSC Prelims GS-1",
    nameHi: "UPSC Prelims GS-1",
    totalQuestions: 100,
    maxMarks: 200,
    marksPerQuestion: 2,
    negativeMarks: 2 / 3,
    negativeLabel: "1/3rd (-0.67)",
    negativeLabelHi: "1/3rd (-0.67)",
    durationMinutes: 120,
    tag: "IAS / IPS",
  },
  {
    code: "MPSC_PRE",
    name: "MPSC Rajyaseva Prelims",
    nameHi: "MPSC Rajyaseva Prelims",
    totalQuestions: 100,
    maxMarks: 200,
    marksPerQuestion: 2,
    negativeMarks: 0.5,
    negativeLabel: "1/4th (-0.50)",
    negativeLabelHi: "1/4th (-0.50)",
    durationMinutes: 120,
    tag: "Maharashtra",
  },
  {
    code: "SSC_CGL",
    name: "SSC CGL Tier-1",
    nameHi: "SSC CGL Tier-1",
    totalQuestions: 100,
    maxMarks: 200,
    marksPerQuestion: 2,
    negativeMarks: 0.5,
    negativeLabel: "1/4th (-0.50)",
    negativeLabelHi: "1/4th (-0.50)",
    durationMinutes: 60,
    tag: "Central Govt",
  },
  {
    code: "RRB_NTPC",
    name: "Railway RRB NTPC",
    nameHi: "Railway RRB NTPC",
    totalQuestions: 100,
    maxMarks: 100,
    marksPerQuestion: 1,
    negativeMarks: 1 / 3,
    negativeLabel: "1/3rd (-0.33)",
    negativeLabelHi: "1/3rd (-0.33)",
    durationMinutes: 90,
    tag: "Railways",
  },
  {
    code: "POLICE_BHARTI",
    name: "Police Bharti Exam",
    nameHi: "Police Bharti Pariksha",
    totalQuestions: 100,
    maxMarks: 100,
    marksPerQuestion: 1,
    negativeMarks: 0,
    negativeLabel: "No Negative",
    negativeLabelHi: "Negative Nahi",
    durationMinutes: 90,
    tag: "Constable / SI",
  },
];

export function calculateExamResult(
  questions: ExamQuestion[],
  answers: Record<string, number>,
  pattern: ExamPattern
): ExamResultSummary {
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  const subjectBreakdown: Record<string, { total: number; correct: number; wrong: number }> = {};

  for (const q of questions) {
    const entry = subjectBreakdown[q.subject] ?? { total: 0, correct: 0, wrong: 0 };
    entry.total += 1;
    const selected = answers[q.id];
    if (selected === undefined) {
      unansweredCount += 1;
    } else if (selected === q.correctIndex) {
      correctCount += 1;
      entry.correct += 1;
    } else {
      wrongCount += 1;
      entry.wrong += 1;
    }
    subjectBreakdown[q.subject] = entry;
  }

  const rawScore = correctCount * pattern.marksPerQuestion - wrongCount * pattern.negativeMarks;
  const score = Math.round(rawScore * 100) / 100;
  const maxMarks = Math.round(questions.length * pattern.marksPerQuestion * 100) / 100;
  const answeredCount = correctCount + wrongCount;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const pct = maxMarks > 0 ? Math.max(0, Math.min(100, (score / maxMarks) * 100)) : 0;
  const percentile = Math.round(Math.min(99.8, Math.max(5, 25 + pct * 0.74)) * 10) / 10;
  const estimatedRank = Math.max(1, Math.round(((100 - percentile) / 100) * 50000));

  return {
    totalQuestions: questions.length,
    answeredCount,
    correctCount,
    wrongCount,
    unansweredCount,
    score,
    maxMarks,
    accuracy,
    percentile,
    estimatedRank,
    subjectBreakdown,
  };
}

export const SAMPLE_QUESTIONS: ExamQuestion[] = [
  {
    id: "q-pol-1",
    examCode: "UPSC_GS1",
    subject: "Polity",
    pyqRef: "UPSC PYQ Pattern",
    questionHi: "Bharatiya Samvidhan ke kis Article ke tahat 'Money Bill' (Dhan Vidheyak) ki paribhasha di gayi hai?",
    questionEn: "Under which Article of the Indian Constitution is the definition of a 'Money Bill' provided?",
    optionsHi: ["Article 108", "Article 110", "Article 112", "Article 117"],
    optionsEn: ["Article 108", "Article 110", "Article 112", "Article 117"],
    correctIndex: 1,
    explanationHi: "Article 110 mein Money Bill ki paribhasha di gayi hai. Lok Sabha Speaker ka nirnay antim hota hai ki koi bill Money Bill hai ya nahi.",
    explanationEn: "Article 110 defines a Money Bill. The decision of the Speaker of the Lok Sabha on whether a bill is a Money Bill is final.",
  },
  {
    id: "q-his-1",
    examCode: "UPSC_GS1",
    subject: "History",
    pyqRef: "UPSC PYQ Pattern",
    questionHi: "1929 ke Lahore Adhiveshan (Indian National Congress) ki adhyakshta kisne ki thi, jisme 'Purna Swaraj' ka prastav paas hua?",
    questionEn: "Who presided over the 1929 Lahore Session of the Indian National Congress where the 'Purna Swaraj' resolution was passed?",
    optionsHi: ["Mahatma Gandhi", "Subhas Chandra Bose", "Jawaharlal Nehru", "Sardar Vallabhbhai Patel"],
    optionsEn: ["Mahatma Gandhi", "Subhas Chandra Bose", "Jawaharlal Nehru", "Sardar Vallabhbhai Patel"],
    correctIndex: 2,
    explanationHi: "December 1929 mein Lahore Adhiveshan ki adhyakshta Pandit Jawaharlal Nehru ne ki thi, aur 26 January 1930 ko Purna Swaraj Diwas manaya gaya.",
    explanationEn: "Pandit Jawaharlal Nehru presided over the December 1929 Lahore Session, and 26 January 1930 was celebrated as Purna Swaraj Day.",
  },
  {
    id: "q-geo-1",
    examCode: "MPSC_PRE",
    subject: "Geography",
    pyqRef: "MPSC PYQ Pattern",
    questionHi: "Godavari nadi ka udgam sthal Maharashtra ke kis jile mein sthit hai?",
    questionEn: "In which district of Maharashtra is the origin of the Godavari River located?",
    optionsHi: ["Pune", "Nashik", "Satara", "Ahmednagar"],
    optionsEn: ["Pune", "Nashik", "Satara", "Ahmednagar"],
    correctIndex: 1,
    explanationHi: "Godavari nadi Nashik jile ke Trimbakeshwar (Brahmagiri pahadi) se nikalti hai. Ise 'Dakshin Ganga' bhi kaha jata hai.",
    explanationEn: "The Godavari River originates at Trimbakeshwar (Brahmagiri hills) in Nashik district. It is also called 'Dakshin Ganga'.",
  },
  {
    id: "q-eco-1",
    examCode: "UPSC_GS1",
    subject: "Economy",
    pyqRef: "UPSC PYQ Pattern",
    questionHi: "Bharat mein 'Repo Rate' kaun tay karta hai?",
    questionEn: "Who determines the 'Repo Rate' in India?",
    optionsHi: ["Finance Ministry", "NITI Aayog", "Monetary Policy Committee (RBI)", "SEBI"],
    optionsEn: ["Finance Ministry", "NITI Aayog", "Monetary Policy Committee (RBI)", "SEBI"],
    correctIndex: 2,
    explanationHi: "Reserve Bank of India (RBI) ki Monetary Policy Committee (MPC) har do mahine mein Repo Rate tay karti hai.",
    explanationEn: "The Monetary Policy Committee (MPC) of the Reserve Bank of India (RBI) sets the Repo Rate bi-monthly.",
  },
  {
    id: "q-sci-1",
    examCode: "SSC_CGL",
    subject: "Science & Tech",
    pyqRef: "SSC / RRB Pattern",
    questionHi: "ISRO ke 'Aditya-L1' mission ka mukhya uddeshya kiska adhyayan karna hai?",
    questionEn: "What is the primary objective of ISRO's 'Aditya-L1' mission?",
    optionsHi: ["Chandrama (Moon)", "Surya (Sun)", "Mangal (Mars)", "Shukra (Venus)"],
    optionsEn: ["Moon", "Sun", "Mars", "Venus"],
    correctIndex: 1,
    explanationHi: "Aditya-L1 Bharat ka pehla solar mission hai jo Lagrange Point 1 (L1) se Surya ke corona aur solar winds ka adhyayan karta hai.",
    explanationEn: "Aditya-L1 is India's first solar observatory mission studying the Sun's corona and solar winds from Lagrange Point 1 (L1).",
  },
  {
    id: "q-pol-2",
    examCode: "MPSC_PRE",
    subject: "Polity",
    pyqRef: "MPSC / UPSC Pattern",
    questionHi: "73rd Constitutional Amendment Act, 1992 kisse sambandhit hai?",
    questionEn: "The 73rd Constitutional Amendment Act, 1992 is related to which of the following?",
    optionsHi: ["Nagar Palika (Municipalities)", "Panchayati Raj Institutions", "Anti-Defection Law", "GST Council"],
    optionsEn: ["Municipalities", "Panchayati Raj Institutions", "Anti-Defection Law", "GST Council"],
    correctIndex: 1,
    explanationHi: "73ve Samvidhan Sanshodhan (1992) ne Panchayati Raj vyavastha ko samvaidhanik darja diya aur 11vi Anusuchi (11th Schedule) jodi.",
    explanationEn: "The 73rd Amendment Act (1992) gave constitutional status to Panchayati Raj Institutions and added the 11th Schedule.",
  },
  {
    id: "q-his-2",
    examCode: "MPSC_PRE",
    subject: "History",
    pyqRef: "MPSC PYQ Pattern",
    questionHi: "'Satyashodhak Samaj' ki sthapna 1873 mein Pune mein kisne ki thi?",
    questionEn: "Who founded the 'Satyashodhak Samaj' in Pune in 1873?",
    optionsHi: ["Bal Gangadhar Tilak", "Mahatma Jyotirao Phule", "Gopal Krishna Gokhale", "Dr. B. R. Ambedkar"],
    optionsEn: ["Bal Gangadhar Tilak", "Mahatma Jyotirao Phule", "Gopal Krishna Gokhale", "Dr. B. R. Ambedkar"],
    correctIndex: 1,
    explanationHi: "Mahatma Jyotirao Phule ne 24 September 1873 ko samajik samanta aur shiksha ke prasar ke liye Satyashodhak Samaj ki sthapna ki thi.",
    explanationEn: "Mahatma Jyotirao Phule founded Satyashodhak Samaj on 24 September 1873 to promote social equality and education.",
  },
  {
    id: "q-ca-1",
    examCode: "POLICE_BHARTI",
    subject: "Current Affairs",
    pyqRef: "2026 Current Affairs",
    questionHi: "Bharat mein 'Bharatiya Nyaya Sanhita (BNS)' ne kis purane kanoon ki jagah li hai?",
    questionEn: "Which colonial-era law was replaced by the 'Bharatiya Nyaya Sanhita (BNS)' in India?",
    optionsHi: ["Indian Evidence Act", "Indian Penal Code (IPC)", "Code of Criminal Procedure (CrPC)", "Police Act 1861"],
    optionsEn: ["Indian Evidence Act", "Indian Penal Code (IPC)", "Code of Criminal Procedure (CrPC)", "Police Act 1861"],
    correctIndex: 1,
    explanationHi: "Bharatiya Nyaya Sanhita (BNS) ne 1860 ke Indian Penal Code (IPC) ki jagah li hai, jabki BNSS ne CrPC aur BSA ne Evidence Act ki jagah li.",
    explanationEn: "Bharatiya Nyaya Sanhita (BNS) replaced the Indian Penal Code (IPC) of 1860, while BNSS replaced CrPC and BSA replaced the Evidence Act.",
  },
];

export interface CurrentAffairsItem {
  id: string;
  date: string;
  tag: string;
  subject: string;
  titleHi: string;
  titleEn: string;
  pointsHi: string[];
  pointsEn: string[];
}

export const CURRENT_AFFAIRS: CurrentAffairsItem[] = [
  {
    id: "ca-1",
    date: "2 Dec 2026",
    tag: "UPSC / MPSC",
    subject: "Economy",
    titleHi: "RBI Digital Rupee (CBDC) aur UPI Interoperability ka Vistar",
    titleEn: "Expansion of RBI Digital Rupee (CBDC) & UPI Interoperability",
    pointsHi: [
      "RBI ne retail CBDC (e₹) ko sabhi major UPI QR codes par seamless banaya hai.",
      "Offline wallet feature se rural areas mein bina internet ke chhote payments sambhav hue hain.",
      "Prelims Tip: CBDC legal tender hai aur RBI ki balance sheet par liability ke roop mein dikhta hai.",
    ],
    pointsEn: [
      "RBI expanded retail CBDC (e₹) interoperability across major UPI QR networks.",
      "Offline wallet support enables small-value transactions in low-connectivity rural regions.",
      "Prelims Tip: CBDC is sovereign legal tender recorded as a liability on RBI's balance sheet.",
    ],
  },
  {
    id: "ca-2",
    date: "2 Dec 2026",
    tag: "UPSC / SSC / RRB",
    subject: "Science & Tech",
    titleHi: "ISRO Gaganyaan Crew Module Recovery Trials Safal",
    titleEn: "ISRO Completes Gaganyaan Crew Module Recovery Trials",
    pointsHi: [
      "Indian Navy ke saath milkar samudra mein Crew Module recovery ka abhyas poora kiya gaya.",
      "Mission ka lakshya 3 astronauts ko 400 km Low Earth Orbit (LEO) mein bhejna hai.",
      "Launch Vehicle: Human-rated LVM3 (HLVM3) ka upyog kiya jayega.",
    ],
    pointsEn: [
      "Joint sea recovery trials of the Crew Module were successfully conducted with the Indian Navy.",
      "The mission aims to send a 3-member crew to a 400 km Low Earth Orbit (LEO).",
      "Launch Vehicle: Human-rated LVM3 (HLVM3) will carry the orbital module.",
    ],
  },
  {
    id: "ca-3",
    date: "1 Dec 2026",
    tag: "MPSC / Police Bharti",
    subject: "Polity",
    titleHi: "One Nation, One Subscription (ONOS) Yojana — Research Access",
    titleEn: "One Nation, One Subscription (ONOS) Scheme for Research Access",
    pointsHi: [
      "Kendra sarkar ke sabhi sarkari universities aur colleges ko international journals ka muft access.",
      "INFLIBNET (UGC ka autonomous centre) iska centralized coordination karta hai.",
      "Higher education aur research quality badhane ke liye ₹6,000 crore ka budget.",
    ],
    pointsEn: [
      "Provides nationwide access to international research journals for all government higher education institutions.",
      "Centrally coordinated by INFLIBNET, an autonomous inter-university centre under UGC.",
      "Backed by a ₹6,000 crore outlay to boost research and academic quality.",
    ],
  },
];