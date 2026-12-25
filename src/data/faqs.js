// {pages} and {prices} are filled in from the live prices.
export const DEFAULT_FAQS = [
  {
    category: "Ordering & Templates",
    items: [
      {
        q: "How do I create my magazine?",
        a: "Add your photos and answer a few quick questions, and we lay out the whole magazine for you. Or pick a design and fill in every page yourself. You see the finished magazine before you pay.",
      },
      {
        q: "Can I use my own photos?",
        a: "Yes, every photo in your magazine is yours. Upload JPG, PNG or HEIC straight from your phone or computer.",
      },
      {
        q: "Can I design my own layout?",
        a: "Every photo and every word is yours to change, and you can shuffle the layout, colours and fonts. We don't accept ready-made PDF designs yet.",
      },
      {
        q: "How many pages can my magazine have?",
        a: "Every magazine is available in {pages}, and each design shows which of them it comes in.",
      },
      {
        q: "Can I preview my magazine before I pay?",
        a: "Yes. Tap Preview while you design to page through the whole magazine, exactly as it will look.",
      },
    ],
  },
  {
    category: "Pricing & Payment",
    items: [
      {
        q: "How much does a magazine cost?",
        a: "Pricing depends on page count: {prices}. Delivery is calculated separately at checkout based on the method you choose.",
      },
      {
        q: "Does the NFC video add-on cost extra?",
        a: "No, the chip that plays your video is included.",
      },
      {
        q: "How do I pay?",
        a: "By card, EFT or bank transfer, handled securely by Paystack.",
      },
      {
        q: "Is there a design fee?",
        a: "No. The price of the magazine covers the design and every change you make to it.",
      },
    ],
  },
  {
    category: "Printing & Delivery",
    items: [
      {
        q: "How long does printing take?",
        a: "Printing takes 1 to 2 business days. Delivery is on top of that and depends on the option you choose.",
      },
      {
        q: "What delivery options are available?",
        a: "Door-to-door (economy or express), Courier Guy locker pickup, or a Pargo pickup point. The price and time for each one is shown before you pay.",
      },
      {
        q: "Can I send a magazine as a gift?",
        a: "Yes. Tick \"This is a gift\" at checkout to choose an arrival date, add a personal note and keep prices out of the parcel. We can send it straight to them, at no extra cost. We aim for your date, but couriers can't guarantee it.",
      },
      {
        q: "Do you deliver outside South Africa?",
        a: "Not yet. We deliver anywhere in South Africa.",
      },
      {
        q: "Can I track my order?",
        a: "Yes. Your order status updates automatically as it moves through production and delivery, visible under My orders. We also email you at each step.",
      },
    ],
  },
  {
    category: "Your Design & Privacy",
    items: [
      {
        q: "Can I download or screenshot my magazine before it's printed?",
        a: "No. While you design, you can see every page on screen, but there is no file to download, so every copy stays exclusive to your printed order.",
      },
      {
        q: "Can I make changes after I've paid?",
        a: "Once an order is placed, your design is locked in and sent to production, so we can't guarantee changes after checkout. If you need to update something urgently, email us as soon as possible at support@memoirecreate.co.za.",
      },
      {
        q: "Is my design saved if I don't finish it?",
        a: "Yes. It saves while you work and waits for you under Drafts for 7 days after your last change.",
      },
      {
        q: "Do I need an account?",
        a: "Yes, a free account lets us save your design, show your order history, and keep you updated on delivery status.",
      },
    ],
  },
];

export function faqs(pageOptions, saved) {
  const pages = pageOptions.map((p) => `${p.pages} pages`).join(" or ");
  const prices = pageOptions.map((p) => `R${p.price} for ${p.pages} pages`).join(", ");
  const fill = (text) => text.replaceAll("{pages}", pages).replaceAll("{prices}", prices);
  return (saved || DEFAULT_FAQS).map((g) => ({ ...g, items: g.items.map((i) => ({ q: fill(i.q), a: fill(i.a) })) }));
}

// The few that show on the homepage: the ones the owner starred, or our own pick.
export function topFaqs(pageOptions, saved) {
  const starred = (saved || []).map((g) => ({ ...g, items: g.items.filter((i) => i.top) })).filter((g) => g.items.length);
  const all = faqs(pageOptions, starred.length ? starred : saved).flatMap((g) => g.items);
  return (starred.length ? all : all.filter((i) => isTop(i.q))).slice(0, 7);
}
export const isTop = (q) => /preview|own photos|as a gift|printing take|made|changes|account|pay\?/.test(q);
