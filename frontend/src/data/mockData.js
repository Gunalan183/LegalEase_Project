const KEYS = {
  appointments: 'le_appointments',
  cases: 'le_cases',
  documents: 'le_documents',
  articles: 'le_articles',
  notifications: 'le_notifications',
  lawyerProfiles: 'le_lawyer_profiles'
};

export const SPECIALIZATIONS = [
  'Criminal Law',
  'Family Law',
  'Property Law',
  'Consumer Protection',
  'Cybercrime',
  'Employment Law',
  'Constitutional Law',
  'Business Law',
  'Tax Law',
  'Immigration Law'
];

export const TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM'
];

export const LAWYERS = [
  {
    id: 'l1',
    name: 'Adv. Priya Sharma',
    email: 'priya.sharma@legalease.dev',
    phone: '9876543210',
    specialization: ['Family Law', 'Property Law'],
    experience: 12,
    city: 'Chennai',
    state: 'Tamil Nadu',
    consultationFee: 1500,
    consultationModes: ['In-Person', 'Video Call'],
    rating: 4.8,
    reviews: 64,
    totalCases: 210,
    languages: ['English', 'Tamil', 'Hindi'],
    about: 'Family and property law specialist with a focus on mediation-first settlements and clear client communication.',
    barCouncilNumber: 'TN/2012/45821',
    verificationStatus: 'verified',
    availabilityDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    education: [{ degree: 'LL.B.', institution: 'University of Madras', year: 2012 }]
  },
  {
    id: 'l2',
    name: 'Adv. Rohan Mehta',
    email: 'rohan.mehta@legalease.dev',
    phone: '9876501234',
    specialization: ['Criminal Law', 'Cybercrime'],
    experience: 9,
    city: 'Bengaluru',
    state: 'Karnataka',
    consultationFee: 2000,
    consultationModes: ['In-Person', 'Phone Call', 'Video Call'],
    rating: 4.6,
    reviews: 41,
    totalCases: 156,
    languages: ['English', 'Kannada', 'Hindi'],
    about: 'Criminal defense lawyer with experience in cybercrime, bail applications, and trial advocacy.',
    barCouncilNumber: 'KA/2015/22910',
    verificationStatus: 'verified',
    availabilityDays: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
    education: [{ degree: 'LL.M. Criminal Law', institution: 'NLSIU Bengaluru', year: 2016 }]
  },
  {
    id: 'l3',
    name: 'Adv. Ananya Iyer',
    email: 'ananya.iyer@legalease.dev',
    phone: '9840011223',
    specialization: ['Business Law', 'Tax Law'],
    experience: 15,
    city: 'Hyderabad',
    state: 'Telangana',
    consultationFee: 2500,
    consultationModes: ['Video Call', 'In-Person'],
    rating: 4.9,
    reviews: 88,
    totalCases: 302,
    languages: ['English', 'Telugu'],
    about: 'Advises startups and SMEs on contracts, compliance, GST disputes, and shareholder agreements.',
    barCouncilNumber: 'TS/2009/11002',
    verificationStatus: 'verified',
    availabilityDays: ['Tuesday', 'Thursday', 'Friday'],
    education: [{ degree: 'LL.B.', institution: 'NALSAR', year: 2009 }]
  },
  {
    id: 'l4',
    name: 'Adv. Vikram Singh',
    email: 'vikram.singh@legalease.dev',
    phone: '9811122233',
    specialization: ['Employment Law', 'Constitutional Law'],
    experience: 7,
    city: 'Delhi',
    state: 'Delhi',
    consultationFee: 1800,
    consultationModes: ['Phone Call', 'Video Call'],
    rating: 4.4,
    reviews: 29,
    totalCases: 97,
    languages: ['English', 'Hindi'],
    about: 'Handles workplace disputes, wrongful termination, and public interest matters.',
    barCouncilNumber: 'DL/2018/77331',
    verificationStatus: 'pending',
    availabilityDays: ['Monday', 'Tuesday', 'Thursday'],
    education: [{ degree: 'LL.B.', institution: 'Delhi University', year: 2018 }]
  }
];

const SEED_ARTICLES = [
  {
    id: 'a1',
    title: 'How to File an FIR in India',
    category: 'Criminal Law',
    excerpt: 'A practical walkthrough of when an FIR is required, how to file one, and what to do if the police refuse.',
    content:
      'An FIR (First Information Report) is the first step in a cognizable criminal case. Visit the police station that has jurisdiction, provide a written complaint with dates, names, and evidence, and request a free copy of the FIR. If the station refuses, you may send the complaint to the Superintendent of Police or approach a Magistrate under Section 156(3) CrPC / BNSS equivalent provisions. Keep copies of everything you submit.',
    author: 'LegalEase Editorial',
    publishedAt: '2026-11-02',
    readTime: '6 min'
  },
  {
    id: 'a2',
    title: 'Tenant Rights During Eviction',
    category: 'Property Law',
    excerpt: 'Landlords cannot evict tenants overnight. Learn the notice, court, and deposit rules that protect you.',
    content:
      'Most states require written notice and a court order before eviction. Illegal lockouts, cutting electricity, or throwing belongings out are not lawful remedies. Tenants should document rent receipts, respond to notices in writing, and seek interim protection from the rent controller or civil court. Security deposits must usually be returned after lawful deductions.',
    author: 'Adv. Priya Sharma',
    publishedAt: '2026-10-18',
    readTime: '5 min'
  },
  {
    id: 'a3',
    title: 'What to Expect in a Family Court Mediation',
    category: 'Family Law',
    excerpt: 'Mediation is often mandatory in family disputes. Here is how to prepare and what outcomes are typical.',
    content:
      'Family courts frequently refer matters to mediation for custody, maintenance, and divorce by mutual consent. Come with documents, a realistic settlement range, and a child-focused plan. Agreements reached in mediation can be recorded as consent terms. If mediation fails, the case returns to trial without the mediator’s notes being used against you.',
    author: 'Adv. Priya Sharma',
    publishedAt: '2026-09-12',
    readTime: '7 min'
  },
  {
    id: 'a4',
    title: 'Startup Founder Checklist: Contracts You Actually Need',
    category: 'Business Law',
    excerpt: 'Skip the template pile. These five agreements cover most early-stage legal risk.',
    content:
      'Founders should prioritize: founder/shareholder agreement, employment/contractor agreements with IP assignment, a privacy policy, customer terms, and vendor NDAs where trade secrets are shared. GST, labour, and company filings sit alongside these contracts. A short legal review before the first funding round is cheaper than fixing cap-table mistakes later.',
    author: 'Adv. Ananya Iyer',
    publishedAt: '2026-08-21',
    readTime: '8 min'
  }
];

const SEED_APPOINTMENTS = [
  {
    id: 'ap1',
    lawyerId: 'l1',
    lawyerName: 'Adv. Priya Sharma',
    clientName: 'Demo Client',
    clientEmail: 'demo.client@legalease.dev',
    date: '2026-12-14',
    timeSlot: '10:00 AM',
    mode: 'Video Call',
    reason: 'Property partition discussion',
    status: 'approved'
  },
  {
    id: 'ap2',
    lawyerId: 'l2',
    lawyerName: 'Adv. Rohan Mehta',
    clientName: 'Demo Client',
    clientEmail: 'demo.client@legalease.dev',
    date: '2026-12-18',
    timeSlot: '03:00 PM',
    mode: 'In-Person',
    reason: 'Bail consultation',
    status: 'pending'
  }
];

const SEED_CASES = [
  {
    id: 'c1',
    caseId: 'LE-2026-1042',
    title: 'Residential property title dispute',
    description: 'Contesting an unregistered sale claim over ancestral property in Chennai.',
    clientEmail: 'demo.client@legalease.dev',
    clientName: 'Demo Client',
    lawyerId: 'l1',
    lawyerName: 'Adv. Priya Sharma',
    status: 'in_progress',
    filingDate: '2026-09-04',
    nextHearingDate: '2026-12-20',
    court: 'City Civil Court, Chennai',
    timeline: [
      { date: '2026-09-04', title: 'Case registered', note: 'Vakalatnama filed.' },
      { date: '2026-10-11', title: 'Written statement', note: 'Counter filed by opposite party.' },
      { date: '2026-11-22', title: 'Interim application', note: 'Stay on alleged sale deed argued.' }
    ]
  },
  {
    id: 'c2',
    caseId: 'LE-2026-0881',
    title: 'Consumer complaint — delayed possession',
    description: 'Builder delayed flat handover by 18 months. Seeking compensation.',
    clientEmail: 'demo.client@legalease.dev',
    clientName: 'Demo Client',
    lawyerId: 'l3',
    lawyerName: 'Adv. Ananya Iyer',
    status: 'registered',
    filingDate: '2026-11-16',
    nextHearingDate: '2027-01-08',
    court: 'State Consumer Commission',
    timeline: [
      { date: '2026-11-16', title: 'Complaint filed', note: 'Notice issued to builder.' }
    ]
  }
];

const SEED_DOCUMENTS = [
  {
    id: 'd1',
    name: 'Sale Deed Copy.pdf',
    type: 'PDF',
    size: '1.2 MB',
    caseId: 'LE-2026-1042',
    uploadedBy: 'Demo Client',
    uploadedAt: '2026-09-05',
    ownerEmail: 'demo.client@legalease.dev'
  },
  {
    id: 'd2',
    name: 'Court Notice.pdf',
    type: 'PDF',
    size: '420 KB',
    caseId: 'LE-2026-1042',
    uploadedBy: 'Adv. Priya Sharma',
    uploadedAt: '2026-10-12',
    ownerEmail: 'demo.client@legalease.dev'
  }
];

const SEED_NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Appointment approved',
    message: 'Adv. Priya Sharma approved your 14 Dec consultation.',
    read: false,
    createdAt: '2026-12-09T10:00:00.000Z'
  },
  {
    id: 'n2',
    title: 'Hearing reminder',
    message: 'Case LE-2026-1042 is listed on 20 Dec 2026.',
    read: false,
    createdAt: '2026-12-08T08:00:00.000Z'
  }
];

function load(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to seed
  }
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

export const getLawyers = (includePending = false) =>
  includePending ? LAWYERS : LAWYERS.filter((l) => l.verificationStatus === 'verified');

export const getLawyerById = (id) => LAWYERS.find((l) => l.id === id);

export const getArticles = () => load(KEYS.articles, SEED_ARTICLES);
export const saveArticles = (items) => save(KEYS.articles, items);
export const getArticleById = (id) => getArticles().find((a) => a.id === id);

export const getAppointments = () => load(KEYS.appointments, SEED_APPOINTMENTS);
export const saveAppointments = (items) => save(KEYS.appointments, items);

export const getCases = () => load(KEYS.cases, SEED_CASES);
export const saveCases = (items) => save(KEYS.cases, items);

export const getDocuments = () => load(KEYS.documents, SEED_DOCUMENTS);
export const saveDocuments = (items) => save(KEYS.documents, items);

export const getNotifications = () => load(KEYS.notifications, SEED_NOTIFICATIONS);
export const saveNotifications = (items) => save(KEYS.notifications, items);

export const filterByUser = (items, user, clientKey = 'clientEmail', lawyerKey = 'lawyerEmail') => {
  if (!user) return [];
  if (user.role === 'admin') return items;
  if (user.role === 'lawyer') {
    return items.filter(
      (item) => item[lawyerKey] === user.email || item.lawyerName?.includes(user.fullName?.split(' ').pop() || '')
    );
  }
  const own = items.filter((item) => item[clientKey] === user.email);
  if (own.length > 0) return own;
  return items.filter((item) => item[clientKey] === 'demo.client@legalease.dev');
};

export const statusLabel = (status) =>
  ({
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
    completed: 'Completed',
    registered: 'Registered',
    in_progress: 'In Progress',
    resolved: 'Resolved',
    closed: 'Closed',
    active: 'Active',
    dismissed: 'Dismissed',
    verified: 'Verified'
  }[status] || status);

export const statusClass = (status) =>
  ({
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-700',
    completed: 'bg-blue-100 text-blue-800',
    registered: 'bg-navy-100 text-navy-800',
    in_progress: 'bg-gold-100 text-gold-800',
    resolved: 'bg-green-100 text-green-800',
    closed: 'bg-gray-100 text-gray-700',
    active: 'bg-blue-100 text-blue-800',
    dismissed: 'bg-red-100 text-red-800',
    verified: 'bg-green-100 text-green-800'
  }[status] || 'bg-gray-100 text-gray-700');
