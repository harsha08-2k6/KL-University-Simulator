/**
 * Inventory categories, item metadata, and document factory helpers
 * for the KL University 10-Day Campus Simulator.
 */

export const INVENTORY_CATEGORIES = [
  'Documents',
  'Student ID',
  'Personal Items',
  'Other Collected Items',
];

export const DEFAULT_PERSONAL_ITEMS = [
  {
    id: 'campus_notebook',
    type: 'personal_item',
    category: 'Personal Items',
    name: 'Campus Orientation Notebook',
    subtitle: 'KL University • Day 1 Essentials',
    description:
      'Your personal spiral notebook and pen for jotting down B.Tech CSE class schedules, lab room numbers, and senior tips.',
    icon: 'BookOpen',
    newlyCollected: false,
  },
];

function randomDigits(length) {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += Math.floor(Math.random() * 10);
  }
  return out;
}

export function createAdmissionForm(playerName = 'Student') {
  return {
    id: 'admission_form',
    type: 'admission_form',
    category: 'Documents',
    name: 'KL University Admission Form',
    subtitle: 'B.Tech CSE • Provisional Admission',
    description:
      'Official provisional admission application form for KL University (Deemed to be University), Green Fields, Vaddeswaram.',
    icon: 'FileText',
    studentName: playerName || 'Student',
    reference: `KLU-2026-${randomDigits(4)}`,
    course: 'B.Tech',
    department: 'Computer Science & Engineering (CSE)',
    academicYear: '2026 - 2027',
    campus: 'KL University, Green Fields, Vaddeswaram',
    status: 'PENDING',
    issuedAt: Date.now(),
    newlyCollected: true,
  };
}

export function createFeeReceipt(playerName = 'Student') {
  return {
    id: 'fee_receipt',
    type: 'fee_receipt',
    category: 'Documents',
    name: 'Fee Payment Receipt',
    subtitle: 'Semester 1 • ₹1,25,000 PAID',
    description:
      'Official counter receipt confirming Semester 1 admission and tuition fee payment at FED Block Fee Cabin.',
    icon: 'Receipt',
    receiptNumber: `RCP-KLU-${randomDigits(4)}`,
    studentName: playerName || 'Student',
    descriptionText: 'B.Tech CSE Admission & Tuition Fee (Semester 1)',
    amount: '₹1,25,000',
    date: 'Day 1 - Academic Year 2026',
    status: 'PAID',
    issuedAt: Date.now(),
    newlyCollected: true,
  };
}

export function createUniversityIdCard({
  playerName = 'Student',
  gender = 'male',
  outfit = 'kl-casual',
  accessory = 'none',
} = {}) {
  return {
    id: 'university_id',
    type: 'university_id',
    category: 'Student ID',
    name: 'KL University Student ID Card',
    subtitle: 'B.Tech CSE • Official Campus ID',
    description:
      'Official KL University smart student ID card with lanyard. Equip to wear visibly on campus.',
    icon: 'IdCard',
    studentId: `2600030${randomDigits(3)}`,
    studentName: playerName || 'Student',
    course: 'B.Tech',
    department: 'CSE',
    university: 'KL University',
    validThru: 'May 2030',
    portrait: {
      gender: gender || 'male',
      outfit: outfit || 'kl-casual',
      accessory: accessory || 'none',
    },
    issuedAt: Date.now(),
    newlyCollected: true,
  };
}
