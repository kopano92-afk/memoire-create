
import Voguenoirtemplate from "./VogueNoirTemplate";
import Goldenhourtemplate from "./GoldenHourTemplate";
import CapGloryTemplate from "./CapGloryTemplate";
import DefaultTemplate from "./DefaultTemplate";
import IvoryEditorialTemplate from "./IvoryEditorialTemplate";
import FashionEditorialTemplate from "./FashionEditorialTemplate";
import BusinessEditorialTemplate from "./BusinessEditorialTemplate";
import BloomCollageTemplate from "./BloomCollageTemplate";
import MinimalistFashionTemplate from "./MinimalistFashionTemplate";
import StillLifeTemplate from "./StillLifeTemplate";
import FoodMagazineTemplate from "./FoodMagazineTemplate";
import DishDineTemplate from "./DishDineTemplate";
import DynamicTemplate from "./DynamicTemplate";
import WeddingTemplate from "./WeddingTemplate";
import ApertureTemplate from "./ApertureTemplate";
import WanderlustTemplate  from "./WanderlustTemplate";
import PinkConfettiTemplate from "./PinkConfettiTemplate";
import ExhibitTemplate from "./ExhibitTemplate";
import StudioGridTemplate from "./StudioGridTemplate";
import CinematicFramesTemplate from "./CinematicFramesTemplate";
import LucidFramesTemplate from "./LucidFramesTemplate";
import EnchantedTemplate from "./EnchantedTemplate";
import TheFarewellIssueTemplate from "./TheFarewellIssueTemplate";
import TheGalaTemplate from "./TheGalaTemplate";
import WelcomeBabyTemplate from "./WelcomeBabyTemplate";
import StorybookLayersTemplate from "./StorybookLayersTemplate";
import MidnightCelestialTemplate from "./MidnightCelestialTemplate";
import BirthdayMinimalistTemplate from "./BirthdayMinimalistTemplate";
import TheMDArchives from "./TheMDArchivesTemplate";
import TheSendOffTemplate from "./TheSendOffTemplate";
import TheHorizonTemplate from "./TheHorizonTemplate";
import TheGradTemplate from "./TheGradTemplate";
import GradSznTemplate from "./GradSznTemplate";
import VarsityDaysTemplate from "./VarsityDaysTemplate";
import UsUnfilteredTemplate from "./UsUnfilteredTemplate";
import TheMuseTemplate from "./TheMuseTemplate";
import TheLoveLetterTemplate from "./TheLoveLetterTemplate";

import TheStoryOfUsTemplate from "./TheStoryOfUsTemplate";
import TheVowTemplate from "./TheVowTemplate";
import TheVeilTemplate from "./TheVeilTemplate";
import TheHeirloomTemplate from "./TheHeirloomTemplate";
import TheEtherealTemplate from "./TheEtherealTemplate";
import TheLittleWondersTemplate from "./TheLittleWondersTemplate";
import TheMoonAndStarsTemplate from "./TheMoonAndStarsTemplate";
import TheConfettiClubTemplate from "./TheConfettiClubTemplate";
import TheVelvetListTemplate from "./TheVelvetListTemplate";
import TheFlashbackTemplate from "./TheFlashbackTemplate";
import TheEpicureanTemplate from "./TheEpicureanTemplate";
import TheZestTemplate from "./TheZestTemplate";
import TheChefsTableTemplate from "./TheChefsTableTemplate";
import CommencementTemplate from "./CommencementTemplate"; 


// Add a new entry here whenever a template gets its own custom layout.
// Anything not listed falls back to DefaultTemplate automatically.
export const TEMPLATE_COMPONENTS = {
  
  17: Voguenoirtemplate,    // Vogue Noir
  18: Goldenhourtemplate,   // Golden Hour
  19: IvoryEditorialTemplate, //
  20: FashionEditorialTemplate,
  21: BusinessEditorialTemplate,
  22: BloomCollageTemplate,
  23: MinimalistFashionTemplate,
  24: StillLifeTemplate,
  25: FoodMagazineTemplate,
  26: DishDineTemplate,
  27: WeddingTemplate, 
  1: CapGloryTemplate,      // Cap & Glory
  28: ApertureTemplate,
  29: WanderlustTemplate,
  30: PinkConfettiTemplate,
  31: ExhibitTemplate,
  32: StudioGridTemplate,
  33: CinematicFramesTemplate,
  34: LucidFramesTemplate, 
  35: EnchantedTemplate,
  36: TheFarewellIssueTemplate,
  37: TheGalaTemplate,
  38: WelcomeBabyTemplate,
  39: StorybookLayersTemplate,
  40: MidnightCelestialTemplate,
  41: BirthdayMinimalistTemplate,
  42: TheMDArchives,
  43: TheSendOffTemplate,
  44: TheHorizonTemplate,
  45: TheGradTemplate,
  46: GradSznTemplate,
  47: VarsityDaysTemplate,
  48: UsUnfilteredTemplate,
  49: TheMuseTemplate,
  50: TheLoveLetterTemplate,
 
  51: TheStoryOfUsTemplate,
  52: TheVowTemplate,
  53: TheVeilTemplate,
  54: TheHeirloomTemplate,
  55: TheEtherealTemplate,
  56: TheLittleWondersTemplate,
  57: TheMoonAndStarsTemplate,
  58: TheConfettiClubTemplate,
  59: TheVelvetListTemplate,
  60: TheFlashbackTemplate,
  61: TheEpicureanTemplate,
  62: TheZestTemplate,
  63: TheChefsTableTemplate,
  64: CommencementTemplate,
  
};

export function getTemplateComponent(templateId) {
  // If the ID is a string, it's a Firestore document ID. Route to the dynamic engine.
  if (typeof templateId === "string") {
    return DynamicTemplate;
  }
  // Otherwise, use the hardcoded map, falling back to DefaultTemplate
  return TEMPLATE_COMPONENTS[templateId] || DefaultTemplate;
}

// ── Contract detection ──────────────────────────────────────────────
// Two prop contracts exist right now:
//
// OLD contract (DefaultTemplate, and presumably Fauget/Fashion since they
// predate the redesign): currentPage, activePage, d, ts, sf, sts,
// handlePhoto, removePhoto, TEMPLATE, pageData, etc. Personalisation.jsx
// owns one shared `pages` array and renders ONE page at a time.
//
// NEW contract (Vogue Noir, Golden Hour, Cap & Glory, and future isolated
// templates): photos: {[slotKey]: url}, textValues: {[fieldKey]: string},
// onPhotoSlotClick(slotKey), onTextChange(fieldKey, value), editable,
// initialPage / onPageChange. The template owns ALL of its own pages,
// state, and page-nav UI internally — Personalisation.jsx just hands it
// the full photo/text maps for the whole magazine up front.
//

export const NEW_CONTRACT_TEMPLATE_IDS = new Set([17, 18, 19, 20, 21, 22, 23, 24, 25,
   26, 27, 28, 29, 30,31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 
   41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55,
    56, 57, 58, 59, 60, 61, 62, 63, 64,
1]);

export function usesNewContract(templateId) {
  // All dynamic Firestore templates use the new contract by default
  if (typeof templateId === "string") return true; 
  return NEW_CONTRACT_TEMPLATE_IDS.has(templateId);
}