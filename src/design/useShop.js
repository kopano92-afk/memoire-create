import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchAllTemplates } from "../data/templates";
import { DEFAULT_DELIVERY_OPTIONS, DEFAULT_PAGE_OPTIONS, fetchPricing } from "../data/pricing";
import { fetchAllAvailability, isPageAvailable } from "../data/availability";
import { chooseTemplate } from "../magazine/brief";
import { db } from "../firebase/config";
import { getIssue, setIssue } from "./issue";
import { priceFor } from "./DesignSheet";

async function track(template) {
  try {
    const { doc, setDoc, increment } = await import("firebase/firestore");
    await setDoc(doc(db, "template_analytics", String(template.id)), {
      id: template.id, name: template.name, opens: increment(1), lastInteractedAt: new Date(),
    }, { merge: true });
  } catch (err) {
    console.error("Failed to track interaction:", err);
  }
}

// Live designs, prices and stock, and the ways into the editor.
export default function useShop() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [pricing, setPricing] = useState({ pageOptions: DEFAULT_PAGE_OPTIONS, deliveryOptions: DEFAULT_DELIVERY_OPTIONS, discounts: {} });
  const [availability, setAvailability] = useState({});

  useEffect(() => {
    let on = true;
    fetchAllTemplates().then((t) => on && setTemplates(t));
    fetchPricing().then((p) => on && setPricing({ ...p, discounts: p.discounts || {} }));
    fetchAllAvailability().then((a) => on && setAvailability(a));
    return () => { on = false; };
  }, []);

  // A studio design is in stock when the design its cover comes from is, and has 12 pages.
  const stock = useMemo(() => ({
    ...availability,
    ...Object.fromEntries(templates.filter((t) => t.baseId).map((t) => [t.id, { ...availability[t.baseId], 24: { available: false, reason: "Coming soon" } }])),
  }), [availability, templates]);
  const shop = useMemo(() => ({ ...pricing, availability: stock }), [pricing, stock]);

  const use = useCallback(({ template, pages, price, guided, mood = "", likes }) => {
    track(template);
    if (template.category) setIssue({ category: template.category });
    navigate("/personalise", {
      state: {
        templateId: template.baseId || template.id, presetId: template.baseId ? template.id : null, pageCount: pages, price,
        ...(guided ? { brief: { names: getIssue().name, ...(mood && { mood }), ...(likes?.length > 1 && { likes }) } } : {}),
      },
    });
  }, [navigate]);

  // Picks a design that suits the occasion and mood, then opens the maker.
  const surprise = useCallback(({ category, mood = "bold" }) => {
    const pages = shop.pageOptions.find((p) => p.pages === 12)?.pages || shop.pageOptions[0]?.pages || 12;
    const template = chooseTemplate(templates.filter((t) => isPageAvailable(availability, t.id, pages)), category, mood);
    if (template) use({ template, pages, price: priceFor(template, pages, shop).price, guided: true, mood });
  }, [templates, availability, shop, use]);

  // Mixes the designs a visitor liked. The first one they liked gives the cover.
  const mix = useCallback((liked, mood) => {
    const [template] = liked;
    const pages = shop.pageOptions.find((p) => p.pages === 12 && isPageAvailable(availability, template.id, 12))?.pages || shop.pageOptions[0]?.pages || 12;
    use({ template, pages, price: priceFor(template, pages, shop).price, guided: true, mood, likes: liked.map((t) => t.id) });
  }, [availability, shop, use]);

  return { templates, shop, use, surprise, mix, track };
}
