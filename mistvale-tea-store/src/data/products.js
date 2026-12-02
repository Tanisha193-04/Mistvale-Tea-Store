// Product names and prices aligned with MongoDB Atlas collections
export const photos = {
  hero: "https://images.unsplash.com/photo-1644146274160-0c55a091a614?auto=format&fit=crop&w=1600&q=85",
  tea1: "https://images.unsplash.com/photo-1580606768809-ae4c046eb7e9?auto=format&fit=crop&w=900&q=85",
  tea2: "https://images.unsplash.com/photo-1644146309111-772b058dd3db?auto=format&fit=crop&w=900&q=85",
  tea3: "https://images.unsplash.com/photo-1487099174927-da3cd6408862?auto=format&fit=crop&w=900&q=85",
};

export const products = [
  { id: "6ae218e268a0db46c2466b27", _id: "6ae218e268a0db46c2466b27", name: "Assam Breakfast", category: "Black", image: photos.tea1, description: "A bold, comforting cup for slow mornings.", price: 399, soldOut: false, stock: 25 },
  { id: "6ae218e268a0db46c2466b28", _id: "6ae218e268a0db46c2466b28", name: "Darjeeling", category: "Black", image: photos.tea2, description: "A delicate tea inspired by the Himalayan hills.", price: 499, soldOut: false, stock: 20 },
  { id: "6ae218e268a0db46c2466b29", _id: "6ae218e268a0db46c2466b29", name: "Kashmiri Kahwa", category: "Green", image: photos.tea3, description: "A fragrant green tea for an unhurried ritual.", price: 449, soldOut: false, stock: 18 },
  { id: "6ae218e268a0db46c2466b2a", _id: "6ae218e268a0db46c2466b2a", name: "Masala Chai", category: "Black", image: photos.tea1, description: "A warming everyday chai blend.", price: 349, soldOut: false, stock: 30 },
  { id: "6ae218e268a0db46c2466b2b", _id: "6ae218e268a0db46c2466b2b", name: "Nilgiri", category: "Black", image: photos.tea2, description: "A bright, smooth tea for any time of day.", price: 399, soldOut: false, stock: 22 },
  { id: "6ae218e268a0db46c2466b2c", _id: "6ae218e268a0db46c2466b2c", name: "Chamomile & Tulsi", category: "Herbal", image: photos.tea3, description: "A gentle herbal blend for evening moments.", price: 429, soldOut: false, stock: 15 },
  { id: "6ae218e268a0db46c2466b2d", _id: "6ae218e268a0db46c2466b2d", name: "Hibiscus Rose", category: "Herbal", image: photos.tea1, description: "Floral notes in a vivid caffeine-free infusion.", price: 429, soldOut: false, stock: 12 },
  { id: "6ae218e268a0db46c2466b2e", _id: "6ae218e268a0db46c2466b2e", name: "Tea Lover’s Sampler", category: "All teas", image: photos.tea2, description: "A small discovery set for curious tea drinkers.", price: 699, soldOut: false, stock: 10 },
];
