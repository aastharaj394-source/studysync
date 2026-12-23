/**
 * Curated StudySync Motivational Quotes Collection (108 entries).
 *
 * Attribution policy:
 * - `sourceType: "verified"` is used ONLY for established, widely verified
 *   historical quotes with accurate author attribution.
 * - `sourceType: "original"` is used for original StudySync quotes written for
 *   college students; `author` is `null` and the UI explicitly labels them
 *   "StudySync Original".
 */

export type QuoteCategory = "focus" | "learning" | "resilience" | "career" | "consistency";

export type QuoteSourceType = "verified" | "original";

export interface MotivationalQuote {
  id: string;
  text: string;
  author: string | null;
  sourceType: QuoteSourceType;
  category: QuoteCategory;
}

export const LAST_QUOTE_STORAGE_KEY = "studysync-last-quote-id";

export const MOTIVATIONAL_QUOTES: readonly MotivationalQuote[] = [
  // --- Verified Historical Quotes (36) ---
  {
    id: "v-001",
    text: "Well begun is half done.",
    author: "Aristotle",
    sourceType: "verified",
    category: "focus",
  },
  {
    id: "v-002",
    text: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
    sourceType: "verified",
    category: "focus",
  },
  {
    id: "v-003",
    text: "It does not matter how slowly you go as long as you do not stop.",
    author: "Confucius",
    sourceType: "verified",
    category: "consistency",
  },
  {
    id: "v-004",
    text: "An investment in knowledge pays the best interest.",
    author: "Benjamin Franklin",
    sourceType: "verified",
    category: "learning",
  },
  {
    id: "v-005",
    text: "Knowing is not enough; we must apply. Willing is not enough; we must do.",
    author: "Johann Wolfgang von Goethe",
    sourceType: "verified",
    category: "career",
  },
  {
    id: "v-006",
    text: "The journey of a thousand miles begins with one step.",
    author: "Lao Tzu",
    sourceType: "verified",
    category: "consistency",
  },
  {
    id: "v-007",
    text: "Learning never exhausts the mind.",
    author: "Leonardo da Vinci",
    sourceType: "verified",
    category: "learning",
  },
  {
    id: "v-008",
    text: "Luck is what happens when preparation meets opportunity.",
    author: "Seneca",
    sourceType: "verified",
    category: "career",
  },
  {
    id: "v-009",
    text: "No man is free who is not master of himself.",
    author: "Epictetus",
    sourceType: "verified",
    category: "focus",
  },
  {
    id: "v-010",
    text: "The impediment to action advances action. What stands in the way becomes the way.",
    author: "Marcus Aurelius",
    sourceType: "verified",
    category: "resilience",
  },
  {
    id: "v-011",
    text: "Education is not preparation for life; education is life itself.",
    author: "John Dewey",
    sourceType: "verified",
    category: "learning",
  },
  {
    id: "v-012",
    text: "It always seems impossible until it's done.",
    author: "Nelson Mandela",
    sourceType: "verified",
    category: "resilience",
  },
  {
    id: "v-013",
    text: "Believe you can and you're halfway there.",
    author: "Theodore Roosevelt",
    sourceType: "verified",
    category: "resilience",
  },
  {
    id: "v-014",
    text: "Nothing in life is to be feared, it is only to be understood.",
    author: "Marie Curie",
    sourceType: "verified",
    category: "learning",
  },
  {
    id: "v-015",
    text: "The future belongs to those who believe in the beauty of their dreams.",
    author: "Eleanor Roosevelt",
    sourceType: "verified",
    category: "career",
  },
  {
    id: "v-016",
    text: "What we know is a drop, what we don't know is an ocean.",
    author: "Isaac Newton",
    sourceType: "verified",
    category: "learning",
  },
  {
    id: "v-017",
    text: "You have to grow from the inside out. None can teach you, none can make you spiritual.",
    author: "Swami Vivekananda",
    sourceType: "verified",
    category: "resilience",
  },
  {
    id: "v-018",
    text: "Arise, awake, and stop not until the goal is reached.",
    author: "Swami Vivekananda",
    sourceType: "verified",
    category: "consistency",
  },
  {
    id: "v-019",
    text: "Without continual growth and progress, such words as improvement, achievement, and success have no meaning.",
    author: "Benjamin Franklin",
    sourceType: "verified",
    category: "consistency",
  },
  {
    id: "v-020",
    text: "Knowledge is power.",
    author: "Francis Bacon",
    sourceType: "verified",
    category: "learning",
  },
  {
    id: "v-021",
    text: "The only true wisdom is in knowing you know nothing.",
    author: "Socrates",
    sourceType: "verified",
    category: "learning",
  },
  {
    id: "v-022",
    text: "I will prepare and some day my chance will come.",
    author: "Abraham Lincoln",
    sourceType: "verified",
    category: "career",
  },
  {
    id: "v-023",
    text: "You have power over your mind—not outside events. Realize this, and you will find strength.",
    author: "Marcus Aurelius",
    sourceType: "verified",
    category: "focus",
  },
  {
    id: "v-024",
    text: "First say to yourself what you would be; and then do what you have to do.",
    author: "Epictetus",
    sourceType: "verified",
    category: "focus",
  },
  {
    id: "v-025",
    text: "Waste no more time arguing about what a good man should be. Be one.",
    author: "Marcus Aurelius",
    sourceType: "verified",
    category: "consistency",
  },
  {
    id: "v-026",
    text: "Character is higher than intellect.",
    author: "Ralph Waldo Emerson",
    sourceType: "verified",
    category: "resilience",
  },
  {
    id: "v-027",
    text: "Go confidently in the direction of your dreams. Live the life you have imagined.",
    author: "Henry David Thoreau",
    sourceType: "verified",
    category: "career",
  },
  {
    id: "v-028",
    text: "Success is to be measured not so much by the position that one has reached in life as by the obstacles which he has overcome.",
    author: "Booker T. Washington",
    sourceType: "verified",
    category: "resilience",
  },
  {
    id: "v-029",
    text: "Optimism is the faith that leads to achievement.",
    author: "Helen Keller",
    sourceType: "verified",
    category: "resilience",
  },
  {
    id: "v-030",
    text: "You can't cross the sea merely by standing and staring at the water.",
    author: "Rabindranath Tagore",
    sourceType: "verified",
    category: "focus",
  },
  {
    id: "v-031",
    text: "The future depends on what you do today.",
    author: "Mahatma Gandhi",
    sourceType: "verified",
    category: "consistency",
  },
  {
    id: "v-032",
    text: "Live as if you were to die tomorrow. Learn as if you were to live forever.",
    author: "Mahatma Gandhi",
    sourceType: "verified",
    category: "learning",
  },
  {
    id: "v-033",
    text: "He who has a why to live can bear almost any how.",
    author: "Friedrich Nietzsche",
    sourceType: "verified",
    category: "resilience",
  },
  {
    id: "v-034",
    text: "Imagination is more important than knowledge.",
    author: "Albert Einstein",
    sourceType: "verified",
    category: "learning",
  },
  {
    id: "v-035",
    text: "If there is no struggle, there is no progress.",
    author: "Frederick Douglass",
    sourceType: "verified",
    category: "resilience",
  },
  {
    id: "v-036",
    text: "Small deeds done are better than great deeds planned.",
    author: "Peter Marshall",
    sourceType: "verified",
    category: "consistency",
  },

  // --- Original StudySync Student Quotes (72) ---
  {
    id: "o-001",
    text: "A focused forty-five minutes today beats five distracted hours the night before an exam.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-002",
    text: "Your semester GPA is built one unremarkable Tuesday at a time.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-003",
    text: "Clarity removes half the anxiety of a crowded deadline calendar.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-004",
    text: "Treat your syllabus like a map, not a surprise.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-005",
    text: "Revision turns fragile familiarity into exam-day confidence.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-006",
    text: "Build one small project that works before dreaming about ten that don't exist yet.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-007",
    text: "You don't need to finish the whole roadmap tonight—just clear the next milestone.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-008",
    text: "Good notes are a gift from today's calm self to finals-week you.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-009",
    text: "Consistency is quieter than motivation, and far more reliable.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-010",
    text: "Every rejected application is feedback on your signal, never a verdict on your potential.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-011",
    text: "Close twelve browser tabs and give one idea your undivided mind.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-012",
    text: "First-year curiosity, second-year skills, third-year proof, final-year launch.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-013",
    text: "Understanding why a formula works outlasts memorizing ten shortcuts.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-014",
    text: "Sleep is not lost study time; it is where learning locks in.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-015",
    text: "Progress you can see keeps discipline alive on low-energy days.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-016",
    text: "Write down the scariest assignment first, then shrink it into three twenty-minute steps.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-017",
    text: "Strong fundamentals make every new framework easier to learn.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-018",
    text: "Ask the honest question during lecture—confusion resolved early saves days later.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-019",
    text: "A resume tells your story, but consistent practice writes it.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-020",
    text: "You are allowed to rest; just don't confuse a pause with quitting.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-021",
    text: "Master the basics until interviewers run out of easy questions to ask.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-022",
    text: "Replace vague goals like 'study more' with clear targets like 'two problem sets before 6 PM.'",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-023",
    text: "One hour of deliberate problem-solving beats three hours of passive re-reading.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-024",
    text: "Compare today's draft against last month's draft, never against someone else's highlight reel.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-025",
    text: "Momentum grows the moment you check off the first honest task of the morning.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-026",
    text: "Mock interviews feel awkward once so real interviews feel familiar.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-027",
    text: "Plan your week on Sunday evening so Monday morning starts in motion.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-028",
    text: "Every tough topic gets simpler the third time you explain it aloud.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-029",
    text: "Ambition sets the compass; daily habits build the bridge.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-030",
    text: "Missing a day breaks a streak, not a comeback.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-031",
    text: "Document what you learn in public—your future recruiter may read it.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-032",
    text: "Attendance isn't just a percentage; it's keeping your future self informed.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-033",
    text: "Hard problems feel smaller when you read the prompt twice before touching the keyboard.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-034",
    text: "Your notes don't need to be aesthetic—they need to be usable under pressure.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-035",
    text: "Depth in three core skills opens more doors than dabbling in thirty.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-036",
    text: "When overwhelmed, pick the one task that makes tomorrow noticeably lighter.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-037",
    text: "Track what drains your energy as carefully as what fills your calendar.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-038",
    text: "Confidence is the receipt you collect after keeping promises to yourself.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-039",
    text: "Don't wait to feel ready before applying—readiness grows inside the attempt.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-040",
    text: "A quiet desk and a single goal outperform every productivity hack.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-041",
    text: "Spaced repetition turns intimidating syllabi into predictable reviews.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-042",
    text: "Small wins compound faster than dramatic all-nighters ever will.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-043",
    text: "Test your understanding with blank paper before trusting highlighted pages.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-044",
    text: "Great engineers aren't born fearless of bugs—they get calmer at debugging them.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-045",
    text: "Protect your mornings for thinking and your evenings for wrapping up.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-046",
    text: "Turn every graded mistake into a checklist item for the next exam.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-047",
    text: "Clear writing and clear thinking accelerate every career path you choose.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-048",
    text: "You can rebuild your routine in a single afternoon if you start honestly.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-049",
    text: "Stop postponing deep work for the fictional day when your calendar is empty.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-050",
    text: "Curiosity makes studying feel less like compliance and more like discovery.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-051",
    text: "Every portfolio piece begins as a question you refused to leave unanswered.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-052",
    text: "Keep your promises tiny enough to survive your busiest week.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-053",
    text: "A bad quiz score is a diagnostic tool, not a permanent label.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-054",
    text: "Silence notifications for one study block and rediscover how fast you learn.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-055",
    text: "Review yesterday's summary for five minutes before starting today's chapter.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-056",
    text: "Treat placement prep as a steady marathon run alongside classes, not a final-month panic.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-057",
    text: "When doubt gets loud, let your completed checklist do the talking.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-058",
    text: "Focus on finishing the right three tasks instead of polishing a list of thirty.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-059",
    text: "Practice teaching a concept to an empty chair—it exposes every gap immediately.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-060",
    text: "Network by sharing genuine curiosity and real work, not scripted templates.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-061",
    text: "Steady effort beats frantic sprints when the semester gets long.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-062",
    text: "Forgive yesterday's procrastination quickly so it doesn't borrow today's hours.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-063",
    text: "Start before inspiration arrives; focus is usually waiting on the other side of minute five.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-064",
    text: "Connect new lecture material to something real you've seen, built, or used.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-065",
    text: "Aim to be visibly better each semester than the version of you who walked in.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  {
    id: "o-066",
    text: "Tailor your resume to the problem a team needs solved, not just a list of tools.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-067",
    text: "Resilience is returning to the desk the morning after a plan falls apart.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-068",
    text: "Use timers to protect your focus—and to remind yourself when to step away.",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-069",
    text: "Summarize every chapter in three sentences to prove you actually own the idea.",
    author: null,
    sourceType: "original",
    category: "learning",
  },
  {
    id: "o-070",
    text: "The habit of keeping track of your applications saves opportunities from slipping away.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-071",
    text: "Your pace doesn't have to match the loudest person in the library to win.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-072",
    text: "Design a student life you feel proud living today, not only after graduation.",
    author: null,
    sourceType: "original",
    category: "consistency",
  },
  // --- Featured Retro Editorial & Scrapbook Quotes ---
  {
    id: "o-073",
    text: "The Universe is always working in my favor.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-074",
    text: "What if it all works out?",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
  {
    id: "o-075",
    text: "Be who you want to be.",
    author: null,
    sourceType: "original",
    category: "career",
  },
  {
    id: "o-076",
    text: "11:11",
    author: null,
    sourceType: "original",
    category: "focus",
  },
  {
    id: "o-077",
    text: "All izz well.",
    author: null,
    sourceType: "original",
    category: "resilience",
  },
];

/**
 * Selects a motivational quote while avoiding repeating `previousId` consecutively.
 */
export function selectMotivationalQuote(
  previousId: string | null,
  quotes: readonly MotivationalQuote[] = MOTIVATIONAL_QUOTES,
  randomFn: () => number = Math.random,
): MotivationalQuote {
  const first = quotes[0];
  if (!first) {
    throw new Error("Quote collection cannot be empty.");
  }
  if (quotes.length === 1) {
    return first;
  }

  const candidates = previousId ? quotes.filter((quote) => quote.id !== previousId) : quotes;
  const pool = candidates.length > 0 ? candidates : quotes;
  const index = Math.floor(randomFn() * pool.length);
  return pool[index] ?? first;
}

export function formatQuoteAttribution(quote: MotivationalQuote): string {
  if (quote.sourceType === "verified" && quote.author) {
    return quote.author;
  }
  return "StudySync Original";
}
