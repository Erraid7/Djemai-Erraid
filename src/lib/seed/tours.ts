export type Setting = "sea" | "desert" | "mountains" | "city";
export type Mood = "calm" | "adventure" | "history" | "food" | "family";

export type Tour = {
  id: number;
  name: string;
  place: string;
  settings: Setting[];
  moods: Mood[];
  days: number;
  /** Per person, in Algerian dinars. */
  price: number;
};

/** Every trip the demo assistant knows. The places are real, the trips aren't. */
export const tours: Tour[] = [
  { id: 1, name: "Roman ruins by the sea", place: "Tipaza", settings: ["sea"], moods: ["calm", "history", "family"], days: 1, price: 4500 },
  { id: 2, name: "Slow days on the coast", place: "Béjaïa", settings: ["sea"], moods: ["calm", "family"], days: 3, price: 14500 },
  { id: 3, name: "Seafood and old streets", place: "Oran", settings: ["sea", "city"], moods: ["food"], days: 2, price: 16000 },
  { id: 4, name: "Under the dunes", place: "Taghit", settings: ["desert"], moods: ["calm", "adventure", "family"], days: 4, price: 42000 },
  { id: 5, name: "Rock art of the Tassili", place: "Djanet", settings: ["desert"], moods: ["adventure", "history"], days: 7, price: 95000 },
  { id: 6, name: "Two days on foot", place: "Djurdjura", settings: ["mountains"], moods: ["adventure", "calm"], days: 2, price: 12000 },
  { id: 7, name: "A taste of the Casbah", place: "Algiers", settings: ["city"], moods: ["food", "history"], days: 1, price: 3500 },
  { id: 8, name: "City of bridges", place: "Constantine", settings: ["city"], moods: ["history", "family"], days: 2, price: 14000 },
];
