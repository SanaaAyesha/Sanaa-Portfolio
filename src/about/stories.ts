/** The pictures and words of the About section. */
export interface Slide {
  src: string;
  /** Where the picture sits when the tile crops it, as a CSS object-position. */
  at?: string;
  /** The shape its tile takes while it is on show (width over height); defaults to the picture's own. */
  shape?: number;
  /** A caption for this picture when it differs from its story's. */
  title?: string;
  quote?: string;
}
export interface Story {
  id: string;
  title: string;
  quote: string;
  /** On the filled board after a win, its pictures that were not on the board share one tile and fade into each other. */
  fade?: boolean;
  slides: Slide[];
}

export const STORIES: Story[] = [
  {
    id: "a",
    title: "Shuru Mein Shaant, Baad Mein Kaand! 🤭",
    quote: '"Ek baar comfortable ho gayi toh mute button dhoondte reh jaoge!"',
    slides: [{ src: "/about/shuru2.jpg", at: "50% 60%" }],
  },
  {
    id: "b",
    title: "Soft Spot for Little Paws 🐾",
    quote: '"Har gali ka kutta aur billi mujhe pehchanta hai."',
    fade: true,
    slides: [
      { src: "/about/paws2.jpg", at: "50% 58%" },
      { src: "/about/paws.jpg", at: "62% 62%" },
      { src: "/about/cat.jpg", at: "50% 50%" },
    ],
  },
  {
    id: "c",
    title: "Ready for Ghumi Ghumi 🌍",
    quote: '"Bas destination batao, packing shuru!"',
    slides: [
      { src: "/about/ghumi2.jpg", at: "50% 55.5%" },
      {
        src: "/about/memory.jpg",
        at: "50% 55%",
        shape: 0.62,
        title: "Memory Lane Enthusiast 📸",
        quote:
          '"Har moment ki photo chahiye. Baad mein nostalgia bhi toh karna hai!"',
      },
      { src: "/about/khushiyan.jpg", at: "50% 40%" },
    ],
  },
  {
    id: "d",
    title: "Foodie Dil Se 🍰",
    quote: '"Feed me good food to unlock my happiest version."',
    slides: [{ src: "/about/food.jpg", at: "50% 60%" }],
  },
  {
    id: "e",
    title: "Ice Cream Paglu 🍦",
    quote: '"All my bad moods have one-stop solution!"',
    slides: [
      { src: "/about/icecream.jpg", at: "50% 62%" },
    ],
  },
  {
    id: "f",
    title: "Court Pe No Chill! 🏸",
    quote: '"Badminton is one of my favourite ways to switch off."',
    slides: [{ src: "/about/badminton2.jpg", at: "50% 55%" }],
  },
  {
    id: "g",
    title: "Yeh Toh Bas Shuruaat Thi 🌱",
    quote: '"Degree se AVIZVA tak, seekhna jaari raha!"',
    slides: [
      {
        src: "/about/avizva2.jpg",
        at: "50% 30%",
        shape: 1,
        title: "Avizva, a milestone 🎉",
      },
    ],
  },
  {
    id: "h",
    title: "Chhoti Chhoti Khushiyan ✨",
    quote: '"Big plans are nice, but little things bring joy."',
    slides: [
      { src: "/about/shells.jpg", at: "50% 55%" },
      { src: "/about/fern.jpg", at: "50% 55%", shape: 0.6 },
    ],
  },
  {
    id: "i",
    title: "Randomly Observant 👀",
    quote:
      '"Can\'t help noticing the tiniest things. Kuch bhi meri nazar se nahi bachta!"',
    slides: [{ src: "/about/observant.jpg", at: "50% 100%" }],
  },
];
