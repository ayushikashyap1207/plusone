export type GameOption = {
  value: string;
  label: string;
  emoji: string;
};

export type GameQuestion = {
  id: string;
  prompt: string;
  helper: string;
  options: GameOption[];
};

export type SharedSignal = {
  questionId: string;
  option: string;
  label: string;
  question: string;
};

export type GamePlanIdea = {
  id: string;
  title: string;
  category: string;
  venue: string;
  area: string;
  budget: number;
  description: string;
  why: string;
};

export const GAME_QUESTIONS: GameQuestion[] = [
  {
    id: "sunday",
    prompt: "The perfect Sunday is…",
    helper: "No overthinking. Pick the one that sounds like you.",
    options: [
      { value: "bookstore", label: "Bookstore + coffee", emoji: "📚" },
      { value: "trek", label: "A long walk or trek", emoji: "🥾" },
      { value: "games", label: "Games on the couch", emoji: "🎲" },
      { value: "cooking", label: "Cooking something new", emoji: "🍳" },
    ],
  },
  {
    id: "movie",
    prompt: "Comfort movie?",
    helper: "The one you rewatch without guilt.",
    options: [
      { value: "comedy", label: "Comedy", emoji: "😂" },
      { value: "horror", label: "Horror", emoji: "👻" },
      { value: "scifi", label: "Sci-fi", emoji: "🚀" },
      { value: "romcom", label: "Rom-com", emoji: "💛" },
    ],
  },
  {
    id: "games",
    prompt: "Game night looks like…",
    helper: "Choose your level of competitive.",
    options: [
      { value: "catan", label: "Catan / board games", emoji: "🎲" },
      { value: "fifa", label: "FIFA / console", emoji: "🎮" },
      { value: "chess", label: "Chess", emoji: "♟️" },
      { value: "none", label: "I’d rather just talk", emoji: "💬" },
    ],
  },
  {
    id: "first_date",
    prompt: "Best first-date format?",
    helper: "Public, specific, and easy to leave if it’s not working.",
    options: [
      { value: "cafe", label: "Café + conversation", emoji: "☕" },
      { value: "arcade", label: "Arcade / activity", emoji: "🕹️" },
      { value: "walk", label: "A walk in a park", emoji: "🌳" },
      { value: "music", label: "Live music / comedy", emoji: "🎤" },
    ],
  },
  {
    id: "food",
    prompt: "The food you’d share?",
    helper: "You get one order. Make it count.",
    options: [
      { value: "street", label: "Street food", emoji: "🍢" },
      { value: "coffee", label: "Coffee + dessert", emoji: "☕" },
      { value: "sushi", label: "Sushi", emoji: "🍣" },
      { value: "home", label: "Home-cooked food", emoji: "🍲" },
    ],
  },
  {
    id: "texting",
    prompt: "Your texting style?",
    helper: "Be honest, not aspirational.",
    options: [
      { value: "slow", label: "Slow replies", emoji: "🐢" },
      { value: "voice", label: "Voice notes", emoji: "🎙️" },
      { value: "memes", label: "Memes + reels", emoji: "😂" },
      { value: "calls", label: "Prefer calls", emoji: "📞" },
    ],
  },
  {
    id: "planning",
    prompt: "Your plan style?",
    helper: "Spontaneity is a love language too.",
    options: [
      { value: "spontaneous", label: "Spontaneous", emoji: "🌪️" },
      { value: "itinerary", label: "I have an itinerary", emoji: "🗓️" },
      { value: "balanced", label: "A rough plan is enough", emoji: "⚖️" },
    ],
  },
  {
    id: "crowd",
    prompt: "A good evening has…",
    helper: "How much people-energy do you want?",
    options: [
      { value: "quiet", label: "A quiet corner", emoji: "🤫" },
      { value: "party", label: "A house party", emoji: "🎉" },
      { value: "comedy", label: "A small audience", emoji: "🎭" },
      { value: "walk", label: "A long walk", emoji: "🌿" },
    ],
  },
  {
    id: "energy",
    prompt: "First-date energy?",
    helper: "What would make you text “that was nice” after?",
    options: [
      { value: "playful", label: "Playful", emoji: "🎈" },
      { value: "deep", label: "Deep conversation", emoji: "🌊" },
      { value: "adventurous", label: "Adventurous", emoji: "🧭" },
      { value: "cosy", label: "Cosy and calm", emoji: "🧸" },
    ],
  },
  {
    id: "greenflag",
    prompt: "Instant green flag?",
    helper: "The tiny thing that makes you relax.",
    options: [
      { value: "pets", label: "Good with pets", emoji: "🐾" },
      { value: "sarcasm", label: "Dry humour", emoji: "😏" },
      { value: "punctuality", label: "Shows up on time", emoji: "⏰" },
      { value: "playlist", label: "A good playlist", emoji: "🎧" },
    ],
  },
];

export const GAME_QUESTION_MAP = new Map(GAME_QUESTIONS.map((question) => [question.id, question]));

export function optionFor(questionId: string, value: string) {
  return GAME_QUESTION_MAP.get(questionId)?.options.find((option) => option.value === value);
}

export function labelFor(questionId: string, value: string) {
  return optionFor(questionId, value)?.label || value;
}

export function gameAnswerLabels(answers: Record<string, string>): SharedSignal[] {
  return GAME_QUESTIONS.flatMap((question) => {
    const value = answers[question.id];
    const option = value ? optionFor(question.id, value) : undefined;
    return value && option
      ? [{ questionId: question.id, option: value, label: option.label, question: question.prompt }]
      : [];
  });
}

export function sharedSignals(a: Record<string, string>, b: Record<string, string>): SharedSignal[] {
  return gameAnswerLabels(a).filter((signal) => b[signal.questionId] === signal.option);
}

export function buildPlanIdeas(shared: SharedSignal[], area = "Indiranagar"): GamePlanIdea[] {
  const candidates: Array<GamePlanIdea & { match: string[] }> = [
    {
      id: "bookstore",
      title: "Bookstore browse + chai",
      category: "Books",
      venue: "Blossom Book House",
      area: "Church Street",
      budget: 200,
      description: "Find a book with a terrible cover and a great first page. Then argue about it over chai.",
      why: "You both chose bookish, quiet plans.",
      match: ["sunday:bookstore", "crowd:quiet"],
    },
    {
      id: "coffee",
      title: "Filter coffee crawl",
      category: "Food",
      venue: "Third Wave Coffee",
      area: "Indiranagar",
      budget: 300,
      description: "Two cafés, one strong opinion each. A low-pressure way to talk about everything else.",
      why: "You both like café plans and good coffee.",
      match: ["first_date:cafe", "food:coffee"],
    },
    {
      id: "games",
      title: "Board games + pizza",
      category: "Games",
      venue: "Game Theory Cafe",
      area: "HSR Layout",
      budget: 500,
      description: "Pick a game neither of you has played. Order pizza. Rematch if it gets competitive.",
      why: "You both picked games and a playful evening.",
      match: ["sunday:games", "games:catan", "energy:playful"],
    },
    {
      id: "walk",
      title: "Lalbagh walk + breakfast",
      category: "Outdoors",
      venue: "Lalbagh West Gate",
      area: "Mavalli",
      budget: 200,
      description: "A quiet loop, a good tree, and breakfast nearby. Be back before the city gets loud.",
      why: "You both like walks and unhurried mornings.",
      match: ["sunday:trek", "first_date:walk", "crowd:walk"],
    },
    {
      id: "comedy",
      title: "Comedy open mic + dosa",
      category: "Music",
      venue: "The Laughing Door",
      area: "Koramangala",
      budget: 300,
      description: "A tiny room, six comics, one drink. Leave after the first set if it is not landing.",
      why: "You both picked comedy, live music, or a small audience.",
      match: ["movie:comedy", "first_date:music", "crowd:comedy"],
    },
    {
      id: "foodwalk",
      title: "Sunday food walk",
      category: "Food",
      venue: "4th Block Food Street",
      area: "Jayanagar",
      budget: 400,
      description: "Three stops, one shared plate at each, and a walk in between. You have veto power over one stop.",
      why: "You both said yes to street food and a casual plan.",
      match: ["food:street", "planning:spontaneous"],
    },
    {
      id: "arcade",
      title: "Arcade + street food",
      category: "Games",
      venue: "BLR Arcade",
      area: "Indiranagar",
      budget: 400,
      description: "A few terrible games, a shared plate, and a walk home. No pressure to be good at any of it.",
      why: "You both like a playful, activity-first date.",
      match: ["first_date:arcade", "energy:playful", "energy:adventurous"],
    },
  ];

  const chosen: GamePlanIdea[] = [];
  const used = new Set<string>();
  const sharedKeys = new Set(shared.map((signal) => `${signal.questionId}:${signal.option}`));

  for (const candidate of candidates) {
    if (candidate.match.some((key) => sharedKeys.has(key)) && !used.has(candidate.id)) {
      const { match: _match, ...idea } = candidate;
      chosen.push(idea);
      used.add(candidate.id);
    }
  }

  const fallbacks: GamePlanIdea[] = [
    {
      id: `fallback-coffee-${area}`,
      title: "Coffee and a real conversation",
      category: "Food",
      venue: "Third Wave Coffee",
      area,
      budget: 300,
      description: "One good coffee, no interview questions. Start with the plan and see where it goes.",
      why: "A simple public first date that gives you room to talk.",
    },
    {
      id: `fallback-park-${area}`,
      title: "A walk with no destination",
      category: "Outdoors",
      venue: "Cubbon Park",
      area: "Cubbon Park",
      budget: 0,
      description: "Meet at a park gate, walk for an hour, and leave before it becomes a whole day.",
      why: "A low-cost, low-pressure way to test the vibe in public.",
    },
    {
      id: `fallback-books-${area}`,
      title: "Bookstore browse + chai",
      category: "Books",
      venue: "Blossom Book House",
      area: "Church Street",
      budget: 200,
      description: "Pick one book for each other. No obligation to finish it.",
      why: "An easy conversation starter with a built-in exit.",
    },
  ];

  for (const fallback of fallbacks) {
    if (chosen.length >= 3) break;
    if (!chosen.some((idea) => idea.id === fallback.id)) chosen.push(fallback);
  }

  return chosen.slice(0, 3);
}
