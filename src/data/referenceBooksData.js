// ==============================================================================
// Reference Books Data Module
// Sources:
// 1. "Your Speaking Voice: Tips for Adding Strength and Authority to Your Voice"
//    (Toastmasters International, Item 199)
// 2. "Articulation and Voice Exercises"
//    (William & Mary Writing Resources Center, 2018 — CC BY-NC-SA 4.0)
// ==============================================================================

export const REFERENCE_BOOKS_META = [
  {
    id: 'toastmasters-199',
    title: 'Your Speaking Voice',
    subtitle: 'Tips for Adding Strength and Authority to Your Voice',
    author: 'Toastmasters International (Item 199)',
    pages: 22,
    fileName: '199-your-speaking-voice.pdf',
    summary:
      'Complete vocal mechanics manual covering diaphragmatic breath support, 6-step throat relaxation, 10 volume-building breathing drills, pitch & forward projection, lip/tongue/jaw gymnastics, 120–160 WPM pacing calibration, vocal variety passages, and the 24-point Speech Profile diagnostic.'
  },
  {
    id: 'wm-articulation',
    title: 'Articulation and Voice Exercises',
    subtitle: '29 Precision Diction & Consonant-Agility Drills',
    author: 'William & Mary Writing Resources Center (2018)',
    pages: 1,
    fileName: 'articulation-and-voice-exercises.pdf',
    summary:
      'Curated set of 29 classic precision-articulation phrases targeting plosives, sibilants, th/st consonant clusters, rhotic/lateral agility, and multi-line breath cadence.'
  }
];

export const VOICE_PILLARS = [
  {
    title: 'Pleasant',
    description: 'Conveys a genuine sense of warmth and cordiality rather than harshness or tension.'
  },
  {
    title: 'Natural',
    description: 'Reflects your true personality and sincerity—free of artificial stiffness.'
  },
  {
    title: 'Dynamic',
    description: 'Projects force, vitality, and authority—even when speaking softly.'
  },
  {
    title: 'Expressive',
    description: 'Portrays shades of meaning through pitch, timing, and volume rather than a flat monotone.'
  },
  {
    title: 'Easily Heard',
    description: 'Backed by diaphragmatic breath support, proper projection, and crisp articulation.'
  }
];

export const ARTICULATION_THREE_CONDITIONS = [
  {
    step: 1,
    title: 'Accurately Formed',
    detail: 'Correctly shape every sound with deliberate positioning of the lips, tongue, teeth, and palate.'
  },
  {
    step: 2,
    title: 'Sufficiently Supported by Breath',
    detail: 'Anchor the sound on a steady diaphragmatic column of air so phrases never fade at the end.'
  },
  {
    step: 3,
    title: 'Completely Finished',
    detail: 'Finish final consonants cleanly—never swallow, mumble, or drop word endings ("Mumblitis").'
  }
];

export const VOICE_MECHANICS_SUMMARY = [
  {
    title: 'Diaphragmatic Breath Column',
    detail:
      'When inhaling, the abdominal wall expands and the dome-shaped diaphragm flattens. When exhaling, the diaphragm rises and pushes a steady column of air upward. Keep shoulders still—rising shoulders indicate shallow chest breathing.'
  },
  {
    title: 'Phonation (Vocal Cord Vibration)',
    detail:
      'Exhaled air pushes against the vocal cords, momentarily separating them before elasticity pulls them together, generating sound waves.'
  },
  {
    title: 'Resonation (Throat, Mouth & Nasal Cavities)',
    detail:
      'Like brass or woodwind chambers, your pharynx, oral cavity, and nasal passages reinforce and amplify tone. Relaxing throat muscles unlocks rich, open resonance.'
  }
];

export const RELAXATION_WARNING =
  'Vocal Safety Guideline: Perform voice exercises in brief stints (5 minutes or less) spaced throughout the day. If your voice tires or your throat feels rough or scratchy, stop immediately and rest.';

export const VOICE_RELAXATION_STEPS = [
  {
    step: 1,
    title: 'Throat Tension Audit',
    instruction:
      'Standing or sitting comfortably, place your hands lightly on your throat muscles and speak in a normal tone. Notice any throat tenseness or jaw tightness.'
  },
  {
    step: 2,
    title: 'Yawn & "Ho-Hum" Jaw Waggle',
    instruction:
      'Yawn widely. Finish the yawn with an easy "ho-hum," prolonging the "hum" for several seconds. Drop your jaw as far as it goes without strain, waggle it side to side, and keep humming with lips closed and jaw loose.'
  },
  {
    step: 3,
    title: 'Repeat Yawn & Hum Release',
    instruction:
      'Repeat the yawning and humming cycle. Notice how your throat muscles loosen and how comfortable your throat feels once strain is removed.'
  },
  {
    step: 4,
    title: 'Open-Jaw Resonance Words',
    instruction:
      'Retaining that loose, relaxed feeling, say slowly with exaggerated jaw drop and lip movement: "hang, harm, lane, main, lone, loom." If your throat tires, stop and yawn again.',
    practiceTokens: ['hang', 'harm', 'lane', 'main', 'lone', 'loom']
  },
  {
    step: 5,
    title: 'Gentle Throat Muscle Kneading',
    instruction:
      'Lightly knead the external throat muscles with your fingertips to release residual muscular tightness.'
  },
  {
    step: 6,
    title: 'Prolonged Equal-Length Vowel Flow',
    instruction:
      'Slowly repeat with dropped jaw and relaxed throat, giving each sound equal sustained length: "nah, nay, nee, no, noo."',
    practiceTokens: ['nah', 'nay', 'nee', 'no', 'noo']
  }
];

export const BREATHING_EXERCISES = [
  {
    id: 1,
    title: 'Complete Exhalation Vacuum Reset',
    instruction:
      'Exhale all air from your lungs and keep pushing until nothing remains. Automatically inhale deeply and observe how air rushes in to satisfy your lungs. Repeat 3–4 times max.'
  },
  {
    id: 2,
    title: 'Progressive Breath-Hold Control (15s → 60s)',
    instruction:
      'Exhale comfortably, take a moderate breath (do not overfill), hold for 15 seconds, and exhale quietly. Over days, build gradually to 20s, 30s, 45s, and 60s to strengthen diaphragmatic control.'
  },
  {
    id: 3,
    title: 'Five Quick Diaphragmatic Gasps & Puffs',
    instruction:
      'Stand erect and inhale in 5 quick, short gasps through an open mouth to capacity, then exhale in 5 quick puffs. Next, repeat gasping and puffing through your nose with mouth closed.'
  },
  {
    id: 4,
    title: 'Hearty "Ha Ha Ha" Exhalation',
    instruction:
      'Laugh heartily with a big "Ha Ha Ha" all the way to complete exhalation, then inhale deeply and quickly.'
  },
  {
    id: 5,
    title: 'Silent Nose Laugh',
    instruction:
      'Close your lips and laugh soundlessly through your nose. This engages the diaphragm while promoting finer breath control.'
  },
  {
    id: 6,
    title: 'Supine Book-on-Diaphragm Drill',
    instruction:
      'Lie on your back with a book resting on your abdomen. Relax completely. Watch the book rise as you inhale and flatten your abdomen as you exhale until abdominal expansion becomes automatic.'
  },
  {
    id: 7,
    title: 'Limp Waist-Bend Release',
    instruction:
      'Stand and bend over at the waist as if to touch your toes, hanging completely limp for one full minute while breath expels naturally. Straighten and repeat.'
  },
  {
    id: 8,
    title: 'Ceiling Yawn & Sustained "Ah"',
    instruction:
      'Stand with hands on hips, lean head back toward the ceiling, and yawn so your waist expands. On the exhale, sustain a smooth "ah" for as long as comfortable without strain.'
  },
  {
    id: 9,
    title: 'Single-Breath Counting (1–5, then 1–10)',
    instruction:
      'Stand, take a deep breath, and count aloud from 1 to 5 on a single easy exhalation. Repeat counting from 1 to 10 without strain.'
  },
  {
    id: 10,
    title: 'Mixed-Sentence Single-Breath Reading',
    instruction:
      'Read a paragraph containing both short and long sentences aloud. Inhale quietly before each sentence and control your exhalation to finish the entire sentence cleanly—keeping breaths silent near microphones.'
  }
];

export const PITCH_AND_PROJECTION_DRILLS = [
  {
    id: 'pitch-range',
    category: 'Pitch Control',
    title: 'Establish & Lower Natural Pitch Range',
    instruction:
      'Sing "ah" at a comfortable note, then step down one note at a time without strain, then step upward to find your full range. If your everyday pitch is too high, consciously lower it a half-tone at a time in conversation with careful enunciation.',
    sample: {
      hasPitchLadder: true,
      steps: [
        { short: 'Center', cue: 'Comfortable "Ahhh"', baritone: 'D3', alto: 'A3' },
        { short: 'Down 1', cue: 'Relaxed chest', baritone: 'C3', alto: 'G3' },
        { short: 'Down 2', cue: 'Warm floor (no strain)', baritone: 'B2', alto: 'F3' },
        { short: 'Center', cue: 'Reset to home', baritone: 'D3', alto: 'A3' },
        { short: 'Up 1', cue: 'Open throat', baritone: 'E3', alto: 'B3' },
        { short: 'Up 2', cue: 'Clear upper range', baritone: 'F#3', alto: 'C#4' },
        { short: '−½ Tone', cue: 'Executive anchor', baritone: 'C#3', alto: 'G#3' }
      ],
      spokenCue: 'Now carry that −½ tone grounded resonance into a real sentence with crisp consonant endings:',
      conversationSample:
        'Good morning everyone. Let us align on the three priorities that matter most this quarter, and lock in clear ownership before we close.'
    }
  },
  {
    id: 'pitch-volume-ah',
    category: 'Pitch Control',
    title: 'Dynamic "Ah" Volume & Pitch Ladder',
    instruction:
      'Sing "ah" at normal volume and smoothly increase loudness until just before strain. Repeat at varied higher and lower pitch levels—then apply the same relaxed control while reciting letters, numbers, days of the week, or months.',
    sample: {
      hasPitchLadder: true,
      spokenCue: 'Practice smooth volume swells without throat tension on this counting & calendar drill:',
      conversationSample:
        'Monday, Tuesday, Wednesday, Thursday, Friday. One, two, three, four, five — steady breath, resonant chest, zero throat strain.'
    }
  },
  {
    id: 'constriction-reduction',
    category: 'Forward Projection',
    title: '3-Stage Constriction Reduction (Lying → Sitting → Standing)',
    instruction:
      'Stage A (Lying): Breathe abdominally with hanging open jaw, exhale with a breathy sigh "ah," then count slowly 1–5. Stage B (Sitting): Count 1–5 with full voice. Stage C (Standing): Build to open phonation counting to 100, taking a fresh breath every 5 numbers.',
    sample: {
      hasPitchLadder: false,
      spokenCue: 'Exhale with an open, unhurried sigh into full, relaxed voice:',
      conversationSample:
        'Ahhh... One, two, three, four, five. Fresh quiet breath. Six, seven, eight, nine, ten. Open jaw, forward sound.'
    }
  },
  {
    id: 'reduce-breathiness',
    category: 'Forward Projection',
    title: 'Eliminate Breathiness ("High Vocal Focus")',
    instruction:
      'Record yourself making "ee" and "ah" sounds, increasing loudness until escaping air vanishes and you feel vibration around the bridge of your nose (high vocal focus). Hold that exact forward sensation while gradually lowering volume without losing fullness.',
    sample: {
      hasPitchLadder: false,
      spokenCue: 'Feel the forward buzz at the lips and nose bridge, then speak cleanly:',
      conversationSample:
        'Mmmm-eee-ahhh. Our delivery roadmap is clear, resilient, and fully funded for Q3 execution.'
    }
  }
];

export const ARTICULATOR_GYMNASTICS = {
  lips: {
    title: 'Lip Flexibility Drills ("Loosen Lazy Lips")',
    drills: [
      {
        title: 'Alternating Lip Overlap',
        instruction:
          'Stretch your lower lip over the upper lip, then stretch the upper lip down over the lower lip. Alternate with increasing speed.'
      },
      {
        title: 'Tight Pucker & Vigorous Widen',
        instruction:
          'Pucker your lips as tightly as possible, then widen them vigorously. Perform 10 times slowly, then 10 times rapidly. Relax and repeat.'
      },
      {
        title: 'Exaggerated Rapid Lip Syllables',
        instruction: 'Start slowly and increase speed while exaggerating every lip movement:',
        tokens: [
          'be-me-be-me-be-me-be-me',
          'bo-po-bo-po-bo-po-bo-po',
          'flee-flee-flee-flee-flee',
          'vro-vro-vro-vro-vro-vro',
          'whee-whoo-wa-who',
          'blee-be-kee-blee-bee-kee',
          'mla-mla-mla-mla-mla-mla',
          'flack-mack-flack-mack'
        ]
      },
      {
        title: 'Lip-Only Vowels (Jaw & Tongue Relaxed)',
        instruction: 'Keep jaw and tongue still; shape distinct vowel changes using ONLY your lips:',
        tokens: ['ah-aw  ah-aw  ah-aw  ah-aw', 'ay-oh  ay-oh  ay-oh  ay-oh', 'ee-oo  ee-oo  ee-oo  ee-oo']
      },
      {
        title: 'Jaw-Only Vowels (Lips & Tongue Relaxed)',
        instruction: 'Keep lips and tongue relaxed; shape these vowels by opening and closing your jaw:',
        tokens: ['ee-oo  ee-oo  ee-oo  ee-oo', 'oo-aw  oo-aw  oo-aw  oo-aw', 'ee-aw  ee-aw  ee-aw  ee-aw', 'ee-ah  ee-ah  ee-ah  ee-ah']
      }
    ]
  },
  tongue: {
    title: 'Tongue Agility Drills ("Teach Your Tongue Its Place")',
    drills: [
      {
        title: 'Palate Fold & Outward Stretch',
        instruction: 'Double your tongue back against your palate as far as possible, then stretch it outward from your mouth. Repeat 10 times.'
      },
      {
        title: 'Cheek Push, Lip Reach & Side Waggle',
        instruction: 'Push your tongue hard against one cheek, then the other. Extend it over the upper lip and down over the lower lip, then waggle side to side. Repeat 10 times.'
      },
      {
        title: 'Grooved Tongue Push',
        instruction: 'Round your lips tightly, groove your tongue down the center, and push it through the opening. Repeat several times.'
      },
      {
        title: 'Rapid Palate Press & Release',
        instruction: 'Press the upper surface of your tongue firmly against your palate and snap-release it. Repeat with increasing rapidity.'
      }
    ]
  },
  jaw: {
    title: 'Jaw Opening Drills ("Open Your Mouth")',
    drills: [
      {
        title: 'Broad-Jaw Prolonged Vowels',
        instruction: 'Drop your jaw wide and exaggerate and prolong each vowel:',
        tokens: ['wee-ee-ee-ee-ee', 'why-y-y-y-y-y-y', 'wo-o-o-o-o-o-o', 'wah-ah-ah-ah-ah-ah']
      },
      {
        title: 'Exaggerated Jaw Syllables',
        instruction: 'Utter each line with wide, deliberate jaw drops:',
        tokens: [
          'bah-bah-bah-bah-bah',
          'mah-mah-mah-mah-mah',
          'wah-wah-wah-wah-wah',
          'fah-fah-fah-fah-fah',
          'pah-pah-pah-pah-pah',
          'bee-boh-fee-foh-mee-moh',
          'wee-woh-de-doh-gee-goh',
          'jee-joh-pee-poh-tee-toh',
          'kee-koh-lee-loh-nee-noh',
          'kwee-kwoh-ree-roh-see-soh'
        ]
      },
      {
        title: 'Combined Tongue & Jaw Syllables',
        instruction: 'Exaggerate both tongue placement and jaw opening on each series:',
        tokens: [
          'dah-dah-dah-dah-dah',
          'jah-jah-jah-jah-jah',
          'lah-lah-lah-lah-lah',
          'kwah-kwah-kwah-kwah-kwah',
          'sah-sah-sah-sah-sah',
          'thah-thah-thah-thah-thah',
          'gah-gah-gah-gah-gah',
          'kah-kah-kah-kah-kah',
          'nah-nah-nah-nah-nah',
          'rah-rah-rah-rah-rah',
          'tah-tah-tah-tah-tah'
        ]
      },
      {
        title: 'Relaxed-Jaw Tongue-Press Vowel Series',
        instruction: 'Keep jaw completely relaxed; press tongue down for each syllable and return to rest:',
        tokens: ['sah  say  see  so  soo', 'zah  zay  zee  zo  zoo', 'kah  kay  kee  ko  koo', 'gah  gay  gee  go  goo']
      }
    ]
  }
};

export const PACING_LAB_DATA = {
  optimalMinWpm: 120,
  optimalMaxWpm: 160,
  jfkTitle: "The U.S. President's Message on Education to Congress (January 29, 1963)",
  jfkAuthor: 'John F. Kennedy',
  // Each segment is ~50 words, matching the "/" 50-word intervals in Toastmasters Item 199
  jfkSegments: [
    {
      words: 50,
      text: 'Education is the keystone in the area of freedom and progress. Nothing has contributed more to the enlargement of this nation’s strength and opportunities than our traditional system of free, universal elementary and secondary education, coupled with widespread availability of college education. For the individual, the doors to the'
    },
    {
      words: 100,
      text: 'schoolhouse, to the library, and to the college lead to the richest treasures of our open society: to the power of knowledge – to the training and skills necessary for productive employment – to the wisdom, the ideals, and the culture which enrich life – and to the creative, self-disciplined understanding of'
    },
    {
      words: 150,
      text: 'society needed for good citizenship in today’s changing and challenging world. For the nation, increasing the quality and availability of education is vital to both our national security and our domestic well-being. A free nation can rise no higher than the standard of excellence set in its schools and colleges.'
    },
    {
      words: 200,
      text: 'Ignorance and illiteracy, unskilled workers and school dropouts – these and other failures of our educational system breed failures in our social and economic system: delinquency, unemployment, chronic dependence, a waste of human resources, a loss of productive power and purchasing power, and an increase in tax-supported benefits. The loss'
    },
    {
      words: 250,
      text: 'of only one year’s income due to unemployment is more than the total cost of twelve years of education through high school. Failure to improve education performance is thus not only poor social policy, it is poor economics. At the turn of the century, only 10 percent of our'
    },
    {
      words: 300,
      text: 'adults had a high school or college education. Today, such an education has become a requirement for an increasing number of jobs. Yet nearly 40 percent of our youths are dropping out before graduating from high school; only 43 percent of our adults have completed high school; only 8'
    },
    {
      words: 350,
      text: 'percent of our adults have completed college; and only 16 percent of our young people are presently completing college. As my Science Advisory Committee has reported, one of our most serious manpower shortages is the lack of Ph.Ds in engineering, science, and mathematics; only about one-half of 1'
    },
    {
      words: 400,
      text: 'percent of our school age generation is achieving Ph.D. degrees in all fields. This nation is committed to greater investment in economic growth; and recent research has shown that one of the most beneficial of all such investments is education, accounting for some 40 percent of the nation’s growth and'
    },
    {
      words: 450,
      text: 'productivity in recent years. It is an investment which yields a substantial return in the higher wages and purchasing power of trained workers, in the new products and techniques which come from skilled minds, and in the constant expansion of this nation’s storehouse of useful knowledge. In the new age of science'
    },
    {
      words: 500,
      text: 'and space, improved education is essential to give new meaning to our national purpose and power. In the last 20 years, mankind has acquired more scientific information than in all of previous history. Ninety percent of all the scientists that ever lived are alive and working today. Vast stretches of the'
    },
    {
      words: 550,
      text: 'unknown are being explored every day for military, medical, commercial, and other reasons. And finally, the twisting course of the cold war requires a citizenry that understands our principles and problems. It requires skilled manpower and brain-power to match the power of totalitarian discipline. It requires a scientific effort which'
    },
    {
      words: 580,
      text: 'demonstrates the superiority of freedom. And it requires an electorate in every state with sufficiently broad horizons and sufficient maturity of judgment to guide this nation safely through whatever lies ahead.'
    }
  ],
  fastSpeakerSlowdownWords: [
    'droopy', 'roar', 'lovely', 'glimmer', 'rustle', 'lonely',
    'crash', 'grumble', 'snowflake', 'sluggish', 'stroll', 'fluffy',
    'gloomy', 'luscious', 'merry', 'passion', 'hush', 'happy',
    'sputter', 'murmur', 'stretch', 'moan', 'lover', 'delicious',
    'grisly', 'rumble'
  ],
  slowSpeakerSpeedupWords: [
    'flick', 'glib', 'tip', 'snap', 'clip', 'nit',
    'flip', 'chip', 'snit', 'pip', 'blip', 'fib',
    'flit', 'dip', 'glint', 'bit', 'click'
  ]
};

export const INFLECTION_SHIFT_DRILL = {
  sentence: ['I', 'was', 'born', 'in', 'Australia'],
  meanings: [
    'You, on the other hand, were born somewhere else.',
    'How dare you imply that I wasn’t?',
    'I’m a native – not a newcomer.',
    'Not outside Australia.',
    'Not in New Zealand.'
  ]
};

export const PITCH_CONTOUR_PATTERNS = [
  { name: 'Level (No Inflection)', symbol: '→', example: 'John-ny (flat neutral)' },
  { name: 'Rising Pitch (Inflection Up)', symbol: '↗', example: 'hello? / yes? / Is that what you mean?' },
  { name: 'Lowering Pitch (Inflection Down)', symbol: '↘', example: 'Stop doing that. / No. (executive authority)' },
  { name: 'Up & Down (Circumflex)', symbol: '↗↘', example: 'Well... (skepticism or nuance)' },
  { name: 'Down & Up (Inverted)', symbol: '↘↗', example: 'Really? (curiosity or challenge)' }
];

export const ORATORY_VARIETY_PASSAGES = [
  {
    id: 'pause-churchill',
    type: 'Pause Variety',
    title: 'Their Finest Hour',
    author: 'Winston S. Churchill',
    instruction:
      'Pause cleanly for 1–2 full beats at every highlighted pause marker (—). Pauses separate ideas, create gravitas, and give the boardroom time to absorb your message.',
    text:
      'The whole fury and might — of the enemy — must very soon be turned on us. Hitler knows — that he will have to break us in this island — or lose the war. If we — can stand up to him — all Europe — may be free — and the life of the world may move forward — into broad sunlit uplands. — But if we fail — then the whole world — including the United States — including all that we have known and cared for — will sink into the abyss — of a new dark age — made more sinister — and perhaps more protracted — by the lights of perverted science. Let us therefore — brace ourselves to our duties — and so bear ourselves that — if the British Empire and its Commonwealth last for a thousand years — men will say — “This — was their finest hour.”'
  },
  {
    id: 'duration-lazarus',
    type: 'Duration Variety',
    title: 'The New Colossus',
    author: 'Emma Lazarus',
    instruction:
      'Vary how long you hold key words—say transitional phrases crisply, and stretch resonant emotional words ("brazen", "mighty", "world-wide", "golden door") to amplify weight.',
    text:
      'Not like the brazen giant of Greek fame,\nWith conquering limbs astride from land to land;\nHere at our sea-washed, sunset gates shall stand\nA mighty woman with a torch, whose flame\nIs the imprisoned lightning, and her name\nMother of Exiles. From her beacon-hand\nGlows world-wide welcome; her mild eyes command\nThe air-bridged harbor that twin cities frame.\n“Keep, ancient hands, your storied pomp!” cries she\nWith silent lips. “Give me your tired, your poor,\nYour huddled masses yearning to breathe free,\nThe wretched refuse of your teeming shore,\nSend these, the homeless, tempest-tost to me,\nI lift my lamp beside the golden door.”'
  },
  {
    id: 'volume-mlk',
    type: 'Volume & Loudness Variety',
    title: 'I Have a Dream (Excerpt)',
    author: 'Dr. Martin Luther King Jr.',
    instruction:
      'Use diaphragmatic breath support to contrast intimate, softer passages ("my four little children") with soaring, resonant crescendos ("Let freedom ring!").',
    text:
      'I say to you today, my friends, that in spite of the difficulties and frustrations of the moment, I still have a dream. It is a dream deeply rooted in the American dream.\n\nI have a dream that one day this nation will rise up and live out the true meaning of its creed: “We hold these truths to be self-evident; that all men are created equal”… I have a dream that my four little children will one day live in a nation where they will not be judged by the color of their skin, but by the content of their character.\n\nThis is our hope. With this faith we will be able to hew out of the mountain of despair a stone of hope. With this faith we will be able to transform the jangling discords of our nation into a beautiful symphony of brotherhood.\n\nSo let freedom ring from the prodigious hilltops of New Hampshire. Let freedom ring from the mighty mountains of New York. Let freedom ring from the snowcapped Rockies of Colorado! Let freedom ring from every hill and molehill of Mississippi. From every mountainside, let freedom ring!'
  }
];

export const SPEECH_PROFILE_CATEGORIES = [
  {
    id: 'volume',
    title: 'Loudness or Volume',
    recommendedTab: 'mechanics',
    recommendationText: 'Practice the 10 Diaphragmatic Breathing Exercises & Forward Projection drills.',
    traits: [
      { id: 'vol_projection', negative: 'Too quiet', positive: 'Good projection' },
      { id: 'vol_audible', negative: 'Inaudible', positive: 'Easily heard' },
      { id: 'vol_dynamic', negative: 'Flat', positive: 'Vibrant and dynamic' }
    ]
  },
  {
    id: 'pitch',
    title: 'Pitch',
    recommendedTab: 'mechanics',
    recommendationText: 'Work on Extending & Controlling Pitch (half-tone lowering & dynamic "ah" ladders).',
    traits: [
      { id: 'pitch_level', negative: 'High', positive: 'Low' },
      { id: 'pitch_fullness', negative: 'Shrill', positive: 'Full' },
      { id: 'pitch_variety', negative: 'Monotonous', positive: 'Varied' }
    ]
  },
  {
    id: 'quality',
    title: 'Voice Quality',
    recommendedTab: 'mechanics',
    recommendationText: 'Run the 6-Step Voice Relaxation Method & High Vocal Focus (Reducing Breathiness) drills.',
    traits: [
      { id: 'qual_open', negative: 'Nasal', positive: 'Open' },
      { id: 'qual_clear', negative: 'Breathy', positive: 'Clear' },
      { id: 'qual_mellow', negative: 'Harsh, raspy', positive: 'Mellow' },
      { id: 'qual_enthusiastic', negative: 'Lifeless', positive: 'Enthusiastic' }
    ]
  },
  {
    id: 'articulation',
    title: 'Articulation (Word Usage)',
    recommendedTab: 'twisters',
    recommendationText: 'Train daily with the Lip/Tongue/Jaw Gymnastics & the 29 William & Mary Articulation Drills.',
    traits: [
      { id: 'art_clear', negative: 'Slushy', positive: 'Clear' },
      { id: 'art_lips', negative: 'Lazy lips', positive: 'Crisp' },
      { id: 'art_tongue', negative: 'Tangled tongue', positive: 'Controlled' },
      { id: 'art_jaw', negative: 'Tight jaw', positive: 'Open mouth' },
      { id: 'art_mumbling', negative: 'Mumbling', positive: 'Projection' },
      { id: 'art_pronunciation', negative: 'Mispronunciation', positive: 'Pronunciation' }
    ]
  },
  {
    id: 'rate',
    title: 'Timing or Rate',
    recommendedTab: 'pacing',
    recommendationText: 'Calibrate to 120–160 WPM using the JFK 50-Word Pacing Timer and Slowdown/Speed-Up word lists.',
    traits: [
      { id: 'rate_smooth', negative: 'Jerky', positive: 'Smooth' },
      { id: 'rate_fluent', negative: 'Slow, plodding', positive: 'Fluent' },
      { id: 'rate_varied', negative: 'Unvaried', positive: 'Varied, exciting' },
      { id: 'rate_deliberate', negative: 'Hesitant', positive: 'Deliberate' }
    ]
  },
  {
    id: 'variety',
    title: 'Vocal Variety',
    recommendedTab: 'pacing',
    recommendationText: 'Practice Inflection Shifts ("I was born in Australia") and Churchill/Lazarus/MLK oratory passages.',
    traits: [
      { id: 'var_emotion', negative: 'Emotionless', positive: 'Conveys emotion' },
      { id: 'var_genial', negative: 'Unfriendly', positive: 'Genial' },
      { id: 'var_natural', negative: 'Strained', positive: 'Natural' },
      { id: 'var_vital', negative: 'Dull', positive: 'Vital' }
    ]
  }
];

export const WM_ARTICULATION_CATEGORIES = [
  { id: 'all', label: 'All 29 Drills' },
  { id: 'plosives', label: 'Plosives (B/P/G/K)' },
  { id: 'sibilants', label: 'Sibilants (S/SH/Z)' },
  { id: 'clusters', label: 'Clusters & TH' },
  { id: 'rhotics', label: 'R / L Agility' },
  { id: 'cadence', label: 'Breath & Multi-Line' }
];

export const WM_TONGUE_TWISTERS = [
  {
    id: 'wm-1',
    phrase: 'A big baby buggy with rubber buggy bumpers.',
    category: 'plosives',
    focus: 'B / P Bilabial Precision',
    tip: 'Press lips cleanly and release crisp B/P bursts without puffing air into the mic.'
  },
  {
    id: 'wm-2',
    phrase: 'She sells seashells by the seashore.',
    category: 'sibilants',
    focus: 'SH / S Alternating Sibilants',
    tip: 'Keep the tongue tip disciplined—distinctly separate rounded "sh" from sharp "s".'
  },
  {
    id: 'wm-3',
    phrase: 'Double bubble gum bubbles double.',
    category: 'plosives',
    focus: 'B / D / L Lip & Tongue Bounce',
    tip: 'Finish every "-ble" cleanly instead of collapsing into a slushy mumble.'
  },
  {
    id: 'wm-4',
    phrase: 'Each sixth chick sat on a stick.',
    category: 'clusters',
    focus: 'CH / KSTH / ST Clusters',
    tip: 'Slow down on "sixth" so both the "ks" and "th" release crisply before "chick".'
  },
  {
    id: 'wm-5',
    phrase: 'Of all the saws I ever saw, I never saw a saw saw like that saw saws.',
    category: 'sibilants',
    focus: 'S / AW Jaw Opening & Cadence',
    tip: 'Use downward inflection on the final "saws" to sound authoritative, not singsong.'
  },
  {
    id: 'wm-6',
    phrase: 'Does your shirt shop stock socks with spots?',
    category: 'sibilants',
    focus: 'SH / ST / SP Consonant Transitions',
    tip: 'Deliver as a crisp executive inquiry; finish the final "-ts" on "spots".'
  },
  {
    id: 'wm-7',
    phrase: 'Six slim slick slender saplings.',
    category: 'sibilants',
    focus: 'SL / S Crisp Initial Clusters',
    tip: 'Snap the tongue from the alveolar ridge cleanly on every "sl" transition.'
  },
  {
    id: 'wm-8',
    phrase: 'Round and round the rugged rock the ragged rascal ran.',
    category: 'rhotics',
    focus: 'R Rhotic Articulation & Breath',
    tip: 'Keep jaw open on vowels ("rugged", "ragged", "rascal") while driving forward resonance.'
  },
  {
    id: 'wm-9',
    phrase: 'I bought a box of biscuits, a box of mixed biscuits, and biscuits-mixed.',
    category: 'plosives',
    focus: 'B / KST / SK Crisp Endings',
    tip: 'Do not drop the final "t" and "s" in "mixed" and "biscuits".'
  },
  {
    id: 'wm-10',
    phrase: 'Eat fresh fried fish free at the fish fry.',
    category: 'rhotics',
    focus: 'FR / F Labiodental Control',
    tip: 'Touch upper teeth lightly to lower lip for crisp "f" attacks without swallowing the "r".'
  },
  {
    id: 'wm-11',
    phrase:
      'Theophilus, the thistle sifter, while sifting a sifter full of thistles, thrust three thousand thistles through the thickness of his thumb.',
    category: 'cadence',
    focus: 'TH / S Breath-Sustained Mastery',
    tip: 'Take one calm diaphragmatic breath before starting; pace smoothly at ~135 WPM.'
  },
  {
    id: 'wm-12',
    phrase: 'Three gray geese in the green grass grazing; gray were the geese and green was the grazing.',
    category: 'rhotics',
    focus: 'GR / G Velar & Rhotic Agility',
    tip: 'Pause cleanly at the semicolon to practice executive phrase separation.'
  },
  {
    id: 'wm-13',
    phrase: 'The seething sea ceaseth and thus the seething sea sufficeth us.',
    category: 'clusters',
    focus: 'S / TH Voiced vs Voiceless Precision',
    tip: 'Clearly distinguish the buzzing "th" in "seething" from the soft "th" in "ceaseth".'
  },
  {
    id: 'wm-14',
    phrase: "The sixth sheik's sixth sheep's sick.",
    category: 'clusters',
    focus: 'Extreme S / SH / KSTH Agility',
    tip: 'Master this slowly first—accuracy beats speed. Zero slurring on "sixth".'
  },
  {
    id: 'wm-15',
    phrase: 'She stood on the balcony, inexplicably mimicking him hiccupping, and welcoming him in.',
    category: 'cadence',
    focus: 'Multi-Syllable Executive Diction',
    tip: 'Articulate every syllable of "in-ex-pli-ca-bly" and "mim-ick-ing" with relaxed jaw.'
  },
  {
    id: 'wm-16',
    phrase: 'Sixty-six sick chicks.',
    category: 'sibilants',
    focus: 'S / KS / CH Rapid Contrast',
    tip: 'Keep lips agile and finish the final "-ks" on "chicks" sharply.'
  },
  {
    id: 'wm-17',
    phrase: 'Truly rural.',
    category: 'rhotics',
    focus: 'TR / R / L Tongue Agility',
    tip: 'Repeat 5 times cleanly—prevent the two "r"s in "rural" from collapsing together.'
  },
  {
    id: 'wm-18',
    phrase: 'Strange strategic statistics.',
    category: 'clusters',
    focus: 'STR / ST Boardroom Cluster Drill',
    tip: 'High-value executive phrase! Keep "strategic" and "statistics" crystal clear at pace.'
  },
  {
    id: 'wm-19',
    phrase: 'Tie twine to the tree twigs.',
    category: 'clusters',
    focus: 'T / TW / TR Alveolar Crispness',
    tip: 'Round lips sharply on "tw-" in "twine" and "twigs" while keeping "t" light and crisp.'
  },
  {
    id: 'wm-20',
    phrase: 'Lemon liniment.',
    category: 'rhotics',
    focus: 'L / M / N Nasal-Lateral Precision',
    tip: 'Repeat 5 times with open resonance—prevent "liniment" from tangling into "liminent".'
  },
  {
    id: 'wm-21',
    phrase: 'Which wily wizard wished wicked wishes for Willy?',
    category: 'plosives',
    focus: 'W / WH Rounded Lip Energy',
    tip: 'Engage lip muscles actively on every "w" to cure lazy-lip mumbling.'
  },
  {
    id: 'wm-22',
    phrase: 'Fetch me the finest French-fried freshest fish that Finney fries.',
    category: 'rhotics',
    focus: 'F / FR / SH Articulation Stamina',
    tip: 'Maintain steady diaphragmatic air support all the way to "Finney fries".'
  },
  {
    id: 'wm-23',
    phrase: 'Shy Sarah saw six Swiss wristwatches.',
    category: 'sibilants',
    focus: 'SH / S / SW / STW Precision',
    tip: 'Give "wristwatches" deliberate syllabic separation so every consonant lands.'
  },
  {
    id: 'wm-24',
    phrase:
      "One year we had a Christmas brunch with Merry Christmas Mush to munch. But I don't think you'd care for such. We didn't like to munch mush much.",
    category: 'cadence',
    focus: 'CH / SH Conversational Cadence',
    tip: 'Deliver with natural conversational warmth and playful vocal variety.'
  },
  {
    id: 'wm-25',
    phrase: 'The view from the veranda gave forth a fine vista of waves and leafy foliage.',
    category: 'rhotics',
    focus: 'V / F / W Forward Resonance',
    tip: 'Feel the light vibration on your lower lip on "view", "veranda", "vista", and "waves".'
  },
  {
    id: 'wm-26',
    phrase: 'While we waited for the whistle on the wharf, we whittled vigorously on the white weatherboards.',
    category: 'cadence',
    focus: 'W / WH / V Breath & Lip Control',
    tip: 'Contrast soft rounded "wh" with vibrant "v" in "vigorously".'
  },
  {
    id: 'wm-27',
    phrase: "Grass grew green on the graves in Grace Gray's grandfather's graveyard.",
    category: 'plosives',
    focus: 'GR Consonant Cluster Resonance',
    tip: 'Keep throat relaxed so the hard "g" sounds resonant rather than harsh or guttural.'
  },
  {
    id: 'wm-28',
    phrase: 'Pete Briggs pats pigs. Briggs pats pink pigs. Briggs pats big pigs. Pete Briggs is a pink pig, big pig patter.',
    category: 'plosives',
    focus: 'P / B / G Rapid Plosive Stamina',
    tip: 'Crisp lip pops without breathiness; keep pace steady and authoritative.'
  },
  {
    id: 'wm-29',
    phrase:
      'Amidst the mists and coldest frosts / With stoutest wrists and loudest boasts / He thrusts his fists against the posts / And still insists he sees the ghosts.',
    category: 'cadence',
    focus: 'STS Final Consonant Mastery',
    tip: 'The ultimate diction benchmark: fully finish every "-sts" ending (mists, frosts, wrists, boasts, thrusts, fists, posts, insists, ghosts) without dropping the "t".'
  }
];
