const dateTypeImages: Record<string, string> = {
  Food: "/date-types/food.jpg",
  Creative: "/date-types/creative.jpg",
  Outdoors: "/date-types/outdoors.jpg",
  Books: "/date-types/books.jpg",
  Music: "/date-types/music.jpg",
  Games: "/date-types/games.jpg",
  Film: "/date-types/film.jpg",
};

// Palette-matched SVG fallbacks are kept in public/date-types. If an AI
// cover is removed, swap the mapping to the matching .svg file.
export function dateTypeImage(category: string) {
  return dateTypeImages[category] || dateTypeImages.Food;
}
