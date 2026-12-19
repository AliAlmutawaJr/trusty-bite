/* =========================================================
   Trusty Bites — menu data (from restaurants PDF)
   Edit freely: add restaurants, dishes, or swap image URLs.
   Missing macros are simply left out (null).
   ========================================================= */

const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&q=70`;

const RESTAURANTS = [
  { id: "elevation", name: "Elevation Burger", emoji: "🍔", color: "#FF5A36" },
  { id: "pick",      name: "Pick",             emoji: "🥗", color: "#2BB673" },
  { id: "ananas",    name: "Ananas",           emoji: "🍍", color: "#FFB800" },
  { id: "joe",       name: "Joe & the Juice",  emoji: "🧃", color: "#FF4FA3" },
  { id: "subway",    name: "Subway",           emoji: "🥪", color: "#1F9D55" },
  { id: "basic",     name: "Basic",            emoji: "🍽️", color: "#6B5BFF" },
];

// p = protein, c = carbs, f = fat (grams), kcal = calories
// tip = note from the original PDF (Arabic)
// pick = flagged as a strong choice in the PDF notes
const DISHES = [
  // Elevation Burger
  { id: "eb-chicken-bowl", r: "elevation", name: "Protein Chicken Bowl", p: 60, c: 16.5, f: 5, kcal: null,
    tip: "خيار ممتاز في حال بدك بروتين عالي و سعرات أقل", pick: true, img: U("photo-1546069901-ba9599a7e63c") },
  { id: "eb-beef-bowl", r: "elevation", name: "Protein Beef Bowl", p: 50, c: 6.4, f: 17.6, kcal: null,
    img: U("photo-1512621776951-a57141f2eefd") },
  { id: "eb-green-salad", r: "elevation", name: "Green Herb Salad", p: 3.5, c: 23, f: 20, kcal: null,
    tip: "خضار و أعشاب، لكن الأفضل إضافة مصدر بروتين", img: U("photo-1540420773420-3366772f4999") },
  { id: "eb-hamburger", r: "elevation", name: "Hamburger", p: 26.1, c: 32.9, f: 23.1, kcal: null,
    tip: "خيار جيد لتخفيف السعرات", img: U("photo-1568901346375-23c9450c58cd") },
  { id: "eb-grilled-chicken", r: "elevation", name: "The Original Grilled Chicken", p: 41.2, c: 38.6, f: 17, kcal: null,
    tip: "خيار ممتاز للبروتين مع الانتباه للصوصات و الخبز. تعديلات: صوص على جنب، بدون إضافات مقلية، خلّي البطاطا خارج الوجبة أو خذ كمية صغيرة",
    pick: true, img: U("photo-1606755962773-d324e0a13086") },

  // Pick
  { id: "pk-lemon-chicken", r: "pick", name: "Lemon Chicken Protein", p: 45, c: null, f: 12, kcal: 302,
    pick: true, img: U("photo-1598515214211-89d3c73ae83b") },
  { id: "pk-katsu", r: "pick", name: "Chicken Katsu Curry", p: 41, c: 50, f: 13, kcal: 475,
    img: U("photo-1604908176997-125f25cc6f3d") },
  { id: "pk-caesar", r: "pick", name: "Crisp Caesar Salad", p: 40, c: 15, f: 18, kcal: 396,
    img: U("photo-1550304943-4f24f54ddde9") },
  { id: "pk-quinoa", r: "pick", name: "Greek Quinoa Salad", p: 8, c: 23, f: 12, kcal: 233,
    img: U("photo-1505576399279-565b52d4ac71") },
  { id: "pk-beef-shawarma", r: "pick", name: "Beef Shawarma Wrap", p: 28, c: null, f: null, kcal: 384,
    img: U("photo-1529006557810-274b9b2fc783") },
  { id: "pk-fajita", r: "pick", name: "Chicken Fajita Wrap", p: 23, c: null, f: null, kcal: 269,
    img: U("photo-1626700051175-6818013e1d4f") },

  // Ananas
  { id: "an-grilled-chicken", r: "ananas", name: "Grilled Chicken", p: 40, c: 5, f: 11, kcal: 279,
    tip: "ممتاز إذا بدك وجبة قليلة السعرات و عالية البروتين، بس مصدر قليل بالكارب", pick: true,
    img: U("photo-1532550907401-a500c9a57435") },
  { id: "an-corn-beef", r: "ananas", name: "Baby Corn Beef", p: 40, c: 65, f: 15, kcal: 555,
    img: U("photo-1603133872878-684f208fb84b") },
  { id: "an-caesar", r: "ananas", name: "Chicken Caesar Salad", p: 33, c: 16, f: 22, kcal: 394,
    img: U("photo-1512852939750-1305098529bf") },
  { id: "an-light-shawarma", r: "ananas", name: "Light Shawarma Wrap", p: 26, c: 28, f: 10, kcal: 306,
    img: U("photo-1561651823-34feb02250e4") },
  { id: "an-chicken-mash", r: "ananas", name: "Chicken & Mash", p: 43, c: 44, f: 24, kcal: 564,
    img: U("photo-1604503468506-a8da13d82791") },

  // Joe & the Juice
  { id: "jj-dijon", r: "joe", name: "Dijon Club", p: 25, c: 43, f: 13, kcal: 396,
    img: U("photo-1528735602780-2552fd46c7af") },
  { id: "jj-steak", r: "joe", name: "The Steak", p: 43, c: 47, f: 35, kcal: 686,
    img: U("photo-1553909489-cd47e0907980") },
  { id: "jj-spicy-caesar", r: "joe", name: "Spicy Caesar", p: 51, c: 45, f: 33, kcal: 684,
    img: U("photo-1509722747041-616f39b57569") },
  { id: "jj-protein-chips", r: "joe", name: "Protein Chips", p: 5.9, c: 11, f: 2.5, kcal: 95,
    img: U("photo-1566478989037-eec170784d0b") },
  { id: "jj-spicy-tuna", r: "joe", name: "Spicy Tuna", p: 20, c: 44, f: 29, kcal: 525,
    img: U("photo-1539252554453-80ab65ce3586") },

  // Subway
  { id: "sw-smoked-turkey", r: "subway", name: "Smoked Turkey", p: null, c: null, f: null, kcal: 320,
    img: U("photo-1530469912745-a215c6b256ea") },
  { id: "sw-club", r: "subway", name: "Subway Club", p: null, c: null, f: null, kcal: 328,
    img: U("photo-1509722747041-616f39b57569") },
  { id: "sw-veggie", r: "subway", name: "Veggie Delight", p: null, c: null, f: null, kcal: 228,
    img: U("photo-1540914124281-342587941389") },
  { id: "sw-turkey-pro", r: "subway", name: "Turkey & Oven Roasted Sub Pro", p: 35, c: null, f: 8.8, kcal: 402,
    img: U("photo-1554433607-66b5efe9d304") },
  { id: "sw-steak-beef", r: "subway", name: "Steak & Roast Beef", p: 41, c: null, f: 9.8, kcal: 422,
    img: U("photo-1481070414801-51fd732d7184") },

  // Basic
  { id: "bs-salmon-salad", r: "basic", name: "Salmon Salad", p: 32.7, c: 48.1, f: 22.5, kcal: 525,
    img: U("photo-1467003909585-2f8a72700288") },
  { id: "bs-lettuce-wrap", r: "basic", name: "Steak Lettuce Wrap", p: 24.5, c: 3, f: 20.4, kcal: null,
    img: U("photo-1600891964092-4316c288032e") },
  { id: "bs-biryani", r: "basic", name: "Chicken Biryani", p: 17.2, c: 38.2, f: 9.6, kcal: 312,
    img: U("photo-1563379091339-03b21ab4a4f8") },
  { id: "bs-avocado-salad", r: "basic", name: "Chicken Avocado Salad", p: null, c: null, f: null, kcal: null,
    img: U("photo-1511690743698-d9d85f2fbf38") },
  { id: "bs-chicken-wrap", r: "basic", name: "Chicken Wrap", p: null, c: null, f: null, kcal: null,
    img: U("photo-1600850056064-a8b380df8395") },
];

/* Optional: preload real reviews here so they show for every visitor.
   Format: { dish: "eb-hamburger", name: "Sara", stars: 5, text: "…", date: "2026-12-01" }
   Reviews people submit on the site are saved in their own browser (localStorage). */
const SEED_BITES = [];
