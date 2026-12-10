export const site = {
  name: "Félins & Croquettes",
  whatsapp: "https://wa.me/21653028017",
  phone: "+216 53 028 017",
  instagram: "https://www.instagram.com/felinsetcroquettes/",
  instagramHandle: "@felinsetcroquettes",
  // Opens a Google Maps search for the shop. Replace with the place link once the address is final.
  directions:
    "https://www.google.com/maps/search/?api=1&query=F%C3%A9lins%20%26%20Croquettes%20La%20Soukra",
} as const;

/** WhatsApp chat link with a pre-filled message. */
export const whatsappText = (text: string) => `${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const products = [
  { category: "Chat · Croquettes" },
  { category: "Chien · Croquettes" },
  { category: "Chat · Litière" },
  { category: "Chien · Friandises" },
] as const;
