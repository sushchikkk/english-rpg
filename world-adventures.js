// Original fictional learning adventures. Server holds objective answer keys.
export const worldAreas={
  "travel": [
    "Wayfarer's Coast",
    "✈"
  ],
  "work": [
    "Guild of Craft",
    "⚙"
  ],
  "life": [
    "The New City",
    "⌂"
  ],
  "mystery": [
    "Midnight District",
    "◈"
  ],
  "science": [
    "Starbound Frontier",
    "✦"
  ],
  "culture": [
    "The Story Realms",
    "♫"
  ]
};
export const worldAdventures=[
  {
    "id": "side-01",
    "area": "travel",
    "level": "A1–A2",
    "title": "The Wrong Platform",
    "place": "Railway crossing",
    "reading": "The notice says: Train 41 to Northport now leaves from platform 6 instead of platform 2. Departure is at 14:25. Passengers with bicycles must use the rear carriage.",
    "audio": null,
    "questions": [
      {
        "prompt": "Which platform now?",
        "choices": [
          "6",
          "2",
          "4"
        ]
      },
      {
        "prompt": "When does it leave?",
        "choices": [
          "16:25",
          "14:25",
          "14:52"
        ]
      },
      {
        "prompt": "Where do bicycles go?",
        "choices": [
          "front carriage",
          "ticket office",
          "rear carriage"
        ]
      }
    ],
    "practice": "Ask a station worker to confirm the platform and explain the bicycle rule.",
    "words": [
      [
        "instead of",
        "вместо"
      ],
      [
        "departure",
        "отправление"
      ],
      [
        "rear carriage",
        "последний вагон"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-02",
    "area": "travel",
    "level": "A2–B1",
    "title": "The Hidden Fee",
    "place": "Airport district",
    "reading": "The basic ticket costs 42 euros. A cabin bag costs 18 euros each way. A return journey with one cabin bag in both directions therefore costs 78 euros before airport transport. Changes are not included.",
    "audio": null,
    "questions": [
      {
        "prompt": "What is the bag cost each way?",
        "choices": [
          "36 euros",
          "42 euros",
          "18 euros"
        ]
      },
      {
        "prompt": "What is the return total stated?",
        "choices": [
          "78 euros",
          "60 euros",
          "42 euros"
        ]
      },
      {
        "prompt": "What is excluded?",
        "choices": [
          "the flight",
          "airport transport",
          "the cabin bag in the quoted total"
        ]
      }
    ],
    "practice": "Write a polite message asking whether a checked bag is included and comparing two options.",
    "words": [
      [
        "each way",
        "в одну сторону"
      ],
      [
        "included",
        "включено"
      ],
      [
        "before",
        "без учёта"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-03",
    "area": "travel",
    "level": "B1–B2",
    "title": "A Night in the Wrong City",
    "place": "Borderlands",
    "reading": "Our first train was delayed by ninety minutes. By the time we arrived at the interchange, the last onward train had left. The operator offered accommodation because both legs were on one booking, but it did not cover passengers travelling on separate tickets.",
    "audio": null,
    "questions": [
      {
        "prompt": "What happened first?",
        "choices": [
          "Everyone found a hotel.",
          "The first train was delayed.",
          "The onward train arrived."
        ]
      },
      {
        "prompt": "Who received accommodation?",
        "choices": [
          "all passengers",
          "only people on separate tickets",
          "passengers on one booking"
        ]
      },
      {
        "prompt": "Why was the onward journey impossible that night?",
        "choices": [
          "The last train had left.",
          "The hotel was full.",
          "The first train was cancelled."
        ]
      }
    ],
    "practice": "Retell the incident using past perfect, then negotiate alternative transport.",
    "words": [
      [
        "onward",
        "дальнейший"
      ],
      [
        "interchange",
        "пересадочная станция"
      ],
      [
        "cover",
        "покрывать"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-04",
    "area": "travel",
    "level": "B2–C1",
    "title": "The Quiet Coast",
    "place": "Coastal realm",
    "reading": "The council proposes restricting cars in the historic centre during summer. Local businesses fear fewer customers, while residents argue that quieter streets could attract visitors. The trial would last six weeks, with exceptions for deliveries and mobility needs.",
    "audio": null,
    "questions": [
      {
        "prompt": "What is proposed?",
        "choices": [
          "a temporary car restriction",
          "a permanent closure of shops",
          "free parking for all"
        ]
      },
      {
        "prompt": "What is the residents' argument?",
        "choices": [
          "Deliveries should be banned.",
          "Quieter streets may attract visitors.",
          "No visitors should come."
        ]
      },
      {
        "prompt": "What is the duration?",
        "choices": [
          "six months",
          "one year",
          "six weeks"
        ]
      }
    ],
    "practice": "Prepare a balanced 180-word consultation response with a concession and an alternative.",
    "words": [
      [
        "restriction",
        "ограничение"
      ],
      [
        "exception",
        "исключение"
      ],
      [
        "consultation",
        "обсуждение"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-05",
    "area": "travel",
    "level": "C1–C2",
    "title": "The Ethics of Tourism",
    "place": "World council",
    "reading": "A destination can be both economically dependent on tourism and vulnerable to its success. Visitor levies may fund infrastructure, yet their effectiveness depends on how revenue is allocated. A blanket cap may reduce congestion without addressing seasonal employment insecurity.",
    "audio": null,
    "questions": [
      {
        "prompt": "What tension is described?",
        "choices": [
          "Tourism has no economic value.",
          "All residents oppose visitors.",
          "Economic dependence versus vulnerability."
        ]
      },
      {
        "prompt": "What determines the usefulness of levies?",
        "choices": [
          "allocation of revenue",
          "the colour of tickets",
          "the name of the destination"
        ]
      },
      {
        "prompt": "What may a cap fail to address?",
        "choices": [
          "the existence of tourists",
          "seasonal employment insecurity",
          "all congestion by definition"
        ]
      }
    ],
    "practice": "Argue for a nuanced policy, explaining assumptions and limitations in 200–250 words.",
    "words": [
      [
        "levy",
        "сбор"
      ],
      [
        "blanket cap",
        "единый лимит"
      ],
      [
        "allocate",
        "распределять"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-06",
    "area": "work",
    "level": "A1–A2",
    "title": "First Shift",
    "place": "Workshop quarter",
    "reading": "Your shift starts at 8:00. Bring your badge and wear closed shoes. The break is at 11:30. Ask Nina if you need help. The staff entrance is behind the building.",
    "audio": null,
    "questions": [
      {
        "prompt": "When does work start?",
        "choices": [
          "9:00",
          "8:00",
          "11:30"
        ]
      },
      {
        "prompt": "What must you bring?",
        "choices": [
          "lunch for everyone",
          "a new uniform",
          "badge"
        ]
      },
      {
        "prompt": "Who can help?",
        "choices": [
          "Nina",
          "the customer",
          "nobody"
        ]
      }
    ],
    "practice": "Introduce yourself to Nina and ask two polite questions about your shift.",
    "words": [
      [
        "shift",
        "смена"
      ],
      [
        "badge",
        "пропуск"
      ],
      [
        "staff entrance",
        "служебный вход"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-07",
    "area": "work",
    "level": "A2–B1",
    "title": "The Job Interview",
    "place": "Career district",
    "reading": "The role involves checking orders, answering customer questions and occasionally working Saturdays. Training is provided during the first week. Applicants should describe a time they solved a problem, rather than simply listing strengths.",
    "audio": null,
    "questions": [
      {
        "prompt": "What is occasional?",
        "choices": [
          "Saturday work",
          "training every Saturday",
          "checking no orders"
        ]
      },
      {
        "prompt": "When is training?",
        "choices": [
          "before applying",
          "first week",
          "after a year"
        ]
      },
      {
        "prompt": "What example is requested?",
        "choices": [
          "a list of favourite films",
          "salary history",
          "a problem solved"
        ]
      }
    ],
    "practice": "Role-play the interview and give a short STAR example with a specific result.",
    "words": [
      [
        "occasionally",
        "иногда"
      ],
      [
        "applicant",
        "кандидат"
      ],
      [
        "strength",
        "сильная сторона"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-08",
    "area": "work",
    "level": "B1–B2",
    "title": "The Misunderstood Email",
    "place": "Office tower",
    "reading": "Sam wrote that the report was due by Friday. Lee interpreted this as any time before midnight, but Sam needed it for a meeting at 10 a.m. on Friday. Both agree that future messages should state the exact deadline and time zone.",
    "audio": null,
    "questions": [
      {
        "prompt": "What caused the misunderstanding?",
        "choices": [
          "a missing report format",
          "a broken laptop",
          "an ambiguous deadline"
        ]
      },
      {
        "prompt": "When was the meeting?",
        "choices": [
          "Friday at 10 a.m.",
          "Thursday at midnight",
          "Saturday morning"
        ]
      },
      {
        "prompt": "What is the agreed improvement?",
        "choices": [
          "use only verbal messages",
          "state exact deadline and time zone",
          "stop writing emails"
        ]
      }
    ],
    "practice": "Write a diplomatic clarification email and propose a precise deadline convention.",
    "words": [
      [
        "due by",
        "к сроку"
      ],
      [
        "interpret",
        "толковать"
      ],
      [
        "deadline",
        "крайний срок"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-09",
    "area": "work",
    "level": "B2–C1",
    "title": "The Team Conflict",
    "place": "Guild hall",
    "reading": "One colleague wants to release a feature immediately; another argues that a known accessibility issue must be fixed first. A limited internal trial could provide useful feedback without exposing customers to the problem. The manager asks for a decision based on risk, not seniority.",
    "audio": null,
    "questions": [
      {
        "prompt": "What is disputed?",
        "choices": [
          "the team's name",
          "release timing",
          "office furniture"
        ]
      },
      {
        "prompt": "What compromise is suggested?",
        "choices": [
          "public release without checks",
          "cancel all development",
          "an internal trial"
        ]
      },
      {
        "prompt": "What should guide the decision?",
        "choices": [
          "risk",
          "seniority",
          "personal popularity"
        ]
      }
    ],
    "practice": "Present both perspectives and negotiate a compromise in a 10-minute role-play.",
    "words": [
      [
        "accessibility",
        "доступность"
      ],
      [
        "seniority",
        "старшинство"
      ],
      [
        "trial",
        "пробный запуск"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-10",
    "area": "work",
    "level": "C1–C2",
    "title": "The Cost of Efficiency",
    "place": "Executive chamber",
    "reading": "A productivity initiative reduced average handling time by twelve percent. However, repeat customer contacts increased. The headline metric therefore conceals a possible transfer of work rather than a reduction in it. The review should examine total resolution time and customer outcomes.",
    "audio": null,
    "questions": [
      {
        "prompt": "What improved?",
        "choices": [
          "average handling time",
          "all customer outcomes",
          "staff retention"
        ]
      },
      {
        "prompt": "What increased?",
        "choices": [
          "training time",
          "repeat contacts",
          "the number of offices"
        ]
      },
      {
        "prompt": "What should the review assess?",
        "choices": [
          "only the headline metric",
          "the colour of dashboards",
          "total resolution time"
        ]
      }
    ],
    "practice": "Draft a 200-word briefing that separates evidence, interpretation and recommendation.",
    "words": [
      [
        "headline metric",
        "главный показатель"
      ],
      [
        "conceal",
        "скрывать"
      ],
      [
        "resolution time",
        "время решения"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-11",
    "area": "life",
    "level": "A1–A2",
    "title": "The Apartment Key",
    "place": "Residential quarter",
    "reading": "The flat is available on Monday. Rent includes water, but electricity is separate. The key must be collected from the office before 17:00. Bring a photo ID.",
    "audio": null,
    "questions": [
      {
        "prompt": "When is the flat available?",
        "choices": [
          "Friday",
          "Sunday",
          "Monday"
        ]
      },
      {
        "prompt": "Which bill is separate?",
        "choices": [
          "electricity",
          "water",
          "both included"
        ]
      },
      {
        "prompt": "What is needed for the key?",
        "choices": [
          "a shopping list",
          "photo ID",
          "a bicycle"
        ]
      }
    ],
    "practice": "Ask the landlord about bills, the key and viewing times.",
    "words": [
      [
        "rent",
        "аренда"
      ],
      [
        "collect",
        "забрать"
      ],
      [
        "separate",
        "отдельный"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-12",
    "area": "life",
    "level": "A2–B1",
    "title": "The Missing Deposit",
    "place": "Housing district",
    "reading": "A tenant paid a deposit and received a receipt. The landlord later requested the same payment again. The tenant has a bank statement and wants to clarify the issue without accusing anyone of dishonesty.",
    "audio": null,
    "questions": [
      {
        "prompt": "What was already paid?",
        "choices": [
          "a repair invoice",
          "the deposit",
          "next year's rent"
        ]
      },
      {
        "prompt": "What evidence is available?",
        "choices": [
          "only a rumour",
          "a bus ticket",
          "receipt and bank statement"
        ]
      },
      {
        "prompt": "What tone is appropriate?",
        "choices": [
          "polite clarification",
          "an immediate insult",
          "an unrelated complaint"
        ]
      }
    ],
    "practice": "Write an email explaining the payment and asking the landlord to check their records.",
    "words": [
      [
        "deposit",
        "залог"
      ],
      [
        "receipt",
        "квитанция"
      ],
      [
        "statement",
        "выписка"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-13",
    "area": "life",
    "level": "B1–B2",
    "title": "The Appointment Maze",
    "place": "Town hall",
    "reading": "The office accepts appointments only. If a document is missing, visitors may upload it within five working days rather than book a new appointment. A confirmation email is sent after the upload is reviewed.",
    "audio": null,
    "questions": [
      {
        "prompt": "What is required to visit?",
        "choices": [
          "appointment",
          "a walk-in ticket",
          "an invitation from a friend"
        ]
      },
      {
        "prompt": "How long can missing documents be uploaded?",
        "choices": [
          "one hour",
          "five working days",
          "five calendar months"
        ]
      },
      {
        "prompt": "When is confirmation sent?",
        "choices": [
          "before upload",
          "never",
          "after review"
        ]
      }
    ],
    "practice": "Explain the procedure to a friend using conditionals and passive voice.",
    "words": [
      [
        "working day",
        "рабочий день"
      ],
      [
        "upload",
        "загрузить"
      ],
      [
        "confirmation",
        "подтверждение"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-14",
    "area": "life",
    "level": "B2–C1",
    "title": "Neighbourhood Agreement",
    "place": "Community square",
    "reading": "Residents disagree about noise in the shared garden. Some work night shifts and need quiet in the morning; others have children who play after school. A proposed agreement sets quiet hours but allows occasional events with advance notice.",
    "audio": null,
    "questions": [
      {
        "prompt": "Why do some need morning quiet?",
        "choices": [
          "school holidays",
          "they own the garden",
          "night shifts"
        ]
      },
      {
        "prompt": "What does the proposal allow?",
        "choices": [
          "occasional events with notice",
          "unlimited noise",
          "no use of the garden"
        ]
      },
      {
        "prompt": "What is the shared goal?",
        "choices": [
          "selling the garden",
          "a workable compromise",
          "punishing all residents"
        ]
      }
    ],
    "practice": "Facilitate a meeting and summarise the agreement with tactful language.",
    "words": [
      [
        "shared",
        "общий"
      ],
      [
        "advance notice",
        "предварительное уведомление"
      ],
      [
        "workable",
        "осуществимый"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-15",
    "area": "life",
    "level": "C1–C2",
    "title": "The Belonging Question",
    "place": "City forum",
    "reading": "Integration is often framed as an individual's adaptation to a new society. Yet institutions shape access to language learning, employment and participation. Treating belonging solely as personal effort risks overlooking structural barriers, without denying the importance of individual agency.",
    "audio": null,
    "questions": [
      {
        "prompt": "What does the passage challenge?",
        "choices": [
          "all personal effort",
          "a purely individual account of integration",
          "the existence of language learning"
        ]
      },
      {
        "prompt": "What shapes access?",
        "choices": [
          "only weather",
          "only vocabulary tests",
          "institutions"
        ]
      },
      {
        "prompt": "What is not denied?",
        "choices": [
          "individual agency",
          "the existence of barriers",
          "the relevance of institutions"
        ]
      }
    ],
    "practice": "Discuss how individual agency and institutions interact, avoiding false dichotomies.",
    "words": [
      [
        "belonging",
        "принадлежность"
      ],
      [
        "agency",
        "способность действовать"
      ],
      [
        "structural barrier",
        "структурное препятствие"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-16",
    "area": "mystery",
    "level": "A1–A2",
    "title": "The Blue Envelope",
    "place": "Detective alley",
    "reading": "A blue envelope is on the kitchen table. It has no name. Inside is a note: Meet me by the clock at six. Bring the small red key. The clock is in the town square.",
    "audio": null,
    "questions": [
      {
        "prompt": "What colour is the envelope?",
        "choices": [
          "blue",
          "red",
          "green"
        ]
      },
      {
        "prompt": "Where is the meeting?",
        "choices": [
          "in the kitchen",
          "by the town square clock",
          "at the station"
        ]
      },
      {
        "prompt": "What should be brought?",
        "choices": [
          "blue bag",
          "a book",
          "small red key"
        ]
      }
    ],
    "practice": "Describe the clues and ask who might have sent the note.",
    "words": [
      [
        "envelope",
        "конверт"
      ],
      [
        "clue",
        "улика"
      ],
      [
        "town square",
        "городская площадь"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-17",
    "area": "mystery",
    "level": "A2–B1",
    "title": "The Missing Witness",
    "place": "Old city",
    "reading": "A witness says she left the café at nine. A receipt shows she paid at 8:48. The bus driver remembers a passenger wearing a red coat at 9:05, but cannot identify her face. The detective has not yet established whether the passenger was the witness.",
    "audio": null,
    "questions": [
      {
        "prompt": "What time is on the receipt?",
        "choices": [
          "9:05",
          "9:48",
          "8:48"
        ]
      },
      {
        "prompt": "What did the driver remember?",
        "choices": [
          "a red coat",
          "the witness's name",
          "her face clearly"
        ]
      },
      {
        "prompt": "What remains uncertain?",
        "choices": [
          "whether the coat was mentioned",
          "whether the passenger was the witness",
          "whether a receipt exists"
        ]
      }
    ],
    "practice": "Retell both accounts using reported speech and distinguish facts from guesses.",
    "words": [
      [
        "witness",
        "свидетель"
      ],
      [
        "establish",
        "установить"
      ],
      [
        "identify",
        "опознать"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-18",
    "area": "mystery",
    "level": "B1–B2",
    "title": "The Locked Archive",
    "place": "Archive wing",
    "reading": "The archive was locked at 18:00. A cleaner found the door open at 18:20. A colleague claims that the key had been returned before six, but the sign-out sheet has an unreadable signature. No item has been confirmed missing.",
    "audio": null,
    "questions": [
      {
        "prompt": "When was the open door found?",
        "choices": [
          "17:20",
          "18:20",
          "18:00"
        ]
      },
      {
        "prompt": "What is unclear?",
        "choices": [
          "the cleaner's discovery",
          "the scheduled closing time",
          "the signature"
        ]
      },
      {
        "prompt": "What is not confirmed?",
        "choices": [
          "any missing item",
          "that the door was open",
          "that the archive existed"
        ]
      }
    ],
    "practice": "Write a neutral incident report using passive and perfect participle clauses.",
    "words": [
      [
        "unreadable",
        "неразборчивый"
      ],
      [
        "sign-out sheet",
        "журнал выдачи"
      ],
      [
        "incident",
        "происшествие"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-19",
    "area": "mystery",
    "level": "B2–C1",
    "title": "The Contradictory Diaries",
    "place": "Fog district",
    "reading": "Two diaries describe the same evening. One records a storm; the other mentions clear skies. The writers were in different districts, and weather records show local showers. The contradiction may be apparent rather than real.",
    "audio": null,
    "questions": [
      {
        "prompt": "What differs?",
        "choices": [
          "weather descriptions",
          "the date",
          "the existence of diaries"
        ]
      },
      {
        "prompt": "What supports reconciliation?",
        "choices": [
          "no weather records",
          "local showers",
          "both writers were in the same room"
        ]
      },
      {
        "prompt": "What is the cautious conclusion?",
        "choices": [
          "one writer must be lying",
          "all diaries are unreliable",
          "both accounts may be accurate"
        ]
      }
    ],
    "practice": "Compare the evidence and propose a testable alternative explanation.",
    "words": [
      [
        "apparent",
        "кажущийся"
      ],
      [
        "reconcile",
        "согласовать"
      ],
      [
        "account",
        "описание"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-20",
    "area": "mystery",
    "level": "C1–C2",
    "title": "The Unreliable Narrator",
    "place": "Midnight library",
    "reading": "The narrator insists that every decision was made reluctantly, yet repeatedly describes the benefits those decisions brought him. The text never directly contradicts his claims. Instead, the gap between self-description and consequence invites the reader to question his account.",
    "audio": null,
    "questions": [
      {
        "prompt": "What invites doubt?",
        "choices": [
          "an explicit confession",
          "a missing final page",
          "gap between claims and consequences"
        ]
      },
      {
        "prompt": "What is not directly present?",
        "choices": [
          "a contradiction of his claims",
          "his self-description",
          "benefits"
        ]
      },
      {
        "prompt": "What interpretation is supported?",
        "choices": [
          "the narrator is omniscient",
          "his account may be self-serving",
          "every statement is proven false"
        ]
      }
    ],
    "practice": "Write a close reading with evidence, an alternative interpretation and limits.",
    "words": [
      [
        "reluctantly",
        "неохотно"
      ],
      [
        "self-serving",
        "своекорыстный"
      ],
      [
        "consequence",
        "последствие"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-21",
    "area": "science",
    "level": "A1–A2",
    "title": "The Broken Robot",
    "place": "Science station",
    "reading": "The robot has two wheels and a small camera. It can move, but it cannot turn left. A technician checks the battery. The battery is full. She will check the left wheel next.",
    "audio": null,
    "questions": [
      {
        "prompt": "What cannot the robot do?",
        "choices": [
          "use two wheels",
          "turn left",
          "move at all"
        ]
      },
      {
        "prompt": "What is full?",
        "choices": [
          "camera",
          "left wheel",
          "battery"
        ]
      },
      {
        "prompt": "What will be checked next?",
        "choices": [
          "left wheel",
          "right camera",
          "the door"
        ]
      }
    ],
    "practice": "Explain the problem and ask the technician for help.",
    "words": [
      [
        "wheel",
        "колесо"
      ],
      [
        "turn",
        "поворачивать"
      ],
      [
        "battery",
        "батарея"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-22",
    "area": "science",
    "level": "A2–B1",
    "title": "Beyond the Stars",
    "place": "Orbital harbour",
    "reading": "A research crew plans to leave orbit on Friday. The water supply is enough for twelve days, but the journey normally takes ten. If the engine test fails, the launch will be postponed. The crew will test the engine on Thursday.",
    "audio": null,
    "questions": [
      {
        "prompt": "How long is the supply?",
        "choices": [
          "twelve days",
          "ten days",
          "two days"
        ]
      },
      {
        "prompt": "What could postpone launch?",
        "choices": [
          "a normal journey",
          "failed engine test",
          "a successful test"
        ]
      },
      {
        "prompt": "When is the test?",
        "choices": [
          "Friday",
          "Monday",
          "Thursday"
        ]
      }
    ],
    "practice": "Use first conditionals to explain a backup plan to the crew.",
    "words": [
      [
        "orbit",
        "орбита"
      ],
      [
        "supply",
        "запас"
      ],
      [
        "postpone",
        "отложить"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-23",
    "area": "science",
    "level": "B1–B2",
    "title": "The Signal from Europa",
    "place": "Deep space",
    "reading": "The team detected an unusual signal. It might have come from the probe, but the same pattern appeared during earlier calibration. Before announcing a discovery, the researchers will repeat the observation using independent equipment.",
    "audio": null,
    "questions": [
      {
        "prompt": "What is one possible source?",
        "choices": [
          "a confirmed alien message",
          "a newspaper",
          "the probe"
        ]
      },
      {
        "prompt": "What appeared earlier?",
        "choices": [
          "the same pattern",
          "a new planet",
          "an announcement"
        ]
      },
      {
        "prompt": "What is planned?",
        "choices": [
          "discard all data",
          "independent repeat observation",
          "immediate certainty"
        ]
      }
    ],
    "practice": "Discuss competing hypotheses using modals of deduction.",
    "words": [
      [
        "probe",
        "зонд"
      ],
      [
        "calibration",
        "калибровка"
      ],
      [
        "independent",
        "независимый"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-24",
    "area": "science",
    "level": "B2–C1",
    "title": "The Climate Model",
    "place": "Observatory",
    "reading": "Two models agree that temperatures are likely to rise under a scenario, but disagree about local rainfall. Their rainfall estimates depend on different assumptions about atmospheric circulation. This agreement on one outcome does not resolve uncertainty about the other.",
    "audio": null,
    "questions": [
      {
        "prompt": "Where do models agree?",
        "choices": [
          "every assumption",
          "likely temperature rise",
          "local rainfall"
        ]
      },
      {
        "prompt": "What explains differing rainfall estimates?",
        "choices": [
          "identical inputs by definition",
          "no modelling",
          "different assumptions"
        ]
      },
      {
        "prompt": "What remains uncertain?",
        "choices": [
          "local rainfall",
          "whether two models exist",
          "whether temperature was discussed"
        ]
      }
    ],
    "practice": "Summarise the findings with appropriate hedging and a recommendation for further research.",
    "words": [
      [
        "estimate",
        "оценка"
      ],
      [
        "circulation",
        "циркуляция"
      ],
      [
        "resolve",
        "устранить"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-25",
    "area": "science",
    "level": "C1–C2",
    "title": "The Replication Crisis",
    "place": "Research citadel",
    "reading": "An influential experiment reported a striking effect. Subsequent studies using larger samples found weaker effects, though their methods were not identical. The discrepancy does not alone establish fraud, nor does the original finding justify ignoring the newer evidence.",
    "audio": null,
    "questions": [
      {
        "prompt": "What changed in subsequent studies?",
        "choices": [
          "larger samples and weaker effects",
          "identical results",
          "no samples"
        ]
      },
      {
        "prompt": "What is not established by discrepancy alone?",
        "choices": [
          "that further studies exist",
          "fraud",
          "that methods differ"
        ]
      },
      {
        "prompt": "What is warranted?",
        "choices": [
          "ignoring newer work",
          "asserting certainty",
          "a careful comparison of evidence"
        ]
      }
    ],
    "practice": "Write a methodological critique with alternative explanations and a cautious conclusion.",
    "words": [
      [
        "replication",
        "воспроизведение"
      ],
      [
        "discrepancy",
        "расхождение"
      ],
      [
        "warrant",
        "давать основание"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-26",
    "area": "culture",
    "level": "A1–A2",
    "title": "A Ticket to the Show",
    "place": "Festival street",
    "reading": "The concert starts at seven. Doors open at six. The ticket is for seat B12. You can buy water inside, but large bags are not allowed.",
    "audio": null,
    "questions": [
      {
        "prompt": "When do doors open?",
        "choices": [
          "seven",
          "eight",
          "six"
        ]
      },
      {
        "prompt": "What is the seat?",
        "choices": [
          "B12",
          "A12",
          "B21"
        ]
      },
      {
        "prompt": "What is not allowed?",
        "choices": [
          "tickets",
          "large bags",
          "water inside"
        ]
      }
    ],
    "practice": "Ask a member of staff about the seat and bag rules.",
    "words": [
      [
        "seat",
        "место"
      ],
      [
        "doors open",
        "открытие дверей"
      ],
      [
        "allowed",
        "разрешено"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-27",
    "area": "culture",
    "level": "A2–B1",
    "title": "The Film Club",
    "place": "Cinema district",
    "reading": "The club will watch a science-fiction film on Saturday. Members will discuss the ending afterwards. Anyone who has seen it should avoid spoilers before the screening. The discussion is optional.",
    "audio": null,
    "questions": [
      {
        "prompt": "What genre is the film?",
        "choices": [
          "romantic comedy",
          "science fiction",
          "historical documentary"
        ]
      },
      {
        "prompt": "When is the discussion?",
        "choices": [
          "before the film",
          "next month",
          "after the film"
        ]
      },
      {
        "prompt": "Is discussion required?",
        "choices": [
          "no",
          "yes",
          "only for new members"
        ]
      }
    ],
    "practice": "Recommend a film without spoilers and give three reasons.",
    "words": [
      [
        "screening",
        "показ"
      ],
      [
        "spoiler",
        "спойлер"
      ],
      [
        "optional",
        "необязательный"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-28",
    "area": "culture",
    "level": "B1–B2",
    "title": "The Forbidden Library",
    "place": "Fantasy realm",
    "reading": "The librarian warns that the oldest books may be borrowed only under supervision. A visitor mistakes this for a ban on reading them. In fact, the rule protects fragile pages while preserving access for researchers.",
    "audio": null,
    "questions": [
      {
        "prompt": "What is permitted?",
        "choices": [
          "supervised borrowing",
          "unrestricted borrowing",
          "destroying fragile pages"
        ]
      },
      {
        "prompt": "What did the visitor mistake the rule for?",
        "choices": [
          "a price increase",
          "a ban on reading",
          "a new opening time"
        ]
      },
      {
        "prompt": "Why does the rule exist?",
        "choices": [
          "prevent all research",
          "replace every book",
          "protect fragile pages while allowing access"
        ]
      }
    ],
    "practice": "Write a fantasy scene where a character clarifies a misleading rule.",
    "words": [
      [
        "supervision",
        "надзор"
      ],
      [
        "fragile",
        "хрупкий"
      ],
      [
        "preserve",
        "сохранять"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-29",
    "area": "culture",
    "level": "B2–C1",
    "title": "The Music Critic",
    "place": "Sound district",
    "reading": "A critic argues that a song's minimal arrangement makes its lyrical ambiguity more noticeable. Another critic hears the same arrangement as repetitive. Both responses concern the same musical feature but assign it different artistic value.",
    "audio": null,
    "questions": [
      {
        "prompt": "What do critics share?",
        "choices": [
          "the same judgement",
          "the same lyrics explanation",
          "attention to the arrangement"
        ]
      },
      {
        "prompt": "What differs?",
        "choices": [
          "artistic evaluation",
          "the song being reviewed",
          "the instrument's existence"
        ]
      },
      {
        "prompt": "What does ambiguity mean?",
        "choices": [
          "absence of sound",
          "more than one plausible meaning",
          "only one literal meaning"
        ]
      }
    ],
    "practice": "Compare two interpretations of a song you know without reproducing its lyrics.",
    "words": [
      [
        "arrangement",
        "аранжировка"
      ],
      [
        "ambiguity",
        "неоднозначность"
      ],
      [
        "repetitive",
        "повторяющийся"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "side-30",
    "area": "culture",
    "level": "C1–C2",
    "title": "The Translation Dilemma",
    "place": "Literary council",
    "reading": "A translator faces a joke whose humour depends on a regional expression. A literal translation preserves its vocabulary but loses the effect; an adapted joke may recreate the effect while changing the cultural reference. The best choice depends on purpose and audience.",
    "audio": null,
    "questions": [
      {
        "prompt": "What can literal translation lose?",
        "choices": [
          "the existence of the text",
          "humorous effect",
          "all vocabulary by definition"
        ]
      },
      {
        "prompt": "What may adaptation change?",
        "choices": [
          "the original author's identity",
          "the language's history",
          "cultural reference"
        ]
      },
      {
        "prompt": "What determines the best choice?",
        "choices": [
          "purpose and audience",
          "one universal rule",
          "word count alone"
        ]
      }
    ],
    "practice": "Defend a translation strategy, considering fidelity, audience and trade-offs.",
    "words": [
      [
        "fidelity",
        "верность оригиналу"
      ],
      [
        "adaptation",
        "адаптация"
      ],
      [
        "trade-off",
        "компромисс"
      ]
    ],
    "boss": false,
    "reward": 10
  },
  {
    "id": "raid-01",
    "area": "mystery",
    "level": "B1–B2",
    "title": "Raid: The Vanishing Manuscript",
    "place": "Expedition",
    "reading": "The archive register shows that the manuscript was moved to the conservation room on Tuesday. The display case was empty on Wednesday. No removal from the building was authorised.",
    "audio": "I saw a porter carrying a sealed box on Tuesday afternoon. I could not see what was inside. The conservation room was open until five.",
    "questions": [
      {
        "prompt": "Where was the manuscript registered as moved?",
        "choices": [
          "conservation room",
          "the street",
          "a private house"
        ]
      },
      {
        "prompt": "What could the witness not see?",
        "choices": [
          "the time of day",
          "the contents of the box",
          "the porter"
        ]
      },
      {
        "prompt": "What conclusion is justified?",
        "choices": [
          "The porter definitely stole it.",
          "The manuscript was destroyed.",
          "The empty case alone does not establish theft."
        ]
      }
    ],
    "practice": "Write a 180–220-word evidence report, using reported speech, passive and participle clauses. Then give a two-minute oral summary.",
    "words": [
      [
        "register",
        "реестр"
      ],
      [
        "sealed",
        "запечатанный"
      ],
      [
        "authorise",
        "разрешать"
      ]
    ],
    "boss": true,
    "reward": 25,
    "oral": [
      "What is known about the manuscript's location?",
      "Which witness statement is not direct evidence of theft?",
      "What would you investigate next, and why?"
    ]
  },
  {
    "id": "raid-02",
    "area": "science",
    "level": "B2–C1",
    "title": "Raid: The Silent Observatory",
    "place": "Expedition",
    "reading": "A telescope recorded a repeating signal during two nights. The report notes that a cooling unit was operating at the same frequency. A third observation is scheduled with the unit switched off.",
    "audio": "The engineers have not ruled out interference. If the signal disappears with the unit off, we will have stronger evidence for a local explanation. It would still be premature to make a definitive claim.",
    "questions": [
      {
        "prompt": "What is a possible source of interference?",
        "choices": [
          "a confirmed alien source",
          "a missing document",
          "cooling unit"
        ]
      },
      {
        "prompt": "What changes in the third observation?",
        "choices": [
          "the unit is switched off",
          "the telescope is discarded",
          "the frequency is ignored"
        ]
      },
      {
        "prompt": "What would disappearance support?",
        "choices": [
          "certainty of every cause",
          "a local explanation",
          "proof of an alien signal"
        ]
      }
    ],
    "practice": "Present a research plan and write a cautious 200-word conclusion using conditionals and modal deduction.",
    "words": [
      [
        "interference",
        "помехи"
      ],
      [
        "frequency",
        "частота"
      ],
      [
        "premature",
        "преждевременный"
      ]
    ],
    "boss": true,
    "reward": 25,
    "oral": [
      "What alternative explanations could account for the signal?",
      "How would switching off the cooling unit improve the test?",
      "What wording would you use to avoid overstating the result?"
    ]
  },
  {
    "id": "raid-03",
    "area": "travel",
    "level": "A2–B1",
    "title": "Dungeon: The Last Ferry",
    "place": "Expedition",
    "reading": "The ferry timetable lists departures at 16:00 and 18:30. Tickets can be changed before departure. The last bus to the port leaves at 17:40 and takes thirty minutes.",
    "audio": "There is a temporary road closure today. The bus will take forty-five minutes instead of thirty. Passengers for the 18:30 ferry should arrive ten minutes before departure.",
    "questions": [
      {
        "prompt": "When does the last bus leave?",
        "choices": [
          "16:00",
          "17:40",
          "18:30"
        ]
      },
      {
        "prompt": "How long will the bus take today?",
        "choices": [
          "30 minutes",
          "10 minutes",
          "45 minutes"
        ]
      },
      {
        "prompt": "Would arrival at 18:25 meet the stated ferry rule?",
        "choices": [
          "No",
          "Yes",
          "Only if the ferry leaves at 16:00"
        ]
      }
    ],
    "practice": "Write a backup travel plan and role-play changing a ticket.",
    "words": [
      [
        "timetable",
        "расписание"
      ],
      [
        "road closure",
        "перекрытие"
      ],
      [
        "temporary",
        "временный"
      ]
    ],
    "boss": true,
    "reward": 25,
    "oral": [
      "Explain the transport problem in your own words.",
      "What would you ask the ticket office?",
      "Propose an alternative if you cannot catch the ferry."
    ]
  },
  {
    "id": "raid-04",
    "area": "life",
    "level": "A2–B1",
    "title": "Dungeon: The First Flat",
    "place": "Expedition",
    "reading": "The advert lists rent of 750 euros, excluding electricity. A deposit of 750 euros is due after signing. The viewing is on Thursday at 15:00.",
    "audio": "The landlord says the viewing has moved to Friday at the same time. Water is included, but internet is not. Bring identification, and do not transfer the deposit before signing.",
    "questions": [
      {
        "prompt": "When is the new viewing?",
        "choices": [
          "Friday 15:00",
          "Thursday 15:00",
          "Friday 17:00"
        ]
      },
      {
        "prompt": "What is not included according to the call?",
        "choices": [
          "the viewing",
          "internet",
          "water"
        ]
      },
      {
        "prompt": "When is the deposit due?",
        "choices": [
          "before viewing",
          "after one year",
          "after signing"
        ]
      }
    ],
    "practice": "Draft a message confirming the appointment and asking about total monthly costs. Practise a viewing dialogue.",
    "words": [
      [
        "viewing",
        "просмотр жилья"
      ],
      [
        "identification",
        "удостоверение личности"
      ],
      [
        "sign",
        "подписать"
      ]
    ],
    "boss": true,
    "reward": 25,
    "oral": [
      "Confirm the new viewing date and time.",
      "Ask three questions about the rent and bills.",
      "Explain why you would wait until signing before making a payment."
    ]
  },
  {
    "id": "raid-05",
    "area": "work",
    "level": "B1–B2",
    "title": "Dungeon: The Warehouse Incident",
    "place": "Expedition",
    "reading": "A delivery was scheduled for 10:00. The loading area was temporarily closed for inspection until 10:30. The supplier's driver arrived at 9:55 and waited outside.",
    "audio": "I told the driver to wait near the entrance. The inspector finished at half past ten. By then the driver had called the office twice, because nobody had updated the delivery schedule.",
    "questions": [
      {
        "prompt": "Why was loading delayed?",
        "choices": [
          "the driver arrived late",
          "the order did not exist",
          "inspection"
        ]
      },
      {
        "prompt": "How many calls had been made?",
        "choices": [
          "two",
          "one",
          "three"
        ]
      },
      {
        "prompt": "What process failed?",
        "choices": [
          "opening the office",
          "updating the delivery schedule",
          "checking the driver's identity"
        ]
      }
    ],
    "practice": "Write an incident report and suggest two process improvements. Explain them aloud.",
    "words": [
      [
        "loading area",
        "зона погрузки"
      ],
      [
        "inspection",
        "проверка"
      ],
      [
        "schedule",
        "расписание"
      ]
    ],
    "boss": true,
    "reward": 25,
    "oral": [
      "Retell what happened using Past Perfect and Past Simple.",
      "Explain the misunderstanding without blaming the driver.",
      "Suggest a specific improvement to the delivery procedure."
    ]
  },
  {
    "id": "raid-06",
    "area": "culture",
    "level": "B1–B2",
    "title": "Dungeon: The Library of Echoes",
    "place": "Expedition",
    "reading": "A fictional library catalogue says that the silver book can be read in the east room. Visitors must return it before the evening bell. A marginal note suggests that a reference in the book points to another catalogue entry.",
    "audio": "The bell was delayed last night because the keeper was repairing the clock. The book was returned before the actual bell, but after its usual time. We need to clarify whether the rule refers to the bell itself or a fixed time.",
    "questions": [
      {
        "prompt": "Where can the book be read?",
        "choices": [
          "west tower",
          "east room",
          "outside the building"
        ]
      },
      {
        "prompt": "Why was the bell delayed?",
        "choices": [
          "a missing book",
          "a new catalogue",
          "clock repair"
        ]
      },
      {
        "prompt": "What is ambiguous?",
        "choices": [
          "whether the deadline is the bell or a fixed time",
          "the colour of the book",
          "whether a bell exists"
        ]
      }
    ],
    "practice": "Write a fantasy scene resolving the ambiguity using relative clauses and reported speech.",
    "words": [
      [
        "catalogue",
        "каталог"
      ],
      [
        "marginal note",
        "заметка на полях"
      ],
      [
        "keeper",
        "хранитель"
      ]
    ],
    "boss": true,
    "reward": 25,
    "oral": [
      "Explain the ambiguous rule from both perspectives.",
      "What evidence would help clarify it?",
      "Propose a new wording that prevents future confusion."
    ]
  },
  {
    "id": "raid-07",
    "area": "science",
    "level": "C1–C2",
    "title": "Raid: The Disputed Study",
    "place": "Expedition",
    "reading": "A pilot study reports an improvement after a new learning method. Its participants volunteered, and there was no control group. The authors describe the result as promising, not conclusive.",
    "audio": "A reviewer points out that motivated volunteers may improve regardless of the intervention. She recommends a larger controlled study, with a pre-specified outcome and a comparison group.",
    "questions": [
      {
        "prompt": "What limitation is stated?",
        "choices": [
          "no control group",
          "no participants",
          "all results were falsified"
        ]
      },
      {
        "prompt": "What alternative explanation is offered?",
        "choices": [
          "the study was never conducted",
          "volunteer motivation",
          "the intervention cannot work"
        ]
      },
      {
        "prompt": "What does the reviewer recommend?",
        "choices": [
          "unconditional acceptance",
          "discarding all research",
          "a larger controlled study"
        ]
      }
    ],
    "practice": "Write a 220-word peer-review summary distinguishing evidence and inference, then defend your recommendation.",
    "words": [
      [
        "pilot study",
        "пилотное исследование"
      ],
      [
        "intervention",
        "вмешательство"
      ],
      [
        "pre-specified",
        "заранее определённый"
      ]
    ],
    "boss": true,
    "reward": 25,
    "oral": [
      "What is the strongest limitation of the pilot study?",
      "Explain a competing explanation for the result.",
      "Defend a study design that could address the limitation."
    ]
  },
  {
    "id": "raid-08",
    "area": "work",
    "level": "B2–C1",
    "title": "Raid: The Boardroom Decision",
    "place": "Expedition",
    "reading": "The team can reduce costs by automating routine replies. A trial shows faster first responses, but complex cases still require staff. The proposal does not yet include a way to measure whether customers' problems are actually resolved.",
    "audio": "Our support lead is concerned that speed may be mistaken for quality. She suggests tracking repeat contacts, resolution rates and escalations during a limited trial before expanding the system.",
    "questions": [
      {
        "prompt": "What does the trial show?",
        "choices": [
          "all problems solved",
          "no need for staff",
          "faster first responses"
        ]
      },
      {
        "prompt": "What concern is raised?",
        "choices": [
          "speed may be confused with quality",
          "customers never need replies",
          "all automation is illegal"
        ]
      },
      {
        "prompt": "What should be tracked?",
        "choices": [
          "only staff attendance",
          "resolution and repeat contacts",
          "only screen colour"
        ]
      }
    ],
    "practice": "Present a balanced business recommendation with metrics, risks and safeguards.",
    "words": [
      [
        "escalation",
        "передача на следующий уровень"
      ],
      [
        "resolution",
        "решение"
      ],
      [
        "routine",
        "рутинный"
      ]
    ],
    "boss": true,
    "reward": 25,
    "oral": [
      "What does the trial show, and what does it not show?",
      "What outcome measures should be added?",
      "Respond to a colleague who wants to expand immediately."
    ]
  },
  {
    "id": "raid-09",
    "area": "culture",
    "level": "C1–C2",
    "title": "Raid: The Lost Translation",
    "place": "Expedition",
    "reading": "A fictional poem relies on a double meaning of a word referring both to a river bank and a financial institution. A translator can preserve one sense literally but may need a different image to retain the pun.",
    "audio": "The editor says the target readers may not recognise a literal pun. She proposes a footnote for a scholarly edition and an adapted wordplay for a performance, where timing and immediate comprehension matter.",
    "questions": [
      {
        "prompt": "What makes the translation difficult?",
        "choices": [
          "a spelling mistake only",
          "double meaning",
          "the absence of words"
        ]
      },
      {
        "prompt": "What is suggested for scholarly use?",
        "choices": [
          "omit the poem",
          "replace all imagery",
          "footnote"
        ]
      },
      {
        "prompt": "Why adapt for performance?",
        "choices": [
          "timing and immediate comprehension",
          "to remove every meaning",
          "to change the author's biography"
        ]
      }
    ],
    "practice": "Explain and defend two translation choices for different audiences in 200–250 words.",
    "words": [
      [
        "pun",
        "каламбур"
      ],
      [
        "scholarly",
        "научный"
      ],
      [
        "wordplay",
        "игра слов"
      ]
    ],
    "boss": true,
    "reward": 25,
    "oral": [
      "Explain the pun in simple terms without changing its meaning.",
      "How would a scholarly reader's needs differ from a theatre audience's?",
      "Defend one adaptation and acknowledge its limitations."
    ]
  },
  {
    "id": "raid-10",
    "area": "life",
    "level": "C1–C2",
    "title": "Raid: The Community Assembly",
    "place": "Expedition",
    "reading": "The proposed community centre would offer language classes and meeting space. Its budget covers the building but not ongoing staff costs. A survey found broad support, although responses came mostly from existing community groups.",
    "audio": "The coordinator supports the idea but warns that the survey may underrepresent people who are not already connected. She suggests a second consultation and a funding plan before a final commitment.",
    "questions": [
      {
        "prompt": "What is not covered?",
        "choices": [
          "ongoing staff costs",
          "the building",
          "all costs"
        ]
      },
      {
        "prompt": "Who may be underrepresented?",
        "choices": [
          "only staff",
          "people outside existing groups",
          "all respondents"
        ]
      },
      {
        "prompt": "What is recommended before commitment?",
        "choices": [
          "ignore cost",
          "approve without evidence",
          "further consultation and funding plan"
        ]
      }
    ],
    "practice": "Prepare a 250-word policy memo and a three-minute presentation responding to a sceptical question.",
    "words": [
      [
        "ongoing",
        "постоянный"
      ],
      [
        "underrepresent",
        "недостаточно представлять"
      ],
      [
        "commitment",
        "обязательство"
      ]
    ],
    "boss": true,
    "reward": 25,
    "oral": [
      "Describe the proposal and its unresolved funding issue.",
      "How might the sample bias the consultation findings?",
      "Respond to the objection that another consultation would cause unnecessary delay."
    ]
  }
];
