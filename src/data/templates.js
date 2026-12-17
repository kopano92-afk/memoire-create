import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";

export const PAGE_OPTIONS = [
  { pages: 12, price: 259 },
  { pages: 24, price: 459, popular: true },
];

// ── Static/hardcoded templates (fallback cover images live here) ──
export const TEMPLATES = [
  {
    id: 1, name: "Cap & Glory", category: "Graduation",
    coverImg: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · CLASS OF 2025", edition: "THE GRADUATION EDITION",
    quote: '"From matric to the rest of my life — this chapter changed everything."',
    sectionStr: "Achievements · Highlights · Messages from family",
    sections: ["Opening letter from graduate", "Academic achievements & awards", "Highlights & favourite memories", "Messages from family & friends", "What's next"],
    desc: "Bold navy & gold built for matric and varsity graduates. The perfect way to celebrate years of hard work with a keepsake that lasts a lifetime.",
  },

  
  
  {
    id: 17, name: "Vogue Noir", category: "Fashion & Travel",
    coverImg: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=800&auto=format&fit=crop",
    vol: "NOIR EDITION · 2025", edition: "THE EDITORIAL EDITION",
    quote: '"Black and white never goes out of style."',
    sectionStr: "Editorial spreads · Monochrome story · Statement looks",
    sections: ["Opening editorial", "The look book", "Behind the shoot", "Statement pieces", "Closing spread"],
    desc: "A high-contrast, monochrome editorial layout inspired by classic fashion magazines. Bold typography, full-bleed black-and-white photography.",
  },
  {
    id: 18, name: "Golden Hour", category: "Fashion & Travel",
    coverImg: "https://images.unsplash.com/photo-1471341971476-ae15ff5dd4ea?q=80&w=800&auto=format&fit=crop",
    vol: "GOLDEN EDITION · 2025", edition: "THE LIGHT & WARMTH EDITION",
    quote: '"Chasing the last light of day."',
    sectionStr: "Warm tones · Sunlit moments · Soft editorial",
    sections: ["Opening spread", "Sunlit moments", "Warm portraits", "Golden landscapes", "Closing spread"],
    desc: "A warm, sun-drenched editorial layout with soft golden tones throughout — built for travel, portrait, and lifestyle storytelling.",
  },
  {
    id: 19, name: "Ivory Editorial", category: "Minimalist",
    coverImg: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · WHITE EDITION", edition: "THE MINIMALIST EDITION",
    quote: '"The best pages are the ones that know when to stop."',
    sectionStr: "Clean white space · Restrained typography · Quiet frames",
    sections: ["Masthead", "The wide shot", "Notes & margins", "The pull-out frame", "Closing spread"],
    desc: "A restrained, all-white editorial layout built on negative space and quiet typography — for stories that don't need to shout to be remembered.",
  },
  {
    id: 20, name: "Fashion Editorial", category: "Fashion & Travel",
    coverImg: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800&auto=format&fit=crop",
    vol: "ISSUE NO. 12", edition: "THE APRIL EDITION",
    quote: '"Black and white, bold headlines, and the story behind the shoot."',
    sectionStr: "Cover story · Trends · Full interview feature",
    sections: ["Cover story", "Fashion tips for everyone", "What to wear this year", "Profile: Olivia Wilson", "The interview", "Trends 2023", "Accessories", "Fashion trends", "Portrait study", "Detail spread", "Behind the scenes", "Closing"],
    desc: "A striking black-and-white editorial layout with oversized serif headlines, full-bleed photography, and a real 12-page interview-style structure — built for a fashion feature that reads like the real thing.",
  },
  {
    id: 21, name: "Business Editorial", category: "Minimalist",
    coverImg: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 11 · ISSUE 12", edition: "THE ADAPTABILITY EDITION",
    quote: '"Mastering the art of adaptability."',
    sectionStr: "Editorial mashup · Bold typography · Mixed layouts",
    sections: ["Cover","Wear The Moment","Urban Goddess","Monochrome Elegance","Elegance In Her Own Way","Power Dressing","Less Is Luxe","Clean Fashion","Spring Into Elegance","Sustainable Winter","Future In Style","Scan & Tap"],
    desc: "A dynamic 12-page mashup of bold business and editorial fashion layouts — diamond cutouts, tilted polaroids, oversized type, and closing QR + NFC pages.",
  },
  {
    id: 22, name: "Bloom Collage", category: "Minimalist",
    coverImg: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?q=80&w=800&auto=format&fit=crop",
    vol: "AESTHETIC EDITION", edition: "THE BOTANICAL EDITION",
    quote: '"Kindness is beautiful."',
    sectionStr: "Botanical editorial · Polaroid collage · 9-photo grid spread",
    sections: ["Cover","Live Your Life","Kindness Is Beautiful","Today I Will","Bloom","Two Moments","Street & Stitch Grid","Wander","Moments Collected","Mixed Grid","Until Next Time","Scan & Tap"],
    desc: "A photo-dense botanical and lifestyle collage layout with soft floral tones and a real 9-photo polaroid grid spread — built for people who want to fill every page with memories.",
  },
  {
    id: 23, name: "Minimalist Fashion", category: "Minimalist",
    coverImg: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800&auto=format&fit=crop",
    vol: "SEPTEMBER 2030", edition: "THE FASHIONIST EDITION",
    quote: '"We are all wonderful."',
    sectionStr: "Grey & white minimalist · 7-photo mosaic grid · Full bleed spreads",
    sections: ["Cover","Minimalist Grid","Full Bleed Portrait","We Are All Wonderful","Aesthetic","Close-Up","Live Your Purpose","Grid Duo","Quiet Detail","2x2 Grid","Closing","Scan & Tap"],
    desc: "A soft grey-and-white minimalist editorial with a real 7-photo mosaic grid, full-bleed portrait spreads, and quiet, restrained typography throughout.",
  },
  {
    id: 24, name: "Still Life", category: "Minimalist",
    coverImg: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800&auto=format&fit=crop",
    vol: "SEPTEMBER 2030", edition: "THE STILL LIFE EDITION",
    quote: '"We are all wonderful."',
    sectionStr: "Grey & white minimalist · full-bleed portraits · QR + NFC closing spread",
    sections: ["Cover","Minimalist Grid","Full Bleed Portrait","We Are All Wonderful","Aesthetic","Close-Up","Live Your Purpose","Grid Duo","Quiet Detail","2x2 Grid","Closing","Scan & Tap"],
    desc: "A soft grey-and-white minimalist editorial with full-bleed portrait spreads, a dark-mode feature well, and quiet, restrained typography throughout.",
  },
  {
    id: 25, name: "Countertop", category: "Food",
    coverImg: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=800&auto=format&fit=crop",
    vol: "THE DESSERT ISSUE", edition: "THE COUNTERTOP EDITION",
    quote: '"Brownies to die for."',
    sectionStr: "Bold type-driven food editorial · Recipe cards · 4-photo grid",
    sections: ["Cover","From The Editor","Just Desserts","Bagel & Brownie","Tristan Clousso","Ice Cream Co.","The Big Bake","Brownie Bite","Spread Of The Month","4-Photo Grid","Chocolate Cake Recipe","Scan & Tap"],
    desc: "A bold, type-driven beige-and-black food magazine layout with real recipe cards, interview spreads, and a dense photo grid — built for anyone documenting food, baking, or family recipes.",
  },
  {
    id: 26, name: "Dish & Dine", category: "Food",
    coverImg: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=800&auto=format&fit=crop",
    vol: "MONTH YEAR · ISSUE NO.", edition: "THE CHOCOLATE CAKE EDITION",
    quote: '"Master the art of chocolate cake."',
    sectionStr: "Dusty pink & olive modular · 9-photo grid spread · Recipe steps",
    sections: ["Cover","This Month","Advertisement","Chocolate Cake","Nine Frames","Soleil Dining","Full Bleed","Restaurants I","Restaurants II","Recipe Steps","Subscribe","Scan & Tap"],
    desc: "A colorful, modular food-magazine editorial with dusty pink, yellow, and olive spreads, a real 9-photo grid, and a 4-step recipe layout — closing with QR + NFC pages.",
  },
  {
    id: 27, name: "The Perfect Wedding", category: "Wedding",
    coverImg: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 1 ISSUE 2", edition: "THE PERFECT WEDDING EDITION",
    quote: '"Create a day that feels like a fairytale — effortlessly yours."',
    sectionStr: "Editorial cover · Photo collage · QR + NFC closing",
    sections: ["Cover", "Wedding planner", "Moments", "Photo collage", "We said yes", "This is it", "Flower bouquet", "Fairytale quote", "Lorem collage", "Engaged", "Scan & tap", "Back cover"],
    desc: "A romantic black-and-white editorial wedding magazine — polaroid collages, a full QR/NFC closing spread, and space for your full story.",
  },
  {
    id: 28, name: "Aperture", category: "Minimalist",
    coverImg: "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE FRAMES EDITION", edition: "THE PHOTOGRAPHY EDITION",
    quote: '"The quiet ones are usually the best ones."',
    sectionStr: "Full-bleed photography · diptychs & grids · Scan & Tap closing",
    sections: ["Cover", "Full Bleed", "Diptych", "Morning Light", "2x2 Grid", "Quiet Quote", "Before & After", "Asymmetric Frame", "Collage", "End Of The Roll", "Scan & Tap", "Back Cover"],
    desc: "A near-wordless, photo-first layout built almost entirely around full-bleed and gallery-style photography — minimal monochrome typography, a handful of short captions, and a closing QR + NFC spread.",
  },
  {
    id: 29, name: "Wanderlust", category: "Relationships & Friendships",
    coverImg: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE ROAD EDITION", edition: "THE SCRAPBOOK EDITION",
    quote: '"Wish you were here."',
    sectionStr: "Polaroid collage · Postmark stamps · Full-bleed travel photos",
    sections: ["Cover", "Full Bleed", "Collage", "Postcard Duo", "Postmark", "Scattered Collage", "Handwritten Note", "2x2 Grid", "Closing Photo", "Scan & Tap", "Back Cover"],
    desc: "A warm travel-journal scrapbook layout — polaroid frames, washi tape, and postmark stamps, almost entirely built around your photos.",
  },
  {
  id: 30, name: "Pink Confetti", category: "Birthdays",
  coverImg: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 01 · THE PARTY EDITION", edition: "THE BIRTHDAY EDITION",
  quote: '"Here\'s to another year of sparkle."',
  sectionStr: "Pink & white party edition · photo grids · letter page · Scan & Tap closing",
  sections: [
    "Cover", "Full Bleed", "Squad Goals", "Level Up", "Before & After",
    "Cheers To Us", "Party Collage", "Wishes For The Year Ahead",
    "Cake Candles & Chaos", "Thank You", "Scan & Tap", "Back Cover",
  ],
  desc: "A pink-and-white birthday celebration built mostly around photos, with real headings and subheadings throughout and one full letter-style wishes page — closing with a QR + NFC spread.",
},
{
  id: 31, name: "Exhibit", category: "Fashion & Travel",
  coverImg: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 01 · THE COLLECTION", edition: "THE GALLERY EDITION",
  quote: '"The frame decides what matters."',
  sectionStr: "White gallery catalogue · matted plates · Scan & Tap closing",
  sections: [
    "Cover", "Plate 01", "Plates 02–03", "Plate 04", "Plates 05–07",
    "Plate + Quote", "Plates 08–11", "Plate 12", "Plates 13–14",
    "Closing Plate", "Scan & Tap", "Back Cover",
  ],
  desc: "A pure white, museum-catalogue layout — every photo mounted in a thin black hairline frame with plate numbers instead of full-bleed images. Minimal typography, a single quote page, and a closing QR + NFC spread.",
},
{
  id: 32, name: "Studio Grid", category: "Fashion & Travel",
  coverImg: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 01 · THE STUDIO EDITION", edition: "THE VISUAL JOURNAL",
  quote: '"Make it look effortless."',
  sectionStr: "White studio layout · bold color blocks · Scan & Tap closing",
  sections: [
    "Cover", "The Beginning", "Two & Three", "Close Up", "Staggered Set",
    "Pull Quote", "2x2 Grid", "Behind The Scenes", "Collage",
    "That's A Wrap", "Scan & Tap", "Back Cover",
  ],
  desc: "A white-background, Swiss-poster-inspired photo layout — bold blue color-block shapes, oversized numerals, and rounded photo corners throughout. Closing with a QR + NFC spread.",
},
{
  id: 33, name: "Cinematic Frames", category: "Fashion & Travel",
  coverImg: "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 01 · THE FILM EDITION", edition: "THE CINEMATIC EDITION",
  quote: '"Life, captured in motion."',
  sectionStr: "Dark mode · Cinematic borders · Pure photography",
  sections: ["Cover", "Stacked Landscapes", "Portrait Focus", "4-Frame Grid", "Full Bleed", "Film Strip", "Asymmetric Layout", "Focus & Blur", "Triptych", "Closing Scene", "Scan & Tap", "Back Cover"],
  desc: "A highly visual, dark-mode template designed to showcase photography. Features film-inspired layouts, deep blacks, and minimal text to let your pictures tell the story.",
},

{
  id: 34, name: "Lucid Frames", category: "Fashion & Travel",
  coverImg: "https://images.unsplash.com/photo-1505322747495-6afdd3b70760?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 01 · THE GALLERY EDITION", edition: "THE MINIMALIST EDITION",
  quote: '"Let the image speak."',
  sectionStr: "Pure white canvas · Breathing room · Title & subtitle focus",
  sections: ["Cover", "Full Bleed", "Gallery Mount", "Diptych", "Asymmetric Trio", "Title & Subject", "Full Bleed II", "Clean Grid", "Tall Portraits", "Landscape Feature", "Scan & Tap", "Back Cover"],
  desc: "An ultra-clean, pure white template built for visual storytelling. Relies on generous negative space, large imagery, and minimal text (strictly titles and subtitles) to let your photos do the talking.",
},
{
  id: 35, name: "The MD Diary", category: "Matric Dance",
  coverImg: "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 01 · THE MATRIC DANCE", edition: "THE GLAMOUR EDITION",
  quote: '"A night to remember."',
  sectionStr: "Dense photo grids · White background · Minimal text",
  sections: ["Cover", "Getting Ready", "The Dress", "Full Bleed Portrait", "The Girls", "Golden Hour", "The Details", "Dense Grid", "The Date", "Late Night", "Scan & Tap", "Back Cover"],
  desc: "A picture-heavy, pure white template designed perfectly for Matric Dances. Packed with dense photo grids, overlapping frames, and minimal text to let your glamorous photos take up all the space.",
},
{
  id: 36, name: "The Farewell Issue", category: "Matric Dance",
  coverImg: "https://images.unsplash.com/photo-1617326880927-14fa1a3f6568?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 01 · MATRIC FAREWELL", edition: "THE GENTLEMAN'S EDIT",
  quote: '"Sharp suits and sharp memories."',
  sectionStr: "Sleek masculine layout · Tailored grids · High contrast",
  sections: ["Cover", "The Prep", "The Suit", "Full Bleed Portrait", "The Crew", "The Ride", "The Details", "Grid Layout", "The Date", "End of the Night", "Scan & Tap", "Back Cover"],
  desc: "A sharp, tailored template designed for the guys. Featuring high-contrast layouts, sleek typography, and structured photo grids to capture the suits, the ride, and the crew.",
},
{
  id: 37, name: "The Gala", category: "Matric Dance",
  coverImg: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 01 · MATRIC DANCE", edition: "THE GALA EDITION",
  quote: '"A night we will never forget."',
  sectionStr: "Unisex layout · Dense photo grids · High-impact imagery",
  sections: ["Cover", "The Prep", "The Look", "Full Bleed Portrait", "The Entourage", "The Arrival", "Candid Mosaic", "The Details", "The Date", "The Dancefloor", "Scan & Tap", "Back Cover"],
  desc: "A bold, unisex event template built for maximum visual impact. Features tightly packed edge-to-edge photo grids, minimal white space, and sleek typography to capture every moment of the night.",
},
{
  id: 38, name: "Welcome Baby", category: "Baby Shower",
  coverImg: "https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 01 · BABY SHOWER", edition: "THE WELCOME EDITION",
  quote: '"A new adventure begins."',
  sectionStr: "Warm tones · Dense photo grids · Minimal text",
  sections: ["Cover", "The Setup", "Parents-to-be", "Full Bleed Maternity", "The Guests", "Games & Laughter", "The Details", "Moments Captured", "Words of Love", "Anticipation", "Scan & Tap", "Back Cover"],
  desc: "A warm, picture-focused template designed to beautifully capture baby showers. Packed with dense photo grids and soft cream backgrounds, it leaves maximum room for photos of the decor, the guests, and the parents-to-be.",
},
{
  id: 39, name: "Storybook Layers", category: "Baby Shower",
  coverImg: "https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 01 · THE SCRAPBOOK", edition: "THE STORYBOOK EDITION",
  quote: '"A messy, beautiful beginning."',
  sectionStr: "Arched cutouts · Scattered polaroids · Playful overlaps",
  sections: ["Cover", "Scattered Setup", "Overlapping Circles", "Full Bleed", "The Moodboard", "Text Intersection", "Dropped Stack", "Angled Filmstrip", "The Hero Circle", "Twin Arches", "Scan & Tap", "Back Cover"],
  desc: "A creative, handcrafted scrapbook layout. Breaks the grid entirely with arched cutouts, scattered polaroids, taped corners, and overlapping elements to let your baby shower photos feel playful and artistic.",
},
{
  id: 40, name: "Midnight Celestial", category: "Baby Shower",
  coverImg: "https://images.unsplash.com/photo-1534330207526-8e81f10ece37?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 02 · CELESTIAL", edition: "THE NIGHT SKY EDITION",
  quote: '"A new star enters the orbit."',
  sectionStr: "Dark mode · Gold foil accents · Oval cutouts",
  sections: ["Cover", "The Constellation", "Moonlit Focus", "Full Bleed", "Golden Hour", "Stardust", "The Orbit", "Pillars of Light", "The Eclipse", "Radiance", "Scan & Tap", "Back Cover"],
  desc: "An ultra-premium, dark-mode editorial layout. Features deep navy backgrounds, delicate gold borders, elegant typography, and oval cutouts to give your baby shower a cinematic, high-fashion aesthetic.",
},
{
  id: 41, name: "Birthday Minimalist", category: "Birthdays",
  coverImg: "https://images.unsplash.com/photo-1530103862676-de8892b1265b?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 03 · THE CELEBRATION", edition: "MINIMALIST EDITION",
  quote: '"Another beautiful trip around the sun."',
  sectionStr: "Clean white space · Delicate typography · Elegant grids",
  sections: ["Cover", "The Details", "Make a Wish", "Full Bleed", "Perfect Squares", "The Circle", "Whitespace Split", "The Cake", "Soft Overlap", "Cheers", "Scan & Tap", "Back Cover"],
  desc: "A breathtakingly clean, minimalist birthday layout. Uses abundant white space, delicate serif typography, and simple grids to create an elegant, high-end gallery feel for your birthday memories.",
},
{
    id: 42, name: "The MD Archive", category: "Matric Dance",
    coverImg: "https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · MATRIC DANCE", edition: "THE SEND-OFF EDIT",
    quote: '"Own the night."',
    sectionStr: "Modern layout · Ultra-dense grids · High-impact typography",
    sections: ["Cover", "The Arrival", "The Look", "Full Bleed", "The Squad", "Candid Mosaic", "Film Strips", "9-Frame Grid", "The Date", "After Hours", "Scan & Tap", "Back Cover"],
    desc: "A cool, modern, high-fashion template. Maximizes photo space with ultra-dense grids, thin white grid lines, and bold, oversized typography for a striking, magazine-quality finish.",
  },
  {
    id: 43, name: "The Send-Off", category: "Matric Dance",
    coverImg: "https://images.unsplash.com/photo-1542345812-d98b5cd6cf98?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · MATRIC DANCE", edition: "THE RED CARPET EDIT",
    quote: '"The whole neighborhood came out."',
    sectionStr: "Red carpet luxury · Diamond cutouts · Editorial angles",
    sections: ["Cover", "The Crowd", "The Fit", "Full Bleed", "The Ride", "Diamond Grid", "The Arrival", "The Date", "The Dance", "Afterparty", "Scan & Tap", "Back Cover"],
    desc: "Built specifically for the South African Send-Off culture. Features deep, luxurious contrast, elegant serif typography, and striking diagonal photo cutouts to make your matric farewell look like a red-carpet event.",
  },
  {
    id: 44, name: "The Horizon", category: "Graduation",
    coverImg: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · CLASS OF 2026", edition: "THE FULL BLEED EDITION",
    quote: '"The world is yours to shape."',
    sectionStr: "Immersive layout · Edge-to-edge photography · Minimalist text",
    sections: ["Cover", "The Walk", "The Triumph", "The Support", "Quiet Moment", "The Celebration", "The Details", "The Friends", "The Future", "Closing Portrait", "Scan & Tap", "Back Cover"],
    desc: "A highly immersive, cinematic template. Features zero empty space, relying entirely on massive, edge-to-edge full-bleed photography and elegant overlay typography to let your pictures do all the talking.",
  },
  {
    id: 45, name: "The Grad", category: "Graduation",
    coverImg: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · CLASS OF 2026", edition: "THE FULL BLEED EDITION",
    quote: '"The paper is secured."',
    sectionStr: "100% Full-bleed · Zero empty space · Frosted glass typography",
    sections: ["Cover", "The Hustle", "The Village", "The Fit", "The Stage", "The Paper", "The Ululations", "The Alumni", "The Celebration", "The Future", "Scan & Tap", "Back Cover"],
    desc: "A bold, immersive template where every single page is a massive, edge-to-edge photograph. Features modern frosted-glass typography overlays so your pictures take up 100% of the magazine.",
  },

  {
    id: 46, name: "Grad Szn", category: "Graduation",
    coverImg: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE VARSITY EDIT", edition: "THE STREETWEAR EDITION",
    quote: '"We made it out."',
    sectionStr: "Urban lookbook · 100% Full-bleed · Edge-aligned text blocks",
    sections: ["Cover", "The Degree", "The Campus", "The Squad", "The Fit", "The Stage", "The Qualification", "The Celebration", "The Family", "Alumni", "Scan & Tap", "Back Cover"],
    desc: "A vibrant, streetwear-inspired graduation layout. 100% full-bleed edge-to-edge photography with high-contrast, semi-transparent color blocks anchored to the corners for a bold, modern lookbook aesthetic.",
  },

  {
    id: 47, name: "Varsity Days", category: "Graduation",
    coverImg: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · CLASS OF 2026", edition: "THE VARSITY EDIT",
    quote: '"The culmination of late nights and early mornings."',
    sectionStr: "Deep forest green · Overlapping frames · Full-bleed editorial",
    sections: ["Cover", "The Journey", "Dual Focus", "Full Bleed", "The Campus", "Circular Feature", "The Crew", "Film Strip", "The Moment", "Closing Portrait", "Scan & Tap", "Back Cover"],
    desc: "A prestigious, editorial layout featuring deep forest greens and elegant cream tones. Built heavily around full-page photos accented by creative overlapping polaroids and circular cutouts.",
  },

  {
    id: 48, name: "Us, Unfiltered", category: "Relationships & Friendships",
    coverImg: "https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE ARCHIVE", edition: "THE CINEMATIC EDITION",
    quote: '"No script. Just us."',
    sectionStr: "100% Full-bleed · Cinematic layout · Camcorder aesthetic",
    sections: ["Cover", "The Origin", "Late Nights", "Core Memories", "Cinematic Cuts", "The Chaos", "Quiet Moments", "Film Strips", "The Duo", "To Be Continued", "Scan & Tap", "Back Cover"],
    desc: "A raw, highly visual template built for couples and best friends. 100% edge-to-edge photography with a cinematic, flash-photography aesthetic, letterbox crops, and handwritten overlays.",
  },

  {
    id: 49, name: "The Muse", category: "Relationships & Friendships",
    coverImg: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE MUSE", edition: "THE EDITORIAL EDITION",
    quote: '"Art is found in the connection."',
    sectionStr: "High-fashion aesthetic · 100% Full-bleed · Frosted glass panels",
    sections: ["Cover", "The Magnetism", "The Aesthetic", "In Motion", "Dual Focus", "Candid Frame", "The Contrast", "Vignette", "The Vibe", "Eternity", "Scan & Tap", "Back Cover"],
    desc: "A breathtaking, high-fashion editorial template. Every page is a 100% full-bleed photograph layered with delicate inset borders and frosted glass text panels for a sophisticated, magazine-quality aesthetic.",
  },

  {
    id: 50, name: "The Love Letter", category: "Relationships & Friendships",
    coverImg: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · OUR STORY", edition: "THE ANALOG EDITION",
    quote: '"Every love story is beautiful, but ours is my favourite."',
    sectionStr: "Analog film aesthetic · 100% Full-bleed · Handwritten romance",
    sections: ["Cover", "The Spark", "The Details", "In Your Eyes", "Dual Focus", "Core Memories", "The Adventures", "Just Us", "Better Together", "Forever", "Scan & Tap", "Back Cover"],
    desc: "A deeply romantic, 35mm film-inspired layout. Every page is a 100% full-bleed photograph bathed in warm gradients and light-leak overlays, featuring elegant handwritten script and smart frosted-blush panels.",
  },

  

  {
    id: 51, name: "The Story of Us", category: "Relationships & Friendships",
    coverImg: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · OUR ARCHIVE", edition: "THE ROMANCE EDIT",
    quote: '"All these little moments, adding up to everything."',
    sectionStr: "Asymmetrical layouts · Overlapping polaroids · Warm analog aesthetic",
    sections: ["Cover", "The Meet Cute", "Every Little Detail", "The Feeling", "Side by Side", "The Chaos", "In Focus", "Through the Years", "Just Us", "Eternity", "Scan & Tap", "Back Cover"],
    desc: "A breathtaking editorial scrapbook layout. Breaks the grid entirely with arched cutouts, overlapping polaroids, film strips, and scattered memory layouts set against a warm, romantic cream background.",
  },

  {
    id: 52, name: "The Vow", category: "Wedding",
    coverImg: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE WEDDING", edition: "THE MATRIMONY EDIT",
    quote: '"To have and to hold, from this day forward."',
    sectionStr: "High-end editorial · Arched frames · Delicate typography",
    sections: ["Cover", "The Eve", "The Dress", "First Look", "The Ceremony", "The Vows", "The Details", "The Rings", "The Reception", "First Dance", "Scan & Tap", "Back Cover"],
    desc: "An elegant, image-focused wedding editorial. Features breathtaking full-bleed pages, delicate arched frames, and overlapping layouts set against a warm alabaster background to make your wedding photos look like a high-end magazine feature.",
  },

  {
    id: 53, name: "The Veil", category: "Wedding",
    coverImg: "https://images.unsplash.com/photo-1544078751-58fee2f8a03b?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE WEDDING", edition: "THE GALLERY EDITION",
    quote: '"A masterpiece in the making."',
    sectionStr: "Crisp opaque panels · 100% Full-bleed · High-fashion editorial",
    sections: ["Cover", "The Details", "The Preparation", "First Look", "The Ceremony", "The Vows", "Just Married", "The Reception", "Golden Hour", "Forever", "Scan & Tap", "Back Cover"],
    desc: "A breathtakingly clean, high-fashion wedding layout. 100% full-bleed photography structured by crisp, opaque white text panels with ultra-thin borders for a pristine gallery aesthetic.",
  },

  {
    id: 54, name: "The Heirloom", category: "Wedding",
    coverImg: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · OUR STORY", edition: "THE HEIRLOOM EDITION",
    quote: '"A curated collection of our best moments."',
    sectionStr: "Museum-style matting · Elegant color blocks · Artistic negative space",
    sections: ["Cover", "The Venue", "The Dress", "The First Look", "The Ceremony", "The Vows", "Just Married", "The Details", "The Toast", "Forever", "Scan & Tap", "Back Cover"],
    desc: "A breathtakingly elegant, art-book style wedding template. Steps away from pure full-bleed to embrace beautiful negative space, sophisticated sage green color-blocking, and museum-quality photo matting for a truly timeless heirloom.",
  },

  {
    id: 55, name: "The Ethereal", category: "Wedding",
    coverImg: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · OUR WEDDING", edition: "THE GEOMETRIC EDIT",
    quote: '"A love that feels like poetry."',
    sectionStr: "Soft geometric frames · Blush & alabaster tones · Modern editorial",
    sections: ["Cover", "The Details", "Getting Ready", "First Look", "The Ceremony", "The Vows", "Just Married", "The Celebration", "Golden Hour", "Forever", "Scan & Tap", "Back Cover"],
    desc: "A breathtakingly modern, dreamy wedding template. Breaks away from standard rectangular frames to feature soft pill-shaped cutouts, elegant arches, and fine-line borders set against alabaster and dusty rose backgrounds.",
  },

  {
    id: 56, name: "Little Wonders", category: "Baby Shower",
    coverImg: "https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · WELCOME BABY", edition: "THE STORYBOOK EDITION",
    quote: '"The littlest feet make the biggest footprints in our hearts."',
    sectionStr: "Soft rounded frames · Warm pastel tones · Premium baby book aesthetic",
    sections: ["Cover", "The Journey", "The Details", "The Shower", "Family & Friends", "Oh Baby", "Sweet Moments", "A Letter to You", "The Nursery", "Growing Love", "Scan & Tap", "Back Cover"],
    desc: "A warm, delicate, and deeply sentimental template. Designed like a high-end modern baby book, featuring soft-rounded floating cards, perfectly circular cutouts, and soothing oat and blush tones.",
  },

  {
    id: 57, name: "Moon & Stars", category: "Baby Shower",
    coverImg: "https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · WELCOME BABY", edition: "THE CELESTIAL EDIT",
    quote: '"To the moon and back, little one."',
    sectionStr: "Celestial layout · Midnight & cream tones · Dreamy lullaby aesthetic",
    sections: ["Cover", "The Journey", "Little Details", "The Shower", "The Village", "Oh Baby", "Sweet Moments", "A Wish For You", "The Nursery", "Pure Magic", "Scan & Tap", "Back Cover"],
    desc: "A breathtaking, dreamy celestial template. Steps away from traditional baby layouts to feature a rich midnight blue, dusty blue, and cream palette. Built with massive floating moon circles, elegant window arches, and scattered storybook layouts.",
  },

  {
    id: 58, name: "The Confetti Club", category: "Birthdays",
    coverImg: "https://images.unsplash.com/photo-1530103862676-de888a4e8d35?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE BIRTHDAY", edition: "THE PARTY ZINE EDIT",
    quote: '"Another year bolder, louder, and better."',
    sectionStr: "Neo-brutalist layouts · Hard drop shadows · High-energy editorial",
    sections: ["Cover", "The Vibe", "Main Character", "The Crew", "Candid Camera", "Make A Wish", "After Hours", "Cheers", "Unfiltered", "The Aftermath", "Scan & Tap", "Back Cover"],
    desc: "A wildly creative, high-energy birthday zine. Breaks all the rules with a Neo-Brutalist aesthetic—featuring hard black borders, vibrant neon offset shadows (pink, blue, and orange), tilted polaroids, and bold, unapologetic typography.",
  },

  {
    id: 59, name: "The Velvet List", category: "Birthdays",
    coverImg: "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE AFTER PARTY", edition: "THE VIP EDITION",
    quote: '"A night we will never forget, but can barely remember."',
    sectionStr: "Cinematic full-bleeds · Moody gradients · VIP editorial style",
    sections: ["Cover", "The Glamour", "The Guestlist", "Midnight", "The Toast", "No Curfew", "Flash Photography", "After Hours", "The Atmosphere", "Unforgettable", "Scan & Tap", "Back Cover"],
    desc: "A highly exclusive, cinematic VIP birthday editorial. Strictly one massive, full-page photograph per spread, elevated by dramatic lighting overlays, film-style letterboxing, and sophisticated Champagne Gold typography.",
  },

  {
    id: 60, name: "The Flashback", category: "Birthdays",
    coverImg: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE ARCHIVE", edition: "THE 35MM EDIT",
    quote: '"Good times and tan lines."',
    sectionStr: "Retro film aesthetic · Warm light leaks · Typewriter typography",
    sections: ["Cover", "The Archive", "Disposable Moments", "Golden", "The Crew", "Midnight", "Candid", "Blurry Nights", "The Core Memory", "Rewind", "Scan & Tap", "Back Cover"],
    desc: "A warm, nostalgic birthday template inspired by 35mm disposable cameras. Features 100% full-bleed photography accented by retro yellow digital timestamps, typewriter fonts, and warm orange film-burn light leaks.",
  },

  {
    id: 61, name: "The Epicurean", category: "Food",
    coverImg: "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE TASTING MENU", edition: "THE CULINARY EDIT",
    quote: '"Good food is the foundation of genuine happiness."',
    sectionStr: "Artisanal food editorial · Dedicated recipe spreads · Earthy terracotta & sage tones",
    sections: ["Cover", "Editor's Note", "The Appetizer", "Signature Recipe I", "Signature Recipe II", "The Ingredients", "Chef's Quote", "The Main Course", "The Feast", "Sweet Tooth", "Scan & Tap", "Back Cover"],
    desc: "A mouth-watering, high-end food magazine layout. Features an earthy, organic color palette (terracotta, sage, and warm cream) with dedicated recipe spreads designed to beautifully showcase food photography, ingredients, and step-by-step methods.",
  },

  {
    id: 62, name: "The Zest", category: "Food",
    coverImg: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · BOLD FLAVORS", edition: "THE POP-ART EDIT",
    quote: '"Bold, bright, and incredibly delicious."',
    sectionStr: "Vibrant pop-art layout · Squircle frames · Modern recipe cards",
    sections: ["Cover", "The Menu", "Fresh Prep", "Signature Recipe I", "The Process", "Signature Recipe II", "The Spread", "Sweet Spot", "Late Night Bites", "The Review", "Scan & Tap", "Back Cover"],
    desc: "A punchy, vibrant, and energetic food magazine template. Steps away from rustic minimalism to embrace a modern pop-art aesthetic featuring cherry red, matcha green, and lemon yellow tones, soft squircle frames, and dedicated floating recipe cards.",
  },

  {
    id: 63, name: "The Chef's Table", category: "Food",
    coverImg: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=800&auto=format&fit=crop",
    vol: "VOL. 01 · THE TASTING MENU", edition: "THE FINE DINING EDIT",
    quote: '"Cooking is an art, but eating is an experience."',
    sectionStr: "100% Full-bleed · Fine dining aesthetic · Moody cinematic overlays",
    sections: ["Cover", "The Philosophy", "Amuse-Bouche", "First Course", "The Pairing", "The Main Event", "Behind the Line", "The Details", "Dessert", "Digestif", "Scan & Tap", "Back Cover"],
    desc: "A highly exclusive, Michelin-star inspired editorial. Strictly 100% full-bleed, edge-to-edge food photography on every single page. Elevated by dramatic lighting fades, frosted glass menu overlays, and elegant copper typography.",
  },
  {
  id: 64, name: "Commencement", category: "Graduation",
  coverImg: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop",
  vol: "VOL. 01 · CLASS OF 2025", edition: "THE COMMENCEMENT EDITION",
  quote: '"Every late night led here."',
  sectionStr: "Cap toss grid · Squad portraits · Scan & Tap closing",
  sections: ["Cover", "Full Bleed", "Cap Toss", "Four Years In The Making", "Before & After", "Here's To Us", "Candid Grid", "Dear Graduate", "The Squad", "Here's To What's Next", "Scan & Tap", "Closing Portrait"],
  desc: "A warm, editorial graduation layout built around full-bleed photography, a cap-toss grid, and a heartfelt letter page — closing with a QR + NFC spread.",
},



];

/**
 * Fetches the full template catalog:
 * - static TEMPLATES, with coverImg overridden by whatever Admin set in
 *   template_defaults/{id}.coverImageUrl (if present)
 * - plus any fully-dynamic templates from the "templates" collection
 * Use this in BOTH the landing page and TemplateSelection so they always match.
 */
export async function fetchAllTemplates() {
  // 1. Overlay admin-set cover images onto the static templates.
  // Single collection read instead of one getDoc per template (was 47+
  // separate round trips) — this alone should noticeably speed up first load.
  let coverOverrides = {};
  try {
    const snap = await getDocs(collection(db, "template_defaults"));
    snap.forEach((docSnap) => {
      const url = docSnap.data().coverImageUrl;
      if (url) coverOverrides[docSnap.id] = url;
    });
  } catch (e) {
    console.error("Failed to load cover overrides", e);
  }
  const overlaid = TEMPLATES.map((t) =>
    coverOverrides[String(t.id)] ? { ...t, coverImg: coverOverrides[String(t.id)] } : t
  );

  // 2. Fetch fully custom/admin-created templates
  let dynamicTemplates = [];
  try {
    const snap = await getDocs(collection(db, "templates"));
    dynamicTemplates = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name || "Untitled",
        category: data.category || "Custom",
        coverImg: data.coverImageUrl || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=800&auto=format&fit=crop",
        vol: "CUSTOM EDITION",
        edition: "THE STUDIO EDITION",
        quote: '"Created exclusively for you."',
        sectionStr: "Custom Layout · Fully Personalised",
        sections: ["Custom Layout Spread"],
        desc: "A beautifully crafted custom template layout.",
        basePrice: data.basePrice || 259,
      };
    });
  } catch (e) {
    console.error("Error fetching admin templates:", e);
  }

  return [...overlaid, ...dynamicTemplates];
}