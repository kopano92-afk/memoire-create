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
import BookLoader, { BookLoaderOverlay } from "../components/BookLoader";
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
import { MAX_NFC_FILE_MB, uploadNfcMedia } from "../magazine/nfcUpload";
import { describeScan, isScanOn, parseNfcValue, readScan, scanDesign, scanFields, scanValues, showsScanPage, stringifyNfcValue, wantsTag } from "../magazine/scan";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Caveat:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { background: #f4f1ea !important; color: #17140f; font-family: 'DM Sans', sans-serif; -webkit-font-smoothing: antialiased; min-height: 100vh; }

  .nav { position: sticky; top: 0; z-index: 200; background: rgba(244,241,234,0.94); backdrop-filter: blur(14px); border-bottom: 1px solid #ddd4c6; height: 60px; }
  .nav-inner { max-width: 1280px; margin: 0 auto; padding: 0 40px; height: 100%; display: flex; align-items: center; justify-content: space-between; }
  .nav-logo { font-family: 'Playfair Display', serif; font-size: 19px; font-weight: 500; color: #17140f; cursor: pointer; }
  .nav-logo em { font-style: italic; color: #b6874a; }
  .nav-steps { display: flex; align-items: center; gap: 6px; }
  .nav-step { display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: #948a79; }
  .nav-step.active { color: #17140f; font-weight: 500; }
  .nav-step.done { color: #b6874a; }
  .nav-step-dot { width: 20px; height: 20px; border-radius: 50%; border: 1px solid #ddd4c6; display: flex; align-items: center; justify-content: center; font-size: 9.5px; font-weight: 500; background: #f4f1ea; color: #948a79; }
  .nav-step.active .nav-step-dot { background: #17140f; color: white; border-color: #17140f; }
  .nav-step.done .nav-step-dot { background: #b6874a; color: white; border-color: #b6874a; }
  .nav-divider { width: 20px; height: 1px; background: #ddd4c6; }

  .editor-canvas-new, .page-thumb-inner { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  @media print { .editor-canvas-new { display: none !important; } }

  .top-bar { background: #ece6d9; border-bottom: 1px solid #ddd4c6; padding: 12px 40px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
  .top-bar-left { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
  .top-bar-template { font-size: 13px; font-weight: 500; color: #17140f; }
  .top-bar-pages { font-size: 11.5px; color: #948a79; }
  .top-bar-progress { display: flex; align-items: center; gap: 10px; }
  .progress-bar { width: 110px; height: 3px; background: #ddd4c6; border-radius: 100px; overflow: hidden; }
  .progress-fill { height: 100%; background: #b6874a; border-radius: 100px; transition: width 0.4s; }
  .progress-text { font-size: 11px; color: #948a79; }

  .editor-body { display: flex; flex-direction: column; min-height: calc(100vh - 108px); }
  .editor-stage-wrap { flex: 1; display: flex; align-items: center; justify-content: center; padding: 36px 16px 60px; overflow: auto; position: relative; }

  /* ── PAGE CONTROL BAR ── */
  .page-control-bar { display: flex; align-items: center; justify-content: center; gap: 18px; padding: 22px 16px 28px; }
  .page-control-btn { width: 42px; height: 42px; border-radius: 50%; border: 1px solid #ddd4c6; background: white; color: #17140f; font-size: 16px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.15s; flex-shrink: 0; }
  .page-control-btn:hover:not(:disabled) { border-color: #17140f; background: #17140f; color: white; }
  .page-control-btn:disabled { opacity: 0.3; cursor: not-allowed; }
  .page-control-mid { display: flex; flex-direction: column; align-items: center; gap: 8px; min-width: 140px; }
  .page-control-label { font-family: 'Playfair Display', serif; font-size: 13px; color: #17140f; }
  .page-dots { display: flex; gap: 5px; flex-wrap: wrap; justify-content: center; max-width: 260px; }
  .page-dot { width: 6px; height: 6px; border-radius: 50%; background: #ddd4c6; cursor: pointer; transition: all 0.15s; }
  .page-dot.active { background: #b6874a; width: 16px; border-radius: 3px; }

  .tray-bar { border-top: 1px solid #ddd4c6; background: #ece6d9; padding: 12px 20px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .tray-add-btn { flex-shrink: 0; padding: 8px 16px; border-radius: 2px; border: 1px dashed #b6874a; background: transparent; font-family: 'DM Sans', sans-serif; font-size: 12px; color: #b6874a; cursor: pointer; white-space: nowrap; }
  .tray-empty-hint { font-size: 12px; color: #948a79; }
  .tray-strip { display: flex; gap: 8px; flex-wrap: wrap; flex: 1; min-width: 140px; }
  .tray-thumb { position: relative; flex-shrink: 0; }
  .tray-thumb img { width: 60px; height: 60px; object-fit: cover; border-radius: 3px; border: 2px solid #ddd4c6; display: block; }
  .tray-thumb-loading { width: 60px; height: 60px; border-radius: 3px; border: 2px dashed #ddd4c6; background: #f4f1ea; display: flex; align-items: center; justify-content: center; }
  .tray-thumb-remove { position: absolute; top: -6px; right: -6px; width: 18px; height: 18px; border-radius: 50%; background: #17140f; border: none; color: white; font-size: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; line-height: 1; }
  .tray-clear { flex-shrink: 0; background: none; border: none; font-size: 12px; color: #948a79; cursor: pointer; }

  .btn-checkout { padding: 9px 20px; border-radius: 3px; border: none; background: #17140f; color: white; font-family: 'DM Sans', sans-serif; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: opacity 0.15s; }
  .btn-checkout:hover { opacity: 0.85; }
  .btn-save-draft { padding: 8px 18px; border-radius: 3px; border: 1px solid #17140f; background: transparent; color: #17140f; font-family: 'DM Sans', sans-serif; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; }
  .btn-save-draft:hover { background: rgba(23,20,15,0.05); }
  .btn-preview { padding: 8px 16px; border-radius: 2px; border: 1px solid #b6874a; color: #b6874a; background: white; font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 500; cursor: pointer; }
  
  .autosave-status { font-size: 11.5px; color: #948a79; display: flex; align-items: center; gap: 6px; }

  .btn-friends { border-color: #17140f; color: #17140f; display: inline-flex; align-items: center; gap: 7px; }
  .friends-count { min-width: 18px; padding: 1px 5px; border-radius: 9px; background: #b6874a; color: white; font-size: 11px; text-align: center; }
  .place-bar { position: fixed; left: 50%; top: 72px; transform: translateX(-50%); z-index: 99998; width: max-content; max-width: calc(100vw - 32px); display: flex; align-items: center; gap: 16px; padding: 12px 18px; border-radius: 4px; background: #17140f; color: white; font-size: 14px; line-height: 1.4; box-shadow: 0 12px 40px rgba(23,20,15,0.35); }
  .place-bar button { flex-shrink: 0; min-height: 36px; padding: 0 4px; border: none; background: none; color: #e3bf8b; font: 500 14px 'DM Sans', sans-serif; cursor: pointer; }
  .placing-message [contenteditable="true"] { outline: 2px dashed #b6874a !important; outline-offset: 4px; cursor: copy; }

  @media (max-width: 700px) {
    .place-bar { left: 16px; right: 16px; width: auto; transform: none; justify-content: space-between; }
    .top-bar { flex-direction: column; align-items: flex-start; padding: 12px 18px; }
    .top-bar-progress { display: none; }
    .nav-inner { padding: 0 18px; }
    .nav-steps { display: none; }
    .editor-stage-wrap { padding: 20px 8px 60px; }
    .preview-header { padding: 12px 16px !important; }
    .preview-header span { font-size: 11px !important; }
    .tray-bar { flex-direction: column; align-items: stretch; gap: 10px; padding: 14px 16px calc(18px + env(safe-area-inset-bottom, 0px)); }
    .tray-bar .tray-add-btn { width: 100%; text-align: center; justify-content: center; }
    .tray-strip { justify-content: center; width: 100%; }
    .tray-thumb img, .tray-thumb-loading { width: 68px; height: 68px; }
    .tray-empty-hint { text-align: center; }
    .tray-clear { align-self: center; }
  }
`;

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
  const TEMPLATE = [...ALL_TEMPLATES, ...TEMPLATES].find((t) => t.id === Number(templateId)) || ALL_TEMPLATES[0];
  const PAGE_COUNT = location.state?.pageCount || 16;
  const BASE_PRICE = location.state?.price || 399;

  const isNewContract = usesNewContract(templateId);

  const { width: stageWidth, height: stageHeight } = getCanvasSize(templateId);

  const [, setEditorScale] = useState(1);

  // ── MODERATION PROGRESS STATE ──
  const [moderating, setModerating] = useState(false);
  const [modProgress, setModProgress] = useState(0);
  const [moderationError, setModerationError] = useState(null);
  const [flaggedPhotos, setFlaggedPhotos] = useState([]);

  // ── LOAD SPECIFIC DRAFT IF NAVIGATED FROM DRAFTS PAGE ──
  const [draftId] = useState(() => {
    if (location.state?.draftId) {
      sessionStorage.setItem(`memoire_draft_${templateId}`, location.state.draftId);
      return location.state.draftId;
    }
    const key = `memoire_draft_${templateId}`;
    const existing = sessionStorage.getItem(key);
    if (existing) return existing;
    const id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
    return id;
  });

  const [draftLoaded, setDraftLoaded] = useState(!isNewContract);
  const [autosaveStatus, setAutosaveStatus] = useState("idle");
  const saveTimerRef = useRef(null);
  const [ownOverrides, setElementsOverrides] = useState({});

  // ── 🆕 NEW SEPARATE STATES TO TRACK DEFAULTS FOR PROGRESS CALCULATION ──
  const [ownPhotos, setDefaultPhotos] = useState({});
  const [ownTextValues, setDefaultTextValues] = useState({});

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
    () => mixDefaults(design.mix, { photos: ownPhotos, textValues: ownTextValues }, setups),
    [design.mix, ownPhotos, ownTextValues, setups]
  );
  const designName = design.mix ? mixName(design.mix, TEMPLATES) : TEMPLATE.name;
  const [makerOpen, setMakerOpen] = useState(!!location.state?.brief && canUseMaker);
  const [reveal, setReveal] = useState(null); // null | "preview" | "checkout"
  const [linkEditor, setLinkEditor] = useState(null);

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
  const userTextsCount = Object.keys(textValues).filter(k => textValues[k] && textValues[k] !== defaultTextValues[k]).length;

  const getEmptySlotCount = () => {
    if (!isNewContract) return 0;
    const totalSlots = (TemplateRenderer.PAGE_COUNT || 10) * 2;
    return Math.max(0, totalSlots - (userPhotosCount + userTextsCount));
  };

  const reasonLabel = (categories) => {
    if (categories.includes("nudity") && categories.includes("violence")) return "nudity and graphic content";
    if (categories.includes("nudity")) return "nudity";
    if (categories.includes("violence")) return "graphic violence";
    return "content that can't be printed";
  };

  const handleStartOver = async () => {
    const confirmed = window.confirm(
      "This will erase every photo and piece of text you've added and reset this magazine back to the template defaults. This can't be undone — continue?"
    );
    if (!confirmed) return;

    await Promise.all(
      Object.keys(photos).map((slotKey) => deletePhotoFromStorage(draftId, slotKey).catch(() => {}))
    );

    let defaults = { photos: {}, textValues: {}, textStyles: {} };
    try {
      const defaultSnap = await getDoc(doc(db, "template_defaults", String(templateId)));
      if (defaultSnap.exists()) {
        const d = defaultSnap.data();
        defaults = { photos: d.photos || {}, textValues: d.textValues || {}, textStyles: d.textStyles || {} };
      }
    } catch (err) {
      console.error("Failed to reload template defaults:", err);
    }

    setPhotos(defaults.photos);
    setTextValues(defaults.textValues);
    setTextStyles(defaults.textStyles);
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
      alert("Failed to save draft. Please check your connection and try again.");
    }
  };

  const handleCheckoutClick = async () => {
    const empty = getEmptySlotCount();
    if (empty > 0) {
      const proceed = window.confirm(`You still have some empty photo or text slots — continue to checkout anyway?`);
      if (!proceed) return;
    }
    const { missing } = canUseMaker ? describeScan(TemplateRenderer, design, nfc, textValues) : { missing: [] };
    if (missing.length > 0) {
      const names = missing.join(" and ").replace(/^./, (c) => c.toUpperCase());
      const proceed = window.confirm(`${names} ${missing.length > 1 ? "have" : "has"} no link yet, so nothing will open when it is used. Continue to checkout anyway?`);
      if (!proceed) return;
    }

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
        setModerationError(`${n} photo${n === 1 ? "" : "s"} can't be printed as-is — replace ${n === 1 ? "it" : "them"} below.`);
        setTimeout(() => setModerating(false), 500);
        return;
      }
    } catch (err) {
      console.error("Moderation check failed:", err);
      clearInterval(interval);
      setModerationError("We couldn't check your photos just now — please try again.");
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
      designName: design.mix ? designName : null,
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

  const handleAddFriendPhotos = (items) =>
    setPhotoTray((prev) => [
      ...prev,
      ...items.map((p) => ({ id: `friend-${p.id}`, dataUrl: p.url, remoteUrl: p.url, name: `From ${p.name}` })),
    ]);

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
  }, [draftId, templateId, isNewContract]);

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
    setSaved(false);
  };
  const handleUndo = () => { if (historyStep > 0) setHistoryStep((s) => s - 1); };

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

  const [saved, setSaved] = useState(false);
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
  const handleSaveOld = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };
  const handleCanvasClick = useCallback((e) => {
    if (e.target.closest(".fmt-toolbar")) return;
    setSelectedElement(null);
    setSelectedField(null);
  }, []);

  // ── 🆕 UPDATED PROGRESS CALCULATION ──
  const filledPages = isNewContract
    ? userPhotosCount + userTextsCount
    : pages.filter((p) => {
        const d = pageData[p.id];
        return d.photos?.some(Boolean) || d.heading || d.title || d.body || d.dedication;
      }).length;
  const progressDenominator = isNewContract ? (TemplateRenderer.PAGE_COUNT || 10) * 2 : pages.length;
  const progress = Math.min(100, Math.round((filledPages / progressDenominator) * 100));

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

  const NavBar = () => (
    <nav className="nav">
      <div className="nav-inner">
        <div className="nav-logo" onClick={() => navigate("/")}>
          Mém<em>oire Create</em>
        </div>
        <div className="nav-steps">
          {["Template", "Personalise", "Order", "Pay"].map((s, i) => (
            <span key={s} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {i > 0 && <div className="nav-divider" />}
              <div className={`nav-step ${i === 1 ? "active" : i < 1 ? "done" : ""}`}>
                <div className="nav-step-dot">{i < 1 ? "✓" : i + 1}</div>
                <span>{s}</span>
              </div>
            </span>
          ))}
        </div>
      </div>
    </nav>
  );

  const TopBar = () => (
    <div className="top-bar">
      <div className="top-bar-left">
        <button
          onClick={() => navigate("/templates")}
          style={{ background: "none", border: "none", padding: "0 16px 0 0", cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#948a79", display: "flex", alignItems: "center", gap: 6, borderRight: "1px solid #ddd4c6" }}
        >
          ← Back
        </button>
        <span className="top-bar-template" style={{ marginLeft: 16 }}>{designName}</span>
        <span className="top-bar-pages">{displayPageCount} pages · {TEMPLATE.category}</span>
        <div className="top-bar-progress">
          <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
          <span className="progress-text">{progress}% complete</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end", flex: 1 }}>
        
        {/* BARCODE TOGGLES & COLOR PICKER */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 4, paddingRight: 14, borderRight: '1px solid #ddd4c6', flexWrap: 'wrap' }}>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 500, color: (barcodeFront || barcodeBack) ? "#17140f" : "#948a79", transition: "color 0.3s" }}>
            |||| Barcode:
          </span>
          
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <span style={{ fontSize: 10, color: "#948a79", fontWeight: 600 }}>FRONT</span>
            <button 
              onClick={() => setBarcodeFront(!barcodeFront)}
              style={{ width: 32, height: 18, borderRadius: 9, background: barcodeFront ? "#c9a96e" : "#d6cfc7", border: "none", position: "relative", cursor: "pointer", transition: "background 0.3s ease", flexShrink: 0 }}
            >
              <div style={{ width: 14, height: 14, borderRadius: "50%", background: "white", position: "absolute", top: 2, left: barcodeFront ? 16 : 2, transition: "left 0.3s ease", boxShadow: "0 2px 4px rgba(0,0,0,0.15)" }} />
            </button>
          </div>

          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <span style={{ fontSize: 10, color: "#948a79", fontWeight: 600 }}>BACK</span>
            <button 
              onClick={() => setBarcodeBack(!barcodeBack)}
              style={{ width: 32, height: 18, borderRadius: 9, background: barcodeBack ? "#c9a96e" : "#d6cfc7", border: "none", position: "relative", cursor: "pointer", transition: "background 0.3s ease", flexShrink: 0 }}
            >
              <div style={{ width: 14, height: 14, borderRadius: "50%", background: "white", position: "absolute", top: 2, left: barcodeBack ? 16 : 2, transition: "left 0.3s ease", boxShadow: "0 2px 4px rgba(0,0,0,0.15)" }} />
            </button>
          </div>
          
          {(barcodeFront || barcodeBack || showWatermarkGlobal) && (
            <div style={{ display: "flex", background: "#ece6d9", borderRadius: 4, padding: 2, marginLeft: 4, border: "1px solid #ddd4c6" }}>
              <button 
                onClick={() => setBarcodeColor("black")}
                style={{ border: "none", background: barcodeColor === "black" ? "white" : "transparent", color: "#17140f", fontSize: 10, padding: "4px 8px", borderRadius: 2, cursor: "pointer", fontWeight: 600, boxShadow: barcodeColor === "black" ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}
              >Black</button>
              <button 
                onClick={() => setBarcodeColor("white")}
                style={{ border: "none", background: barcodeColor === "white" ? "#17140f" : "transparent", color: barcodeColor === "white" ? "white" : "#17140f", fontSize: 10, padding: "4px 8px", borderRadius: 2, cursor: "pointer", fontWeight: 600, boxShadow: barcodeColor === "white" ? "0 1px 3px rgba(0,0,0,0.3)" : "none" }}
              >White</button>
            </div>
          )}
        </div>

        {/* NFC TOGGLE */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 4, paddingRight: 14, borderRight: '1px solid #ddd4c6' }}>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 500, color: nfc ? "#17140f" : "#948a79", transition: "color 0.3s" }}>
            📱 NFC Page
          </span>
          <button 
            onClick={() => (canUseMaker ? setScanOpen(true) : setNfc(!nfc))}
            style={{ 
              width: 38, height: 22, borderRadius: 11, 
              background: nfc ? "#c9a96e" : "#d6cfc7", 
              border: "none", position: "relative", cursor: "pointer", transition: "background 0.3s ease", flexShrink: 0
            }}
          >
            <div style={{ 
              width: 18, height: 18, borderRadius: "50%", background: "white", 
              position: "absolute", top: 2, left: nfc ? 18 : 2, 
              transition: "left 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
              boxShadow: "0 2px 4px rgba(0,0,0,0.15)"
            }} />
          </button>
        </div>

        {!isNewContract && (
          <button onClick={handleUndo} disabled={historyStep === 0} title="Undo"
            style={{ background: "transparent", border: "1px solid #ddd4c6", borderRadius: 2, padding: "8px 12px", cursor: historyStep === 0 ? "not-allowed" : "pointer", opacity: historyStep === 0 ? 0.4 : 1 }}>
            ↩
          </button>
        )}
        {isNewContract && (
          <button className="btn-preview" onClick={() => setReveal("preview")}>
            👁 Preview magazine
          </button>
        )}
        {isNewContract && (
          <button className="btn-preview btn-friends" onClick={() => setShowFriends(true)}>
            Make it together
            {friends.newCount > 0 && <span className="friends-count" aria-label={`${friends.newCount} new from friends`}>{friends.newCount}</span>}
          </button>
        )}
        {isNewContract && (
          <button className="btn-preview" onClick={handleStartOver} style={{ borderColor: "#c0392b", color: "#c0392b" }}>
            ↺ Start over
          </button>
        )}
        {isNewContract ? (
          <span className="autosave-status" style={{ marginRight: 8 }}>
            {autosaveStatus === "saving" && "Saving…"}
            {autosaveStatus === "saved" && "✓ Autosaved"}
            {autosaveStatus === "error" && "⚠ Couldn't save"}
            {autosaveStatus === "idle" && "Autosaved"}
          </span>
        ) : (
          <button className="btn-preview" onClick={handleSaveOld}>{saved ? "✓ Saved" : "Save progress"}</button>
        )}

        <button 
          onClick={handleSaveAndExit} 
          style={{ padding: "9px 18px", borderRadius: 3, border: "1px solid #17140f", background: "transparent", color: "#17140f", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500, cursor: "pointer" }}
        >
          Save as Draft
        </button>
        <button 
          onClick={handleCheckoutClick} 
          disabled={moderating} 
          style={{ padding: "9px 18px", borderRadius: 3, border: "none", background: "#17140f", color: "white", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500, cursor: moderating ? "not-allowed" : "pointer", opacity: moderating ? 0.7 : 1 }}
        >
          {moderating ? `Checking... ${modProgress}%` : "Checkout →"}
        </button>

      </div>
    </div>
  );

  const BottomOpacitySlider = ({ value, onChange, visible }) => {
    if (!visible) return null;
    return (
      <div style={{ 
        position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", 
        background: "white", padding: "12px 24px", borderRadius: 30, 
        boxShadow: "0 8px 32px rgba(0,0,0,0.15)", display: "flex", alignItems: "center", gap: 16, zIndex: 1000, border: "1px solid #ddd4c6" 
      }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "#17140f", whiteSpace: "nowrap" }}>Background Visibility</span>
        <input 
          type="range" min={0} max={1} step={0.01} value={value} 
          onChange={(e) => onChange(parseFloat(e.target.value))} 
          style={{ width: 140, accentColor: "#b6874a", cursor: "pointer" }} 
        />
        <span style={{ fontSize: 12, width: 36, color: "#948a79", textAlign: "right" }}>{Math.round(value * 100)}%</span>
      </div>
    );
  };

  const PageControlBar = ({ page, total, onChange }) => {
    const showDots = total <= 24;
    return (
      <div className="page-control-bar">
        <button className="page-control-btn" disabled={page <= 0} onClick={() => onChange(Math.max(0, page - 1))} aria-label="Previous page">‹</button>
        <div className="page-control-mid">
          <span className="page-control-label">Page {page + 1} of {total}</span>
          {showDots && (
            <div className="page-dots">
              {Array.from({ length: total }).map((_, i) => (
                <div key={i} className={`page-dot ${i === page ? "active" : ""}`} onClick={() => onChange(i)} title={`Go to page ${i + 1}`} />
              ))}
            </div>
          )}
        </div>
        <button className="page-control-btn" disabled={page >= total - 1} onClick={() => onChange(Math.min(total - 1, page + 1))} aria-label="Next page">›</button>
      </div>
    );
  };

  if (isNewContract) {
    return (
      <>
        {!draftLoaded && <BookLoaderOverlay text="Loading your magazine" />}
        
        {moderating && <BookLoaderOverlay text={`Checking photos... ${modProgress}%`} size={80} />}

        <div style={{ background: "#f4f1ea", minHeight: "100vh" }}>
          <style>{css}</style>
          <NavBar />
          <TopBar />

          {moderationError && (
            <div style={{ background: "#fbeaea", border: "1px solid #e0b4b4", padding: "14px 20px" }}>
              <div style={{ color: "#8a2c2c", fontSize: 13, textAlign: "center", marginBottom: flaggedPhotos.length ? 12 : 0 }}>
                {moderationError}
              </div>
              {flaggedPhotos.length > 0 && (
                <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
                  {flaggedPhotos.map((f) => (
                    <div key={f.slotKey} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, background: "white", border: "1px solid #e0b4b4", borderRadius: 4, padding: 10, width: 120 }}>
                      {f.url ? (
                        <img src={f.url} alt="flagged" style={{ width: 90, height: 90, objectFit: "cover", borderRadius: 3 }} />
                      ) : (
                        <div style={{ width: 90, height: 90, background: "#f2ede7", borderRadius: 3 }} />
                      )}
                      <span style={{ fontSize: 11, color: "#8a2c2c", textAlign: "center", textTransform: "capitalize" }}>{f.reason}</span>
                      <button
                        onClick={() => handlePhotoSlotClick(f.slotKey)}
                        style={{ fontSize: 11, padding: "5px 10px", background: "#17140f", color: "white", border: "none", borderRadius: 3, cursor: "pointer" }}
                      >
                        Replace photo
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {canUseMaker && draftLoaded && userPhotosCount === 0 && (
            <div className="mm-invite">
              Give us your photos and we will design the whole magazine for you.
              <button type="button" onClick={() => setMakerOpen(true)}>Make my magazine</button>
            </div>
          )}

          <div className="editor-body" onClick={handleCanvasClick}>
            <div className="editor-stage-wrap">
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
            </div>
            
            <BottomOpacitySlider value={bgOpacity} onChange={setBgOpacity} visible={newPage === displayPageCount - 2 && nfc} />

            <PageControlBar page={newPage} total={displayPageCount} onChange={setNewPage} />

            <div className="tray-bar">
              {canUseMaker && (
                <button className="tray-add-btn" onClick={() => setMakerOpen(true)} style={{ border: "1px solid #b6874a", background: "#b6874a", color: "#17140f", fontWeight: 600 }}>
                  Make my magazine
                </button>
              )}
              <button className="tray-add-btn" onClick={handleAddToTray} disabled={addingToTrayCount > 0}>
                {addingToTrayCount > 0 ? (
                  <>
                    <BookLoader showText={false} size={18} />
                    Adding {addingToTrayCount} photo{addingToTrayCount === 1 ? "" : "s"}…
                  </>
                ) : (
                  "+ Add photos to tray"
                )}
              </button>
              <button className="tray-add-btn" onClick={() => setShowFriends(true)}>
                Ask friends for photos
              </button>
              {photoTray.length > 0 && (
                <button
                  className="tray-add-btn"
                  onClick={handleRandomAssign}
                  style={{ border: "1px solid #17140f", color: "#17140f" }}
                >
                  🎲 Randomly assign
                </button>
              )}
              {photoTray.length === 0 && addingToTrayCount === 0 ? (
                <span className="tray-empty-hint">Select multiple photos here — then tap any slot to place one, without re-opening your gallery each time.</span>
              ) : (
                <div className="tray-strip">
                  {photoTray.map((item) => (
                    <div key={item.id} className="tray-thumb">
                      <img src={item.dataUrl} alt={item.name} />
                      <button className="tray-thumb-remove" onClick={() => handleRemoveFromTray(item.id)}>✕</button>
                    </div>
                  ))}
                  {Array.from({ length: addingToTrayCount }).map((_, i) => (
                    <div key={`loading-${i}`} className="tray-thumb-loading">
                      <BookLoader showText={false} size={28} />
                    </div>
                  ))}
                </div>
              )}
              {photoTray.length > 0 && <button className="tray-clear" onClick={() => setPhotoTray([])}>Clear tray</button>}
            </div>
          </div>
        </div>

        {canUseMaker && draftLoaded && (
          <MagazineMaker
            friendPhotos={friendPhotos}
            open={makerOpen} onClose={() => setMakerOpen(false)}
            templateId={templateId} Template={TemplateRenderer} category={TEMPLATE.category} templateName={designName}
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
            title={designName} pageCount={displayPageCount} stageWidth={stageWidth} stageHeight={stageHeight}
            renderPage={renderFinishedPage} onClose={() => setReveal(null)}
            primaryLabel={reveal === "checkout" ? "Love it, continue to payment" : "Looks good, go to checkout"}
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

        {(placing || placed) && (
          <div className="place-bar" role="status">
            {placing ? (
              <>
                <span>Tap the text you want to replace with {placing.name}'s message.</span>
                <button onClick={() => setPlacing(null)}>Cancel</button>
              </>
            ) : (
              <>
                <span>{placed.from}'s message is on the page.</span>
                <button onClick={handleUndoPlaced}>Undo</button>
              </>
            )}
          </div>
        )}

        {scanOpen && (
          <ScanDialog initial={readScan(TemplateRenderer, design, nfc, textValues)} draftId={draftId} onSave={handleScanSave} onClose={() => setScanOpen(false)} />
        )}

        {linkEditor && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(23,20,15,0.6)", backdropFilter: "blur(4px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => !linkEditor.uploading && setLinkEditor(null)}>
            <div style={{ background: "white", width: 440, borderRadius: 4, padding: 32, boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 500, color: "#17140f", margin: "0 0 8px 0" }}>Set {linkEditor.title} Target</h3>

              {linkEditor.isNfc ? (
                <>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#948a79", margin: "0 0 20px 0", lineHeight: 1.5 }}>
                    Paste a link, or upload the video/photo directly and we'll connect the NFC tag to it once your magazine is being prepared.
                  </p>

                  <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                    <button
                      disabled={linkEditor.uploading}
                      onClick={() => setLinkEditor((p) => ({ ...p, mode: "link", error: "" }))}
                      style={{ flex: 1, padding: "8px 0", borderRadius: 3, border: linkEditor.mode === "link" ? "1px solid #17140f" : "1px solid #ddd4c6", background: linkEditor.mode === "link" ? "#17140f" : "white", color: linkEditor.mode === "link" ? "white" : "#17140f", fontFamily: "'DM Sans',sans-serif", fontSize: 12.5, cursor: linkEditor.uploading ? "not-allowed" : "pointer" }}
                    >
                      Paste a link
                    </button>
                    <button
                      disabled={linkEditor.uploading}
                      onClick={() => setLinkEditor((p) => ({ ...p, mode: "media", error: "" }))}
                      style={{ flex: 1, padding: "8px 0", borderRadius: 3, border: linkEditor.mode === "media" ? "1px solid #17140f" : "1px solid #ddd4c6", background: linkEditor.mode === "media" ? "#17140f" : "white", color: linkEditor.mode === "media" ? "white" : "#17140f", fontFamily: "'DM Sans',sans-serif", fontSize: 12.5, cursor: linkEditor.uploading ? "not-allowed" : "pointer" }}
                    >
                      Upload video / photo
                    </button>
                  </div>

                  {linkEditor.mode === "link" && (
                    <input
                      autoFocus
                      type="url"
                      placeholder="https://example.com/your-video"
                      value={linkEditor.url}
                      onChange={(e) => setLinkEditor({ ...linkEditor, url: e.target.value })}
                      style={{ width: "100%", padding: "14px 16px", borderRadius: 3, border: "1px solid #ddd4c6", fontFamily: "'DM Sans',sans-serif", fontSize: 14, marginBottom: 12, outline: "none", color: "#17140f" }}
                    />
                  )}

                  {linkEditor.mode === "media" && (
  <div style={{ marginBottom: 12 }}>
    {linkEditor.existingMedia && !linkEditor.uploading && (
      <div style={{ padding: "10px 12px", background: "#f4f1ea", borderRadius: 3, fontSize: 12.5, color: "#948a79", marginBottom: 10 }}>
        {linkEditor.existingMedia.mediaType === "video" ? "🎬" : "🖼️"} A {linkEditor.existingMedia.mediaType} {linkEditor.existingMedia.status === "ready" ? "is connected." : "is uploaded and pending setup."} Uploading a new file will replace it.
      </div>
    )}
    {linkEditor.uploading ? (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "12px 0" }}>
        <BookLoader text={`Uploading ${linkEditor.uploadProgress}%`} size={64} />
      </div>
    ) : (
      <>
        <button
          onClick={() => {
            pickFile({
              accept: "video/mp4,video/quicktime,video/webm,image/jpeg,image/png,image/gif,image/webp,image/heic,image/heif",
              onFiles: (fileList) => handleNfcFileUpload(fileList[0]),
            });
          }}
          style={{ width: "100%", padding: "14px 16px", borderRadius: 3, border: "1px dashed #b6874a", background: "#fdfaf5", color: "#b6874a", fontFamily: "'DM Sans',sans-serif", fontSize: 13, cursor: "pointer" }}
        >
          + Choose a video or photo (max {MAX_NFC_FILE_MB}MB)
        </button>
        <div style={{ fontSize: 11, color: "#948a79", marginTop: 8, textAlign: "center", lineHeight: 1.5 }}>
          Videos: MP4, MOV, or WEBM · Photos: JPG, PNG, GIF, WEBP, or HEIC
        </div>
      </>
    )}
    {linkEditor.error && <div style={{ color: "#c0392b", fontSize: 12, marginTop: 8 }}>{linkEditor.error}</div>}
  </div>
)}
                </>
              ) : (
                <>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#948a79", margin: "0 0 24px 0", lineHeight: 1.5 }}>
                    Enter the destination URL. When your physical magazine is printed, we will program the {linkEditor.title.includes("NFC") ? "NFC tag" : "QR code"} to point directly to this link.
                  </p>
                  
                  <input
                    autoFocus
                    type="url"
                    placeholder="https://example.com/your-video"
                    value={linkEditor.url}
                    onChange={(e) => setLinkEditor({ ...linkEditor, url: e.target.value })}
                    style={{ width: "100%", padding: "14px 16px", borderRadius: 3, border: "1px solid #ddd4c6", fontFamily: "'DM Sans',sans-serif", fontSize: 14, marginBottom: 24, outline: "none", color: "#17140f", boxSizing: "border-box" }}
                  />
                </>
              )}

              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                <button disabled={linkEditor.uploading} onClick={() => setLinkEditor(null)} style={{ padding: "10px 16px", borderRadius: 3, border: "none", background: "transparent", color: "#948a79", fontFamily: "'DM Sans',sans-serif", fontSize: 13, cursor: linkEditor.uploading ? "not-allowed" : "pointer" }}>
                  {linkEditor.mode === "media" ? "Close" : "Cancel"}
                </button>
                {linkEditor.mode !== "media" && (
                  <button
                    onClick={() => {
                      const value = linkEditor.isNfc ? stringifyNfcValue({ type: "link", url: linkEditor.url }) : linkEditor.url;
                      handleTextChange(linkEditor.key, value);
                      setLinkEditor(null);
                    }}
                    style={{ padding: "10px 24px", borderRadius: 3, border: "none", background: "#17140f", color: "white", fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, cursor: "pointer" }}
                  >
                    Save Link
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  const checks = [
    { label: "Cover title added", done: !!pageData[0].title },
    { label: "Cover photo uploaded", done: !!pageData[0].photos?.[0] },
    { label: "Dedication written", done: !!pageData[1]?.dedication },
    { label: "At least 2 sections filled", done: pages.filter((p) => p.type === "content" && (pageData[p.id].heading || pageData[p.id].body)).length >= 2 },
    { label: "QR code URL added", done: !!qrUrl },
  ];

  return (
    <>
      <div style={{ background: "#f4f1ea", minHeight: "100vh" }} onClick={handleCanvasClick}>
        <style>{css}</style>
        <NavBar />
        <TopBar />

        <div style={{ display: "flex", flexDirection: "column", minHeight: "calc(100vh - 108px)" }}>
          <div className="editor-stage-wrap">
            <div style={{ position: "relative", width: A4_W, height: A4_H, background: "white", boxShadow: "0 18px 50px rgba(20,18,15,0.14)" }}>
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

          <PageControlBar page={activePage} total={pages.length} onChange={setActivePage} />

          <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 16px 40px", display: "flex", flexDirection: "column", gap: 24 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 12 }}>Completion checklist</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {checks.map((c, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 18, height: 18, borderRadius: "50%", flexShrink: 0, border: "1.5px solid #ddd4c6", background: c.done ? "#b6874a" : "transparent", borderColor: c.done ? "#b6874a" : "#ddd4c6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: "white" }}>
                      {c.done ? "✓" : ""}
                    </div>
                    <span style={{ fontSize: 12.5, color: c.done ? "#17140f" : "#948a79" }}>{c.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: "#ece6d9", border: "1px solid #ddd4c6", borderRadius: 3, padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><span style={{ fontSize: 12.5, color: "#948a79" }}>Template</span><span style={{ fontSize: 12.5, fontWeight: 500 }}>{TEMPLATE.name}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><span style={{ fontSize: 12.5, color: "#948a79" }}>Pages</span><span style={{ fontSize: 12.5, fontWeight: 500 }}>{PAGE_COUNT} pages</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><span style={{ fontSize: 12.5, color: "#948a79" }}>Magazine</span><span style={{ fontSize: 12.5, fontWeight: 500 }}>R{BASE_PRICE}</span></div>
              {nfc && <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><span style={{ fontSize: 12.5, color: "#948a79" }}>NFC video add-on</span><span style={{ fontSize: 12.5, fontWeight: 600, color: "#c9a96e" }}>Free</span></div>}
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 12, margin: 4, borderTop: "1px solid #ddd4c6" }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>Total</span>
                <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22 }}>R{total}</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button className="btn-save-draft" style={{ flex: 1, padding: 14 }} onClick={handleSaveAndExit}>
                Save as Draft
              </button>
              <button className="btn-checkout" style={{ flex: 1, padding: 14 }} onClick={() => navigate("/checkout", { state: { templateId: TEMPLATE.id, pageCount: PAGE_COUNT, price: total, nfc, barcodeFront, barcodeBack, barcodeColor } })}>
                Continue to checkout →
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}