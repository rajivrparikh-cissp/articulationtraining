// ==============================================================================
// Career Articulation Mastery — 28-Day Track
// Modeled on the 28-Day Articulation Mastery Roadmap & 4 Core Pillars:
// - Week 1 (Days 1–7): Words at Work — Lead with Clarity
// - Week 2 (Days 8–14): Say It Like You Mean It — Impress Your Colleagues
// - Week 3 (Days 15–21): Small Talk & High-Impact Presence — Hold the Room
// - Week 4 (Days 22–28): Listen Your Way Up & Career-Ready Mastery — Own Every Room
// ==============================================================================

export const CAREER_MASTERY_WEEKS_META = [
  {
    week: 1,
    title: 'Week 1: Words at Work — Lead With Clarity',
    subtitle: 'Confident introductions, meeting contributions, explaining complex ideas & tough questions',
    milestone: 'In 1 week — you’ll lead with clarity.'
  },
  {
    week: 2,
    title: 'Week 2: Say It Like You Mean It — Impress Your Colleagues',
    subtitle: 'Active listening, vocal presence, body language, team discussions & negotiation phrasing',
    milestone: 'In 2 weeks — you’ll impress your colleagues.'
  },
  {
    week: 3,
    title: 'Week 3: High-Impact Delivery — Hold the Room',
    subtitle: 'Storytelling, impromptu speaking, interview clarity, conflict resolution & executive composure',
    milestone: 'In 3 weeks — you’ll hold a room’s attention.'
  },
  {
    week: 4,
    title: 'Week 4: Listen Your Way Up — Own Every Room',
    subtitle: 'Persuasive pitches, boardroom presence, cross-functional influence & final career capstone',
    milestone: 'In 1 month — career-ready articulation.'
  }
];

const RAW_DAYS = [
  // WEEK 1 (Days 1–7 from uploaded 28-Day Mastery Poster)
  {
    day: 1,
    week: 1,
    category: 'Words at Work',
    title: 'Confident Introductions',
    tagline: 'The 30-second intro people remember long after you leave the room.',
    objective: 'Deliver a crisp, grounded self-introduction at Level 5 volume with zero apologetic hedging.',
    coreInsight: 'First impressions lock in within 7 seconds. Pair a slight genuine smile (warm tonality) with a clear identity headline and one tangible outcome.',
    framework: {
      name: 'H.I.V. Introduction Model',
      steps: [
        { name: 'H — Headline', desc: 'State your name and core leadership craft in one crisp sentence.' },
        { name: 'I — Impact', desc: 'Share one concrete result or transformation you are known for.' },
        { name: 'V — Value Forward', desc: 'Connect why you are excited to contribute to this exact room.' }
      ]
    },
    practicePrompt: 'Introduce yourself to a room of senior stakeholders you are meeting for the first time. Speak for 45 seconds with warm facial energy and downward pitch endings.',
    managerVsLeader: {
      manager: 'Hi, uh, I’m Raj, I work in cyber security and kind of handle vendor stuff and cloud operations.',
      leader: 'Good morning — I’m Raj Parikh. I lead enterprise cyber security and cloud resilience, helping regulated organizations move fast without exposing customers to operational risk.'
    }
  },
  {
    day: 2,
    week: 1,
    category: 'Words at Work',
    title: 'Clear Meeting Contributions',
    tagline: 'Speak up in any meeting and land your point in under 45 seconds.',
    objective: 'Enter fast-moving meetings cleanly using a 1-sentence headline before supporting details.',
    coreInsight: 'People tune out speakers who build up slowly. Lead with your conclusion first, pause 1 second, then give 2 crisp reasons.',
    framework: {
      name: 'B.L.U.F. Meeting Entry',
      steps: [
        { name: 'Bottom Line', desc: 'State your recommendation or observation in the first 5 seconds.' },
        { name: '2 Anchor Reasons', desc: 'Number them clearly ("First... Second...") so listeners track effortlessly.' },
        { name: 'Clear Next Step', desc: 'Propose one concrete action or owner.' }
      ]
    },
    practicePrompt: 'You have 45 seconds in a weekly leadership meeting to flag a delivery risk and recommend a course correction. Deliver it using BLUF.',
    managerVsLeader: {
      manager: 'So I was looking at the timeline yesterday and noticed a few dependencies that might maybe push us back a little bit...',
      leader: 'I recommend we defer the secondary vendor cutover by five days. First, it protects our Tier-1 checkout stability. Second, it gives us time to finish automated verification. Let’s confirm the new date today.'
    }
  },
  {
    day: 3,
    week: 1,
    category: 'Words at Work',
    title: 'Explaining Complex Ideas',
    tagline: 'Translate deep technical or domain complexity into plain executive clarity.',
    objective: 'Explain a complex architecture, risk, or strategy using the What–Why–So What ladder.',
    coreInsight: 'True mastery sounds simple. Replace dense jargon with one relatable analogy and anchor every technical detail to customer or commercial impact.',
    framework: {
      name: 'What • Why • So What',
      steps: [
        { name: 'What', desc: 'Describe the concept in one jargon-free sentence a non-expert grasps.' },
        { name: 'Why It Matters', desc: 'Connect it to revenue, customer trust, or regulatory risk.' },
        { name: 'So What', desc: 'State the exact decision or takeaway required.' }
      ]
    },
    practicePrompt: 'Explain a complex technical concept from your work (like zero-trust security or AI evaluation harnesses) to a non-technical board member in 60 seconds.',
    managerVsLeader: {
      manager: 'We deploy containerized OIDC token federation with mTLS sidecars and automated regression suites across microservices.',
      leader: 'Think of it like airport security at every gate, not just the front door. Every system verifies identity automatically before data moves—cutting breach blast radius by ninety percent.'
    }
  },
  {
    day: 4,
    week: 1,
    category: 'Words at Work',
    title: 'Persuasive Argument Structuring',
    tagline: 'Structure arguments that win buy-in from skeptical decision-makers.',
    objective: 'Use Problem → Evidence → Payoff to move a reluctant stakeholder to "Yes".',
    coreInsight: 'Logic informs, contrast persuades. Show the cost of inaction clearly before presenting your solution.',
    framework: {
      name: 'C.E.P. Persuasion Arc',
      steps: [
        { name: 'Cost of Inaction', desc: 'Quantify what happens if nothing changes over the next 90 days.' },
        { name: 'Evidence', desc: 'Cite one hard metric or precedent that proves your approach works.' },
        { name: 'Payoff', desc: 'Paint the clear upside and ask directly for approval.' }
      ]
    },
    practicePrompt: 'Persuade a skeptical CFO to fund a $250k resilience and automation initiative in 60 seconds.',
    managerVsLeader: {
      manager: 'I really think we should buy this tool because the engineers are working hard and it would make things nicer.',
      leader: 'Unplanned outages cost us $180k per hour. Investing $250k in automated resilience testing eliminates our top three failure modes and pays for itself the very first time it prevents an incident.'
    }
  },
  {
    day: 5,
    week: 1,
    category: 'Words at Work',
    title: 'Engaging Presentation Hooks',
    tagline: 'Capture 100% of the room’s attention in your very first 10 seconds.',
    objective: 'Open a presentation with a bold statistic, contrast question, or vivid micro-story—never "Thanks for having me, today I’ll talk about..."',
    coreInsight: 'Modulate your voice on the hook: start with energetic clarity, then pause 2 full seconds right after your opening line.',
    framework: {
      name: '3-Second Hook Formula',
      steps: [
        { name: 'Pattern Interrupt', desc: 'Open with a surprising number, sharp question, or bold truth.' },
        { name: '2-Second Silence', desc: 'Pause cleanly so the room leans in.' },
        { name: 'Bridge to Purpose', desc: 'Connect the hook directly to the room’s priority.' }
      ]
    },
    practicePrompt: 'Deliver the first 30 seconds of a quarterly strategy presentation using a sharp hook and a 2-second pause.',
    managerVsLeader: {
      manager: 'Uh, hi everyone, can you see my slides? Okay great, today I’m going to walk through our Q3 update deck.',
      leader: 'Last quarter, our teams blocked four hundred thousand external probes without a single minute of customer downtime. [2s pause] Today, I’ll show you the three habits that made that possible.'
    }
  },
  {
    day: 6,
    week: 1,
    category: 'Words at Work',
    title: 'Handling Tough Questions',
    tagline: 'Stay calm, structured, and unshakeable when put on the spot.',
    objective: 'Buy thinking space gracefully without filler words ("um", "uh") using Pause–Validate–Bridge.',
    coreInsight: 'A 2-second silent pause before answering a tough question makes you look thoughtful and commanding—never rushed or defensive.',
    framework: {
      name: 'P.V.B. Pressure Protocol',
      steps: [
        { name: 'Pause (2s)', desc: 'Breathe quietly through your nose; drop your shoulders.' },
        { name: 'Validate', desc: 'Acknowledge the core concern concisely without apologizing.' },
        { name: 'Bridge to Answer', desc: 'Give a direct verdict followed by one supporting fact.' }
      ]
    },
    practicePrompt: 'An executive interrupts you: "Why did this project take twice as long as originally estimated?" Respond calmly in 45 seconds.',
    managerVsLeader: {
      manager: 'Well, um, there were lots of unexpected tickets and the vendor was slow so we couldn’t really help it.',
      leader: 'That is the right question. Two unscheduled regulatory scope changes added four weeks; rather than cutting security verification, we protected production quality. We are now locked for launch next Tuesday.'
    }
  },
  {
    day: 7,
    week: 1,
    category: 'Words at Work',
    title: 'Constructive Feedback Delivery',
    tagline: 'Deliver tough coaching with clarity, warmth, and zero awkwardness.',
    objective: 'Give direct, respectful feedback using Situation–Behavior–Impact–Forward (SBIF).',
    coreInsight: 'Pair a calm, warm facial tonality with crisp, objective language—critique the observable behavior, never the person’s character.',
    framework: {
      name: 'S.B.I.F. Feedback Model',
      steps: [
        { name: 'Situation & Behavior', desc: 'Name the specific moment and observable action factually.' },
        { name: 'Impact', desc: 'Explain the clear effect on the team or stakeholder.' },
        { name: 'Forward Action', desc: 'Agree on one concrete adjustment for next time.' }
      ]
    },
    practicePrompt: 'Coach a talented senior manager who rambled for 10 minutes during a client briefing and lost the client’s focus.',
    managerVsLeader: {
      manager: 'Hey, you did awesome, maybe just try to be a tiny bit shorter next time if you can, no big deal.',
      leader: 'In yesterday’s client briefing, your deep technical insight was strong, and spending ten minutes on background delayed the decision. Next time, open with your 30-second recommendation first—let’s rehearse that opening together.'
    }
  },

  // WEEK 2 (Days 8–14 from uploaded 28-Day Mastery Poster)
  {
    day: 8,
    week: 2,
    category: 'Listen Your Way Up',
    title: 'Active Listening for Rapport',
    tagline: 'Clear speaking starts with making others feel deeply understood.',
    objective: 'Mirror the speaker’s core concern in one crisp sentence before adding your own view.',
    coreInsight: 'When you summarize someone’s point more clearly than they did, your influence multiplies immediately.',
    framework: {
      name: 'Mirror • Validate • Advance',
      steps: [
        { name: 'Mirror', desc: 'Distill their core concern into one clean sentence.' },
        { name: 'Validate', desc: 'Confirm accuracy ("Did I capture that accurately?").' },
        { name: 'Advance', desc: 'Only then introduce your perspective or proposal.' }
      ]
    },
    practicePrompt: 'A peer pushes back hard on your timeline because their team is overloaded. Practice your 30-second active-listening response.',
    managerVsLeader: {
      manager: 'Yeah I hear you, anyway we still need this done by Friday because leadership wants it.',
      leader: 'What I’m hearing is that Friday’s handoff collides with your payroll release and risks burnout for your leads. Let’s sequence the two highest-risk items first and move the rest to next Wednesday.'
    }
  },
  {
    day: 9,
    week: 2,
    category: 'Words at Work',
    title: 'Polished Executive Communication',
    tagline: 'Read your written updates aloud to strip away fluff and passive wording.',
    objective: 'Transform a bloated status update into a crisp 3-line executive brief you can both send and speak.',
    coreInsight: 'If a sentence runs out of breath when read aloud, it is too long for an executive email or briefing.',
    framework: {
      name: '3-Line Executive Brief',
      steps: [
        { name: 'Status Headline', desc: 'Green/Amber/Red + 1-sentence bottom line.' },
        { name: 'Key Metric / Risk', desc: 'One quantified fact that proves where things stand.' },
        { name: 'Ask / Decision', desc: 'Explicit action needed and by when.' }
      ]
    },
    practicePrompt: 'Speak aloud a crisp 3-line executive summary of your current top priority as if briefing your CEO in an elevator.',
    managerVsLeader: {
      manager: 'Just wanted to touch base and circle back to let you know we are making good progress on the migration.',
      leader: 'Status: Green. Eighty-five percent of sites are migrated with 99.95% uptime. Decision needed: approve final cutover window by Thursday 3 PM.'
    }
  },
  {
    day: 10,
    week: 2,
    category: 'Small Talk, Big Impact',
    title: 'Networking Conversation Flow',
    tagline: 'Never run out of things to say—turn brief encounters into lasting allies.',
    objective: 'Use Open Question → Genuine Curiosity → Memorable Bridge to build effortless rapport.',
    coreInsight: 'Great networkers don’t try to sound interesting—they sound deeply interested, using warm tonality and open curiosity.',
    framework: {
      name: 'F.O.R.M. & Bridge',
      steps: [
        { name: 'Warm Opener', desc: 'Ask an easy, open-ended question tied to the shared context.' },
        { name: 'Curiosity Follow-Up', desc: 'Pick one word they said and ask "What sparked that?" or "How did you navigate that?"' },
        { name: 'Memorable Close', desc: 'Reference one thing you appreciated and suggest a light next step.' }
      ]
    },
    practicePrompt: 'Practice a 45-second networking opener and follow-up at an executive industry conference in Sydney.',
    managerVsLeader: {
      manager: 'So, uh, what do you do? Nice weather today, right?',
      leader: 'I loved the panel’s point on AI governance—what has been the biggest surprise for your team rolling that out this year?'
    }
  },
  {
    day: 11,
    week: 2,
    category: 'Say It Like You Mean It',
    title: 'Vocal Presence & Tone',
    tagline: 'Build trust with your voice using Level 5 volume and melodic pitch.',
    objective: 'Shift from flat Level 3 delivery to warm, resonant Level 5 authority with downward sentence endings.',
    coreInsight: 'Your voice carries a "backing track" underneath every word. Relax your throat, breathe from the diaphragm, and let your voice fill the room.',
    framework: {
      name: '3-Lever Vocal Presence',
      steps: [
        { name: 'Level 5 Volume', desc: 'Project 20% stronger than feels comfortable internally.' },
        { name: '88-Key Melody', desc: 'Vary pitch on key contrast words instead of staying on 2 flat notes.' },
        { name: 'Downward Anchor', desc: 'Drop your pitch on the final word of every declarative statement.' }
      ]
    },
    practicePrompt: 'Deliver a 45-second statement of your leadership philosophy, consciously projecting at Level 5 with downward inflection on every period.',
    managerVsLeader: {
      manager: 'Soft, trailing sentences that rise at the end like a question, signaling uncertainty.',
      leader: 'Grounded chest resonance, deliberate 135 WPM cadence, and crisp downward endings that command the room.'
    }
  },
  {
    day: 12,
    week: 2,
    category: 'Say It Like You Mean It',
    title: 'Body Language for Authority',
    tagline: 'A monotone voice comes from a monotone body—unlock your facial remote control.',
    objective: 'Align upright open posture, deliberate hand gestures, and expressive facial cues with your spoken message.',
    coreInsight: 'Even a slight genuine smile physically reshapes your vocal tract to sound warmer, brighter, and more trustworthy.',
    framework: {
      name: 'P.F.G. Physical Presence',
      steps: [
        { name: 'Posture', desc: 'Stand or sit tall with uncrossed shoulders so your diaphragm expands freely.' },
        { name: 'Face as Remote', desc: 'Match your eyebrows and mouth to the emotion before speaking.' },
        { name: 'Purposeful Gestures', desc: 'Frame key points visibly ("First... Second...") instead of fidgeting.' }
      ]
    },
    practicePrompt: 'Deliver a 45-second team kickoff speech while practicing open posture, visible counting gestures, and warm facial expression.',
    managerVsLeader: {
      manager: 'Hunched over laptop, frozen neutral face, speaking into the desk.',
      leader: 'Chest open, eye-level camera gaze, slight warm smile, and calm open-palm gestures emphasizing each pillar.'
    }
  },
  {
    day: 13,
    week: 2,
    category: 'Words at Work',
    title: 'Leading Team Discussions',
    tagline: 'Facilitate high-energy rooms, draw out quiet voices, and drive crisp decisions.',
    objective: 'Open, steer, and close a multi-stakeholder discussion cleanly on time.',
    coreInsight: 'Great leaders talk less in the middle and summarize sharpest at the end—turning messy debate into clear alignment.',
    framework: {
      name: 'Frame • Invite • Lock',
      steps: [
        { name: 'Frame', desc: 'State the single decision the room must make in the next 15 minutes.' },
        { name: 'Invite', desc: 'Call directly on quiet experts ("Sarah, what risk are we missing?").' },
        { name: 'Lock', desc: 'Summarize owner, deliverable, and deadline before ending.' }
      ]
    },
    practicePrompt: 'Practice opening and closing a tense cross-functional alignment meeting in 60 seconds.',
    managerVsLeader: {
      manager: 'Okay guys, let’s just chat about the rollout and see what everyone thinks.',
      leader: 'Our sole objective in the next fifteen minutes is locking the go-live date. Let’s hear engineering’s top constraint first, then risk, then we decide.'
    }
  },
  {
    day: 14,
    week: 2,
    category: 'Say It Like You Mean It',
    title: 'Negotiation Phrasing',
    tagline: 'Hold firm boundaries calmly without triggering defensiveness.',
    objective: 'Use calibrated "How" questions and anchor phrases to negotiate scope, budget, or compensation.',
    coreInsight: 'After stating your number or boundary, PAUSE silently for 3 seconds—never rush to fill the silence with concessions.',
    framework: {
      name: 'Anchor • Pause • Calibrate',
      steps: [
        { name: 'Anchor', desc: 'State your clear value-backed position concisely.' },
        { name: '3-Second Pause', desc: 'Let the other side respond first—do not negotiate against yourself.' },
        { name: 'Calibrated Question', desc: 'Ask "How can we structure this so both our timeline and quality hold?"' }
      ]
    },
    practicePrompt: 'Negotiate a realistic scope trade-off when asked to deliver a 6-week security program in 2 weeks.',
    managerVsLeader: {
      manager: 'Two weeks is pretty crazy, I guess we can try working weekends and see what happens.',
      leader: 'We can hit the two-week date if we scope Phase 1 to the three critical customer-facing controls and move reporting to Week 4. Which option aligns best with your launch goal?'
    }
  },

  // WEEK 3 (Days 15–18 from poster + Days 19–21 executive mastery)
  {
    day: 15,
    week: 3,
    category: 'Small Talk, Big Impact',
    title: 'Storytelling for Impact',
    tagline: 'Turn dry metrics into vivid 60-second stories people repeat to others.',
    objective: 'Tell a concise leadership story using Tension → Turning Point → Transformation.',
    coreInsight: 'Modulate your rate: tell the rising tension briskly, pause 2 seconds at the turning point, and slow down on the lesson.',
    framework: {
      name: '3-Beat Executive Story',
      steps: [
        { name: 'Tension', desc: 'Drop straight into the high-stakes moment—skip 5 minutes of backstory.' },
        { name: 'Turning Point', desc: 'Show the decisive leadership choice you made.' },
        { name: 'Transformation', desc: 'Land the quantified result and universal insight.' }
      ]
    },
    practicePrompt: 'Tell a 60-second story about a high-pressure operational incident or turnaround you led.',
    managerVsLeader: {
      manager: 'So back in 2021 we had a big project with lots of teams and meetings and eventually we finished it.',
      leader: 'At 2 AM on a Friday, a critical supplier went dark affecting fifty thousand users. Within twenty minutes we activated our failover harness, protected every transaction, and turned a potential headline crisis into a boardroom case study.'
    }
  },
  {
    day: 16,
    week: 3,
    category: 'Say It Like You Mean It',
    title: 'Impromptu Speaking Mastery',
    tagline: 'Never freeze or go blank when asked to speak with zero notice.',
    objective: 'Answer any unexpected question smoothly using Past–Present–Future or Point–Reason–Example–Point.',
    coreInsight: 'When your mind goes blank, pick a 3-bucket mental scaffold immediately—structure kills anxiety in 2 seconds.',
    framework: {
      name: 'Past • Present • Future',
      steps: [
        { name: 'Past', desc: 'One sentence on where things started.' },
        { name: 'Present', desc: 'One sentence on where we stand right now.' },
        { name: 'Future', desc: 'One sentence on the clear path forward.' }
      ]
    },
    practicePrompt: 'You are unexpectedly asked in a town hall: "How will AI change our team over the next 12 months?" Answer cleanly in 45 seconds using Past–Present–Future.',
    managerVsLeader: {
      manager: 'Uh, good question, AI is changing a lot of things and we’re still figuring out what tools to use...',
      leader: 'Twelve months ago AI was an experiment. Today it automates thirty percent of our repetitive triage. Over the next year, our focus is pairing human judgment with automated verification harnesses so our team delivers higher-value strategy.'
    }
  },
  {
    day: 17,
    week: 3,
    category: 'Words at Work',
    title: 'Interview Response Clarity',
    tagline: 'Senior-level vs. junior interview answers that win VP & Director offers.',
    objective: 'Deliver a 90-second behavioral interview answer anchored in business impact, not task lists.',
    coreInsight: 'Junior candidates list tasks ("I configured..."). Senior leaders articulate strategy, trade-offs, governance, and commercial outcomes.',
    framework: {
      name: 'Executive C.A.R.L.',
      steps: [
        { name: 'Context (10s)', desc: 'Scale, stakes, and business mandate.' },
        { name: 'Action (45s)', desc: 'The strategic levers YOU drove across teams and executives.' },
        { name: 'Result & Lesson (35s)', desc: 'Hard metrics + how it applies to this target role.' }
      ]
    },
    practicePrompt: 'Answer: "Tell me about a time you influenced senior stakeholders who initially disagreed with your recommendation."',
    managerVsLeader: {
      manager: 'I sent them a detailed spreadsheet explaining all the technical configs until they finally agreed.',
      leader: 'When business leads resisted our new access controls, I translated cyber risk into customer downtime dollars, co-designed a frictionless rollout, and achieved 100% adoption three weeks early.'
    }
  },
  {
    day: 18,
    week: 3,
    category: 'Listen Your Way Up',
    title: 'Conflict Resolution Dialogue',
    tagline: 'De-escalate heated disagreements with calm authority and shared goals.',
    objective: 'Lower vocal intensity, widen your pauses, and pivot from blame to shared outcomes.',
    coreInsight: 'When the room gets loud, drop your rate and speak slightly slower and warmer—calm is contagious.',
    framework: {
      name: 'Shared Goal • Facts • Path',
      steps: [
        { name: 'Shared Goal', desc: 'Name the outcome both sides care about.' },
        { name: 'Neutral Facts', desc: 'Separate objective facts from emotional assumptions.' },
        { name: 'Joint Path', desc: 'Propose one concrete next step both sides can test.' }
      ]
    },
    practicePrompt: 'Two department heads are blaming each other for a missed client SLA. Step in and reset the conversation in 45 seconds.',
    managerVsLeader: {
      manager: 'Guys, please stop arguing, we shouldn’t blame each other right now.',
      leader: 'Both teams want the exact same thing: restoring client confidence by Friday. Let’s park last week’s handoff for a moment, map the two remaining blockers, and assign one joint owner to each.'
    }
  },
  {
    day: 19,
    week: 3,
    category: 'Say It Like You Mean It',
    title: 'Handling Interruptions Gracefully',
    tagline: 'Hold the floor calmly without sounding defensive or losing momentum.',
    objective: 'Use firm, polite floor-holding phrases paired with steady Level 5 volume.',
    coreInsight: 'Never speed up when interrupted—keep your pace steady, raise a calm open palm, and finish your sentence cleanly.',
    framework: {
      name: 'Hold • Finish • Hand Off',
      steps: [
        { name: 'Calm Hold', desc: '"Let me finish this key point, then I want to hear your view."' },
        { name: 'Crisp Finish', desc: 'Land your final sentence in under 10 seconds.' },
        { name: 'Generous Hand-Off', desc: 'Turn directly to them: "Now, what’s on your mind?"' }
      ]
    },
    practicePrompt: 'Practice holding the floor calmly when interrupted mid-recommendation during a fast-paced executive review.',
    managerVsLeader: {
      manager: 'Immediately stopping mid-word and apologizing, losing your point for the rest of the meeting.',
      leader: 'Holding steady pace: "Give me ten seconds to land this risk figure—then I’d love your perspective."'
    }
  },
  {
    day: 20,
    week: 3,
    category: 'Words at Work',
    title: 'Delivering Bad News With Grace',
    tagline: 'Own setbacks transparently so trust actually increases under pressure.',
    objective: 'Deliver bad news in the first sentence, followed immediately by containment and recovery plan.',
    coreInsight: 'Executives forgive bad news quickly; they never forgive surprises or sugar-coating.',
    framework: {
      name: 'Truth • Containment • Recovery',
      steps: [
        { name: 'Unvarnished Truth', desc: 'State what happened plainly in sentence one.' },
        { name: 'Containment', desc: 'Explain what is already protected right now.' },
        { name: 'Recovery Clock', desc: 'Give the exact next update time and permanent fix.' }
      ]
    },
    practicePrompt: 'Brief the executive committee on a 4-hour vendor outage that impacted internal operations, owning the outcome cleanly.',
    managerVsLeader: {
      manager: 'We had a slight degradation with a third party that caused some minor inconvenience earlier.',
      leader: 'At 9 AM a vendor proxy failure disrupted internal access for four hours. Customer systems were never affected, failover is active, and I will deliver the full root-cause audit by 5 PM.'
    }
  },
  {
    day: 21,
    week: 3,
    category: 'Small Talk, Big Impact',
    title: 'Memorable Conversational Openers',
    tagline: 'Spark high-trust dialogue with senior leaders in 15 seconds.',
    objective: 'Replace stale small talk with sharp, observant openers that elevate the conversation immediately.',
    coreInsight: 'Combine warm facial tonality with specific observation—it signals executive awareness.',
    framework: {
      name: 'Observe • Appreciate • Ask',
      steps: [
        { name: 'Observe', desc: 'Notice one real detail from their talk, role, or industry.' },
        { name: 'Appreciate', desc: 'Give one specific, sincere acknowledgment.' },
        { name: 'Ask', desc: 'Ask one concise forward-looking question.' }
      ]
    },
    practicePrompt: 'Practice opening a 1-on-1 coffee chat with a newly appointed CIO or Board Advisor.',
    managerVsLeader: {
      manager: 'Hi, how’s your week going? Busy, right?',
      leader: 'Your point on simplifying our vendor landscape really resonated—what’s the first bottleneck you’re hoping to unlock in your first ninety days?'
    }
  },

  // WEEK 4 (Days 22–28: Career-Ready Mastery & Capstone)
  {
    day: 22,
    week: 4,
    category: 'Listen Your Way Up',
    title: 'Reading the Room & Adapting Altitude',
    tagline: 'Spot when listeners are lost or disengaged and pivot your delivery in real time.',
    objective: 'Read non-verbal cues (furrowed brows, checked phones) and immediately zoom up or down in altitude.',
    coreInsight: 'Great communicators watch the audience more than their own notes—if energy drops, pause and ask a direct question.',
    framework: {
      name: 'Scan • Pause • Pivot',
      steps: [
        { name: 'Scan', desc: 'Check eyes and posture every 20 seconds.' },
        { name: 'Pause & Check', desc: '"Before I go deeper into the data, does this align with your priority?"' },
        { name: 'Pivot Altitude', desc: 'Zoom to business impact if executives look impatient.' }
      ]
    },
    practicePrompt: 'Practice catching yourself getting too technical mid-briefing and smoothly pivoting back up to business impact.',
    managerVsLeader: {
      manager: 'Talking faster to cram all 18 slides in even though the room stopped listening at slide 4.',
      leader: 'Pausing cleanly: "Let me jump straight to the two commercial trade-offs that matter most for today’s decision."'
    }
  },
  {
    day: 23,
    week: 4,
    category: 'Say It Like You Mean It',
    title: 'The Power of a Perfect Pause',
    tagline: 'Use 2–3 second silence before and after your most important line.',
    objective: 'Deliver a 60-second executive pitch containing at least 3 deliberate, filler-free pauses.',
    coreInsight: 'Silence is the frame around a painting. Without pauses, even brilliant insights blur together.',
    framework: {
      name: 'Pause-Framed Delivery',
      steps: [
        { name: 'Pre-Headline Pause', desc: '1.5 seconds of quiet eye contact before your key insight.' },
        { name: 'Slow Delivery', desc: 'Deliver the core line at ~110 WPM for profundity.' },
        { name: 'Post-Landing Pause', desc: 'Hold 2 full seconds so the room absorbs it.' }
      ]
    },
    practicePrompt: 'Deliver a 60-second vision statement for your team, framing your central promise with clean 2-second pauses.',
    managerVsLeader: {
      manager: 'Running every sentence together with "and uh... so basically..." leaving zero breathing room.',
      leader: 'Crisp, unhurried cadence where silence itself signals total command.'
    }
  },
  {
    day: 24,
    week: 4,
    category: 'Words at Work',
    title: 'Cross-Functional Influence Without Authority',
    tagline: 'Align peers you don’t manage by speaking in their metrics, not yours.',
    objective: 'Frame a cross-team request around the other leader’s KPIs and customer wins.',
    coreInsight: 'People move fast for their own goals, slowly for yours. Translate your initiative into their scoreboard.',
    framework: {
      name: 'Their Win • Joint Plan • Easy Yes',
      steps: [
        { name: 'Their Win', desc: 'Lead with how this helps their quarterly target.' },
        { name: 'Joint Plan', desc: 'Keep the ask small, specific, and low-friction.' },
        { name: 'Easy Yes', desc: 'Offer to shoulder the heavy lifting upfront.' }
      ]
    },
    practicePrompt: 'Convince a busy Product VP to adopt a security review step without sounding like a roadblock.',
    managerVsLeader: {
      manager: 'Compliance says you have to fill out this 40-question security form before launch.',
      leader: 'We want your launch to clear audit on the first pass with zero last-minute delays. Give my lead fifteen minutes tomorrow and we’ll pre-fill eighty percent of the assessment for your team.'
    }
  },
  {
    day: 25,
    week: 4,
    category: 'Words at Work',
    title: 'Persuasive 2-Minute Executive Pitch',
    tagline: 'Pitch a bold strategy, promotion case, or venture in 120 crisp seconds.',
    objective: 'Combine Hook, Problem, Solution, Proof, and Direct Ask with full vocal variety.',
    coreInsight: 'Treat your pitch like a musical score—fast on opportunity, slow on the core promise, bold Level 5 on the ask.',
    framework: {
      name: '5-Beat Executive Pitch',
      steps: [
        { name: 'Hook + Problem (25s)', desc: 'Name the urgent gap clearly.' },
        { name: 'Solution + Proof (65s)', desc: 'Explain your unique approach and 2 hard metrics.' },
        { name: 'Direct Ask (30s)', desc: 'State the exact approval or partnership you want.' }
      ]
    },
    practicePrompt: 'Deliver a 90-second pitch for a major transformation initiative or your own leadership candidacy.',
    managerVsLeader: {
      manager: 'Rambling through chronological background hoping the listener connects the dots.',
      leader: 'Tight, energetic 5-beat arc that ends with a confident, unambiguous ask.'
    }
  },
  {
    day: 26,
    week: 4,
    category: 'Listen Your Way Up',
    title: 'Coaching & Mentoring Dialogue',
    tagline: 'Elevate your team’s thinking with powerful questions instead of giving every answer.',
    objective: 'Guide a direct report to solve their own problem using 3 crisp coaching questions.',
    coreInsight: 'Senior leaders multiply capability by asking better questions, then pausing patiently while the other person thinks.',
    framework: {
      name: '3-Question Coaching Arc',
      steps: [
        { name: 'Clarify', desc: '"What is the real bottleneck underneath this?"' },
        { name: 'Expand', desc: '"If you had to solve this in 48 hours, what are two options?"' },
        { name: 'Commit', desc: '"Which option do you recommend—and how can I back you?"' }
      ]
    },
    practicePrompt: 'Practice a 45-second coaching response to a senior engineer who escalates a vendor dispute to you.',
    managerVsLeader: {
      manager: 'Here, just forward me the thread and I’ll handle it myself.',
      leader: 'You’re closest to the architecture—what are the two cleanest ways to resolve this with the vendor, and which one do you want to lead?'
    }
  },
  {
    day: 27,
    week: 4,
    category: 'Say It Like You Mean It',
    title: 'High-Stakes Panel & Boardroom Presence',
    tagline: 'Command multi-interviewer panels and executive committees with effortless poise.',
    objective: 'Address the questioner first, sweep eye contact across the whole panel, and land every answer cleanly.',
    coreInsight: 'Panel confidence is visible in your transitions: slow breath, calm posture, concise 60–90s answers, and zero trailing off.',
    framework: {
      name: 'Engage • Sweep • Land',
      steps: [
        { name: 'Engage', desc: 'Lock eyes with the person who asked the question for your headline.' },
        { name: 'Sweep', desc: 'Include every panelist naturally during your supporting proof.' },
        { name: 'Land', desc: 'Return to the questioner with a crisp, downward-inflected close.' }
      ]
    },
    practicePrompt: 'Answer a final-round VP panel question: "What will your first 90 days look like if you step into this role?"',
    managerVsLeader: {
      manager: 'Staring at one person or the ceiling while reciting a memorized checklist.',
      leader: 'Structured 30/60/90 narrative delivered at Level 5 authority with warm, inclusive panel presence.'
    }
  },
  {
    day: 28,
    week: 4,
    category: 'Final Call • Career Mastery',
    title: 'Final Call: Own Every Room You Walk Into',
    tagline: 'Integrate all 5 Vocal Foundations, Australian clarity, and executive structure.',
    objective: 'Deliver your signature 2-minute Executive Leadership Manifesto combining Rate, Volume, Melody, Tonality, and Pausing.',
    coreInsight: 'Articulation is no longer something you think about—it is your daily instrument. Carry this 9-minute habit into every room.',
    framework: {
      name: 'The Complete Executive Instrument',
      steps: [
        { name: 'Structure (PREP)', desc: 'Headline first, quantified proof, crisp takeaway.' },
        { name: '5 Vocal Foundations', desc: 'Modulated rate, Level 5 volume, melodic pitch, warm facial tonality, strategic pauses.' },
        { name: 'Clear Articulation', desc: 'Open jaw, crisp final consonants, zero filler words.' }
      ]
    },
    practicePrompt: 'Deliver your 2-minute capstone leadership statement: who you are, the impact you create, and why you are ready for your next executive chapter.',
    managerVsLeader: {
      manager: 'Modest, hesitant summary that undersells decades of real leadership.',
      leader: 'Unmistakable presence, crystal-clear diction, and grounded executive authority from first word to final pause.'
    }
  }
];

export const CAREER_MASTERY_CURRICULUM = RAW_DAYS;
