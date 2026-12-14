// Dummy data for the UNISTRIX demo. Nothing here is real.

export const engineer = {
  name: 'Er. Karthik Raman',
  firm: 'Raman Constructions',
  initials: 'KR',
  plan: 'Monthly · 10 sites',
};

export const today = '13 Dec 2026';

export const sites = [
  {
    id: 'S-101',
    name: 'Lakshmi Residence',
    type: 'G+1 Independent House',
    location: 'Saravanampatti, Coimbatore',
    owner: 'Mr. Senthil Kumar',
    supervisor: 'Murugan P',
    start: '04 Jun 2026',
    end: '20 Mar 2027',
    budget: 4200000,
    spent: 2730000,
    progress: 62,
    stage: 'Brickwork – First Floor',
    status: 'On Track',
    workersToday: 14,
    color: '#0d9488',
  },
  {
    id: 'S-102',
    name: 'Green Villa',
    type: 'Duplex Villa',
    location: 'Vadavalli, Coimbatore',
    owner: 'Dr. Priya Natarajan',
    supervisor: 'Selvam R',
    start: '18 Aug 2026',
    end: '30 Jun 2027',
    budget: 6800000,
    spent: 3060000,
    progress: 38,
    stage: 'First Floor Slab',
    status: 'On Track',
    workersToday: 19,
    color: '#2563eb',
  },
  {
    id: 'S-103',
    name: 'Sri Sai Apartments',
    type: 'G+3 Apartment (8 units)',
    location: 'Peelamedu, Coimbatore',
    owner: 'Sai Builders & Co.',
    supervisor: 'Rajesh K',
    start: '02 Mar 2026',
    end: '15 Feb 2027',
    budget: 18500000,
    spent: 16280000,
    progress: 71,
    stage: 'Plastering & Electrical',
    status: 'Over Budget',
    workersToday: 26,
    color: '#dc2626',
  },
  {
    id: 'S-104',
    name: 'Anand Nilayam',
    type: 'Ground Floor House',
    location: 'Kovaipudur, Coimbatore',
    owner: 'Mr. Anand Babu',
    supervisor: 'Murugan P',
    start: '10 Oct 2026',
    end: '28 Apr 2027',
    budget: 2600000,
    spent: 520000,
    progress: 18,
    stage: 'Foundation & Plinth Beam',
    status: 'Delayed',
    workersToday: 8,
    color: '#d97706',
  },
  {
    id: 'S-105',
    name: 'Meenakshi Homes',
    type: 'G+2 Rental Units',
    location: 'Ganapathy, Coimbatore',
    owner: 'Mrs. Meenakshi S',
    supervisor: 'Selvam R',
    start: '15 Jan 2026',
    end: '20 Dec 2026',
    budget: 7400000,
    spent: 7050000,
    progress: 94,
    stage: 'Painting & Finishing',
    status: 'On Track',
    workersToday: 11,
    color: '#7c3aed',
  },
];

export const supervisors = [
  { name: 'Murugan P', phone: '98430 11223', sites: ['S-101', 'S-104'] },
  { name: 'Selvam R', phone: '94421 55678', sites: ['S-102', 'S-105'] },
  { name: 'Rajesh K', phone: '90031 88990', sites: ['S-103'] },
];

export const workers = [
  { id: 'W-001', name: 'Ramesh Kumar', category: 'Mason', site: 'S-101', wageType: 'Daily', rate: 1100, phone: '98940 12001', daysThisMonth: 11, advance: 2000, paid: 8900, pending: 1200 },
  { id: 'W-002', name: 'Saravanan M', category: 'Mason', site: 'S-103', wageType: 'Daily', rate: 1150, phone: '98940 12002', daysThisMonth: 12, advance: 0, paid: 11500, pending: 2300 },
  { id: 'W-003', name: 'Lakshmi Devi', category: 'Helper', site: 'S-101', wageType: 'Daily', rate: 650, phone: '98940 12003', daysThisMonth: 10.5, advance: 500, paid: 5200, pending: 1125 },
  { id: 'W-004', name: 'Kannan V', category: 'Carpenter', site: 'S-102', wageType: 'Daily', rate: 1200, phone: '98940 12004', daysThisMonth: 9, advance: 3000, paid: 6000, pending: 1800 },
  { id: 'W-005', name: 'Arjun S', category: 'Bar Bender', site: 'S-102', wageType: 'Daily', rate: 1050, phone: '98940 12005', daysThisMonth: 12, advance: 1000, paid: 10000, pending: 1600 },
  { id: 'W-006', name: 'Muthu Pandi', category: 'Electrician', site: 'S-103', wageType: 'Contract', rate: 85000, phone: '98940 12006', daysThisMonth: 8, advance: 15000, paid: 30000, pending: 40000 },
  { id: 'W-007', name: 'Velu R', category: 'Plumber', site: 'S-105', wageType: 'Daily', rate: 1000, phone: '98940 12007', daysThisMonth: 11, advance: 0, paid: 9000, pending: 2000 },
  { id: 'W-008', name: 'Selvi K', category: 'Helper', site: 'S-103', wageType: 'Daily', rate: 650, phone: '98940 12008', daysThisMonth: 12, advance: 0, paid: 6500, pending: 1300 },
  { id: 'W-009', name: 'Prakash D', category: 'Painter', site: 'S-105', wageType: 'Daily', rate: 950, phone: '98940 12009', daysThisMonth: 10, advance: 500, paid: 8000, pending: 1000 },
  { id: 'W-010', name: 'Ganesh T', category: 'Mason', site: 'S-104', wageType: 'Daily', rate: 1100, phone: '98940 12010', daysThisMonth: 7, advance: 0, paid: 5500, pending: 2200 },
  { id: 'W-011', name: 'Bala Murugan', category: 'Helper', site: 'S-102', wageType: 'Daily', rate: 650, phone: '98940 12011', daysThisMonth: 11.5, advance: 0, paid: 6500, pending: 975 },
  { id: 'W-012', name: 'Dinesh Raj', category: 'Site Engineer', site: 'S-103', wageType: 'Monthly', rate: 28000, phone: '98940 12012', daysThisMonth: 12, advance: 0, paid: 0, pending: 28000 },
  { id: 'W-013', name: 'Senthil Murugan', category: 'Mason', site: 'S-101', wageType: 'Daily', rate: 1100, phone: '98940 12013', daysThisMonth: 12, advance: 0, paid: 11000, pending: 2200 },
  { id: 'W-014', name: 'Kavitha R', category: 'Helper', site: 'S-104', wageType: 'Daily', rate: 650, phone: '98940 12014', daysThisMonth: 9, advance: 1000, paid: 3900, pending: 950 },
  { id: 'W-015', name: 'Manikandan S', category: 'Bar Bender', site: 'S-101', wageType: 'Daily', rate: 1050, phone: '98940 12015', daysThisMonth: 11, advance: 0, paid: 9450, pending: 2100 },
  { id: 'W-016', name: 'Pandiyan M', category: 'Helper', site: 'S-104', wageType: 'Daily', rate: 650, phone: '98940 12016', daysThisMonth: 8, advance: 0, paid: 3900, pending: 1300 },
];

export const attendanceToday = [
  { workerId: 'W-001', status: 'Present', inTime: '08:02', outTime: '—', ot: 0, via: 'QR' },
  { workerId: 'W-003', status: 'Present', inTime: '08:10', outTime: '—', ot: 0, via: 'QR' },
  { workerId: 'W-002', status: 'Present', inTime: '07:55', outTime: '—', ot: 2, via: 'QR' },
  { workerId: 'W-004', status: 'Half Day', inTime: '13:30', outTime: '—', ot: 0, via: 'Supervisor' },
  { workerId: 'W-005', status: 'Present', inTime: '08:05', outTime: '—', ot: 0, via: 'QR' },
  { workerId: 'W-006', status: 'Present', inTime: '09:15', outTime: '—', ot: 0, via: 'Supervisor' },
  { workerId: 'W-007', status: 'Absent', inTime: '—', outTime: '—', ot: 0, via: '—' },
  { workerId: 'W-008', status: 'Present', inTime: '08:00', outTime: '—', ot: 1, via: 'QR' },
  { workerId: 'W-009', status: 'Present', inTime: '08:20', outTime: '—', ot: 0, via: 'QR' },
  { workerId: 'W-010', status: 'Absent', inTime: '—', outTime: '—', ot: 0, via: '—' },
  { workerId: 'W-011', status: 'Present', inTime: '08:12', outTime: '—', ot: 0, via: 'QR' },
  { workerId: 'W-012', status: 'Present', inTime: '09:00', outTime: '—', ot: 0, via: 'Supervisor' },
  { workerId: 'W-013', status: 'Present', inTime: '07:58', outTime: '—', ot: 1, via: 'QR' },
  { workerId: 'W-014', status: 'Present', inTime: '08:15', outTime: '—', ot: 0, via: 'QR' },
  { workerId: 'W-015', status: 'Half Day', inTime: '08:30', outTime: '—', ot: 0, via: 'Supervisor' },
  { workerId: 'W-016', status: 'Present', inTime: '08:22', outTime: '—', ot: 0, via: 'QR' },
];

// Last 7 days attendance headcount across all sites
export const weeklyAttendance = [
  { day: 'Mon', present: 74, half: 5, absent: 9 },
  { day: 'Tue', present: 78, half: 3, absent: 7 },
  { day: 'Wed', present: 71, half: 6, absent: 11 },
  { day: 'Thu', present: 80, half: 2, absent: 6 },
  { day: 'Fri', present: 76, half: 4, absent: 8 },
  { day: 'Sat', present: 69, half: 7, absent: 12 },
  { day: 'Sun', present: 78, half: 3, absent: 7 },
];

export const expenses = [
  { id: 'EX-2291', date: '13 Dec 2026', site: 'S-103', category: 'Material', item: 'Cement – UltraTech PPC (120 bags)', supplier: 'Sri Balaji Traders', amount: 49200, mode: 'UPI', status: 'Pending', by: 'Rajesh K' },
  { id: 'EX-2290', date: '12 Dec 2026', site: 'S-101', category: 'Material', item: 'Red bricks (8,000 nos)', supplier: 'Kumaran Brick Works', amount: 72000, mode: 'Bank Transfer', status: 'Approved', by: 'Murugan P' },
  { id: 'EX-2289', date: '12 Dec 2026', site: 'S-102', category: 'Material', item: 'TMT Steel Fe550 – 12mm (2.4 T)', supplier: 'Coimbatore Steel House', amount: 158400, mode: 'Bank Transfer', status: 'Approved', by: 'Selvam R' },
  { id: 'EX-2288', date: '11 Dec 2026', site: 'S-105', category: 'Material', item: 'Asian Paints Apex (60 L)', supplier: 'Colour World', amount: 31800, mode: 'UPI', status: 'Approved', by: 'Selvam R' },
  { id: 'EX-2287', date: '11 Dec 2026', site: 'S-104', category: 'Equipment', item: 'JCB rental – 6 hours', supplier: 'Vinayaga Earth Movers', amount: 7800, mode: 'Cash', status: 'Approved', by: 'Murugan P' },
  { id: 'EX-2286', date: '10 Dec 2026', site: 'S-103', category: 'Labour', item: 'Electrical contract – 2nd installment', supplier: 'Muthu Pandi', amount: 15000, mode: 'Cash', status: 'Pending', by: 'Rajesh K' },
  { id: 'EX-2285', date: '10 Dec 2026', site: 'S-102', category: 'Transport', item: 'M-sand delivery – 3 loads', supplier: 'Senthil Transports', amount: 9600, mode: 'UPI', status: 'Approved', by: 'Selvam R' },
  { id: 'EX-2284', date: '09 Dec 2026', site: 'S-101', category: 'Misc', item: 'Site water tanker (2 loads)', supplier: 'Local Supplier', amount: 1600, mode: 'Cash', status: 'Approved', by: 'Murugan P' },
  { id: 'EX-2283', date: '09 Dec 2026', site: 'S-103', category: 'Material', item: 'PVC conduits & wiring (Finolex)', supplier: 'Sakthi Electricals', amount: 64300, mode: 'Bank Transfer', status: 'Rejected', by: 'Rajesh K' },
  { id: 'EX-2282', date: '08 Dec 2026', site: 'S-104', category: 'Material', item: 'Cement – Dalmia OPC 53 (40 bags)', supplier: 'Sri Balaji Traders', amount: 16000, mode: 'UPI', status: 'Pending', by: 'Murugan P' },
  { id: 'EX-2281', date: '08 Dec 2026', site: 'S-101', category: 'Material', item: 'M-sand (2 units) & 20mm jelly (2 units)', supplier: 'Senthil Transports', amount: 18400, mode: 'UPI', status: 'Approved', by: 'Murugan P' },
];

export const budgetCategories = {
  'S-103': [
    { name: 'Foundation & Structure', estimate: 6200000, actual: 6540000 },
    { name: 'Masonry', estimate: 2400000, actual: 2610000 },
    { name: 'Labour', estimate: 3800000, actual: 3920000 },
    { name: 'Electrical', estimate: 1500000, actual: 1180000 },
    { name: 'Plumbing', estimate: 1200000, actual: 860000 },
    { name: 'Finishing', estimate: 2600000, actual: 820000 },
    { name: 'Contingency', estimate: 800000, actual: 350000 },
  ],
  'S-101': [
    { name: 'Foundation & Structure', estimate: 1500000, actual: 1420000 },
    { name: 'Masonry', estimate: 620000, actual: 510000 },
    { name: 'Labour', estimate: 900000, actual: 610000 },
    { name: 'Electrical', estimate: 320000, actual: 60000 },
    { name: 'Plumbing', estimate: 280000, actual: 40000 },
    { name: 'Finishing', estimate: 480000, actual: 0 },
    { name: 'Contingency', estimate: 100000, actual: 90000 },
  ],
};

export const approvals = [
  { id: 'AP-118', type: 'Expense Edit', site: 'S-103', by: 'Rajesh K', time: '10:42 AM', detail: 'Cement bill changed from ₹46,800 to ₹49,200 (rate revision ₹390 → ₹410/bag)', amount: 49200 },
  { id: 'AP-117', type: 'Wage Advance', site: 'S-102', by: 'Selvam R', time: '09:15 AM', detail: 'Advance of ₹3,000 to Kannan V (Carpenter) – family function', amount: 3000 },
  { id: 'AP-116', type: 'Attendance Correction', site: 'S-101', by: 'Murugan P', time: 'Yesterday', detail: 'Ganesh T marked Present instead of Absent for 11 Dec', amount: null },
  { id: 'AP-115', type: 'Delete Record', site: 'S-103', by: 'Rajesh K', time: 'Yesterday', detail: 'Delete duplicate purchase entry EX-2279 (sand, ₹12,400)', amount: 12400 },
];

export const auditTrail = [
  { time: '13 Dec, 10:42', user: 'Rajesh K', action: 'Edited expense EX-2291', note: 'Amount ₹46,800 → ₹49,200' },
  { time: '13 Dec, 09:58', user: 'Er. Karthik Raman', action: 'Approved expense EX-2290', note: 'Red bricks – ₹72,000' },
  { time: '13 Dec, 08:30', user: 'Murugan P', action: 'Submitted daily diary', note: 'Lakshmi Residence – 14 workers' },
  { time: '12 Dec, 18:20', user: 'Er. Karthik Raman', action: 'Rejected expense EX-2283', note: 'Invoice missing – re-upload requested' },
  { time: '12 Dec, 17:05', user: 'Selvam R', action: 'Paid wages', note: '11 workers · ₹48,350 · Green Villa' },
];

export const recentActivity = [
  { icon: 'camera', text: 'Murugan P uploaded 6 site photos', site: 'Lakshmi Residence', time: '25 min ago' },
  { icon: 'receipt', text: 'New purchase: Cement 120 bags – ₹49,200', site: 'Sri Sai Apartments', time: '1 hr ago' },
  { icon: 'check', text: 'Milestone completed: First floor lintel', site: 'Lakshmi Residence', time: '3 hrs ago' },
  { icon: 'alert', text: 'Delay reported: rain stopped plinth work', site: 'Anand Nilayam', time: 'Yesterday' },
  { icon: 'wallet', text: 'Weekly wages paid – ₹48,350', site: 'Green Villa', time: 'Yesterday' },
];

export const milestones = {
  'S-101': [
    { name: 'Site clearing & marking', date: '10 Jun 2026', status: 'done' },
    { name: 'Foundation & footing', date: '15 Jul 2026', status: 'done' },
    { name: 'Ground floor slab', date: '05 Sep 2026', status: 'done' },
    { name: 'First floor lintel', date: '12 Dec 2026', status: 'done' },
    { name: 'First floor roof slab', date: '10 Jan 2027', status: 'current' },
    { name: 'Plastering & electrical', date: '20 Feb 2027', status: 'upcoming' },
    { name: 'Flooring & painting', date: '15 Mar 2027', status: 'upcoming' },
  ],
  'S-104': [
    { name: 'Site clearing & marking', date: '14 Oct 2026', status: 'done' },
    { name: 'Excavation', date: '28 Oct 2026', status: 'done' },
    { name: 'Footing & column starters', date: '22 Nov 2026', status: 'done' },
    { name: 'Plinth beam', date: '18 Dec 2026', status: 'current' },
    { name: 'Ground floor walls', date: '25 Jan 2027', status: 'upcoming' },
    { name: 'Roof slab', date: '05 Mar 2027', status: 'upcoming' },
    { name: 'Finishing & handover', date: '28 Apr 2027', status: 'upcoming' },
  ],
};

export const diary = [
  { date: '13 Dec 2026', site: 'S-104', work: 'Plinth beam shuttering on north side. Steel tied for 3 beams.', labour: '2 masons, 4 helpers, 2 bar benders', materials: 'Steel 240 kg · Binding wire 6 kg', delay: 'Rain in the morning – 2 hrs lost', next: 'Finish shuttering; plan concreting for 16 Dec.' },
  { date: '13 Dec 2026', site: 'S-101', work: 'First floor brickwork on east and north walls (approx. 2,200 bricks laid).', labour: '4 masons, 8 helpers, 2 bar benders', materials: 'Bricks 2,200 · Cement 18 bags · M-sand 1 unit', delay: 'None', next: 'Continue south wall; start lintel shuttering on west side.' },
  { date: '12 Dec 2026', site: 'S-101', work: 'First floor lintel concreting completed. Curing started.', labour: '3 masons, 9 helpers, 1 carpenter', materials: 'Cement 32 bags · 20mm jelly 2 units · Steel 180 kg', delay: 'Concrete mixer breakdown – 1 hr', next: 'Brickwork on east wall.' },
];

// ---------- Roles ----------

export const roles = {
  Engineer: {
    user: { name: 'Er. Karthik Raman', sub: 'Raman Constructions' },
    siteIds: null, // null = every site
  },
  Supervisor: {
    user: { name: 'Murugan P', sub: 'Site Supervisor' },
    siteIds: ['S-101', 'S-104'],
    permissions: ['Attendance', 'Wages', 'Purchases & expenses', 'Daily diary', 'Site photos'],
  },
  'House Owner': {
    user: { name: 'Mr. Senthil Kumar', sub: 'Owner · Lakshmi Residence' },
    siteIds: ['S-101'],
  },
};

// Requests the supervisor has sent to the engineer
export const supervisorRequests = [
  { id: 'AP-116', type: 'Attendance Correction', site: 'S-101', detail: 'Ganesh T marked Present instead of Absent for 11 Dec', time: 'Yesterday', status: 'Pending' },
  { id: 'AP-109', type: 'Wage Advance', site: 'S-101', detail: 'Advance of ₹2,000 to Ramesh Kumar', time: '09 Dec', status: 'Approved' },
  { id: 'AP-104', type: 'Expense Edit', site: 'S-104', detail: 'JCB rental hours changed from 5 to 6', time: '07 Dec', status: 'Approved' },
  { id: 'AP-098', type: 'Delete Record', site: 'S-101', detail: 'Delete duplicate brick entry (₹36,000)', time: '03 Dec', status: 'Rejected' },
];

// ---------- House owner portal (Lakshmi Residence) ----------

export const ownerContract = {
  value: 4200000,
  payments: [
    { stage: 'Agreement & advance', amount: 420000, date: '04 Jun 2026', status: 'Paid' },
    { stage: 'Foundation complete', amount: 630000, date: '20 Jul 2026', status: 'Paid' },
    { stage: 'Ground floor slab', amount: 840000, date: '10 Sep 2026', status: 'Paid' },
    { stage: 'First floor lintel', amount: 630000, date: '15 Dec 2026', status: 'Due' },
    { stage: 'First floor roof slab', amount: 630000, date: 'Jan 2027', status: 'Upcoming' },
    { stage: 'Plastering & electrical', amount: 630000, date: 'Feb 2027', status: 'Upcoming' },
    { stage: 'Handover', amount: 420000, date: 'Mar 2027', status: 'Upcoming' },
  ],
};

export const ownerUpdates = [
  { date: '13 Dec 2026', title: 'First floor brickwork in progress', text: 'East and north walls are coming up on the first floor. About 2,200 bricks were laid today.', photos: 6 },
  { date: '12 Dec 2026', title: 'First floor lintel concreted', text: 'Lintel concrete is poured over all first floor doors and windows. Curing for 7 days.', photos: 4, milestone: true },
  { date: '05 Dec 2026', title: 'Staircase to terrace started', text: 'Shuttering for the staircase is done and steel is being tied.', photos: 3 },
  { date: '28 Nov 2026', title: 'Ground floor electrical conduits', text: 'Concealed conduits for ground floor wiring are laid before plastering.', photos: 5 },
];

export const ownerPhotos = [
  { caption: 'First floor east wall', date: '13 Dec', tone: ['#c2410c', '#fb923c'] },
  { caption: 'Brick stacking', date: '13 Dec', tone: ['#9a3412', '#f97316'] },
  { caption: 'Lintel concreting', date: '12 Dec', tone: ['#475569', '#94a3b8'] },
  { caption: 'Curing in progress', date: '12 Dec', tone: ['#0e7490', '#67e8f9'] },
  { caption: 'Staircase shuttering', date: '05 Dec', tone: ['#78350f', '#d97706'] },
  { caption: 'Steel tying – staircase', date: '05 Dec', tone: ['#334155', '#64748b'] },
  { caption: 'Electrical conduits', date: '28 Nov', tone: ['#1e3a8a', '#60a5fa'] },
  { caption: 'Front elevation', date: '25 Nov', tone: ['#065f46', '#34d399'] },
];

export const ownerDocuments = [
  { name: 'Monthly progress report – November 2026', type: 'Report', size: '1.2 MB', date: '01 Dec 2026' },
  { name: 'Approved expense summary – Q3', type: 'Report', size: '640 KB', date: '05 Oct 2026' },
  { name: 'Ground floor plan (Rev C)', type: 'Drawing', size: '2.8 MB', date: '18 Jul 2026' },
  { name: 'First floor plan (Rev B)', type: 'Drawing', size: '2.6 MB', date: '02 Sep 2026' },
  { name: 'Front elevation – 3D view', type: 'Drawing', size: '4.1 MB', date: '10 Jun 2026' },
  { name: 'Construction agreement', type: 'Contract', size: '890 KB', date: '04 Jun 2026' },
];

export const inScope = (siteIds, siteId) => !siteIds || siteIds.includes(siteId);

export const formatINR = (n) =>
  '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

export const formatLakh = (n) => {
  if (n >= 10000000) return '₹' + (n / 10000000).toFixed(2) + ' Cr';
  if (n >= 100000) return '₹' + (n / 100000).toFixed(1) + ' L';
  return formatINR(n);
};

export const siteName = (id) => sites.find((s) => s.id === id)?.name ?? id;
export const workerById = (id) => workers.find((w) => w.id === id);
