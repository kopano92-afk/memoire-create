// True only for `npm run practice` (set in practice/vite.config.mjs). The live
// site never has it, so sign-in there stays exactly as it is.
export const isPractice = import.meta.env.VITE_PRACTICE === "true";
