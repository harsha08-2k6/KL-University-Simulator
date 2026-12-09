export const MISSIONS_TITLE = 'MY FIRST 10 DAYS AT KL UNIVERSITY';

export const MISSION_DAYS = [
  {
    day: 1,
    title: 'Arrival & Admission Formalities',
    subtitle: 'Complete Main Gate verification, fee payment, and HOD admission submission.',
    tasks: [
      {
        id: 'd1_t1',
        title: 'Show Admission Form at Main Gate',
        description: 'Speak to the Main Gate Security Officer and show your Admission Form.',
        npcId: 'main_gate_security',
        npcName: 'Main Gate Security Officer',
        locationName: 'KL University Main Gate',
        targetPosition: [-373.5, 0.12, -14.8],
        dialogue: {
          greeting: 'Welcome to KL University! Before entering the campus on your first day, please show me your Admission Form.',
          options: [
            {
              label: 'SHOW ADMISSION FORM',
              action: 'verify_admission_form',
              response: 'Admission Form verified! Proceed straight ahead toward the FED Block Fee Cabin to pay your Semester 1 fees.',
            },
          ],
        },
      },
      {
        id: 'd1_t2',
        title: 'Pay Fees at FED Block Fee Cabin',
        description: 'Visit the Admission Fee Payment Cabin inside the FED Block courtyard and pay your fees.',
        npcId: 'fee_cabin_staff',
        npcName: 'Fee Cabin Officer',
        locationName: 'Admission Fee Payment Cabin',
        targetPosition: [-265.5, 0.12, 132.0],
        dialogue: {
          greeting: 'Welcome to the Admission Fee Payment Cabin. Please review your Semester 1 admission fee breakdown and complete your payment.',
          showFeeBreakdown: true,
          options: [
            {
              label: 'PAY NOW',
              action: 'pay_fees',
              response: 'Payment successful! Your official KL University Fee Payment Receipt has been added to your Backpack.',
            },
          ],
        },
      },
      {
        id: 'd1_t3',
        title: 'Meet HOD Outside CSE Block',
        description: 'Confirm your fee payment with the CSE HOD outside CSE Block.',
        npcId: 'hod_outside_cse',
        npcName: 'HOD (Outside CSE Block)',
        locationName: 'CSE Block Entrance',
        targetPosition: [-246, 0.12, 162],
        dialogue: {
          greeting: 'Hello, fresher! Welcome to the Computer Science & Engineering Block. Have you paid your admission fees at the Fee Cabin?',
          steps: [
            {
              prompt: 'Hello, fresher! Welcome to the Computer Science & Engineering Block. Have you paid your admission fees at the Fee Cabin?',
              options: [
                {
                  label: 'YES, I HAVE PAID',
                  nextStep: 1,
                },
              ],
            },
            {
              prompt: 'Good! Please show me your Admission Form so I can direct you to the HOD Cabin.',
              options: [
                {
                  label: 'SHOW ADMISSION FORM',
                  action: 'confirm_hod_outside',
                  response: 'Everything looks in order. Head inside the CSE Block courtyard to the HOD Cabin to formally submit your Admission Form.',
                },
              ],
            },
          ],
        },
      },
      {
        id: 'd1_t4',
        title: 'Submit Admission Form at HOD Cabin',
        description: 'Enter the CSE Block courtyard and submit your Admission Form at the HOD Cabin.',
        npcId: 'hod_office_cse',
        npcName: 'CSE HOD Office',
        locationName: 'HOD Cabin (CSE Courtyard)',
        targetPosition: [-216, 0.12, 192],
        dialogue: {
          greeting: 'Welcome to the CSE HOD Cabin. Ready to formally submit your Admission Form for Department registration?',
          options: [
            {
              label: 'SUBMIT ADMISSION FORM',
              action: 'submit_admission_form',
              response: 'Your Admission Form status is now SUBMITTED! Meet the Senior Student at KL Main Canteen for a helpful chat.',
            },
          ],
        },
      },
      {
        id: 'd1_t5',
        title: 'Talk to Senior Student at Main Canteen',
        description: 'Meet the Senior Student at KL Main Canteen for a helpful chat about campus life.',
        npcId: 'senior_student',
        npcName: 'Senior Student',
        locationName: 'KL Main Canteen',
        targetPosition: [14, 0.12, 22],
        dialogue: {
          greeting: 'Hey fresher! Congrats on completing your Day 1 formalities. Here are 8 essential tips for thriving at KL University:',
          adviceList: [
            '1. Always carry your KL University ID card once issued — Main Gate security checks it every morning.',
            '2. Keep your Fee Receipt safe in your Backpack [B] for administrative and library verification.',
            '3. Attend CSE Block lectures on time and check the department Notice Board daily.',
            '4. Visit the Central Library early — it is the best place for textbooks, Wi-Fi, and quiet study.',
            '5. Try both KL Main Canteen and Sateesh Canteen for great food between classes.',
            '6. Join sports at the Cricket Ground & Basketball Court or relax at the Recreation Area.',
            '7. Make friends across batches — teamwork helps in labs, hackathons, and fests.',
            '8. Experience cultural nights at the Open Air Theatre and unwind at the Herbal Garden.',
          ],
          options: [
            {
              label: 'THANKS! UNLOCK DAY 2',
              action: 'complete_task',
              response: 'Day 1 complete! Rest up — tomorrow you will verify your Fee Receipt and collect your University ID Card.',
            },
          ],
        },
      },
    ],
  },
  {
    day: 2,
    title: 'Fee Verification & University ID Card',
    subtitle: 'Verify your Fee Receipt at the Main Gate and collect & equip your KL University ID Card.',
    tasks: [
      {
        id: 'd2_t1',
        title: 'Show Fee Receipt at Main Gate',
        description: 'Present your Fee Payment Receipt to the Main Gate Security Officer.',
        npcId: 'main_gate_security',
        npcName: 'Main Gate Security Officer',
        locationName: 'KL University Main Gate',
        targetPosition: [-373.5, 0.12, -14.8],
        dialogue: {
          greeting: 'Good morning! Day 2 entry requires your Fee Payment Receipt until your University ID Card is issued.',
          options: [
            {
              label: 'SHOW FEE RECEIPT',
              action: 'verify_fee_receipt',
              response: 'Fee Receipt verified! Head to the ID Card Counter near FED Block to collect your official KL University ID Card.',
            },
          ],
        },
      },
      {
        id: 'd2_t2',
        title: 'Collect University ID Card',
        description: 'Visit the ID Card Counter and collect your official KL University ID Card.',
        npcId: 'id_card_counter',
        npcName: 'ID Card Counter Staff',
        locationName: 'ID Card Collection Counter',
        targetPosition: [-271.2, 0.12, 132.0],
        dialogue: {
          greeting: 'Welcome to the ID Card Counter! Let me verify your admission details and print your KL University ID Card.',
          options: [
            {
              label: 'SHOW ADMISSION DETAILS + COLLECT ID CARD',
              action: 'collect_id_card',
              response: 'Your KL University ID Card is ready and placed in your Backpack! Let us make sure you wear it right away.',
            },
          ],
        },
      },
      {
        id: 'd2_t3',
        title: 'Receive ID Card Instructions',
        description: 'Confirm your new ID Card details with the ID Card Counter Staff.',
        npcId: 'id_card_counter',
        npcName: 'ID Card Counter Staff',
        locationName: 'ID Card Collection Counter',
        targetPosition: [-271.2, 0.12, 132.0],
        dialogue: {
          greeting: 'Your ID Card is now in your Backpack [B] under Student ID. You should equip it on your lanyard so it is visible on campus!',
          options: [
            {
              label: 'OPEN BACKPACK TO EQUIP',
              action: 'open_backpack_for_id',
              response: 'Open your Backpack, select your KL University ID Card, and click EQUIP!',
            },
            {
              label: 'GOT IT, I WILL EQUIP IT',
              action: 'complete_task',
              response: 'Press [B] anytime to open your Backpack and equip your ID Card.',
            },
          ],
        },
      },
      {
        id: 'd2_t4',
        title: 'Wear Your University ID Card',
        description: 'Open Backpack [B], select your University ID Card, and click EQUIP.',
        npcId: 'self_equip',
        npcName: 'ID Card Equip Check',
        locationName: 'Open Backpack [B] & Equip ID',
        targetPosition: [-271.2, 0.12, 132.0],
        autoCompleteOnEquip: true,
        dialogue: {
          greeting: 'To complete this task, open your Backpack [B], click your KL University ID Card, and press EQUIP.',
          options: [
            {
              label: 'EQUIP ID CARD NOW',
              action: 'equip_id_card_now',
              response: 'You are now wearing your KL University ID Card on your lanyard!',
            },
          ],
        },
      },
      {
        id: 'd2_t5',
        title: 'Check In with Senior Student',
        description: 'Show your equipped ID Card to the Senior Student in CSE Courtyard.',
        npcId: 'senior_student',
        npcName: 'Senior Student',
        locationName: 'CSE Courtyard',
        targetPosition: [14, 0.12, 22],
        dialogue: {
          greeting: 'Looking sharp with that KL University ID Card! Tomorrow your CSE classes begin in earnest.',
          options: [
            {
              label: 'READY FOR DAY 3!',
              action: 'complete_task',
              response: 'Day 2 complete! See you at CSE Block on Day 3.',
            },
          ],
        },
      },
    ],
  },
  {
    day: 3,
    title: 'First Day of CSE Classes',
    subtitle: 'Collect your timetable, attend orientation, and get your lab manual.',
    tasks: [
      {
        id: 'd3_t1',
        title: 'Collect CSE Timetable',
        description: 'Visit the HOD Office inside CSE Block to pick up your Semester 1 Timetable.',
        npcId: 'hod_office_cse',
        npcName: 'CSE HOD Office',
        locationName: 'HOD Cabin (CSE Courtyard)',
        targetPosition: [-216, 0.12, 192],
        dialogue: {
          greeting: 'Good morning! Here is your official B.Tech CSE Semester 1 Timetable.',
          options: [
            {
              label: 'COLLECT TIMETABLE',
              action: 'collect_timetable',
              response: 'CSE Timetable added to your Backpack! Stay here for the department orientation.',
            },
          ],
        },
      },
      {
        id: 'd3_t2',
        title: 'Attend CSE Orientation',
        description: 'Listen to the HOD briefing on attendance, credits, and coding labs.',
        npcId: 'hod_office_cse',
        npcName: 'CSE HOD Office',
        locationName: 'HOD Cabin (CSE Courtyard)',
        targetPosition: [-216, 0.12, 192],
        dialogue: {
          greeting: 'Maintain at least 85% attendance, practice C & Data Structures daily, and participate in coding clubs.',
          options: [
            {
              label: 'ACKNOWLEDGE ORIENTATION',
              action: 'complete_task',
              response: 'Orientation complete! Now meet the Senior Student outside for your Lab Manual.',
            },
          ],
        },
      },
      {
        id: 'd3_t3',
        title: 'Collect Lab Manual from Senior',
        description: 'Meet the Senior Student in the CSE Courtyard for your Lab Manual.',
        npcId: 'senior_student',
        npcName: 'Senior Student',
        locationName: 'CSE Courtyard',
        targetPosition: [14, 0.12, 22],
        dialogue: {
          greeting: 'Here is the CSE Lab Manual and sample problem sets for your first week of programming labs.',
          options: [
            {
              label: 'COLLECT LAB MANUAL',
              action: 'collect_lab_manual',
              response: 'Lab Manual added to your Backpack!',
            },
          ],
        },
      },
      {
        id: 'd3_t4',
        title: 'Confirm First Lecture Attendance',
        description: 'Check back at the CSE Block office to log your Day 3 attendance.',
        npcId: 'hod_office_cse',
        npcName: 'CSE HOD Office',
        locationName: 'HOD Cabin (CSE Courtyard)',
        targetPosition: [-216, 0.12, 192],
        dialogue: {
          greeting: 'First lecture completed! Ready to mark your Day 3 attendance?',
          options: [
            {
              label: 'MARK ATTENDANCE',
              action: 'complete_task',
              response: 'Attendance logged: 100% so far!',
            },
          ],
        },
      },
      {
        id: 'd3_t5',
        title: 'Wrap Up Day 3 with Senior',
        description: 'Debrief with the Senior Student before heading out.',
        npcId: 'senior_student',
        npcName: 'Senior Student',
        locationName: 'CSE Courtyard',
        targetPosition: [14, 0.12, 22],
        dialogue: {
          greeting: 'Great job surviving your first day of CSE classes! Tomorrow we explore the Central Library.',
          options: [
            {
              label: 'UNLOCK DAY 4',
              action: 'complete_task',
              response: 'Day 3 complete! Head to the Central Library on Day 4.',
            },
          ],
        },
      },
    ],
  },
  {
    day: 4,
    title: 'Central Library Exploration',
    subtitle: 'Register your library account and borrow your first CSE textbook.',
    tasks: [
      {
        id: 'd4_t1',
        title: 'Verify ID at Central Library',
        description: 'Show your University ID Card to the Librarian at Central Library.',
        npcId: 'library_librarian',
        npcName: 'Central Librarian',
        locationName: 'KL Central Library',
        targetPosition: [-198, 0.12, 26],
        dialogue: {
          greeting: 'Welcome to the KL University Central Library! Please present your University ID Card for entry.',
          options: [
            {
              label: 'SHOW UNIVERSITY ID CARD',
              action: 'verify_id_card',
              response: 'ID verified! Let us set up your library borrowing privileges.',
            },
          ],
        },
      },
      {
        id: 'd4_t2',
        title: 'Activate Library Borrowing Card',
        description: 'Register your student ID for book borrowing at the Library desk.',
        npcId: 'library_librarian',
        npcName: 'Central Librarian',
        locationName: 'KL Central Library',
        targetPosition: [-198, 0.12, 26],
        dialogue: {
          greeting: 'Would you like to activate your digital & physical Library Borrowing Pass?',
          options: [
            {
              label: 'ACTIVATE LIBRARY PASS',
              action: 'collect_library_pass',
              response: 'Library Pass activated and stored in your Backpack!',
            },
          ],
        },
      },
      {
        id: 'd4_t3',
        title: 'Borrow Data Structures Textbook',
        description: 'Check out a Data Structures & Algorithms textbook from the Librarian.',
        npcId: 'library_librarian',
        npcName: 'Central Librarian',
        locationName: 'KL Central Library',
        targetPosition: [-198, 0.12, 26],
        dialogue: {
          greeting: 'We have "Introduction to Algorithms & Data Structures" available for Semester 1 CSE.',
          options: [
            {
              label: 'BORROW TEXTBOOK',
              action: 'borrow_textbook',
              response: 'Book issued for 14 days! It has been placed in your Backpack.',
            },
          ],
        },
      },
      {
        id: 'd4_t4',
        title: 'Complete Quiet Study Session',
        description: 'Spend a focused study hour in the Central Library reading hall.',
        npcId: 'library_librarian',
        npcName: 'Central Librarian',
        locationName: 'KL Central Library',
        targetPosition: [-198, 0.12, 26],
        dialogue: {
          greeting: 'The quiet study zone on the upper floor is open. Ready to log your study session?',
          options: [
            {
              label: 'COMPLETE STUDY SESSION',
              action: 'complete_task',
              response: 'Great focus! You finished your first chapter.',
            },
          ],
        },
      },
      {
        id: 'd4_t5',
        title: 'Check Out with Librarian',
        description: 'Wrap up your Day 4 visit at the Central Library desk.',
        npcId: 'library_librarian',
        npcName: 'Central Librarian',
        locationName: 'KL Central Library',
        targetPosition: [-198, 0.12, 26],
        dialogue: {
          greeting: 'You are all set with the Central Library! Tomorrow, take a break at the Main Canteen and Recreation Area.',
          options: [
            {
              label: 'UNLOCK DAY 5',
              action: 'complete_task',
              response: 'Day 4 complete! Day 5 awaits at KL Main Canteen.',
            },
          ],
        },
      },
    ],
  },
  {
    day: 5,
    title: 'Canteen & Campus Hangouts',
    subtitle: 'Grab a meal at KL Main Canteen and explore the Student Recreation Area.',
    tasks: [
      {
        id: 'd5_t1',
        title: 'Visit KL Main Canteen',
        description: 'Walk to KL Main Canteen and check out today’s student menu.',
        npcId: 'main_canteen_staff',
        npcName: 'Main Canteen Staff',
        locationName: 'KL Main Canteen',
        targetPosition: [20, 0.12, 29],
        dialogue: {
          greeting: 'Welcome to KL Main Canteen! Fresh masala dosa, meals, and cold coffee are ready.',
          options: [
            {
              label: 'ORDER CAMPUS MEAL',
              action: 'complete_task',
              response: 'Order placed! Grab your Canteen Meal Token at the counter.',
            },
          ],
        },
      },
      {
        id: 'd5_t2',
        title: 'Collect Canteen Meal Token',
        description: 'Pick up your Canteen Token from the Main Canteen counter.',
        npcId: 'main_canteen_staff',
        npcName: 'Main Canteen Staff',
        locationName: 'KL Main Canteen',
        targetPosition: [20, 0.12, 29],
        dialogue: {
          greeting: 'Here is your Canteen Meal Token and lunch tray. Enjoy your meal!',
          options: [
            {
              label: 'COLLECT MEAL TOKEN',
              action: 'collect_canteen_token',
              response: 'Meal Token added! Now head over to the Student Recreation Area.',
            },
          ],
        },
      },
      {
        id: 'd5_t3',
        title: 'Visit Student Recreation Area',
        description: 'Meet students at the Recreation Area west of the Main Canteen.',
        npcId: 'recreation_friends',
        npcName: 'Recreation Zone Host',
        locationName: 'Student Recreation Area',
        targetPosition: [-110, 0.12, 28],
        dialogue: {
          greeting: 'Hey! Welcome to the Recreation Area. People hang out here for indoor games and club meetups.',
          options: [
            {
              label: 'JOIN A GAME',
              action: 'complete_task',
              response: 'Nice rally! Stick around to hear about student clubs.',
            },
          ],
        },
      },
      {
        id: 'd5_t4',
        title: 'Learn About Campus Clubs',
        description: 'Ask the Recreation Zone Host about coding, robotics, and cultural clubs.',
        npcId: 'recreation_friends',
        npcName: 'Recreation Zone Host',
        locationName: 'Student Recreation Area',
        targetPosition: [-110, 0.12, 28],
        dialogue: {
          greeting: 'We have the KL Coding Club, Robotics Society, Music Club, and Photography Guild. Which one catches your eye?',
          options: [
            {
              label: 'KL CODING & TECH CLUB',
              action: 'complete_task',
              response: 'Awesome choice! They host weekly hackathons and DSA workshops.',
            },
          ],
        },
      },
      {
        id: 'd5_t5',
        title: 'Sign Club Interest Sheet',
        description: 'Add your name to the Tech Club interest sheet.',
        npcId: 'recreation_friends',
        npcName: 'Recreation Zone Host',
        locationName: 'Student Recreation Area',
        targetPosition: [-110, 0.12, 28],
        dialogue: {
          greeting: 'Signed up! Tomorrow is all about making new friends across campus.',
          options: [
            {
              label: 'UNLOCK DAY 6',
              action: 'complete_task',
              response: 'Day 5 complete! Day 6 unlocked.',
            },
          ],
        },
      },
    ],
  },
  {
    day: 6,
    title: 'Making Friends Across Campus',
    subtitle: 'Connect with fellow freshers at the Recreation Area and Library Lawn.',
    tasks: [
      {
        id: 'd6_t1',
        title: 'Meet Aarav at Recreation Area',
        description: 'Introduce yourself to Aarav Sharma at the Student Recreation Area.',
        npcId: 'recreation_friends',
        npcName: 'Aarav Sharma (CSE)',
        locationName: 'Student Recreation Area',
        targetPosition: [-110, 0.12, 28],
        dialogue: {
          greeting: 'Hey! I am Aarav, also from B.Tech CSE Semester 1. Want to exchange contacts?',
          options: [
            {
              label: 'ADD AARAV AS FRIEND',
              action: 'add_friend_aarav',
              response: 'Aarav Sharma added to your Campus Contacts!',
            },
          ],
        },
      },
      {
        id: 'd6_t2',
        title: 'Share Study Notes with Aarav',
        description: 'Swap C programming notes with Aarav before heading to the Library Lawn.',
        npcId: 'recreation_friends',
        npcName: 'Aarav Sharma (CSE)',
        locationName: 'Student Recreation Area',
        targetPosition: [-110, 0.12, 28],
        dialogue: {
          greeting: 'Thanks for sharing your lab notes! Our friends Priya and Rohan are waiting near the Library Lawn.',
          options: [
            {
              label: 'HEAD TO LIBRARY LAWN',
              action: 'complete_task',
              response: 'See you at the Library Lawn!',
            },
          ],
        },
      },
      {
        id: 'd6_t3',
        title: 'Meet Priya & Rohan at Library Lawn',
        description: 'Walk to the Library Lawn and connect with Priya and Rohan.',
        npcId: 'library_lawn_friends',
        npcName: 'Priya & Rohan',
        locationName: 'Library Lawn',
        targetPosition: [-195, 0.12, -55],
        dialogue: {
          greeting: 'Hi! Aarav told us about you. We are Priya and Rohan — let us stay connected for labs and fests!',
          options: [
            {
              label: 'ADD PRIYA & ROHAN TO CONTACTS',
              action: 'add_friends_lawn',
              response: 'Priya Nair and Rohan Verma added to your Campus Contacts!',
            },
          ],
        },
      },
      {
        id: 'd6_t4',
        title: 'Form a Hackathon Study Group',
        description: 'Plan your first weekend coding meetup with your new friends.',
        npcId: 'library_lawn_friends',
        npcName: 'Priya & Rohan',
        locationName: 'Library Lawn',
        targetPosition: [-195, 0.12, -55],
        dialogue: {
          greeting: 'Should we form a 4-person team for the upcoming KL Freshers Hackathon?',
          options: [
            {
              label: 'COUNT ME IN!',
              action: 'complete_task',
              response: 'Team locked in! Together we will build something awesome.',
            },
          ],
        },
      },
      {
        id: 'd6_t5',
        title: 'Wrap Up Day 6 Hangout',
        description: 'Celebrate making your first campus squad at Library Lawn.',
        npcId: 'library_lawn_friends',
        npcName: 'Priya & Rohan',
        locationName: 'Library Lawn',
        targetPosition: [-195, 0.12, -55],
        dialogue: {
          greeting: 'See you tomorrow at the Sports Complex — Cricket Ground and Basketball Court!',
          options: [
            {
              label: 'UNLOCK DAY 7',
              action: 'complete_task',
              response: 'Day 6 complete! Day 7 is Sports & Athletics Day.',
            },
          ],
        },
      },
    ],
  },
  {
    day: 7,
    title: 'Sports & Athletics Day',
    subtitle: 'Try out Cricket at the Cricket Ground and Basketball at the Basketball Court.',
    tasks: [
      {
        id: 'd7_t1',
        title: 'Report to Cricket Ground',
        description: 'Visit the KL Cricket Ground and meet the Sports Coach.',
        npcId: 'cricket_coach',
        npcName: 'Cricket Coach',
        locationName: 'KL Cricket Ground',
        targetPosition: [47.1, 0.12, -105],
        dialogue: {
          greeting: 'Welcome to the KL University Cricket Ground! Ready to warm up with the freshers squad?',
          options: [
            {
              label: 'JOIN WARM-UP',
              action: 'complete_task',
              response: 'Great energy! Grab a bat for a quick net session.',
            },
          ],
        },
      },
      {
        id: 'd7_t2',
        title: 'Complete Cricket Net Practice',
        description: 'Practice batting and fielding with the Cricket Coach.',
        npcId: 'cricket_coach',
        npcName: 'Cricket Coach',
        locationName: 'KL Cricket Ground',
        targetPosition: [47.1, 0.12, -105],
        dialogue: {
          greeting: 'Nice cover drive! Next, head over to the Basketball Court to meet the Basketball Captain.',
          options: [
            {
              label: 'FINISH CRICKET SESSION',
              action: 'complete_task',
              response: 'Cricket drill completed! Walk west to the Basketball Court.',
            },
          ],
        },
      },
      {
        id: 'd7_t3',
        title: 'Visit Basketball Court',
        description: 'Meet the Basketball Captain at the KL Basketball Court.',
        npcId: 'basketball_coach',
        npcName: 'Basketball Captain',
        locationName: 'KL Basketball Court',
        targetPosition: [-117.7, 0.12, -165.8],
        dialogue: {
          greeting: 'Welcome to the Basketball Court! We need one more player for a friendly 3v3 pickup game.',
          options: [
            {
              label: 'STEP ONTO THE COURT',
              action: 'complete_task',
              response: 'Awesome! Let us tip off!',
            },
          ],
        },
      },
      {
        id: 'd7_t4',
        title: 'Play Friendly 3v3 Match',
        description: 'Play a 3v3 basketball match at the Basketball Court.',
        npcId: 'basketball_coach',
        npcName: 'Basketball Captain',
        locationName: 'KL Basketball Court',
        targetPosition: [-117.7, 0.12, -165.8],
        dialogue: {
          greeting: 'What a close game! That buzzer-beater sealed it.',
          options: [
            {
              label: 'SHAKE HANDS',
              action: 'complete_task',
              response: 'Great sportsmanship! Collect your Sports Participation Badge.',
            },
          ],
        },
      },
      {
        id: 'd7_t5',
        title: 'Collect Sports Participation Badge',
        description: 'Receive your Day 7 Sports Badge from the Basketball Captain.',
        npcId: 'basketball_coach',
        npcName: 'Basketball Captain',
        locationName: 'KL Basketball Court',
        targetPosition: [-117.7, 0.12, -165.8],
        dialogue: {
          greeting: 'Here is your KL University Sports Day Badge!',
          options: [
            {
              label: 'COLLECT SPORTS BADGE & UNLOCK DAY 8',
              action: 'collect_sports_badge',
              response: 'Day 7 complete! Tomorrow check the CSE Notice Board and academic routine.',
            },
          ],
        },
      },
    ],
  },
  {
    day: 8,
    title: 'Notice Board & Academic Routine',
    subtitle: 'Check CSE academic notices, portal login, and mentor allocation.',
    tasks: [
      {
        id: 'd8_t1',
        title: 'Check CSE Notice Board',
        description: 'Read the latest exam and lab schedule at the CSE HOD Office.',
        npcId: 'hod_office_cse',
        npcName: 'CSE HOD Office',
        locationName: 'HOD Cabin (CSE Courtyard)',
        targetPosition: [-216, 0.12, 192],
        dialogue: {
          greeting: 'The CSE Notice Board has been updated with Midterm dates and Lab Batch schedules.',
          options: [
            {
              label: 'READ NOTICE BOARD',
              action: 'complete_task',
              response: 'Noted! Midterm 1 is in Week 6.',
            },
          ],
        },
      },
      {
        id: 'd8_t2',
        title: 'Verify Academic Portal Login',
        description: 'Confirm your KL ERP / Academic Portal credentials with the CSE Office.',
        npcId: 'hod_office_cse',
        npcName: 'CSE HOD Office',
        locationName: 'HOD Cabin (CSE Courtyard)',
        targetPosition: [-216, 0.12, 192],
        dialogue: {
          greeting: 'Make sure your KL ERP Academic Portal is active so you can track attendance and assignments.',
          options: [
            {
              label: 'VERIFY PORTAL ACCESS',
              action: 'complete_task',
              response: 'Academic Portal verified!',
            },
          ],
        },
      },
      {
        id: 'd8_t3',
        title: 'Discuss Mini-Project with Senior',
        description: 'Ask the Senior Student for advice on Semester 1 mini-projects.',
        npcId: 'senior_student',
        npcName: 'Senior Student',
        locationName: 'CSE Courtyard',
        targetPosition: [14, 0.12, 22],
        dialogue: {
          greeting: 'For your Semester 1 mini-project, pick something practical — like a Campus Navigator or Student Attendance Tracker!',
          options: [
            {
              label: 'PICK PROJECT IDEA',
              action: 'complete_task',
              response: 'Great pick! Now submit your mentor preference at the HOD Office.',
            },
          ],
        },
      },
      {
        id: 'd8_t4',
        title: 'Submit Faculty Mentor Form',
        description: 'Register your faculty mentor allocation at the CSE HOD Office.',
        npcId: 'hod_office_cse',
        npcName: 'CSE HOD Office',
        locationName: 'HOD Cabin (CSE Courtyard)',
        targetPosition: [-216, 0.12, 192],
        dialogue: {
          greeting: 'Your Faculty Mentor will guide you through academics and project milestones.',
          options: [
            {
              label: 'SUBMIT MENTOR FORM',
              action: 'complete_task',
              response: 'Faculty Mentor assigned!',
            },
          ],
        },
      },
      {
        id: 'd8_t5',
        title: 'Preview Cultural Day with Senior',
        description: 'Check in with the Senior Student about Day 9 events.',
        npcId: 'senior_student',
        npcName: 'Senior Student',
        locationName: 'CSE Courtyard',
        targetPosition: [14, 0.12, 22],
        dialogue: {
          greeting: 'Tomorrow is a fun day — Open Air Theatre / Auditorium cultural rehearsals and a walk through the Herbal Garden!',
          options: [
            {
              label: 'UNLOCK DAY 9',
              action: 'complete_task',
              response: 'Day 8 complete! Day 9 unlocked.',
            },
          ],
        },
      },
    ],
  },
  {
    day: 9,
    title: 'Culture & Nature at KLU',
    subtitle: 'Experience the Open Air Theatre / Auditorium and explore the Herbal Garden.',
    tasks: [
      {
        id: 'd9_t1',
        title: 'Visit Open Air Theatre / Auditorium',
        description: 'Walk to the Auditorium / Open Air Theatre to watch freshers rehearsals.',
        npcId: 'auditorium_oat',
        npcName: 'Cultural Fest Coordinator',
        locationName: 'Open Air Theatre / Auditorium',
        targetPosition: [-126, 0.12, 105],
        dialogue: {
          greeting: 'Welcome to the KL University Auditorium & Open Air Theatre! Rehearsals for the Freshers Welcome are underway.',
          options: [
            {
              label: 'WATCH REHEARSAL',
              action: 'complete_task',
              response: 'The music and dance teams are incredible!',
            },
          ],
        },
      },
      {
        id: 'd9_t2',
        title: 'Collect Freshers Event Pass',
        description: 'Pick up your Freshers Cultural Night pass from the coordinator.',
        npcId: 'auditorium_oat',
        npcName: 'Cultural Fest Coordinator',
        locationName: 'Open Air Theatre / Auditorium',
        targetPosition: [-126, 0.12, 105],
        dialogue: {
          greeting: 'Here is your VIP Freshers Event Pass for tomorrow’s celebration!',
          options: [
            {
              label: 'COLLECT EVENT PASS',
              action: 'collect_event_pass',
              response: 'Event Pass added to your Backpack! Now head east to the Herbal Garden.',
            },
          ],
        },
      },
      {
        id: 'd9_t3',
        title: 'Visit the Herbal Garden',
        description: 'Walk to the Herbal Garden on the eastern side of campus.',
        npcId: 'herbal_garden',
        npcName: 'Eco Club Guide',
        locationName: 'KL Herbal Garden',
        targetPosition: [350, 0.12, -70],
        dialogue: {
          greeting: 'Welcome to the KL Herbal Garden! It is one of the most peaceful green spots on campus.',
          options: [
            {
              label: 'START GARDEN TOUR',
              action: 'complete_task',
              response: 'Let us walk through the medicinal plant beds.',
            },
          ],
        },
      },
      {
        id: 'd9_t4',
        title: 'Learn About Campus Flora',
        description: 'Complete the guided Herbal Garden walk with the Eco Club Guide.',
        npcId: 'herbal_garden',
        npcName: 'Eco Club Guide',
        locationName: 'KL Herbal Garden',
        targetPosition: [350, 0.12, -70],
        dialogue: {
          greeting: 'We cultivate Tulsi, Ashwagandha, Aloe Vera, and Neem right here for student wellness and research.',
          options: [
            {
              label: 'FINISH GARDEN TOUR',
              action: 'complete_task',
              response: 'Tour complete! Check in with your Senior Student for the final day.',
            },
          ],
        },
      },
      {
        id: 'd9_t5',
        title: 'Prepare for Day 10 Milestone',
        description: 'Meet the Senior Student in CSE Courtyard to plan your Final Day.',
        npcId: 'senior_student',
        npcName: 'Senior Student',
        locationName: 'CSE Courtyard',
        targetPosition: [14, 0.12, 22],
        dialogue: {
          greeting: 'Tomorrow is Day 10 — your final milestone as a KLU fresher! Get ready to celebrate.',
          options: [
            {
              label: 'UNLOCK DAY 10',
              action: 'complete_task',
              response: 'Day 9 complete! Welcome to Day 10.',
            },
          ],
        },
      },
    ],
  },
  {
    day: 10,
    title: 'Final Day & Freshers Milestone',
    subtitle: 'Complete your 10-day KL University onboarding and unlock Free Exploration Mode!',
    tasks: [
      {
        id: 'd10_t1',
        title: 'Morning Check-in at Main Gate',
        description: 'Show your University ID Card at the Main Gate as a confident KLU student.',
        npcId: 'main_gate_security',
        npcName: 'Main Gate Security Officer',
        locationName: 'KL University Main Gate',
        targetPosition: [-373.5, 0.12, -14.8],
        dialogue: {
          greeting: 'Good morning! Please show your university ID card.',
          options: [
            {
              label: 'SHOW ID CARD',
              action: 'verify_id_card_gate',
              response: 'ID CARD VERIFIED. Welcome to KL University!',
            },
          ],
        },
      },
      {
        id: 'd10_t2',
        title: 'Return Textbook at Central Library',
        description: 'Check in with the Central Librarian to renew or return your textbook.',
        npcId: 'library_librarian',
        npcName: 'Central Librarian',
        locationName: 'KL Central Library',
        targetPosition: [-198, 0.12, 26],
        dialogue: {
          greeting: 'Welcome back! Ready to log your Day 10 library check-in?',
          options: [
            {
              label: 'COMPLETE LIBRARY CHECK-IN',
              action: 'complete_task',
              response: 'All clear! You are officially a regular at the Central Library.',
            },
          ],
        },
      },
      {
        id: 'd10_t3',
        title: 'Thank Your Senior Student',
        description: 'Visit the Senior Student in CSE Courtyard for a final word of encouragement.',
        npcId: 'senior_student',
        npcName: 'Senior Student',
        locationName: 'CSE Courtyard',
        targetPosition: [14, 0.12, 22],
        dialogue: {
          greeting: 'You made it through your first 10 days at KL University! Keep exploring, learning, and building.',
          options: [
            {
              label: 'THANK YOU, SENIOR!',
              action: 'complete_task',
              response: 'Head to the Auditorium for the Freshers Welcome Celebration!',
            },
          ],
        },
      },
      {
        id: 'd10_t4',
        title: 'Freshers Celebration at Auditorium',
        description: 'Join the Freshers Welcome Celebration at the Open Air Theatre / Auditorium.',
        npcId: 'auditorium_oat',
        npcName: 'Cultural Fest Coordinator',
        locationName: 'Open Air Theatre / Auditorium',
        targetPosition: [-126, 0.12, 105],
        dialogue: {
          greeting: 'Welcome to the Freshers Celebration! Everyone is cheering for the new B.Tech CSE batch!',
          options: [
            {
              label: 'CELEBRATE ON STAGE',
              action: 'complete_task',
              response: 'What an unforgettable night! Take one last peaceful walk to the Herbal Garden.',
            },
          ],
        },
      },
      {
        id: 'd10_t5',
        title: 'Complete 10-Day Journey at Herbal Garden',
        description: 'Visit the Herbal Garden to complete "MY FIRST 10 DAYS AT KL UNIVERSITY".',
        npcId: 'herbal_garden',
        npcName: 'Eco Club Guide',
        locationName: 'KL Herbal Garden',
        targetPosition: [350, 0.12, -70],
        dialogue: {
          greeting: 'Congratulations! You have completed all 10 days of your KL University fresher journey. The entire campus is yours to explore freely!',
          options: [
            {
              label: 'COMPLETE 10-DAY JOURNEY',
              action: 'complete_journey',
              response: 'Congratulations! Free Exploration Mode is now unlocked!',
            },
          ],
        },
      },
    ],
  },
];
