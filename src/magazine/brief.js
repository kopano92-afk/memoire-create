// ── The quick questions ─────────────────────────────────────────────
// Everything the magazine maker asks, and which templates suit each mood.

export const MOODS = [
  { id: "soft", label: "Soft & romantic", swatch: ["#f6e3e1", "#c98b8b", "#6d3f46"] },
  { id: "bold", label: "Bold & fun", swatch: ["#ffe2c2", "#f0623d", "#2447a8"] },
  { id: "classic", label: "Classic & elegant", swatch: ["#f4efe4", "#b6874a", "#17140f"] },
  { id: "natural", label: "Warm & natural", swatch: ["#ece6d3", "#7f8f63", "#5a4632"] },
  { id: "dramatic", label: "Dark & dramatic", swatch: ["#d9d4e3", "#6b4b8f", "#15131f"] },
];

// `chips` are ready-made answers, so most questions take one tap.
export const OCCASIONS = [
  {
    category: "Relationships & Friendships", label: "Love & friendship",
    ask: [
      { id: "story", label: "How did you meet?", chips: ["We met through friends.", "We met at varsity.", "We met at work.", "We grew up together."] },
      { id: "love", label: "What do you love most about them?", chips: ["You make ordinary days feel special.", "You always make me laugh.", "You feel like home."] },
    ],
  },
  {
    category: "Wedding", label: "Wedding",
    ask: [
      { id: "story", label: "How did you meet?", chips: ["We met through friends.", "We met at varsity.", "We met at church.", "We met online."] },
      { id: "love", label: "What was the best part of the day?", chips: ["Seeing each other for the first time.", "Saying our vows.", "Dancing with everyone we love."] },
    ],
  },
  {
    category: "Birthdays", label: "Birthday",
    ask: [
      { id: "age", label: "How old are they turning?", number: true },
      { id: "love", label: "What are they known for?", chips: ["The loudest laugh in the room.", "A heart that has room for everyone.", "Always being the life of the party."] },
    ],
  },
  {
    category: "Graduation", label: "Graduation",
    ask: [
      { id: "study", label: "What did they study, and where?", placeholder: "BCom Accounting, Wits" },
      { id: "love", label: "What got them through it?", chips: ["Late nights and a lot of coffee.", "Family who never stopped believing.", "Pure determination."] },
    ],
  },
  {
    category: "Matric Dance", label: "Matric dance",
    ask: [
      { id: "study", label: "Which school?", placeholder: "Parktown High" },
      { id: "love", label: "Best moment of the night?", chips: ["Stepping out of the car.", "The dance floor.", "The after party."] },
    ],
  },
  {
    category: "Baby Shower", label: "Baby",
    ask: [
      { id: "story", label: "How did you feel when you found out?", chips: ["We cried happy tears.", "We could not believe it.", "We had been praying for you."] },
      { id: "love", label: "What are you most excited for?", chips: ["Hearing your first laugh.", "Holding you for the first time.", "Watching you grow."] },
    ],
  },
  {
    category: "Food", label: "Food",
    ask: [
      { id: "story", label: "Where did the love of food start?", chips: ["It started in granny's kitchen.", "It started with one burnt cake.", "It started around the braai."] },
      { id: "love", label: "What is the best thing on the table?", chips: ["The Sunday roast.", "Anything sweet.", "The company around it."] },
    ],
  },
  {
    category: "Fashion & Travel", label: "Fashion & travel",
    ask: [
      { id: "story", label: "What is the story behind these photos?", chips: ["A trip we will never forget.", "A season of trying new things.", "A year of getting dressed up."] },
      { id: "love", label: "What do you want to remember?", chips: ["The light in the late afternoon.", "How free it all felt.", "The people we were with."] },
    ],
  },
  {
    category: "Minimalist", label: "Just my photos",
    ask: [
      { id: "story", label: "What is the story behind these photos?", chips: ["A year worth keeping.", "The everyday moments we nearly missed.", "Our favourite days, in one place."] },
      { id: "love", label: "What do you want to remember?", chips: ["The small things.", "The people in them.", "How it all felt."] },
    ],
  },
];

export const getOccasion = (category) =>
  OCCASIONS.find((o) => o.category === category) || OCCASIONS[OCCASIONS.length - 1];

export const EMPTY_BRIEF = { names: "", date: "", place: "", mood: "classic", answers: {} };

const TEMPLATE_MOODS = {
  soft: [18, 27, 30, 38, 39, 50, 53, 55, 56, 22, 34, 35, 23],
  bold: [20, 21, 32, 48, 58, 60, 62, 43, 46, 26, 41],
  classic: [1, 19, 28, 31, 42, 52, 54, 63, 64, 51, 37, 25, 24],
  natural: [18, 29, 44, 47, 61, 51, 22, 39],
  dramatic: [17, 33, 36, 40, 45, 49, 57, 59, 63, 37, 60],
};

export const moodTemplates = (mood) => TEMPLATE_MOODS[mood] || [];

// A template that fits the occasion, matching the mood when one does.
export function chooseTemplate(templates, category, mood) {
  const suited = templates.filter((t) => t.category === category && typeof t.id === "number");
  const list = suited.length ? suited : templates.filter((t) => typeof t.id === "number");
  const matching = list.filter((t) => TEMPLATE_MOODS[mood]?.includes(t.id));
  const from = matching.length ? matching : list;
  return from[Math.floor(Math.random() * from.length)] || null;
}
