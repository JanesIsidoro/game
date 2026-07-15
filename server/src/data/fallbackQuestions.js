// Used only when the Open Trivia DB is unreachable or rate-limited.
export const FALLBACK_QUESTIONS = [
  {
    id: 'fallback-1',
    category: 'Geography',
    difficulty: 'medium',
    question: 'Which country is home to the ancient city of Petra?',
    answers: ['Egypt', 'Jordan', 'Morocco', 'Lebanon'],
    correctAnswer: 'Jordan',
  },
  {
    id: 'fallback-2',
    category: 'Espionage & Pop Culture',
    difficulty: 'easy',
    question: 'In spy fiction, "MI6" is the foreign intelligence service of which country?',
    answers: ['United States', 'France', 'United Kingdom', 'Germany'],
    correctAnswer: 'United Kingdom',
  },
  {
    id: 'fallback-3',
    category: 'Science',
    difficulty: 'hard',
    question: 'Which 1977-published algorithm uses a public/private key pair for encryption?',
    answers: ['AES', 'RSA', 'DES', 'SHA-256'],
    correctAnswer: 'RSA',
  },
  {
    id: 'fallback-4',
    category: 'Geography',
    difficulty: 'easy',
    question: 'What is the smallest country in the world by area?',
    answers: ['Monaco', 'San Marino', 'Vatican City', 'Liechtenstein'],
    correctAnswer: 'Vatican City',
  },
  {
    id: 'fallback-5',
    category: 'History',
    difficulty: 'medium',
    question: 'The Rosetta Stone, key to deciphering Egyptian hieroglyphs, was discovered near which city?',
    answers: ['Cairo', 'Alexandria', 'Rosetta', 'Luxor'],
    correctAnswer: 'Rosetta',
  },
  {
    id: 'fallback-6',
    category: 'Science',
    difficulty: 'medium',
    question: 'What does the acronym "RADAR" stand for?',
    answers: [
      'Radio Detection And Ranging',
      'Rapid Airborne Distance And Reflection',
      'Radial Amplitude Detection And Recording',
      'Ranged Audio Direction And Reflection',
    ],
    correctAnswer: 'Radio Detection And Ranging',
  },
  {
    id: 'fallback-7',
    category: 'Geography',
    difficulty: 'hard',
    question: 'Which desert covers most of northern Chile and is the driest non-polar place on Earth?',
    answers: ['Sonoran Desert', 'Atacama Desert', 'Gobi Desert', 'Kalahari Desert'],
    correctAnswer: 'Atacama Desert',
  },
  {
    id: 'fallback-8',
    category: 'History',
    difficulty: 'easy',
    question: 'The Cold War was primarily a geopolitical standoff between the United States and which nation?',
    answers: ['China', 'Cuba', 'Soviet Union', 'North Korea'],
    correctAnswer: 'Soviet Union',
  },
  {
    id: 'fallback-9',
    category: 'Espionage & Pop Culture',
    difficulty: 'medium',
    question: 'What is the codename traditionally given to a spy operating without official cover or diplomatic protection?',
    answers: ['Asset', 'Illegal', 'Handler', 'Mole'],
    correctAnswer: 'Illegal',
  },
  {
    id: 'fallback-10',
    category: 'Science',
    difficulty: 'easy',
    question: 'Which gas makes up roughly 78% of the Earth’s atmosphere?',
    answers: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Argon'],
    correctAnswer: 'Nitrogen',
  },
  {
    id: 'fallback-11',
    category: 'Geography',
    difficulty: 'medium',
    question: 'Which river flows through more countries than any other in the world?',
    answers: ['Nile', 'Amazon', 'Danube', 'Mekong'],
    correctAnswer: 'Danube',
  },
  {
    id: 'fallback-12',
    category: 'History',
    difficulty: 'hard',
    question: 'The Enigma machine, famously cracked at Bletchley Park, was used by which country in WWII?',
    answers: ['Italy', 'Japan', 'Germany', 'Soviet Union'],
    correctAnswer: 'Germany',
  },
  {
    id: 'fallback-13',
    category: 'Science',
    difficulty: 'medium',
    question: 'In computing, what does the acronym "VPN" stand for?',
    answers: [
      'Virtual Private Network',
      'Verified Protocol Node',
      'Variable Packet Network',
      'Virtual Protected Node',
    ],
    correctAnswer: 'Virtual Private Network',
  },
  {
    id: 'fallback-14',
    category: 'Geography',
    difficulty: 'easy',
    question: 'Mount Kilimanjaro, Africa’s tallest peak, is located in which country?',
    answers: ['Kenya', 'Tanzania', 'Uganda', 'Ethiopia'],
    correctAnswer: 'Tanzania',
  },
  {
    id: 'fallback-15',
    category: 'Espionage & Pop Culture',
    difficulty: 'hard',
    question: 'The real-life CIA program "MKUltra" was primarily focused on research into what?',
    answers: [
      'Satellite reconnaissance',
      'Mind control and interrogation techniques',
      'Cryptographic ciphers',
      'Nuclear submarine design',
    ],
    correctAnswer: 'Mind control and interrogation techniques',
  },
]

function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function getFallbackQuestions(amount = 15, difficulty = 'any') {
  const shuffled = shuffle(FALLBACK_QUESTIONS)
  const ordered =
    difficulty && difficulty !== 'any'
      ? [...shuffled.filter((q) => q.difficulty === difficulty), ...shuffled.filter((q) => q.difficulty !== difficulty)]
      : shuffled

  const pool = ordered.slice(0, amount)
  return pool.map((q) => ({ ...q, answers: shuffle(q.answers) }))
}
