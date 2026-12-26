import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { usesNewContract } from "../templates";
import { autoFitImage, uploadPhotoToStorage, deletePhotoFromStorage } from "../components/EditorComponents";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase/config";
import { TEMPLATES } from "../data/templates";
import { DraggablePhotoSlot, DraggableText, PhotoSlotContext } from "../components/DraggableElements";
import ShapeQR from "../components/ShapeQR";
import { A4Stage, getCanvasSize, A4_W, A4_H } from "../components/A4Stage";
import { BookLoaderOverlay } from "../components/BookLoader";
import { Ask, EditorBar, EditorMore, EditorTools, LinkDialog, PageStrip, PageTurn, PhotoTray } from "../components/EditorChrome";
import { collectSlots } from "../magazine/layout";
import { getIssue, setIssue } from "../design/issue";
import { CloseButton } from "../design/SiteNav";
import { priceFor } from "../design/DesignSheet";
import useShop from "../design/useShop";
import { getFunctions, httpsCallable } from "firebase/functions";
import { pickFile } from "../utils/pickFile";
import MagazineMaker from "../components/MagazineMaker";
import BookReveal from "../components/BookReveal";
import { DESIGN_KEY, MagazineDesignProvider, getDesign } from "../magazine/design";
import { fitFontSize } from "../utils/fitText";
import FriendsPanel from "../components/FriendsPanel";
import useFriends from "../hooks/useFriends";
import ScanDialog from "../components/ScanDialog";
import { useTemplateSetups } from "../hooks/useTemplateSetups";
import { mixDefaults, mixName, mixOverrides, resolveTemplate } from "../magazine/mix";
import { loadPreset } from "../data/presets";
import { MAX_NFC_FILE_MB, uploadNfcMedia } from "../magazine/nfcUpload";
import { describeScan, isScanOn, parseNfcValue, readScan, scanDesign, scanFields, scanValues, showsScanPage, stringifyNfcValue, wantsTag } from "../magazine/scan";

const ALL_TEMPLATES = [
  { id: 1, name: "Cap & Glory", category: "Graduation", vol: "VOL. 01 · CLASS OF 2025", sections: ["Opening letter","Academic achievements","Highlights & memories","Messages from family","What's next"] },
  { id: 2, name: "Scholar's Edition", category: "Graduation", vol: "ACADEMIC · 2025", sections: ["Awards & recognition","Academic highlights","Teacher tributes","School moments","The road ahead"] },
  { id: 3, name: "Golden Chapter", category: "Graduation", vol: "HONOURS EDITION · 2025", sections: ["University life","The thesis","Campus friendships","Lecturers who shaped you","Life after"] },
  { id: 4, name: "Us, Always", category: "Relationships & Friendships", vol: "VOL. 01 · OUR STORY", sections: ["How we met","Our firsts together","Love letters","Favourite memories","What's next for us"] },
  { id: 5, name: "Two Worlds", category: "Relationships & Friendships", vol: "OUR UNIVERSE · 2025", sections: ["Where we came from","How we found each other","Building our world","The people who supported us","Future plans"] },
  { id: 6, name: "The Crew", category: "Relationships & Friendships", vol: "EST. 2018 · FOREVER", sections: ["How we all met","Best moments together","Inside jokes","A tribute to each person","What's ahead"] },
  { id: 7, name: "Since Day One", category: "Relationships & Friendships", vol: "DECADE EDITION · 2025", sections: ["The origin story","Through the hard years","Celebrations","What we've taught each other","What's next"] },
  { id: 8, name: "Remember When", category: "Memories", vol: "A COLLECTION · 2025", sections: ["The years","Places we went","People we loved","Feelings we carried","Looking back"] },
  { id: 9, name: "A Year in Full", category: "Memories", vol: "YEAR REVIEW · 2025", sections: ["January to March","April to June","July to September","October to December","Reflections"] },
  { id: 10, name: "Another Year", category: "Birthdays", vol: "BIRTHDAY EDITION · 2025", sections: ["A letter to you","Year highlights","Messages from loved ones","Favourite moments","What's ahead"] },
  { id: 11, name: "Thirty & Thriving", category: "Birthdays", vol: "THE BIG 30 · 2025", sections: ["A decade in review","30 lessons learned","The people who shaped you","Who you've become","The next chapter"] },
  { id: 12, name: "The Vision", category: "Professional", vol: "VISION BOARD · 2025", sections: ["Vision statement","Goals for this year","Mindset & values","People in my corner","The plan"] },
  { id: 13, name: "Built From Scratch", category: "Professional", vol: "FOUNDER EDITION · 2025", sections: ["The idea","Building it","The launch","Lessons","What's next"] },
  { id: 14, name: "Chapter One", category: "Professional", vol: "CAREER EDITION · 2025", sections: ["How it started","Key milestones","People who opened doors","Growth","What's ahead"] },
  { id: 17, name: "Vogue Noir", category: "Fashion & Travel", vol: "NOIR EDITION · 2025", sections: ["Opening editorial","The look book","Behind the shoot","Statement pieces","Closing spread"] },
  { id: 18, name: "Golden Hour", category: "Fashion & Travel", vol: "GOLDEN EDITION · 2025", sections: ["Opening spread","Sunlit moments","Warm portraits","Golden landscapes","Closing spread"] },
  { id: 19, name: "Ivory Editorial", category: "Minimalist", vol: "VOL. 01 · WHITE EDITION", sections: ["Masthead","The wide shot","Notes & margins","The pull-out","Closing"] },
  { id: 20, name: "Fashion Editorial", category: "Fashion & Travel", vol: "ISSUE NO. 12", sections: ["Cover","Fashion Tips","What To Wear","Profile","Interview","Trends","Accessories","Fashion Trends","Portrait","Detail","Behind The Scenes","Closing"] },
  { id: 21, name: "Business Editorial", category: "Minimalist", vol: "VOL. 11 · ISSUE 12", sections: ["Cover","Wear The Moment","Urban Goddess","Monochrome Elegance","Elegance In Her Own Way","Power Dressing","Less Is Luxe","Clean Fashion","Spring Into Elegance","Sustainable Winter","Future In Style","Scan & Tap"] },
  { id: 22, name: "Bloom Collage", category: "Minimalist", vol: "AESTHETIC EDITION", sections: ["Cover","Live Your Life","Kindness Is Beautiful","Today I Will","Bloom","Two Moments","Street & Stitch Grid","Wander","Moments Collected","Mixed Grid","Until Next Time","Scan & Tap"] },
  { id: 23, name: "Minimalist Fashion", category: "Minimalist", vol: "SEPTEMBER 2030", sections: ["Cover","Minimalist Grid","Full Bleed Portrait","We Are All Wonderful","Aesthetic","Close-Up","Live Your Purpose","Grid Duo","Quiet Detail","2x2 Grid","Closing","Scan & Tap"] },
  { id: 24, name: "Still Life", category: "Minimalist", vol: "SEPTEMBER 2030", sections: ["Cover","Minimalist Grid","Full Bleed Portrait","We Are All Wonderful","Aesthetic","Close-Up","Live Your Purpose","Grid Duo","Quiet Detail","2x2 Grid","Closing","Scan & Tap"] },
  { id: 25, name: "Countertop", category: "Food", vol: "THE DESSERT ISSUE", sections: ["Cover","From The Editor","Just Desserts","Bagel & Brownie","Tristan Clousso","Ice Cream Co.","The Big Bake","Brownie Bite","Spread Of The Month","4-Photo Grid","Chocolate Cake Recipe","Scan & Tap"] },
  { id: 26, name: "Dish & Dine", category: "Food", vol: "MONTH YEAR · ISSUE NO.", sections: ["Cover","This Month","Advertisement","Chocolate Cake","Nine Frames","Soleil Dining","Full Bleed","Restaurants I","Restaurants II","Recipe Steps","Subscribe","Scan & Tap"] },
  { id: 27, name: "The Perfect Wedding", category: "Wedding", vol: "VOL. 1 ISSUE 2 · 2026", sections: ["Cover","Wedding planner","Moments","Photo collage","We said yes","This is it","Flower bouquet","Fairytale quote","Lorem collage","Engaged","Scan & tap","Back cover"] },
  { id: 28, name: "Aperture", category: "Minimalist", vol: "VOL. 01 · THE FRAMES EDITION", sections: ["Cover","Full Bleed","Diptych","Morning Light","2x2 Grid","Quiet Quote","Before & After","Asymmetric Frame","Collage","End Of The Roll","Scan & Tap","Back Cover"] },
  { id: 29, name: "Wanderlust", category: "Relationships & Friendships", vol: "VOL. 01 · THE ROAD EDITION", sections: ["Cover","Full Bleed","Polaroid Collage","Wish You Were Here","Postcards","Postmark","Scattered Collage","Handwritten Note","2x2 Grid","Until Next Trip","Scan & Tap","Back Cover"] },
  { id: 30, name: "Pink Confetti", category: "Birthdays", vol: "VOL. 01 · THE PARTY EDITION", sections: ["Cover","Full Bleed","Squad Goals","Level Up","Before & After","Cheers To Us","Party Collage","Wishes For The Year Ahead","Cake Candles & Chaos","Thank You","Scan & Tap","Back Cover"] },
  { id: 31, name: "Exhibit", category: "Fashion & Travel", vol: "VOL. 01 · THE COLLECTION", sections: ["Cover", "Plate 01", "Plates 02–03", "Plate 04", "Plates 05–07", "Plate + Quote", "Plates 08–11", "Plate 12", "Plates 13–14", "Closing Plate", "Scan & Tap", "Back Cover"] },
  { id: 32, name: "Studio Grid", category: "Fashion & Travel", vol: "VOL. 01 · THE STUDIO EDITION", sections: ["Cover", "The Beginning", "Two & Three", "Close Up", "Staggered Set", "Pull Quote", "2x2 Grid", "Behind The Scenes", "Collage", "That's A Wrap", "Scan & Tap", "Back Cover"] },
  { id: 33, name: "Cinematic Frames", category: "Fashion & Travel", vol: "VOL. 01 · THE FILM EDITION", sections: ["Cover", "Stacked Landscapes", "Portrait Focus", "4-Frame Grid", "Full Bleed", "Film Strip", "Asymmetric Layout", "Focus & Blur", "Triptych", "Closing Scene", "Scan & Tap", "Back Cover"] },
  { id: 34, name: "Lucid Frames", category: "Fashion & Travel", vol: "VOL. 01 · THE GALLERY EDITION", sections: ["Cover", "Full Bleed", "Gallery Mount", "Diptych", "Asymmetric Trio", "Title & Subject", "Full Bleed II", "Clean Grid", "Tall Portraits", "Landscape Feature", "Scan & Tap", "Back Cover"] },
  { id: 35, name: "The MD Diary", category: "Matric Dance", vol: "VOL. 01 · THE MATRIC DANCE", sections: ["Cover", "Getting Ready", "The Dress", "Full Bleed Portrait", "The Girls", "Golden Hour", "The Details", "Dense Grid", "The Date", "Late Night", "Scan & Tap", "Back Cover"] },
  { id: 36, name: "The Farewell Issue", category: "Matric Dance", vol: "VOL. 01 · MATRIC FAREWELL", sections: ["Cover", "The Prep", "The Suit", "Full Bleed Portrait", "The Crew", "The Ride", "The Details", "Grid Layout", "The Date", "End of the Night", "Scan & Tap", "Back Cover"] },
  { id: 37, name: "The Gala", category: "Matric Dance", vol: "VOL. 01 · MATRIC DANCE", sections: ["Cover", "The Prep", "The Look", "Full Bleed Portrait", "The Entourage", "The Arrival", "Candid Mosaic", "The Details", "The Date", "The Dancefloor", "Scan & Tap", "Back Cover"] },
  { id: 38, name: "Welcome Baby", category: "Baby Shower", vol: "VOL. 01 · BABY SHOWER", sections: ["Cover", "The Setup", "Parents-to-be", "Full Bleed Maternity", "The Guests", "Games & Laughter", "The Details", "Moments Captured", "Words of Love", "Anticipation", "Scan & Tap", "Back Cover"] },
  { id: 39, name: "Storybook Layers", category: "Baby Shower", vol: "VOL. 01 · THE SCRAPBOOK", sections: ["Cover", "Scattered Setup", "Overlapping Circles", "Full Bleed", "The Moodboard", "Text Intersection", "Dropped Stack", "Angled Filmstrip", "The Hero Circle", "Twin Arches", "Scan & Tap", "Back Cover"] },
  { id: 40, name: "Midnight Celestial", category: "Baby Shower", vol: "VOL. 02 · CELESTIAL", sections: ["Cover", "The Constellation", "Moonlit Focus", "Full Bleed", "Golden Hour", "Stardust", "The Orbit", "Pillars of Light", "The Eclipse", "Radiance", "Scan & Tap", "Back Cover"] },
  { id: 41, name: "Birthday Minimalist", category: "Birthdays", vol: "VOL. 03 · THE CELEBRATION", sections: ["Cover", "The Details", "Make a Wish", "Full Bleed", "Perfect Squares", "The Circle", "Whitespace Split", "The Cake", "Soft Overlap", "Cheers", "Scan & Tap", "Back Cover"] },
  { id: 42, name: "The MD Archive", category: "Matric Dance", vol: "VOL. 01 · MATRIC DANCE", sections: ["Cover", "The Arrival", "The Look", "Full Bleed", "The Squad", "Candid Mosaic", "Film Strips", "9-Frame Grid", "The Date", "After Hours", "Scan & Tap", "Back Cover"] },
  { id: 43, name: "The Send-Off", category: "Matric Dance", vol: "VOL. 01 · MATRIC DANCE", sections: ["Cover", "The Crowd", "The Fit", "Full Bleed", "The Ride", "Diamond Grid", "The Arrival", "The Date", "The Dance", "Afterparty", "Scan & Tap", "Back Cover"] },
  { id: 44, name: "The Horizon", category: "Graduation", vol: "VOL. 01 · CLASS OF 2026", sections: ["Cover", "The Walk", "The Triumph", "The Support", "Quiet Moment", "The Celebration", "The Details", "The Friends", "The Future", "Closing Portrait", "Scan & Tap", "Back Cover"] },
  { id: 45, name: "The Grad", category: "Graduation", vol: "VOL. 01 · CLASS OF 2026", sections: ["Cover", "The Hustle", "The Village", "The Fit", "The Stage", "The Paper", "The Ululations", "The Alumni", "The Celebration", "The Future", "Scan & Tap", "Back Cover"] },
  { id: 46, name: "Grad Szn", category: "Graduation", vol: "VOL. 01 · THE VARSITY EDIT", sections: ["Cover", "The Degree", "The Campus", "The Squad", "The Fit", "The Stage", "The Qualification", "The Celebration", "The Family", "Alumni", "Scan & Tap", "Back Cover"] },
  { id: 47, name: "Varsity Days", category: "Graduation", vol: "VOL. 01 · CLASS OF 2026", sections: ["Cover", "The Journey", "Dual Focus", "Full Bleed", "The Campus", "Circular Feature", "The Crew", "Film Strip", "The Moment", "Closing Portrait", "Scan & Tap", "Back Cover"] },
  { id: 48, name: "Us, Unfiltered", category: "Relationships & Friendships", vol: "VOL. 01 · THE ARCHIVE", sections: ["Cover", "The Origin", "Late Nights", "Core Memories", "Cinematic Cuts", "The Chaos", "Quiet Moments", "Film Strips", "The Duo", "To Be Continued", "Scan & Tap", "Back Cover"] },
  { id: 49, name: "The Muse", category: "Relationships & Friendships", vol: "VOL. 01 · THE MUSE", sections: ["Cover", "The Magnetism", "The Aesthetic", "In Motion", "Dual Focus", "Candid Frame", "The Contrast", "Vignette", "The Vibe", "Eternity", "Scan & Tap", "Back Cover"] },
  { id: 50, name: "The Love Letter", category: "Relationships & Friendships", vol: "VOL. 01 · OUR STORY", sections: ["Cover", "The Spark", "The Details", "In Your Eyes", "Dual Focus", "Core Memories", "The Adventures", "Just Us", "Better Together", "Forever", "Scan & Tap", "Back Cover"] },
  { id: 51, name: "The Story of Us", category: "Relationships & Friendships", vol: "VOL. 01 · OUR ARCHIVE", sections: ["Cover", "The Meet Cute", "Every Little Detail", "The Feeling", "Side by Side", "The Chaos", "In Focus", "Through the Years", "Just Us", "Eternity", "Scan & Tap", "Back Cover"] },
  { id: 52, name: "The Vow", category: "Wedding", vol: "VOL. 01 · THE WEDDING", sections: ["Cover", "The Eve", "The Dress", "First Look", "The Ceremony", "The Vows", "The Details", "The Rings", "The Reception", "First Dance", "Scan & Tap", "Back Cover"] },
  { id: 54, name: "The Heirloom", category: "Wedding", vol: "VOL. 01 · OUR STORY", sections: ["Cover", "The Venue", "The Dress", "The First Look", "The Ceremony", "The Vows", "Just Married", "The Details", "The Toast", "Forever", "Scan & Tap", "Back Cover"] },
  { id: 55, name: "The Ethereal", category: "Wedding", vol: "VOL. 01 · OUR WEDDING", sections: ["Cover", "The Details", "Getting Ready", "First Look", "The Ceremony", "The Vows", "Just Married", "The Celebration", "Golden Hour", "Forever", "Scan & Tap", "Back Cover"] },
  { id: 56, name: "Little Wonders", category: "Baby Shower", vol: "VOL. 01 · WELCOME BABY", sections: ["Cover", "The Journey", "The Details", "The Shower", "Family & Friends", "Oh Baby", "Sweet Moments", "A Letter to You", "The Nursery", "Growing Love", "Scan & Tap", "Back Cover"] },
  { id: 57, name: "Moon & Stars", category: "Baby Shower", vol: "VOL. 01 · WELCOME BABY", sections: ["Cover", "The Journey", "Little Details", "The Shower", "The Village", "Oh Baby", "Sweet Moments", "A Wish For You", "The Nursery", "Pure Magic", "Scan & Tap", "Back Cover"] },
  { id: 58, name: "The Confetti Club", category: "Birthdays", vol: "VOL. 01 · THE BIRTHDAY", sections: ["Cover", "The Vibe", "Main Character", "The Crew", "Candid Camera", "Make A Wish", "After Hours", "Cheers", "Unfiltered", "The Aftermath", "Scan & Tap", "Back Cover"] },
  { id: 59, name: "The Velvet List", category: "Birthdays", vol: "VOL. 01 · THE AFTER PARTY", sections: ["Cover", "The Glamour", "The Guestlist", "Midnight", "The Toast", "No Curfew", "Flash Photography", "After Hours", "The Atmosphere", "Unforgettable", "Scan & Tap", "Back Cover"] },
  { id: 60, name: "The Flashback", category: "Birthdays", vol: "VOL. 01 · THE ARCHIVE", sections: ["Cover", "The Archive", "Disposable Moments", "Golden", "The Crew", "Midnight", "Candid", "Blurry Nights", "The Core Memory", "Rewind", "Scan & Tap", "Back Cover"] },
  { id: 61, name: "The Epicurean", category: "Food & Drink", vol: "VOL. 01 · THE TASTING MENU", sections: ["Cover", "Editor's Note", "The Appetizer", "Signature Recipe I", "Signature Recipe II", "The Ingredients", "Chef's Quote", "The Main Course", "The Feast", "Sweet Tooth", "Scan & Tap", "Back Cover"] },
  { id: 62, name: "The Zest", category: "Food", vol: "VOL. 01 · BOLD FLAVORS", sections: ["Cover", "The Menu", "Fresh Prep", "Signature Recipe I", "The Process", "Signature Recipe II", "The Spread", "Sweet Spot", "Late Night Bites", "The Review", "Scan & Tap", "Back Cover"] },
  { id: 63, name: "The Chef's Table", category: "Food", vol: "VOL. 01 · THE TASTING MENU", sections: ["Cover", "The Philosophy", "Amuse-Bouche", "First Course", "The Pairing", "The Main Event", "Behind the Line", "The Details", "Dessert", "Digestif", "Scan & Tap", "Back Cover"] },
  { id: 64, name: "Commencement", category: "Graduation", vol: "VOL. 01 · CLASS OF 2025", sections: ["Cover", "Full Bleed", "Cap Toss", "Four Years In The Making", "Before & After", "Here's To Us", "Candid Grid", "Dear Graduate", "The Squad", "Here's To What's Next", "Scan & Tap", "Closing Portrait"] },
];

function buildPages(count, template, includeNfc) {
  const pages = [];
  pages.push({ id: 0, type: "cover", label: "Cover" });
  pages.push({ id: 1, type: "dedication", label: "Dedication" });
  const contentSpreads = Math.floor((count - 4) / 2);
  for (let i = 0; i < Math.min(template.sections.length, contentSpreads + 1); i++) {
    pages.push({ id: pages.length, type: "content", label: template.sections[i], sectionIndex: i });
  }
  while (pages.length < count - 2) {
    pages.push({ id: pages.length, type: "gallery", label: "Gallery page" });
  }
  
  if (includeNfc) {
    pages.push({ id: pages.length, type: "qr", label: "QR Code" });
  } else {
    pages.push({ id: pages.length, type: "gallery", label: "Gallery page" });
  }
  
  pages.push({ id: pages.length, type: "backcover", label: "Back cover" });
  return pages.slice(0, count);
}

export default function PersonalisationPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const templateId = location.state?.templateId || 32;
  const TEMPLATE = ALL_TEMPLATES.find((t) => t.id === Number(templateId))
    || { sections: [], ...(TEMPLATES.find((t) => t.id === Number(templateId)) || ALL_TEMPLATES[0]) };
  const PAGE_COUNT = location.state?.pageCount || 12;
  // Drafts opened later do not carry a price, so it is looked up again.
  const { shop } = useShop();
  const BASE_PRICE = location.state?.price || priceFor(TEMPLATE, PAGE_COUNT >= 24 ? 24 : 12, shop).price;

  const isNewContract = usesNewContract(templateId);

  const { width: stageWidth, height: stageHeight } = getCanvasSize(templateId);

  const [, setEditorScale] = useState(1);

  // ── MODERATION PROGRESS STATE ──
  const [moderating, setModerating] = useState(false);
  const [modProgress, setModProgress] = useState(0);
  const [moderationError, setModerationError] = useState(null);
  const [flaggedPhotos, setFlaggedPhotos] = useState([]);

  // ── LOAD SPECIFIC DRAFT IF NAVIGATED FROM DRAFTS PAGE ──
  const presetId = location.state?.presetId || null; // a design from the studio
  const [draftId] = useState(() => {
    if (location.state?.draftId) {
      sessionStorage.setItem(`memoire_draft_${templateId}`, location.state.draftId);
      sessionStorage.removeItem(`memoire_draft_${templateId}_from`);
      return location.state.draftId;
    }
    const key = `memoire_draft_${templateId}`;
    const existing = sessionStorage.getItem(key);
    // Studio designs share their number with an ordinary one, but not its draft.
    if (existing && (sessionStorage.getItem(`${key}_from`) || null) === presetId) return existing;
    const id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
    if (presetId) sessionStorage.setItem(`${key}_from`, presetId); else sessionStorage.removeItem(`${key}_from`);
    return id;
  });

  const [draftLoaded, setDraftLoaded] = useState(!isNewContract);
  const [autosaveStatus, setAutosaveStatus] = useState("idle");
  const saveTimerRef = useRef(null);
  const [ownOverrides, setElementsOverrides] = useState({});

  // ── 🆕 NEW SEPARATE STATES TO TRACK DEFAULTS FOR PROGRESS CALCULATION ──
  const [ownPhotos, setDefaultPhotos] = useState({});
  const [ownTextValues, setDefaultTextValues] = useState({});
  const [preset, setPreset] = useState(null);

  const [photos, setPhotos] = useState({});
  const [textValues, setTextValues] = useState({});
  const [textStyles, setTextStyles] = useState({});
  const [newPage, setNewPage] = useState(0);
  const [photoUploadStatus, setPhotoUploadStatus] = useState({});
  const [photoTray, setPhotoTray] = useState([]);
  const [addingToTrayCount, setAddingToTrayCount] = useState(0);
  const [selectedField, setSelectedField] = useState(null);

  const [bgOpacity, setBgOpacity] = useState(0.15);
  // ── MAGAZINE MAKER & 3D REVEAL ──
  const design = useMemo(() => getDesign(textStyles), [textStyles]);
  const TemplateRenderer = resolveTemplate(templateId, design);
  const canUseMaker = !!TemplateRenderer.PAGES;
  // A design mixed from several templates brings along what the owner set up for each.
  const setups = useTemplateSetups(design.mix?.likes);
  const elementsOverrides = useMemo(() => mixOverrides(design.mix, ownOverrides, setups), [design.mix, ownOverrides, setups]);
  const { photos: defaultPhotos, textValues: defaultTextValues } = useMemo(
    () => {
      const own = mixDefaults(design.mix, { photos: ownPhotos, textValues: ownTextValues }, setups);
      return preset ? { photos: { ...own.photos, ...preset.photos }, textValues: { ...own.textValues, ...preset.textValues } } : own;
    },
    [design.mix, ownPhotos, ownTextValues, setups, preset]
  );
  const category = design.category || TEMPLATE.category;
  const designName = design.name ? design.name : design.mix ? mixName(design.mix, TEMPLATES) : TEMPLATE.name;
  const [makerOpen, setMakerOpen] = useState(!!location.state?.brief && canUseMaker);
  const [reveal, setReveal] = useState(null); // null | "preview" | "checkout"
  const [linkEditor, setLinkEditor] = useState(null);
  const [trayOpen, setTrayOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [hintGone, setHintGone] = useState(false);
  const [question, setQuestion] = useState(null); // { title, text, yes, onYes }

  // The page takes on the colour of the occasion, and the chat bubble moves out of the way.
  useEffect(() => {
    if (getIssue().category !== category) setIssue({ category });
    document.documentElement.classList.add("no-chat");
    return () => document.documentElement.classList.remove("no-chat");
  }, [category]);

  const [nfc, setNfc] = useState(true);
  const [scanOpen, setScanOpen] = useState(false);
  
  // ── INDEPENDENT FRONT & BACK BARCODE TOGGLES ──
  const [barcodeFront, setBarcodeFront] = useState(false);
  const [barcodeBack, setBarcodeBack] = useState(true);
  const [barcodeColor, setBarcodeColor] = useState("black"); 
  const [showWatermarkGlobal, setShowWatermarkGlobal] = useState(true); 

  const registeredSlotsRef = useRef(new Set());
  const registerSlot = useCallback((key) => {
    registeredSlotsRef.current.add(key);
  }, []);
  const unregisterSlot = useCallback((key) => {
    registeredSlotsRef.current.delete(key);
  }, []);

  const uploadingSlots = useMemo(
    () => new Set(Object.keys(photoUploadStatus).filter((k) => photoUploadStatus[k] === "uploading")),
    [photoUploadStatus]
  );

  useEffect(() => {
    const blockContextMenu = (e) => e.preventDefault();
    const blockKeys = (e) => {
      if ((e.ctrlKey || e.metaKey) && ["s", "p"].includes(e.key.toLowerCase())) e.preventDefault();
      if (e.key === "F12" || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "I")) e.preventDefault();
    };
    document.addEventListener("contextmenu", blockContextMenu);
    document.addEventListener("keydown", blockKeys);
    return () => {
      document.removeEventListener("contextmenu", blockContextMenu);
      document.removeEventListener("keydown", blockKeys);
    };
  }, []);

  useEffect(() => {
    const loadGlobalConfig = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "global_config"));
        if (snap.exists() && typeof snap.data().showWatermarkGlobal === "boolean") {
          setShowWatermarkGlobal(snap.data().showWatermarkGlobal);
        }
      } catch (err) {
        console.error("Failed to load global config:", err);
      }
    };
    loadGlobalConfig();
  }, []);

  // ── 🆕 UPDATED EMPTY SLOT COUNT TO FACTOR IN DEFAULTS ──
  const userPhotosCount = Object.keys(photos).filter(k => photos[k] && photos[k] !== defaultPhotos[k]).length;

  // Spaces that are empty or still hold one of our sample photos.
  const sampleSlots = () => (canUseMaker
    ? collectSlots(TemplateRenderer, nfc, design, elementsOverrides).filter((slot) => !photos[slot.key] || photos[slot.key] === defaultPhotos[slot.key])
    : []);

  const reasonLabel = (categories) => {
    if (categories.includes("nudity") && categories.includes("violence")) return "nudity and graphic content";
    if (categories.includes("nudity")) return "nudity";
    if (categories.includes("violence")) return "graphic violence";
    if (categories.includes("hate")) return "a hate symbol";
    if (categories.includes("foreign")) return "a photo from another website. Upload it here instead";
    return "content that can't be printed";
  };

  const handleStartOver = async () => {
    await Promise.all(
      Object.keys(photos).map((slotKey) => deletePhotoFromStorage(draftId, slotKey).catch(() => {}))
    );

    let defaults = { photos: {}, textValues: {}, textStyles: {} };
    try {
      const defaultSnap = preset ? null : await getDoc(doc(db, "template_defaults", String(templateId)));
      if (preset || defaultSnap.exists()) {
        const d = preset || defaultSnap.data();
        defaults = { photos: d.photos || {}, textValues: d.textValues || {}, textStyles: d.textStyles || {} };
      }
    } catch (err) {
      console.error("Failed to reload template defaults:", err);
    }

    setPhotos(defaults.photos);
    setTextValues(defaults.textValues);
    setTextStyles(preset ? { ...defaults.textStyles, [DESIGN_KEY]: { ...defaults.textStyles[DESIGN_KEY], presetId: design.presetId } } : defaults.textStyles);
    setPhotoTray([]);
    setNewPage(0);
    setModerationError(null);
    setFlaggedPhotos([]);
  };

  // Each field is replaced as a whole. A plain merge would bring back photos that
  // were taken out and layout changes that were shuffled away.
  const saveDraft = (changes) => {
    const data = {
      userId: auth.currentUser?.uid || null,
      templateId,
      templateName: designName,
      textStyles, newPage, nfc, barcodeFront, barcodeBack, barcodeColor,
      updatedAt: serverTimestamp(),
      ...changes,
    };
    return setDoc(doc(db, "drafts", draftId), data, { mergeFields: Object.keys(data) });
  };

  const forceSaveDraft = async () => {
    if (!isNewContract) return;
    setAutosaveStatus("saving");
    try {
      const expireDate = new Date();
      expireDate.setDate(expireDate.getDate() + 7);

      await saveDraft({ photos, textValues, expiresAt: expireDate });
      setAutosaveStatus("saved");
      setTimeout(() => setAutosaveStatus("idle"), 2000);
      return true;
    } catch (err) {
      console.error("Manual save failed:", err);
      setAutosaveStatus("error");
      return false;
    }
  };

  const handleSaveAndExit = async () => {
    const success = await forceSaveDraft();
    if (success) {
      navigate("/drafts");
    } else {
      setMoreOpen(false);
      setQuestion({ title: "It did not save", text: "Check your connection, then try again.", yes: "Try again", onYes: handleSaveAndExit });
    }
  };

  const handleCheckoutClick = () => {
    const left = sampleSlots().length;
    const { missing } = canUseMaker ? describeScan(TemplateRenderer, design, nfc, textValues) : { missing: [] };
    if (!left && !missing.length) return checkAndReveal();
    const names = missing.join(" and ").replace(/^./, (c) => c.toUpperCase());
    const noLink = missing.length ? `${names} ${missing.length > 1 ? "have" : "has"} no link yet, so nothing opens when it is used.` : "";
    setQuestion({
      title: !left ? "Nothing to open yet" : left === 1 ? "One photo is still ours" : `${left} photos are still ours`,
      text: [left && "Sample photos and empty spaces are printed as they are. Add yours first, or order it like this.", noLink].filter(Boolean).join(" "),
      yes: "Order it like this", no: "Keep editing", onYes: checkAndReveal,
    });
  };

  const checkAndReveal = async () => {
    setModerationError(null);
    setFlaggedPhotos([]);
    setModerating(true);
    setModProgress(0);

    const interval = setInterval(() => {
      setModProgress(p => p < 92 ? p + Math.floor(Math.random() * 8) + 2 : p);
    }, 400);

    try {
      await forceSaveDraft(); 

      const functions = getFunctions();
      const moderate = httpsCallable(functions, "moderateMagazinePhotos");
      const { data } = await moderate({ draftId });

      clearInterval(interval);
      setModProgress(100);

      if (data.flagged) {
        const flagged = data.results.map((r) => ({
          slotKey: r.slotKey,
          url: photos[r.slotKey],
          reason: reasonLabel(r.labels.map((l) => l.category)),
        }));
        setFlaggedPhotos(flagged);
        const n = flagged.length;
        setModerationError(`${n} photo${n === 1 ? "" : "s"} can't be printed. Swap ${n === 1 ? "it" : "them"} for another.`);
        setTimeout(() => setModerating(false), 500);
        return;
      }
    } catch (err) {
      console.error("Moderation check failed:", err);
      clearInterval(interval);
      setModerationError("We couldn't check your photos just now. Please try again.");
      setModerating(false);
      return;
    }

    // The reveal: they see the finished magazine once more, then go and pay.
    setTimeout(() => {
      setModerating(false);
      setReveal("checkout");
    }, 600);
  };

  const goToCheckout = () =>
    navigate("/checkout", { state: {
      templateId: TEMPLATE.id, pageCount: displayPageCount, price: total, nfc: wantsTag(design, nfc), barcodeFront, barcodeBack, barcodeColor,
      designName: design.mix || design.name ? designName : null,
      extras: canUseMaker ? describeScan(TemplateRenderer, design, nfc, textValues).extras : [],
    } });

  // A photo placed by hand belongs to the customer, so the maker leaves it alone.
  const claimSlot = (slotKey) =>
    setTextStyles((prev) => {
      if (!prev[DESIGN_KEY]?.filled?.[slotKey]) return prev;
      const filled = { ...prev[DESIGN_KEY].filled };
      delete filled[slotKey];
      return { ...prev, [DESIGN_KEY]: { ...prev[DESIGN_KEY], filled } };
    });

  const handleScanSave = (choice) => {
    const fields = Object.values(scanFields(TemplateRenderer));
    const values = scanValues(TemplateRenderer, choice);
    setTextValues((prev) => ({ ...Object.fromEntries(Object.entries(prev).filter(([k]) => !fields.includes(k))), ...values }));
    setTextStyles((prev) => ({ ...prev, [DESIGN_KEY]: { ...prev[DESIGN_KEY], scan: scanDesign(choice) } }));
    setNfc(isScanOn(choice));
    setScanOpen(false);
  };

  const handleMakerApply = ({ textValues: nextValues, textStyles: nextStyles, clearKeys, samples, nfc: nextNfc }) => {
    setNfc(nextNfc);
    setTextValues(nextValues);
    setTextStyles(nextStyles);
    setPhotos((prev) => {
      const next = { ...prev };
      clearKeys.forEach((k) => delete next[k]);
      return { ...next, ...samples };
    });
    clearKeys.filter((k) => photos[k] && photos[k] !== defaultPhotos[k])
      .forEach((k) => deletePhotoFromStorage(draftId, k).catch(() => {}));
    setFlaggedPhotos([]);
    setModerationError(null);
  };

  const handleAddToTray = () => {
    pickFile({
      multiple: true,
      onFiles: (fileList) => {
        const files = Array.from(fileList);
        if (files.length === 0) return;
        setAddingToTrayCount((prev) => prev + files.length);
        files.forEach((file) => {
          const reader = new FileReader();
          reader.onload = (ev) => {
            setPhotoTray((prev) => [...prev, { id: crypto.randomUUID(), dataUrl: ev.target.result, file, name: file.name }]);
            setAddingToTrayCount((prev) => Math.max(0, prev - 1));
          };
          reader.onerror = () => setAddingToTrayCount((prev) => Math.max(0, prev - 1));
          reader.readAsDataURL(file);
        });
      },
    });
  };

  const handleRemoveFromTray = (id) => setPhotoTray((prev) => prev.filter((p) => p.id !== id));

  const handleRandomAssign = async () => {
    if (photoTray.length === 0) return;
    const slotKeys = Array.from(registeredSlotsRef.current);
    const emptySlots = slotKeys.filter((k) => !photos[k]);
    if (emptySlots.length === 0) return;

    const shuffledSlots = [...emptySlots].sort(() => Math.random() - 0.5);
    const itemsToAssign = [...photoTray].sort(() => Math.random() - 0.5).slice(0, shuffledSlots.length);

    for (let i = 0; i < itemsToAssign.length; i++) {
      await handlePhotoFromTray(shuffledSlots[i], itemsToAssign[i]);
      setPhotoTray((prev) => prev.filter((p) => p.id !== itemsToAssign[i].id));
    }
  };

  const handlePhotoFromTray = async (slotKey, trayItem) => {
    // Friends' photos are already uploaded, so the slot just points at them.
    if (trayItem.remoteUrl) {
      setPhotos((prev) => ({ ...prev, [slotKey]: trayItem.remoteUrl }));
      return;
    }
    setPhotoUploadStatus((prev) => ({ ...prev, [slotKey]: "uploading" }));
    try {
      const { blob } = await autoFitImage(trayItem.file, 2400, 3200);
      const downloadUrl = await uploadPhotoToStorage(blob, draftId, slotKey);
      setPhotos((prev) => ({ ...prev, [slotKey]: downloadUrl }));
      claimSlot(slotKey);
      setPhotoUploadStatus((prev) => ({ ...prev, [slotKey]: "done" }));
    } catch (err) {
      console.error("Tray photo upload failed:", err);
      setPhotoUploadStatus((prev) => ({ ...prev, [slotKey]: "error" }));
    }
  };

  const handlePhotoSlotClick = (slotKey) => {
    pickFile({
      onFiles: async (fileList) => {
        const file = fileList[0];
        if (!file) return;
        setPhotoUploadStatus((prev) => ({ ...prev, [slotKey]: "uploading" }));
        try {
          const { blob } = await autoFitImage(file, 2400, 3200);
          const downloadUrl = await uploadPhotoToStorage(blob, draftId, slotKey);
          setPhotos((prev) => ({ ...prev, [slotKey]: downloadUrl }));
          claimSlot(slotKey);
          setPhotoUploadStatus((prev) => ({ ...prev, [slotKey]: "done" }));
          setFlaggedPhotos((prev) => {
            const next = prev.filter((f) => f.slotKey !== slotKey);
            if (next.length === 0) setModerationError(null);
            return next;
          });
        } catch (err) {
          console.error("Photo upload failed:", err);
          setPhotoUploadStatus((prev) => ({ ...prev, [slotKey]: "error" }));
        }
      },
    });
  };

  const handleRemovePhoto = (slotKey) => {
    setPhotos((prev) => {
      const next = { ...prev };
      delete next[slotKey];
      return next;
    });
    deletePhotoFromStorage(draftId, slotKey).catch(() => {});
  };

  const handleTextChange = (fieldKey, value) => setTextValues((prev) => ({ ...prev, [fieldKey]: value }));
  const handleTextStyleChange = (fieldKey, patch) =>
    setTextStyles((prev) => ({ ...prev, [fieldKey]: { ...(prev[fieldKey] || {}), ...patch } }));

  // ── MAKE IT TOGETHER: photos and messages sent by friends ──
  const friends = useFriends(draftId, isNewContract && draftLoaded);
  const [showFriends, setShowFriends] = useState(false);
  const [placing, setPlacing] = useState(null); // friend's message waiting for the customer to tap a text box
  const [placed, setPlaced] = useState(null); // what the last message replaced, for undo
  const placingTextRef = useRef(null);

  const usedPhotoUrls = useMemo(() => new Set(Object.values(photos)), [photos]);
  const friendPhotos = useMemo(() => friends.items.filter((i) => i.kind === "photo"), [friends.items]);
  const trayPhotoUrls = useMemo(() => new Set(photoTray.map((p) => p.remoteUrl).filter(Boolean)), [photoTray]);
  const printedMessage = (m) => `“${m.text.replace(/\s+/g, " ")}” – ${m.name}`;
  const isMessageUsed = (m) => Object.values(textValues).includes(printedMessage(m));

  const handleAddFriendPhotos = (items) => {
    setTrayOpen(true);
    setPhotoTray((prev) => [
      ...prev,
      ...items.map((p) => ({ id: `friend-${p.id}`, dataUrl: p.url, remoteUrl: p.url, name: `From ${p.name}` })),
    ]);
  };

  const handlePlaceMessage = (m) => {
    setPlaced(null);
    setPlacing(m);
    setShowFriends(false);
  };

  // Templates only say which text box is which when it loses focus, so tapping a
  // box while placing a message focuses and leaves it, and onTextChange (below)
  // swaps in the friend's words. This works for every template as it is.
  const handlePlacingTap = (e) => {
    const box = placing && e.target.closest('[contenteditable="true"]');
    if (!box) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.type !== "click") return;
    const text = printedMessage(placing);
    const fontSize = fitFontSize(box, text);
    box.focus({ preventScroll: true });
    placingTextRef.current = { text, fontSize, from: placing.name };
    box.blur();
    placingTextRef.current = null;
  };

  const handleTemplateTextChange = (fieldKey, value) => {
    const message = placingTextRef.current;
    if (!message) return handleTextChange(fieldKey, value);
    setPlaced({ fieldKey, from: message.from, value: textValues[fieldKey], style: textStyles[fieldKey] });
    setPlacing(null);
    handleTextChange(fieldKey, message.text);
    if (message.fontSize) handleTextStyleChange(fieldKey, { fontSize: String(message.fontSize) });
  };

  const handleUndoPlaced = () => {
    const restore = (key, value) => (prev) => {
      const next = { ...prev };
      if (value === undefined) delete next[key];
      else next[key] = value;
      return next;
    };
    setTextValues(restore(placed.fieldKey, placed.value));
    setTextStyles(restore(placed.fieldKey, placed.style));
    setPlaced(null);
  };

  useEffect(() => {
    if (!placed) return;
    const timer = setTimeout(() => setPlaced(null), 10000);
    return () => clearTimeout(timer);
  }, [placed]);

  const handleNfcFileUpload = async (file) => {
    if (!file || !linkEditor) return;
    const patch = (changes) => setLinkEditor((prev) => (prev ? { ...prev, ...changes } : prev));
    patch({ uploading: true, uploadProgress: 0, error: "" });
    try {
      const value = await uploadNfcMedia({ file, draftId, key: linkEditor.key, onProgress: (uploadProgress) => patch({ uploadProgress }) });
      handleTextChange(linkEditor.key, value);
      patch({ uploading: false, uploadProgress: 100, existingMedia: JSON.parse(value) });
    } catch (err) {
      patch({ uploading: false, error: err.message });
    }
  };

  useEffect(() => {
    const loadDraftAndOverrides = async () => {
      try {
        const overrideSnap = await getDoc(doc(db, "template_overrides", String(templateId)));
        if (overrideSnap.exists()) {
          const od = overrideSnap.data();
          if (od.elements) setElementsOverrides(od.elements);
        }

        // ── 🆕 ALWAYS FETCH DEFAULTS FOR PROGRESS CALCULATION ──
        let defPhotos = {};
        let defTexts = {};
        
        if (isNewContract) {
          const defaultSnap = await getDoc(doc(db, "template_defaults", String(templateId)));
          if (defaultSnap.exists()) {
            const defaults = defaultSnap.data();
            defPhotos = defaults.photos || {};
            defTexts = defaults.textValues || {};
            setDefaultPhotos(defPhotos);
            setDefaultTextValues(defTexts);
          }
        
          const snap = await getDoc(doc(db, "drafts", draftId));
          const from = snap.exists() ? snap.data().textStyles?.[DESIGN_KEY]?.presetId : presetId;
          const studio = from ? await loadPreset(from).catch(() => null) : null;
          setPreset(studio);
          if (snap.exists()) {
            const d = snap.data();
            if (d.photos) setPhotos(d.photos);
            if (d.textValues) setTextValues(d.textValues);
            if (d.textStyles) setTextStyles(d.textStyles);
            if (typeof d.newPage === "number") setNewPage(d.newPage);
            if (typeof d.nfc === "boolean") setNfc(d.nfc);
            if (typeof d.barcodeFront === "boolean") setBarcodeFront(d.barcodeFront);
            if (typeof d.barcodeBack === "boolean") setBarcodeBack(d.barcodeBack);
            // Fallback for older drafts before we split them:
            if (typeof d.barcodeFront === "undefined" && typeof d.showBarcode === "boolean") {
              setBarcodeFront(false);
              setBarcodeBack(d.showBarcode);
            }
            if (typeof d.barcodeColor === "string") setBarcodeColor(d.barcodeColor);
          } else if (studio) {
            setPhotos(studio.photos || {});
            setTextValues(studio.textValues || {});
            setTextStyles({ ...studio.textStyles, [DESIGN_KEY]: { ...studio.textStyles[DESIGN_KEY], presetId } });
          } else {
            // New Draft
            setPhotos(defPhotos);
            setTextValues(defTexts);
            if (defaultSnap.exists()) {
              const defaults = defaultSnap.data();
              if (defaults.textStyles) setTextStyles(defaults.textStyles);
              if (defaults.coverExtrasColor) setBarcodeColor(defaults.coverExtrasColor);
            }
          }
          setDraftLoaded(true);
        }
      } catch (err) {
        console.error("Failed to load setup:", err);
        if (isNewContract) setDraftLoaded(true);
      }
    };

    loadDraftAndOverrides();
  }, [draftId, templateId, presetId, isNewContract]);

  useEffect(() => {
    if (!isNewContract || !draftLoaded) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    saveTimerRef.current = setTimeout(async () => {
      setAutosaveStatus("saving");
      try {
        const expireDate = new Date();
        expireDate.setDate(expireDate.getDate() + 7);
        await saveDraft({ photos, textValues, expiresAt: expireDate });
        setAutosaveStatus("saved");
        setTimeout(() => setAutosaveStatus("idle"), 2000);
      } catch (err) {
        console.error("Autosave failed:", err);
        setAutosaveStatus("error");
      }
    }, 1500);

    return () => clearTimeout(saveTimerRef.current);
  }, [photos, textValues, textStyles, newPage, draftLoaded, nfc, barcodeFront, barcodeBack, barcodeColor]);

  const pages = useMemo(() => buildPages(PAGE_COUNT, TEMPLATE, nfc), [PAGE_COUNT, TEMPLATE, nfc]);
  
  const [activePage, setActivePage] = useState(0);
  const [history, setHistory] = useState(() => {
    const d = {};
    pages.forEach((p) => {
      d[p.id] = { photos: [], heading: "", subheading: "", body: "", dedication: "", title: "", subtitle: "", elements: {}, textStyles: {} };
    });
    return [d];
  });
  const [historyStep, setHistoryStep] = useState(0);
  const pageData = history[historyStep];

  const saveToHistory = (newData) => {
    const next = history.slice(0, historyStep + 1);
    next.push(newData);
    setHistory(next);
    setHistoryStep(next.length - 1);
  };

  const setField = (pageId, field, value) => {
    const nd = JSON.parse(JSON.stringify(pageData));
    nd[pageId][field] = value;
    saveToHistory(nd);
  };

  const handlePhoto = (pageId, slot, urlOrFile) => {
    const url = typeof urlOrFile === "string" ? urlOrFile : URL.createObjectURL(urlOrFile);
    const nd = JSON.parse(JSON.stringify(pageData));
    if (!nd[pageId].photos) nd[pageId].photos = [];
    nd[pageId].photos[slot] = url;
    saveToHistory(nd);
  };

  const removePhoto = (pageId, slot) => {
    const nd = JSON.parse(JSON.stringify(pageData));
    if (nd[pageId].photos) nd[pageId].photos[slot] = null;
    saveToHistory(nd);
    deletePhotoFromStorage(draftId, `page-${pageId}-slot-${slot}`).catch(() => {});
  };

  const updateElement = (pageId, elementId, data) => {
    const nd = JSON.parse(JSON.stringify(pageData));
    if (!nd[pageId].elements) nd[pageId].elements = {};
    nd[pageId].elements[elementId] = { ...nd[pageId].elements[elementId], ...data };
    saveToHistory(nd);
  };
  const updateTextStyle = (pageId, fieldKey, patch) => {
    const nd = JSON.parse(JSON.stringify(pageData));
    if (!nd[pageId].textStyles) nd[pageId].textStyles = {};
    nd[pageId].textStyles[fieldKey] = { ...(nd[pageId].textStyles[fieldKey] || {}), ...patch };
    saveToHistory(nd);
  };

  const [qrUrl, setQrUrl] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [videoError, setVideoError] = useState("");
  const [selectedElement, setSelectedElement] = useState(null);

  const handleVideo = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 300 * 1024 * 1024) { setVideoError("Max 300 MB."); return; }
    setVideoError("");
    setVideoFile(file);
  };
  const handleCanvasClick = useCallback((e) => {
    if (e.target.closest(".fmt-toolbar")) return;
    setSelectedElement(null);
    setSelectedField(null);
  }, []);


  const total = BASE_PRICE;
  const displayPageCount = isNewContract ? TemplateRenderer.PAGE_COUNT || 10 : PAGE_COUNT;

  const currentPage = pages[activePage];
  const d = isNewContract ? {} : pageData[currentPage.id];
  const ts = isNewContract ? {} : d.textStyles || {};
  const sf = (field, value) => setField(currentPage.id, field, value);
  const sts = (field, patch) => updateTextStyle(currentPage.id, field, patch);

  const renderCoverExtras = (pageIndex) => {
    const isFront = pageIndex === 0;
    const isBack = pageIndex === displayPageCount - 1;
    if (!isFront && !isBack) return null;

    const isWhite = barcodeColor === "white";
    const contentColor = isWhite ? "#ffffff" : "#000000"; 
    const borderColor = isWhite ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.4)";
    const boxBgColor = isWhite ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.3)"; 

    const shouldShowBarcode = (isFront && barcodeFront) || (isBack && barcodeBack);

    return (
      <div style={{
        position: "absolute",
        bottom: 35,
        left: isFront ? 40 : "auto",
        right: isBack ? 40 : "auto",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        zIndex: 9999, 
        pointerEvents: "none"
      }}>
        {shouldShowBarcode && (
          <div style={{
            width: 150, 
            border: `1px solid ${borderColor}`,
            background: boxBgColor,
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            padding: "10px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            borderRadius: 2
          }}>
            <div style={{
              width: "100%", height: 28,
              background: `repeating-linear-gradient(to right, ${contentColor}, ${contentColor} 2px, transparent 2px, transparent 4px, ${contentColor} 4px, ${contentColor} 7px, transparent 7px, transparent 9px)`,
              opacity: 0.95
            }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 8, fontFamily: "'DM Sans', sans-serif", color: contentColor, letterSpacing: "0.15em", fontWeight: 600 }}>
              <span>{String(templateId).padStart(4, '0')}</span>
              <span>MAG</span>
            </div>
          </div>
        )}

        {showWatermarkGlobal && (
          <div style={{
            width: 150,
            textAlign: isFront ? "left" : "right",
            fontSize: 10.5, 
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: 500, 
            color: contentColor,
            letterSpacing: "0.08em",
          }}>
            Memoirecreate.co.za
          </div>
        )}
      </div>
    );
  };

  const renderOverridesOverlay = (pageIndex, view = { photos, textValues, textStyles }, editable = true) => (
    <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 100 }}>
      {Object.entries(elementsOverrides)
        .filter(([, el]) => el.page === pageIndex)
        .map(([id, el]) => {
          if (el.type === "qr") {
            if (!showsScanPage(design, nfc)) return null;
            const isCircle = el.shape === "circle";
            return (
              <div
                key={id}
                style={{
                  position: "absolute", left: el.x, top: el.y, width: el.width, height: el.height,
                  pointerEvents: "auto",
                  borderRadius: isCircle ? "50%" : 0,
                  overflow: "hidden",
                }}
              >
                <ShapeQR url={el.defaultUrl || "https://vrcollection.com"} color="#17140f" size="100%" />
              </div>
            );
          }
          if (el.type === "slot") {
            return (
              <DraggablePhotoSlot
                key={id}
                slotKey={id}
                box={el}
                editable={editable}
                shape={el.shape || "square"}
                isSelected={selectedField === id}
                onSelect={() => setSelectedField(id)}
                onRequestUpload={() => handlePhotoSlotClick(id)}
                onClearPhoto={() => handleRemovePhoto(id)}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    background: "#f2ede7",
                    borderRadius: el.shape === "circle" ? "50%" : el.shape === "rounded" ? "20px" : 0,
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {view.photos[id] ? <img src={view.photos[id]} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" /> : <span style={{ fontSize: 11, color: "#9a9186" }}>{el.label || "photo"}</span>}
                </div>
              </DraggablePhotoSlot>
            );
          }
          if (el.type === "text") {
            return (
              <DraggableText
                key={id}
                fieldKey={id}
                box={el}
                editable={editable}
                defaultText={el.defaultText}
                isSelected={selectedField === id}
                onSelect={() => setSelectedField(id)}
                textValues={view.textValues}
                textStyles={{ [id]: { fontFamily: el.fontFamily, fontSize: el.fontSize, color: el.color, textAlign: el.textAlign, ...(view.textStyles[id] || {}) } }}
                onTextChange={handleTextChange}
              />
            );
          }
          
          return null; 
        })}
    </div>
  );

  const finishedView = useMemo(() => ({ photos, textValues, textStyles, nfc, barcodeFront, barcodeBack, barcodeColor, elementsOverrides, bgOpacity }),
    [photos, textValues, textStyles, nfc, barcodeFront, barcodeBack, barcodeColor, elementsOverrides, bgOpacity]);

  // One finished page at full size, for the maker's preview and the 3D reveal.
  const renderFinishedPage = (pageIndex, view = { photos, textValues, textStyles }) => {
    const Page = resolveTemplate(templateId, getDesign(view.textStyles));
    return (
    <MagazineDesignProvider value={getDesign(view.textStyles)}>
      <Page
        photos={view.photos} textValues={view.textValues} textStyles={view.textStyles} editable={false} printMode={true}
        initialPage={pageIndex} onPageChange={() => {}} bgOpacityOverride={bgOpacity} showNfcPage={showsScanPage(getDesign(view.textStyles), nfc)}
      />
      {renderOverridesOverlay(pageIndex, view, false)}
      {renderCoverExtras(pageIndex)}
    </MagazineDesignProvider>
    );
  };

  const ordering = moderating ? `Checking ${Math.min(100, modProgress)}%` : "";
  const moreDialog = moreOpen && (
    <EditorMore
      scanOn={nfc} onScan={() => { setMoreOpen(false); if (canUseMaker) setScanOpen(true); else setNfc(!nfc); }} barcodeFront={barcodeFront} setBarcodeFront={setBarcodeFront} barcodeBack={barcodeBack} setBarcodeBack={setBarcodeBack}
      barcodeColor={barcodeColor} setBarcodeColor={setBarcodeColor} onClose={() => setMoreOpen(false)} onSaveDraft={handleSaveAndExit}
      onStartOver={() => {
        setMoreOpen(false);
        setQuestion({ title: "Start over?", text: "Every photo and word you added comes off, and the design goes back to how it was. This can't be undone.", yes: "Erase and start over", onYes: handleStartOver });
      }}
    />
  );

  if (isNewContract) {
    return (
      <>
        {!draftLoaded && <BookLoaderOverlay text="Opening your magazine" />}

        <div className="mc ed">
          <EditorBar name={getIssue().name || designName} status={autosaveStatus} canPreview onPreview={() => setReveal("preview")} onOrder={handleCheckoutClick} ordering={ordering} />
          <EditorTools
            onMaker={canUseMaker ? () => setMakerOpen(true) : null} trayOpen={trayOpen} onTray={() => setTrayOpen(!trayOpen)} trayCount={photoTray.length}
            onFriends={() => setShowFriends(true)} friendsNew={friends.newCount} onPreview={() => setReveal("preview")} onMore={() => setMoreOpen(true)}
          />

            <div className="editor-stage-wrap" onClick={handleCanvasClick}>
              <div className="ed-over">
                {moderationError && (
                  <div className="ed-flag" role="alert">
                    <b>{moderationError}</b>
                    {flaggedPhotos.length > 0 && (
                      <ul>
                        {flaggedPhotos.map((f) => (
                          <li key={f.slotKey}>
                            {f.url && <img src={f.url} alt="" />}
                            <span>It shows {f.reason}.</span>
                            <button type="button" className="mc-btn small" onClick={() => handlePhotoSlotClick(f.slotKey)}>Swap photo</button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <button type="button" className="mc-link" onClick={() => setModerationError(null)}>Close</button>
                  </div>
                )}
                {(placing || placed) && (
                  <div className="ed-note" role="status">
                    <span>{placing ? `Tap the words you want to replace with ${placing.name}'s message.` : `${placed.from}'s message is on the page.`}</span>
                    <button type="button" className="mc-btn flip small" onClick={placing ? () => setPlacing(null) : handleUndoPlaced}>{placing ? "Cancel" : "Undo"}</button>
                  </div>
                )}
                {canUseMaker && draftLoaded && !placing && !placed && !moderationError && !makerOpen && userPhotosCount === 0 && newPage === 0 && !hintGone && (
                  <div className="ed-note">
                    <span>In a hurry? Give us your photos.</span>
                    <button type="button" className="mc-btn flip small" onClick={() => setMakerOpen(true)}>Design it for me</button>
                    <CloseButton label="Hide this" onClick={() => setHintGone(true)} />
                  </div>
                )}
              </div>
              <PageTurn page={newPage}>
              <div
                className={placing ? "placing-message" : undefined}
                onMouseDownCapture={handlePlacingTap}
                onClickCapture={handlePlacingTap}
                style={{ position: "relative", display: "inline-block" }}
              >
                <MagazineDesignProvider value={design}>
                <PhotoSlotContext.Provider
                  value={{ photoTray, onPhotoFromTray: handlePhotoFromTray, registerSlot, unregisterSlot, uploadingSlots }}
                >
                  <A4Stage onScaleChange={setEditorScale} pageWidth={stageWidth} pageHeight={stageHeight}>
                    <TemplateRenderer
                      photos={photos}
                      textValues={textValues}
                      textStyles={textStyles}
                      onPhotoSlotClick={handlePhotoSlotClick}
                      onTextChange={handleTemplateTextChange}
                      onTextStyleChange={handleTextStyleChange}
                      editable={true}
                      initialPage={newPage}
                      onPageChange={setNewPage}
                      photoUploadStatus={photoUploadStatus}
                      photoTray={photoTray}
                      onPhotoFromTray={handlePhotoFromTray}
                      showNfcPage={showsScanPage(design, nfc)}
                      onLinkClick={(key, title, currentUrl, isNfc) => {
                        const parsed = isNfc ? parseNfcValue(currentUrl) : null;
                        setLinkEditor({
                          key, title, isNfc: !!isNfc,
                          url: parsed?.type === "link" ? parsed.url : (currentUrl || ""),
                          mode: isNfc ? (parsed?.type === "media" ? "media" : "link") : "link",
                          existingMedia: parsed?.type === "media" ? parsed : null,
                          uploading: false, uploadProgress: 0, error: "",
                        });
                      }}
                      bgOpacityOverride={bgOpacity}
                    />
                    {renderOverridesOverlay(newPage)}
                    {renderCoverExtras(newPage)}
                  </A4Stage>
                </PhotoSlotContext.Provider>
                </MagazineDesignProvider>
              </div>
              </PageTurn>
              {newPage === displayPageCount - 2 && nfc && (
                <label className="ed-range">
                  Background photo
                  <input type="range" min={0} max={1} step={0.01} value={bgOpacity} onChange={(e) => setBgOpacity(parseFloat(e.target.value))} />
                </label>
              )}
            </div>

            <PageStrip page={newPage} total={displayPageCount} onChange={setNewPage} view={finishedView} renderPage={renderFinishedPage} width={stageWidth} height={stageHeight} />
            {trayOpen && (
              <PhotoTray
                photos={photoTray} adding={addingToTrayCount} onAdd={handleAddToTray} onRemove={handleRemoveFromTray}
                onClear={() => setPhotoTray([])} onShuffle={handleRandomAssign} onClose={() => setTrayOpen(false)}
              />
            )}
        </div>
        {moreDialog}
        {question && <Ask {...question} onClose={() => setQuestion(null)} />}

        {canUseMaker && draftLoaded && (
          <MagazineMaker
            friendPhotos={friendPhotos}
            open={makerOpen} onClose={() => setMakerOpen(false)}
            templateId={templateId} Template={TemplateRenderer} category={category} templateName={designName}
            nfc={showsScanPage(design, nfc)} overrides={elementsOverrides} ownOverrides={ownOverrides} draftId={draftId}
            photos={photos} defaultPhotos={defaultPhotos} textValues={textValues} defaultTextValues={defaultTextValues} textStyles={textStyles}
            initialBrief={location.state?.brief} stageWidth={stageWidth} stageHeight={stageHeight}
            renderPage={renderFinishedPage}
            onApply={handleMakerApply}
            onPhotoPlaced={(slotKey, url) => setPhotos((prev) => ({ ...prev, [slotKey]: url }))}
            onFinished={() => {
              // Without the brief, coming back from checkout opens the editor and not the maker.
              navigate(".", { replace: true, state: { ...location.state, brief: undefined } });
              setMakerOpen(false); setNewPage(0); setReveal("preview");
            }}
          />
        )}

        {reveal && (
          <BookReveal
            title={getIssue().name || designName} pageCount={displayPageCount} stageWidth={stageWidth} stageHeight={stageHeight}
            renderPage={renderFinishedPage} onClose={() => setReveal(null)}
            primaryLabel={reveal === "checkout" ? "Love it, order it" : "Order it"}
            onPrimary={reveal === "checkout" ? goToCheckout : () => { setReveal(null); handleCheckoutClick(); }}
          />
        )}

        {showFriends && (
          <FriendsPanel
            draftId={draftId}
            friends={friends}
            saveDraft={forceSaveDraft}
            usedUrls={usedPhotoUrls}
            trayUrls={trayPhotoUrls}
            isMessageUsed={isMessageUsed}
            onAddPhotos={handleAddFriendPhotos}
            onPlaceMessage={handlePlaceMessage}
            onClose={() => setShowFriends(false)}
          />
        )}

        {scanOpen && (
          <ScanDialog initial={readScan(TemplateRenderer, design, nfc, textValues)} draftId={draftId} onSave={handleScanSave} onClose={() => setScanOpen(false)} />
        )}

        {linkEditor && (
          <LinkDialog
            editor={linkEditor} setEditor={setLinkEditor} maxMb={MAX_NFC_FILE_MB} onFile={handleNfcFileUpload} onClose={() => setLinkEditor(null)}
            onSave={(url) => {
              handleTextChange(linkEditor.key, linkEditor.isNfc ? stringifyNfcValue({ type: "link", url }) : url);
              setLinkEditor(null);
            }}
          />
        )}
      </>
    );
  }

  // Designs from before the page-by-page editor. None of the current ones use this.
  return (
    <div className="mc ed" onClick={handleCanvasClick}>
      <EditorBar name={TEMPLATE.name} status="idle" onOrder={goToCheckout} />
      <div className="editor-stage-wrap" style={{ overflow: "auto" }}>
        <div style={{ position: "relative", width: A4_W, height: A4_H, background: "white" }}>
          <TemplateRenderer
            currentPage={currentPage} activePage={activePage} d={d} ts={ts} sf={sf} sts={sts} handlePhoto={handlePhoto}
            removePhoto={removePhoto} TEMPLATE={TEMPLATE} qrUrl={qrUrl} setQrUrl={setQrUrl} nfc={nfc} setNfc={setNfc}
            videoFile={videoFile} videoError={videoError} handleVideo={handleVideo} pageData={pageData}
            selectedElement={selectedElement} setSelectedElement={setSelectedElement} updateElement={updateElement} draftId={draftId}
          />
          {renderOverridesOverlay(activePage)}
          {renderCoverExtras(activePage)}
        </div>
      </div>
      <PageStrip page={activePage} total={pages.length} onChange={setActivePage} view={null} renderPage={() => null} width={A4_W} height={A4_H} />
    </div>
  );
}
