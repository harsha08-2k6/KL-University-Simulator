export const SENIOR_CONVO_START_ID = 's1_greet';

export const SENIOR_CONVERSATION = {
  s1_greet: {
    id: 's1_greet',
    speaker: 'Senior',
    text: "Hey! You're a fresher, right? Welcome to KL University! Grab a seat here at the Main Canteen — how is your first day going so far?",
    next: 'p1_reply',
  },
  p1_reply: {
    id: 'p1_reply',
    speaker: 'Player',
    text: "Thanks! Just finished submitting my admission form at the CSE HOD Cabin. Everything's a bit new, honestly.",
    next: 's2_intro_tips',
  },
  s2_intro_tips: {
    id: 's2_intro_tips',
    speaker: 'Senior',
    text: "Totally normal! The campus is huge, so let me share a few things that will make your first week much smoother. What would you like to know about first?",
    choices: [
      { label: 'ID Card & Dress Code', next: 'p2_ask_id' },
      { label: 'Timetable & Attendance', next: 'p2_ask_timetable' },
    ],
  },
  p2_ask_id: {
    id: 'p2_ask_id',
    speaker: 'Player',
    text: 'How strict are they about the University ID card and dress code?',
    next: 's3_id_dress',
  },
  s3_id_dress: {
    id: 's3_id_dress',
    speaker: 'Senior',
    text: "Very strict at the Main Gate and academic blocks! Once you collect your ID card tomorrow, always wear it on your lanyard — and stick to neat, smart-casual college attire for labs and classes.",
    next: 's4_attendance',
  },
  p2_ask_timetable: {
    id: 'p2_ask_timetable',
    speaker: 'Player',
    text: 'How do the CSE timetable and attendance rules work?',
    next: 's3_timetable',
  },
  s3_timetable: {
    id: 's3_timetable',
    speaker: 'Senior',
    text: "Your CSE timetable has back-to-back lectures and coding labs. Try to stay above 85% attendance from Day 1 — and remember to wear your ID card everywhere once it's issued tomorrow!",
    next: 's4_assignments',
  },
  s4_attendance: {
    id: 's4_attendance',
    speaker: 'Senior',
    text: "Also keep an eye on your attendance percentage from Day 1 — 85% is the safe zone, and your timetable gets busy fast.",
    next: 's4_assignments',
  },
  s4_assignments: {
    id: 's4_assignments',
    speaker: 'Senior',
    text: "For assignments and lab submissions, check Moodle regularly. Don't wait until the night before a deadline — faculty here love clean, well-tested code.",
    next: 'p3_ask_library',
  },
  p3_ask_library: {
    id: 'p3_ask_library',
    speaker: 'Player',
    text: 'Got it. Where do people usually study or hang out between classes?',
    next: 's5_library_facilities',
  },
  s5_library_facilities: {
    id: 's5_library_facilities',
    speaker: 'Senior',
    text: "The Central Library is unbeatable for quiet study and borrowing textbooks. For breaks, you've got Main Canteen, Sateesh Canteen, the Recreation Area, Cricket & Basketball courts, the Open Air Theatre, and the Herbal Garden.",
    next: 's6_friends_skills',
  },
  s6_friends_skills: {
    id: 's6_friends_skills',
    speaker: 'Senior',
    text: "Make friends across batches early — they'll be your hackathon teammates. And start building real coding projects and skills early so you're ready for internships by second or third year.",
    next: 's7_closing',
  },
  s7_closing: {
    id: 's7_closing',
    speaker: 'Senior',
    text: "Anyway, enjoy your first day! If you need help, feel free to find me around campus.",
    choices: [
      { label: 'Thanks! That was really helpful.', next: 'p4_closing', isClosing: true },
    ],
  },
  p4_closing: {
    id: 'p4_closing',
    speaker: 'Player',
    text: 'Thanks! That was really helpful.',
    isClosing: true,
  },
};
