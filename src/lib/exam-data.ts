export type AppLang = "hi" | "en" | "mr";

export function pickLang<T>(lang: AppLang, hi: T, en: T, mr: T): T {
  if (lang === "mr") return mr;
  if (lang === "en") return en;
  return hi;
}

export interface ExamPattern {
  code: string;
  name: string;
  nameHi: string;
  nameMr: string;
  totalQuestions: number;
  maxMarks: number;
  marksPerQuestion: number;
  negativeMarks: number;
  negativeLabel: string;
  negativeLabelHi: string;
  negativeLabelMr: string;
  durationMinutes: number;
  tag: string;
}

export interface ExamQuestion {
  id: string;
  examCode: string;
  subject: string;
  questionHi: string;
  questionEn: string;
  questionMr: string;
  optionsHi: [string, string, string, string];
  optionsEn: [string, string, string, string];
  optionsMr: [string, string, string, string];
  correctIndex: number;
  explanationHi: string;
  explanationEn: string;
  explanationMr: string;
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
    nameMr: "UPSC पूर्व परीक्षा GS-1",
    totalQuestions: 100,
    maxMarks: 200,
    marksPerQuestion: 2,
    negativeMarks: 2 / 3,
    negativeLabel: "1/3rd (-0.67)",
    negativeLabelHi: "1/3rd (-0.67)",
    negativeLabelMr: "1/3 (-0.67)",
    durationMinutes: 120,
    tag: "IAS / IPS",
  },
  {
    code: "MPSC_PRE",
    name: "MPSC Rajyaseva Prelims",
    nameHi: "MPSC Rajyaseva Prelims",
    nameMr: "MPSC राज्यसेवा पूर्व परीक्षा",
    totalQuestions: 100,
    maxMarks: 200,
    marksPerQuestion: 2,
    negativeMarks: 0.5,
    negativeLabel: "1/4th (-0.50)",
    negativeLabelHi: "1/4th (-0.50)",
    negativeLabelMr: "1/4 (-0.50)",
    durationMinutes: 120,
    tag: "Maharashtra",
  },
  {
    code: "SSC_CGL",
    name: "SSC CGL Tier-1",
    nameHi: "SSC CGL Tier-1",
    nameMr: "SSC CGL टियर-1",
    totalQuestions: 100,
    maxMarks: 200,
    marksPerQuestion: 2,
    negativeMarks: 0.5,
    negativeLabel: "1/4th (-0.50)",
    negativeLabelHi: "1/4th (-0.50)",
    negativeLabelMr: "1/4 (-0.50)",
    durationMinutes: 60,
    tag: "Central Govt",
  },
  {
    code: "RRB_NTPC",
    name: "Railway RRB NTPC",
    nameHi: "Railway RRB NTPC",
    nameMr: "रेल्वे RRB NTPC",
    totalQuestions: 100,
    maxMarks: 100,
    marksPerQuestion: 1,
    negativeMarks: 1 / 3,
    negativeLabel: "1/3rd (-0.33)",
    negativeLabelHi: "1/3rd (-0.33)",
    negativeLabelMr: "1/3 (-0.33)",
    durationMinutes: 90,
    tag: "Railways",
  },
  {
    code: "POLICE_BHARTI",
    name: "Police Bharti Exam",
    nameHi: "Police Bharti Pariksha",
    nameMr: "महाराष्ट्र पोलीस भरती परीक्षा",
    totalQuestions: 100,
    maxMarks: 100,
    marksPerQuestion: 1,
    negativeMarks: 0,
    negativeLabel: "No Negative",
    negativeLabelHi: "Negative Nahi",
    negativeLabelMr: "निगेटिव्ह मार्किंग नाही",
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
    questionMr: "भारतीय संविधानाच्या कोणत्या कलमाखाली 'धन विधेयक' (Money Bill) ची व्याख्या दिली आहे?",
    optionsHi: ["Article 108", "Article 110", "Article 112", "Article 117"],
    optionsEn: ["Article 108", "Article 110", "Article 112", "Article 117"],
    optionsMr: ["कलम 108", "कलम 110", "कलम 112", "कलम 117"],
    correctIndex: 1,
    explanationHi: "Article 110 mein Money Bill ki paribhasha di gayi hai. Lok Sabha Speaker ka nirnay antim hota hai ki koi bill Money Bill hai ya nahi.",
    explanationEn: "Article 110 defines a Money Bill. The decision of the Speaker of the Lok Sabha on whether a bill is a Money Bill is final.",
    explanationMr: "कलम 110 मध्ये धन विधेयकाची व्याख्या दिली आहे. एखादे विधेयक धन विधेयक आहे की नाही याचा अंतिम निर्णय लोकसभा अध्यक्ष घेतात.",
  },
  {
    id: "q-his-1",
    examCode: "UPSC_GS1",
    subject: "History",
    pyqRef: "UPSC PYQ Pattern",
    questionHi: "1929 ke Lahore Adhiveshan (Indian National Congress) ki adhyakshta kisne ki thi, jisme 'Purna Swaraj' ka prastav paas hua?",
    questionEn: "Who presided over the 1929 Lahore Session of the Indian National Congress where the 'Purna Swaraj' resolution was passed?",
    questionMr: "1929 च्या भारतीय राष्ट्रीय काँग्रेसच्या लाहोर अधिवेशनाचे अध्यक्ष कोण होते, ज्यात 'पूर्ण स्वराज्य' ठराव मंजूर झाला?",
    optionsHi: ["Mahatma Gandhi", "Subhas Chandra Bose", "Jawaharlal Nehru", "Sardar Vallabhbhai Patel"],
    optionsEn: ["Mahatma Gandhi", "Subhas Chandra Bose", "Jawaharlal Nehru", "Sardar Vallabhbhai Patel"],
    optionsMr: ["महात्मा गांधी", "सुभाषचंद्र बोस", "पंडित जवाहरलाल नेहरू", "सरदार वल्लभभाई पटेल"],
    correctIndex: 2,
    explanationHi: "December 1929 mein Lahore Adhiveshan ki adhyakshta Pandit Jawaharlal Nehru ne ki thi, aur 26 January 1930 ko Purna Swaraj Diwas manaya gaya.",
    explanationEn: "Pandit Jawaharlal Nehru presided over the December 1929 Lahore Session, and 26 January 1930 was celebrated as Purna Swaraj Day.",
    explanationMr: "डिसेंबर 1929 मधील लाहोर अधिवेशनाचे अध्यक्ष पंडित जवाहरलाल नेहरू होते आणि 26 जानेवारी 1930 हा दिवस पूर्ण स्वराज्य दिन म्हणून साजरा केला गेला.",
  },
  {
    id: "q-geo-1",
    examCode: "MPSC_PRE",
    subject: "Geography",
    pyqRef: "MPSC PYQ Pattern",
    questionHi: "Godavari nadi ka udgam sthal Maharashtra ke kis jile mein sthit hai?",
    questionEn: "In which district of Maharashtra is the origin of the Godavari River located?",
    questionMr: "गोदावरी नदीचा उगम महाराष्ट्रातील कोणत्या जिल्ह्यात होतो?",
    optionsHi: ["Pune", "Nashik", "Satara", "Ahmednagar"],
    optionsEn: ["Pune", "Nashik", "Satara", "Ahmednagar"],
    optionsMr: ["पुणे", "नाशिक", "सातारा", "अहमदनगर"],
    correctIndex: 1,
    explanationHi: "Godavari nadi Nashik jile ke Trimbakeshwar (Brahmagiri pahadi) se nikalti hai. Ise 'Dakshin Ganga' bhi kaha jata hai.",
    explanationEn: "The Godavari River originates at Trimbakeshwar (Brahmagiri hills) in Nashik district. It is also called 'Dakshin Ganga'.",
    explanationMr: "गोदावरी नदी नाशिक जिल्ह्यातील त्र्यंबकेश्वर (ब्रह्मगिरी पर्वत) येथून उगम पावते. तिला 'दक्षिण गंगा' असेही म्हणतात.",
  },
  {
    id: "q-eco-1",
    examCode: "UPSC_GS1",
    subject: "Economy",
    pyqRef: "UPSC PYQ Pattern",
    questionHi: "Bharat mein 'Repo Rate' kaun tay karta hai?",
    questionEn: "Who determines the 'Repo Rate' in India?",
    questionMr: "भारतात 'रेपो रेट' (Repo Rate) कोण ठरवते?",
    optionsHi: ["Finance Ministry", "NITI Aayog", "Monetary Policy Committee (RBI)", "SEBI"],
    optionsEn: ["Finance Ministry", "NITI Aayog", "Monetary Policy Committee (RBI)", "SEBI"],
    optionsMr: ["अर्थ मंत्रालय", "नीती आयोग", "चलनविषयक धोरण समिती (RBI)", "सेबी (SEBI)"],
    correctIndex: 2,
    explanationHi: "Reserve Bank of India (RBI) ki Monetary Policy Committee (MPC) har do mahine mein Repo Rate tay karti hai.",
    explanationEn: "The Monetary Policy Committee (MPC) of the Reserve Bank of India (RBI) sets the Repo Rate bi-monthly.",
    explanationMr: "रिझर्व्ह बँक ऑफ इंडियाची (RBI) चलनविषयक धोरण समिती (MPC) दर दोन महिन्यांनी रेपो रेट ठरवते.",
  },
  {
    id: "q-sci-1",
    examCode: "SSC_CGL",
    subject: "Science & Tech",
    pyqRef: "SSC / RRB Pattern",
    questionHi: "ISRO ke 'Aditya-L1' mission ka mukhya uddeshya kiska adhyayan karna hai?",
    questionEn: "What is the primary objective of ISRO's 'Aditya-L1' mission?",
    questionMr: "ISRO च्या 'आदित्य-L1' मोहिमेचा मुख्य उद्देश कशाचा अभ्यास करणे हा आहे?",
    optionsHi: ["Chandrama (Moon)", "Surya (Sun)", "Mangal (Mars)", "Shukra (Venus)"],
    optionsEn: ["Moon", "Sun", "Mars", "Venus"],
    optionsMr: ["चंद्र", "सूर्य", "मंगळ", "शुक्र"],
    correctIndex: 1,
    explanationHi: "Aditya-L1 Bharat ka pehla solar mission hai jo Lagrange Point 1 (L1) se Surya ke corona aur solar winds ka adhyayan karta hai.",
    explanationEn: "Aditya-L1 is India's first solar observatory mission studying the Sun's corona and solar winds from Lagrange Point 1 (L1).",
    explanationMr: "आदित्य-L1 ही भारताची पहिली सूर्य मोहीम आहे जी लॅग्रेंज पॉइंट 1 (L1) वरून सूर्याच्या कोरोना आणि सौर वाऱ्यांचा अभ्यास करते.",
  },
  {
    id: "q-pol-2",
    examCode: "MPSC_PRE",
    subject: "Polity",
    pyqRef: "MPSC / UPSC Pattern",
    questionHi: "73rd Constitutional Amendment Act, 1992 kisse sambandhit hai?",
    questionEn: "The 73rd Constitutional Amendment Act, 1992 is related to which of the following?",
    questionMr: "73 वी घटनादुरुस्ती कायदा, 1992 कशाशी संबंधित आहे?",
    optionsHi: ["Nagar Palika (Municipalities)", "Panchayati Raj Institutions", "Anti-Defection Law", "GST Council"],
    optionsEn: ["Municipalities", "Panchayati Raj Institutions", "Anti-Defection Law", "GST Council"],
    optionsMr: ["नगरपालिका", "पंचायती राज व्यवस्था", "पक्षांतर बंदी कायदा", "जीएसटी परिषद"],
    correctIndex: 1,
    explanationHi: "73ve Samvidhan Sanshodhan (1992) ne Panchayati Raj vyavastha ko samvaidhanik darja diya aur 11vi Anusuchi (11th Schedule) jodi.",
    explanationEn: "The 73rd Amendment Act (1992) gave constitutional status to Panchayati Raj Institutions and added the 11th Schedule.",
    explanationMr: "73 व्या घटनादुरुस्तीने (1992) पंचायती राज व्यवस्थेला घटनात्मक दर्जा दिला आणि संविधानात 11 वे परिशिष्ट जोडले.",
  },
  {
    id: "q-his-2",
    examCode: "MPSC_PRE",
    subject: "History",
    pyqRef: "MPSC PYQ Pattern",
    questionHi: "'Satyashodhak Samaj' ki sthapna 1873 mein Pune mein kisne ki thi?",
    questionEn: "Who founded the 'Satyashodhak Samaj' in Pune in 1873?",
    questionMr: "1873 मध्ये पुण्यात 'सत्यशोधक समाजाची' स्थापना कोणी केली?",
    optionsHi: ["Bal Gangadhar Tilak", "Mahatma Jyotirao Phule", "Gopal Krishna Gokhale", "Dr. B. R. Ambedkar"],
    optionsEn: ["Bal Gangadhar Tilak", "Mahatma Jyotirao Phule", "Gopal Krishna Gokhale", "Dr. B. R. Ambedkar"],
    optionsMr: ["बाळ गंगाधर टिळक", "महात्मा ज्योतिराव फुले", "गोपाळ कृष्ण गोखले", "डॉ. बाबासाहेब आंबेडकर"],
    correctIndex: 1,
    explanationHi: "Mahatma Jyotirao Phule ne 24 September 1873 ko samajik samanta aur shiksha ke prasar ke liye Satyashodhak Samaj ki sthapna ki thi.",
    explanationEn: "Mahatma Jyotirao Phule founded Satyashodhak Samaj on 24 September 1873 to promote social equality and education.",
    explanationMr: "महात्मा ज्योतिराव फुले यांनी 24 सप्टेंबर 1873 रोजी सामाजिक समता आणि शिक्षणाच्या प्रसारासाठी सत्यशोधक समाजाची स्थापना केली.",
  },
  {
    id: "q-ca-1",
    examCode: "POLICE_BHARTI",
    subject: "Current Affairs",
    pyqRef: "2026 Current Affairs",
    questionHi: "Bharat mein 'Bharatiya Nyaya Sanhita (BNS)' ne kis purane kanoon ki jagah li hai?",
    questionEn: "Which colonial-era law was replaced by the 'Bharatiya Nyaya Sanhita (BNS)' in India?",
    questionMr: "भारतातील 'भारतीय न्याय संहिता (BNS)' ने कोणत्या जुन्या कायद्याची जागा घेतली आहे?",
    optionsHi: ["Indian Evidence Act", "Indian Penal Code (IPC)", "Code of Criminal Procedure (CrPC)", "Police Act 1861"],
    optionsEn: ["Indian Evidence Act", "Indian Penal Code (IPC)", "Code of Criminal Procedure (CrPC)", "Police Act 1861"],
    optionsMr: ["भारतीय पुरावा कायदा", "भारतीय दंड संहिता (IPC)", "फौजदारी प्रक्रिया संहिता (CrPC)", "पोलीस कायदा 1861"],
    correctIndex: 1,
    explanationHi: "Bharatiya Nyaya Sanhita (BNS) ne 1860 ke Indian Penal Code (IPC) ki jagah li hai, jabki BNSS ne CrPC aur BSA ne Evidence Act ki jagah li.",
    explanationEn: "Bharatiya Nyaya Sanhita (BNS) replaced the Indian Penal Code (IPC) of 1860, while BNSS replaced CrPC and BSA replaced the Evidence Act.",
    explanationMr: "भारतीय न्याय संहिता (BNS) ने 1860 च्या भारतीय दंड संहितेची (IPC) जागा घेतली आहे, तर BNSS ने CrPC आणि BSA ने पुरावा कायद्याची जागा घेतली.",
  },
];

export interface CurrentAffairsItem {
  id: string;
  date: string;
  tag: string;
  subject: string;
  titleHi: string;
  titleEn: string;
  titleMr: string;
  pointsHi: string[];
  pointsEn: string[];
  pointsMr: string[];
}

export const CURRENT_AFFAIRS: CurrentAffairsItem[] = [
  {
    id: "ca-1",
    date: "2 Dec 2026",
    tag: "UPSC / MPSC",
    subject: "Economy",
    titleHi: "RBI Digital Rupee (CBDC) aur UPI Interoperability ka Vistar",
    titleEn: "Expansion of RBI Digital Rupee (CBDC) & UPI Interoperability",
    titleMr: "RBI डिजिटल रुपया (CBDC) आणि UPI इंटरऑपरेबिलिटीचा विस्तार",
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
    pointsMr: [
      "RBI ने किरकोळ CBDC (e₹) सर्व प्रमुख UPI QR कोडवर सहज वापरण्यायोग्य केले आहे.",
      "ऑफलाइन वॉलेट सुविधेमुळे ग्रामीण भागात इंटरनेटशिवाय छोटे व्यवहार शक्य झाले आहेत.",
      "पूर्व परीक्षा टीप: CBDC हे कायदेशीर चलन असून RBI च्या ताळेबंदावर दायित्व म्हणून नोंदवले जाते.",
    ],
  },
  {
    id: "ca-2",
    date: "2 Dec 2026",
    tag: "UPSC / SSC / RRB",
    subject: "Science & Tech",
    titleHi: "ISRO Gaganyaan Crew Module Recovery Trials Safal",
    titleEn: "ISRO Completes Gaganyaan Crew Module Recovery Trials",
    titleMr: "ISRO च्या गगनयान क्रू मॉड्यूल रिकव्हरी चाचण्या यशस्वी",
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
    pointsMr: [
      "भारतीय नौदलासोबत समुद्रात क्रू मॉड्यूल रिकव्हरीचा सराव यशस्वीरित्या पूर्ण झाला.",
      "या मोहिमेचे उद्दिष्ट 3 अंतराळवीरांना 400 किमी लो अर्थ ऑर्बिट (LEO) मध्ये पाठवणे आहे.",
      "प्रक्षेपण वाहन: ह्यूमन-रेटेड LVM3 (HLVM3) चा वापर केला जाईल.",
    ],
  },
  {
    id: "ca-3",
    date: "1 Dec 2026",
    tag: "MPSC / Police Bharti",
    subject: "Polity",
    titleHi: "One Nation, One Subscription (ONOS) Yojana — Research Access",
    titleEn: "One Nation, One Subscription (ONOS) Scheme for Research Access",
    titleMr: "वन नेशन, वन सबस्क्रिप्शन (ONOS) योजना — संशोधन सुविधा",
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
    pointsMr: [
      "सर्व सरकारी विद्यापीठे आणि महाविद्यालयांना आंतरराष्ट्रीय संशोधन जर्नल्सचा मोफत प्रवेश.",
      "INFLIBNET (UGC चे स्वायत्त केंद्र) याचे केंद्रीय समन्वय करते.",
      "उच्च शिक्षण आणि संशोधनाची गुणवत्ता वाढवण्यासाठी ₹6,000 कोटींचा निधी.",
    ],
  },
];

export interface LeaderboardEntry {
  rank: number;
  name: string;
  exam: string;
  streakDays: number;
  avgScorePct: number;
  testsCompleted: number;
}

export const TOP_STUDENTS_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Pratik Deshmukh", exam: "MPSC Rajyaseva", streakDays: 24, avgScorePct: 91, testsCompleted: 38 },
  { rank: 2, name: "Ananya Verma", exam: "UPSC Prelims", streakDays: 19, avgScorePct: 88, testsCompleted: 31 },
  { rank: 3, name: "Rohit Kulkarni", exam: "Police Bharti", streakDays: 16, avgScorePct: 86, testsCompleted: 29 },
  { rank: 4, name: "Snehal Patil", exam: "SSC CGL", streakDays: 12, avgScorePct: 84, testsCompleted: 22 },
];

export function calculateStudyStreak(isoDates: string[]): {
  currentStreak: number;
  activeToday: boolean;
  last7Days: boolean[];
} {
  const dayKeys = new Set(isoDates.map((d) => new Date(d).toISOString().slice(0, 10)));
  const today = new Date();
  const keyForOffset = (daysAgo: number) => {
    const dt = new Date(today);
    dt.setUTCDate(dt.getUTCDate() - daysAgo);
    return dt.toISOString().slice(0, 10);
  };

  const activeToday = dayKeys.has(keyForOffset(0));
  let currentStreak = 0;
  let offset = activeToday ? 0 : 1;
  while (dayKeys.has(keyForOffset(offset))) {
    currentStreak += 1;
    offset += 1;
  }

  const last7Days = Array.from({ length: 7 }, (_, i) => dayKeys.has(keyForOffset(6 - i)));
  return { currentStreak, activeToday, last7Days };
}