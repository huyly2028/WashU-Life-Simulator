// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Offline question bank for the finals quiz, used when Open Trivia DB can't
// be reached (or rate-limits us). Same shape as api/trivia.js returns:
//   { category, question, correct, incorrect: [three wrong answers] }

export const FALLBACK_QUESTIONS = [
  // Science & Nature
  { category: 'Science & Nature', question: 'What is the chemical symbol for gold?', correct: 'Au', incorrect: ['Ag', 'Gd', 'Go'] },
  { category: 'Science & Nature', question: 'Which planet is known as the Red Planet?', correct: 'Mars', incorrect: ['Venus', 'Jupiter', 'Mercury'] },
  { category: 'Science & Nature', question: 'Which gas do plants take in from the air for photosynthesis?', correct: 'Carbon dioxide', incorrect: ['Oxygen', 'Nitrogen', 'Hydrogen'] },
  { category: 'Science & Nature', question: 'Which part of the cell is known as its powerhouse?', correct: 'Mitochondria', incorrect: ['Ribosome', 'Nucleus', 'Golgi apparatus'] },
  { category: 'Science & Nature', question: 'How many bones are in the adult human body?', correct: '206', incorrect: ['186', '212', '196'] },

  // Mathematics
  { category: 'Mathematics', question: 'What is pi rounded to two decimal places?', correct: '3.14', incorrect: ['3.16', '3.12', '3.41'] },
  { category: 'Mathematics', question: 'What is the square root of 144?', correct: '12', incorrect: ['14', '11', '16'] },
  { category: 'Mathematics', question: 'How many sides does a hexagon have?', correct: '6', incorrect: ['5', '7', '8'] },
  { category: 'Mathematics', question: 'What is 15% of 200?', correct: '30', incorrect: ['15', '20', '35'] },
  { category: 'Mathematics', question: 'What is the next prime number after 7?', correct: '11', incorrect: ['9', '13', '10'] },

  // Computers
  { category: 'Computers', question: 'What does "CPU" stand for?', correct: 'Central Processing Unit', incorrect: ['Computer Personal Unit', 'Central Program Utility', 'Core Processing Unit'] },
  { category: 'Computers', question: 'Which HTML tag creates a hyperlink?', correct: '<a>', incorrect: ['<link>', '<href>', '<url>'] },
  { category: 'Computers', question: 'Which number system uses only the digits 0 and 1?', correct: 'Binary', incorrect: ['Decimal', 'Hexadecimal', 'Octal'] },
  { category: 'Computers', question: 'What does "HTTP" stand for?', correct: 'Hypertext Transfer Protocol', incorrect: ['High Transfer Text Protocol', 'Hyperlink Text Transport Protocol', 'Home Tool Transfer Protocol'] },

  // Geography
  { category: 'Geography', question: 'Which river runs along St. Louis?', correct: 'Mississippi', incorrect: ['Ohio', 'Colorado', 'Hudson'] },
  { category: 'Geography', question: 'What is the capital of Australia?', correct: 'Canberra', incorrect: ['Sydney', 'Melbourne', 'Perth'] },
  { category: 'Geography', question: 'What is the largest ocean on Earth?', correct: 'Pacific', incorrect: ['Atlantic', 'Indian', 'Arctic'] },
  { category: 'Geography', question: 'Mount Kilimanjaro is in which country?', correct: 'Tanzania', incorrect: ['Kenya', 'Uganda', 'Ethiopia'] },

  // History
  { category: 'History', question: 'In what year did World War II end?', correct: '1945', incorrect: ['1944', '1946', '1939'] },
  { category: 'History', question: "In which year did St. Louis host both a World's Fair and the Olympics?", correct: '1904', incorrect: ['1896', '1912', '1920'] },
  { category: 'History', question: 'Who was the first President of the United States?', correct: 'George Washington', incorrect: ['John Adams', 'Thomas Jefferson', 'Benjamin Franklin'] },
  { category: 'History', question: 'The Magna Carta was sealed in which century?', correct: '13th', incorrect: ['11th', '15th', '17th'] },
  { category: 'History', question: 'Which civilization built Machu Picchu?', correct: 'Inca', incorrect: ['Aztec', 'Maya', 'Olmec'] },
];
