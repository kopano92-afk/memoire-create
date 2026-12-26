// Every piece of text the owner can change from the admin site, with the words
// the website starts with. [key, what it is, text]. *Stars* make words gold.
export const PAGES = [
  {
    id: "home", label: "Homepage", sections: [
      { id: "film", label: "Opening film", fixed: true, words: [
        ["film.eyebrow", "Small line", "Print · Personalise · Cherish"],
        ["film.title", "Heading", "Your memories, printed as a *magazine.*"],
        ["film.text", "Text", "We turn your most meaningful moments into a beautifully designed magazine, delivered anywhere in South Africa."],
        ["film.button", "Button", "Make my magazine"],
        ["film.button2", "Second button", "See the designs"],
      ] },
      { id: "stage", label: "3D magazine", words: [
        ["stage.title", "Heading", "Now put them on the *cover*"],
        ["stage.text", "Text", "Type a name, add a photo, and turn the magazine around with your finger."],
        ["stage.button", "Button", "Make this magazine"],
        ["say.0.title", "Page 1 heading", "Open it"],
        ["say.0.text", "Page 1 text", "Twelve full-colour pages, already designed. You bring the photos and the words."],
        ["say.1.title", "Page 2 heading", "Change anything"],
        ["say.1.text", "Page 2 text", "Every photo, heading and caption is yours to edit, right on your phone."],
        ["say.2.title", "Page 3 heading", "Take your time"],
        ["say.2.text", "Page 3 text", "It saves while you work. Stop tonight, finish on Sunday."],
        ["say.3.title", "Page 4 heading", "See it first"],
        ["say.3.text", "Page 4 text", "Look through the whole magazine before you pay for it."],
        ["say.4.title", "Page 5 heading", "The page that plays"],
        ["say.4.text", "Page 5 text", "One page holds a QR code and a chip. Both open your video."],
      ] },
      { id: "how", label: "How it works", words: [
        ["how.eyebrow", "Small line", "How it works"],
        ["how.title", "Heading", "A pile of photos in, a *magazine* out"],
        ["how.text", "Text", "Drop in every photo from the day. We put the blurry ones and the doubles to one side, choose the best, and lay out every page with headlines that fit. It takes about a minute."],
        ["how.text2", "Second text", "Don’t like a page? Shuffle it. Your photos are sorted on your own phone, not on ours."],
        ["how.button", "Button", "Try it with my photos"],
        ["how.button2", "Second button", "Shuffle this page"],
      ] },
      { id: "together", label: "Make it together", words: [
        ["together.eyebrow", "Small line", "Make it together"],
        ["together.title", "Heading", "Everyone who was there gets a *page*"],
        ["together.text", "Text", "Send one link to the family group. They add photos and messages from their own phones, without an account, and it all lands with you. You choose what goes in."],
        ["together.text2", "Second text", "Make it a surprise: pick the day it should arrive, add a note, and we keep the price out of the parcel."],
        ["together.button", "Button", "Start one together"],
        ["together.tag0", "Note on photo 1", "A cousin added a photo"],
        ["together.tag1", "Note on photo 2", "An auntie added a photo"],
        ["together.quote", "Message", "I’ve never seen your father dance like that. Not once in forty years."],
        ["together.by", "Who wrote it", "Gogo"],
        ["together.tag2", "Note on the message", "Gogo wrote you something"],
        ["together.tag3", "Note on photo 3", "A friend added a photo"],
      ] },
      { id: "tap", label: "Tap to unlock", words: [
        ["tap.eyebrow", "Small line", "NFC add on, free"],
        ["tap.title", "Heading", "Tap to unlock a *living memory*"],
        ["tap.text", "Text", "A chip in your magazine holds a video: the speech, the first dance, a message from Gogo. Touch a phone to it and it starts. No app needed, and it’s free with every order."],
      ] },
      { id: "designs", label: "Designs", words: [
        ["designs.eyebrow", "Small line", "Template gallery"],
        ["designs.title", "Heading", "Find your story’s *cover*"],
        ["designs.text", "Text", "{designs} designs, each with its pages already laid out. Spin the rack and open one. Like two or more, and we mix them into a new design for you."],
      ] },
      { id: "pricing", label: "Pricing", words: [
        ["pricing.eyebrow", "Small line", "Pricing"],
        ["pricing.title", "Heading", "Simple, honest *pricing*"],
        ["pricing.text", "Text", "One price for the magazine, plus delivery. The design and the video chip are included."],
      ] },
      { id: "reviews", label: "Reviews", words: [
        ["reviews.eyebrow", "Small line", "Real stories"],
        ["reviews.title", "Heading", "Loved by our *customers*"],
        ["reviews.button", "Button", "Write a review"],
      ] },
      { id: "faq", label: "Questions", words: [
        ["faq.eyebrow", "Small line", "FAQ"],
        ["faq.title", "Heading", "Before you *order*"],
        ["faq.button", "Link", "All questions and answers"],
      ] },
      { id: "end", label: "Last screen", words: [
        ["end.title", "Heading", "Your *turn*"],
        ["end.button", "Button", "Make this magazine"],
      ] },
    ],
  },
  {
    id: "designs", label: "Designs page", sections: [
      { id: "start", label: "Start", fixed: true, words: [
        ["dp.title", "Heading", "Tell us who it’s *for*"],
        ["dp.text", "Text", "Add your photos, answer a few quick questions, and page through a finished magazine in about a minute."],
        ["dp.button", "Button", "Design it for me"],
      ] },
      { id: "choose", label: "All designs", fixed: true, words: [
        ["dp.choose", "Heading", "Or choose your *template*"],
        ["dp.choosetext", "Text", "Open a design to look through every page. Like two or more and we mix them into a new one."],
      ] },
    ],
  },
  {
    id: "gallery", label: "Gallery page", sections: [
      { id: "gallery", label: "Top of the page", fixed: true, words: [
        ["gallery.title", "Heading", "The *printed* gallery"],
        ["gallery.text", "Text", "Real magazines, printed for real people around South Africa."],
        ["gallery.empty", "Text while there are no photos", "Photos of printed magazines go up here soon. Yours could be the first."],
        ["gallery.button", "Button", "Make a magazine"],
      ] },
    ],
  },
  {
    id: "faq", label: "Questions page", sections: [
      { id: "questions", label: "Questions page", fixed: true, words: [
        ["faqpage.title", "Heading", "Frequently asked *questions*"],
        ["faqpage.more", "Last heading", "Still have a *question?*"],
        ["faqpage.button", "Button", "Email us"],
      ] },
    ],
  },
];

// On every page.
export const EVERYWHERE = [["foot.text", "Line at the bottom of every page", "Print on demand personalised magazines for South Africans who cherish their stories."]];

export const LABELS = Object.fromEntries([...PAGES.flatMap((p) => p.sections.flatMap((s) => s.words)), ...EVERYWHERE].map(([k, label]) => [k, label]));
export const WORDS = Object.fromEntries([...PAGES.flatMap((p) => p.sections.flatMap((s) => s.words)), ...EVERYWHERE].map(([k, , text]) => [k, text]));
