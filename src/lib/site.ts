// Facts about RÜTZ Albufeira. Each value comes from the owner's brief or a public source;
// anything sources disagree on is listed in `toConfirm` and shown as such on the site.
export const SITE = {
  name: "RÜTZ Albufeira",
  address: { street: "R. 5 de Outubro 54", postal: "8200-151", city: "Albufeira", country: "Portugal" },
  geo: { lat: 37.088303, lng: -8.25345 },
  // From the Google Business listing (Dec 2026). Tripadvisor lists +351 963 481 414 — to confirm with the team.
  phone: "+351 937 309 498",
  phoneHref: "tel:+351937309498",
  instagram: "https://www.instagram.com/the_rutz_albufeira/",
  instagramHandle: "@the_rutz_albufeira",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=R%C3%BCtz+Albufeira%2C+R.+5+de+Outubro+54%2C+8200-151+Albufeira",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=R%C3%BCtz+Albufeira%2C+R.+5+de+Outubro+54%2C+8200-151+Albufeira",
  mapEmbed: "https://www.google.com/maps?q=R%C3%BCtz+Albufeira%2C+R.+5+de+Outubro+54%2C+8200-151+Albufeira&z=17&output=embed",
  tripadvisor:
    "https://www.tripadvisor.com/Restaurant_Review-g189112-d26343621-Reviews-Rutz-Albufeira_Faro_District_Algarve.html",
  googleReviews: "https://www.google.com/maps/search/?api=1&query=R%C3%BCtz+Albufeira+reviews",
} as const;

// Ratings read on the platforms in December 2026. Google's live numbers replace these when the Google link is on.
export const PLATFORM_RATINGS = {
  google: { rating: 4.5, count: 413, checked: "2026-12" },
  tripadvisor: { rating: 4.1, count: 35, checked: "2026-12" },
} as const;

export type Review = { platform: "Tripadvisor" | "Google"; author: string; rating: number; text: string; when: string; url: string };

// Real Tripadvisor reviews, quoted as published, each linking to the original.
export const TRIPADVISOR_REVIEWS: Review[] = [
  {
    platform: "Tripadvisor",
    author: "Sophie B",
    rating: 5,
    when: "Sep 2026",
    text: "Lovely little spot with great vibes. Food was fresh and tasty and presented really well!",
    url: "https://www.tripadvisor.com/ShowUserReviews-g189112-d26343621-r1078333381-Rutz-Albufeira_Faro_District_Algarve.html",
  },
  {
    platform: "Tripadvisor",
    author: "Louis N",
    rating: 5,
    when: "Jun 2026",
    text: "Went to this breakfast 3 out of 4 days on our short trip to Albufera!! Had something different everyday and did not disappoint once. Great coffee and matcha too",
    url: "https://www.tripadvisor.com/ShowUserReviews-g189112-d26343621-r1063443605-Rutz-Albufeira_Faro_District_Algarve.html",
  },
  {
    platform: "Tripadvisor",
    author: "Ella Wagner",
    rating: 4,
    when: "Jun 2026",
    text: "A nice cafe! We got the caprese bagel and the açaí bowl. Both tasted pretty good, but our açaí was half melted. At least it looked pretty! There were options for smoothies as well!",
    url: "https://www.tripadvisor.com/ShowUserReviews-g189112-d26343621-r1063486344-Rutz-Albufeira_Faro_District_Algarve.html",
  },
  {
    platform: "Tripadvisor",
    author: "tonimarks1",
    rating: 5,
    when: "Apr 2026",
    text: "Nicest Acai bowl I’ve ever had. Fresh ingredients and friendly staff.",
    url: "https://www.tripadvisor.com/ShowUserReviews-g189112-d26343621-r1057002334-Rutz-Albufeira_Faro_District_Algarve.html",
  },
  {
    platform: "Tripadvisor",
    author: "JDE6650",
    rating: 5,
    when: "Mar 2026",
    text: "My husband & I were looking for a coffee shop here in Albufeira today and we came upon Rutz!! The co-owner and staff were incredibly kind! Their lattes were delish and we wanted to acknowledge them!! Best place in town!!",
    url: "https://www.tripadvisor.com/ShowUserReviews-g189112-d26343621-r1053883505-Rutz-Albufeira_Faro_District_Algarve.html",
  },
  {
    platform: "Tripadvisor",
    author: "hoesnoe b",
    rating: 5,
    when: "Nov 2025",
    text: "Super nice place. Especially the service is very friendly with a lot of humor. We enjoyed our macha latte and the iron man smoothie.",
    url: "https://www.tripadvisor.com/ShowUserReviews-g189112-d26343621-r1038053767-Rutz-Albufeira_Faro_District_Algarve.html",
  },
];

export const CATEGORIES = ["coffee", "bowls", "bagels", "toasts", "smoothies", "drinks"] as const;
export type Category = (typeof CATEGORIES)[number];
