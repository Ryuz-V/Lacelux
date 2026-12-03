const KNOWN_BRANDS = [
  "Nike", "Jordan", "Adidas", "Puma", "New Balance", "Asics", "Vans", "Converse",
  "On Running", "On", "Reebok", "Under Armour", "Skechers", "Fila", "Diadora",
  "Salomon", "Hoka", "Brooks", "Saucony", "Umbro", "Kappa", "Crocs", "Birkenstock",
  "Onitsuka Tiger", "Timberland", "Dr. Martens", "Champion", "K-Swiss", "Mizuno",
  "Le Coq Sportif", "Superga", "Clarks", "ECCO", "Merrell", "Xero Shoes", "Veja",
  "Allbirds", "Common Projects", "Golden Goose", "Yeezy"
];

const BRAND_KEYWORDS = [
  { brand: "Nike", keywords: ["nike", "jordan", "dunk", "air force", "af1", "air max", "blazer", "pegasus", "react", "zoom", "vapormax", "cortez", "waffle"] },
  { brand: "Adidas", keywords: ["adidas", "yeezy", "samba", "gazelle", "stan smith", "ultraboost", "boost", "primeknit", "nmd", "forum", "campus", "ozweego"] },
  { brand: "Puma", keywords: ["puma", "suede", "rs-x", "rs-x3", "cali", "future rider", "velocity nitro", "speedcat"] },
  { brand: "New Balance", keywords: ["new balance", "nb ", "fuelcell", "fuel cell", "574", "990", "9060", "2002r", "530"] },
  { brand: "Asics", keywords: ["asics", "gel-", "gel ", "kayano", "nimbus", "gt-2000"] },
  { brand: "Vans", keywords: ["vans", "old skool", "sk8-hi", "authentic", "era"] },
  { brand: "Converse", keywords: ["converse", "shai", "chuck taylor", "chuck 70", "run star", "weapon", "one star"] },
  { brand: "On Running", keywords: ["cloud", "on running"] },
  { brand: "Reebok", keywords: ["reebok", "classic leather", "club c", "nano", "instapump", "zig"] },
  { brand: "Under Armour", keywords: ["under armour", "curry"] },
  { brand: "Skechers", keywords: ["skechers"] },
  { brand: "Fila", keywords: ["fila"] },
  { brand: "Diadora", keywords: ["diadora"] },
  { brand: "Salomon", keywords: ["salomon"] },
  { brand: "Hoka", keywords: ["hoka"] },
  { brand: "Brooks", keywords: ["brooks"] },
  { brand: "Saucony", keywords: ["saucony", "shadow", "jazz"] },
  { brand: "Umbro", keywords: ["umbro"] },
  { brand: "Kappa", keywords: ["kappa"] },
  { brand: "Crocs", keywords: ["crocs"] },
  { brand: "Birkenstock", keywords: ["birkenstock"] },
  { brand: "Onitsuka Tiger", keywords: ["onitsuka"] },
  { brand: "Timberland", keywords: ["timberland"] },
  { brand: "Dr. Martens", keywords: ["dr. martens", "dr martens", "doc martens"] },
  { brand: "Champion", keywords: ["champion"] },
  { brand: "K-Swiss", keywords: ["k-swiss"] },
  { brand: "Mizuno", keywords: ["mizuno", "wave"] },
  { brand: "Le Coq Sportif", keywords: ["le coq sportif"] },
  { brand: "Superga", keywords: ["superga"] },
  { brand: "Clarks", keywords: ["clarks"] },
  { brand: "ECCO", keywords: ["ecco"] },
  { brand: "Merrell", keywords: ["merrell"] },
  { brand: "Xero Shoes", keywords: ["xero"] },
  { brand: "Veja", keywords: ["veja"] },
  { brand: "Allbirds", keywords: ["allbirds"] },
  { brand: "Common Projects", keywords: ["common projects"] },
  { brand: "Golden Goose", keywords: ["golden goose"] },
];

export function detectBrand(product) {
  const nameStr = (product?.name || product?.title || "").toLowerCase();
  const rawBrand = (product?.brand || "").trim();

  const matchedKnown = KNOWN_BRANDS.find((b) => b.toLowerCase() === rawBrand.toLowerCase());
  if (matchedKnown) return matchedKnown;

  for (const entry of BRAND_KEYWORDS) {
    if (entry.keywords.some((k) => nameStr.includes(k))) {
      return entry.brand;
    }
  }
  return "Indie";
}

export function detectGender(product) {
  const nameStr = (product?.name || product?.title || "").toLowerCase();
  if (
    nameStr.includes("kids") ||
    nameStr.includes(" gs ") ||
    nameStr.includes(" ps ") ||
    nameStr.includes(" td ") ||
    nameStr.includes("boys") ||
    nameStr.includes("girls") ||
    nameStr.includes("anak")
  ) {
    return "Kids";
  }
  if (
    nameStr.includes("women") ||
    nameStr.includes("wmns") ||
    nameStr.includes("wanita") ||
    nameStr.includes("ladies")
  ) {
    return "Women";
  }
  if (
    nameStr.includes("men") ||
    nameStr.includes("mens") ||
    nameStr.includes("pria") ||
    nameStr.includes("laki")
  ) {
    return "Men";
  }
  return "Unisex";
}

export function parsePrice(val) {
  if (typeof val === "number") return val;
  if (!val) return 0;
  return parseFloat(val.toString().replace(/[^0-9]/g, "")) || 0;
}

export function formatUsdPrice(rawPrice) {
  let numPrice = 0;
  if (typeof rawPrice === "number") {
    numPrice = rawPrice;
  } else if (typeof rawPrice === "string") {
    const num = parseInt(rawPrice.replace(/[^0-9]/g, ""), 10);
    if (!isNaN(num)) numPrice = num;
  }
  if (numPrice > 10000) {
    numPrice = Math.floor(numPrice / 15000);
  }
  return {
    numPrice,
    displayPrice: "$" + numPrice.toFixed(2),
  };
}

export function computeProductPricing(item, index = 0, productId = null) {
  const { numPrice, displayPrice } = formatUsdPrice(item.price || item.harga || 0);
  let originalPrice = item.oldPrice || "";
  let discountText = item.discount || "";

  if (originalPrice) {
    const { numPrice: origNum } = formatUsdPrice(originalPrice);
    if (origNum > 0) {
      originalPrice = "$" + origNum.toFixed(2);
    }
  }

  if (!originalPrice) {
    if (productId) {
      let idCharCodeSum = 0;
      for (let i = 0; i < String(productId).length; i++) {
        idCharCodeSum += String(productId).charCodeAt(i);
      }
      if (idCharCodeSum % 3 === 0) {
        const discountPercent = idCharCodeSum % 4 === 0 ? 50 : 30;
        const originalNum = Math.floor(numPrice / (1 - discountPercent / 100));
        originalPrice = "$" + originalNum.toFixed(2);
        discountText = `${discountPercent}% OFF`;
      }
    } else if (index % 3 === 0) {
      const discountPercent = index % 4 === 0 ? 50 : 30;
      const originalNum = Math.floor(numPrice / (1 - discountPercent / 100));
      originalPrice = "$" + originalNum.toFixed(2);
      discountText = `${discountPercent}% OFF`;
    }
  }

  return { numPrice, displayPrice, originalPrice, discountText };
}

export function formatCurrencyUSD(number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(number) || 0);
}

export function buildKeywordSuggestions(query, matches) {
  const q = query.toLowerCase();
  const stopWords = new Set(["unisex", "shoes", "sneakers", "men's", "women's", "lifestyle", "og", "sepatu", "-"]);
  const suggestions = [];
  const seen = new Set();

  function addSuggestion(text) {
    const clean = text.trim().replace(/\s+/g, " ");
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    suggestions.push(clean);
  }

  matches.forEach((item) => {
    const brand = detectBrand(item).toLowerCase();
    const name = (item.name || item.title || "").toLowerCase();
    const words = name.split(/[\s-]+/).filter((w) => w && !stopWords.has(w));
    const anchorIdx = words.findIndex((w) => w.includes(q));
    if (anchorIdx === -1) return;
    const anchor = words[anchorIdx];
    const nextWord = words[anchorIdx + 1];
    if (brand && brand !== "indie") {
      if (nextWord) addSuggestion(`${brand} ${anchor} ${nextWord}`);
      addSuggestion(`${brand} ${anchor}`);
    }
    addSuggestion(anchor);
    if (nextWord) addSuggestion(`${anchor} ${nextWord}`);
  });

  return suggestions.slice(0, 5);
}

export function matchSearch(product, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  const name = (product?.name || product?.title || "").toLowerCase();
  const brand = detectBrand(product).toLowerCase();
  return name.includes(q) || brand.includes(q);
}

export function matchCategory(product, queryCat) {
  if (!queryCat) return true;
  const q = queryCat.toLowerCase();
  const pGen = detectGender(product).toLowerCase();
  if (q === "pria" || q === "men" || q === "man") return pGen.includes("men") || pGen.includes("pria");
  if (q === "wanita" || q === "women" || q === "woman") return pGen.includes("women") || pGen.includes("wanita");
  if (q === "anak" || q === "kids") return pGen.includes("kids") || pGen.includes("anak");
  if (q === "unisex") return pGen.includes("unisex");
  if (["all-shoes", "eksklusif", "brands", "sale", "coming-soon"].includes(q)) return true;
  return pGen.includes(q);
}

