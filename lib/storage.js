export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function setToken(token) {
  if (typeof window === "undefined") return;
  localStorage.setItem("token", token);
}

export function removeToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
}

export function getWishlistStorageKey() {
  if (typeof window === "undefined") return "wishlist";
  const token = localStorage.getItem("token");
  if (!token) return "wishlist";
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    if (payload && payload.userId) return "wishlist_" + payload.userId;
    if (payload && payload.email) return "wishlist_" + payload.email;
  } catch (e) {}
  return "wishlist";
}

export function getWishlist() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(getWishlistStorageKey())) || [];
  } catch {
    return [];
  }
}

export function saveWishlist(list) {
  if (typeof window === "undefined") return;
  localStorage.setItem(getWishlistStorageKey(), JSON.stringify(list));
  window.dispatchEvent(new Event("wishlist-updated"));
}

export function toggleWishlistItem(item) {
  const token = getToken();
  if (!token) {
    return { requiresLogin: true, isWishlisted: false, wishlist: [] };
  }
  const list = getWishlist();
  const idx = list.findIndex((w) => String(w.id) === String(item.id));
  let isWishlisted = false;
  if (idx > -1) {
    list.splice(idx, 1);
    isWishlisted = false;
  } else {
    list.push({
      id: String(item.id),
      name: item.name || "Unnamed",
      price: item.price || "$0.00",
      image: item.image || "https://placehold.co/300x300",
      brand: item.brand,
      category: item.category,
      color: item.color,
    });
    isWishlisted = true;
  }
  saveWishlist(list);
  return { requiresLogin: false, isWishlisted, wishlist: list };
}

export function getCart() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  if (typeof window === "undefined") return;
  localStorage.setItem("cart", JSON.stringify(cart));
}

export function clearCart() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("cart");
}

export function getOrders() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("orders")) || [];
  } catch {
    return [];
  }
}

export function saveOrders(orders) {
  if (typeof window === "undefined") return;
  localStorage.setItem("orders", JSON.stringify(orders));
}

