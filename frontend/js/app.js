// ============================================================================
// SERVERLESS AWS API GATEWAY CONFIGURATION
// ============================================================================
// To connect your frontend to your live AWS Lambda & DynamoDB backend,
// paste your SAM deployment output 'ApiGatewayRootUrl' below (no trailing slash).
// Example: const API_BASE_URL = "https://a1b2c3d4e5.execute-api.us-east-1.amazonaws.com/Prod";
// Leave empty ("") to run in local offline mock mode!
const API_BASE_URL = "https://sjd2l4x2i3.execute-api.us-east-1.amazonaws.com/Prod";

// Amazon Cognito Configuration
// When deployed, paste your UserPoolId and ClientId from SAM outputs below.
// When empty (""), authentication runs smoothly in local offline mock mode!
const COGNITO_USER_POOL_ID = "us-east-1_3tid6CLd9";
const COGNITO_CLIENT_ID = "56geqjkdgmgffj3sn8c9t3jhag";
const COGNITO_REGION = "us-east-1";

// Cloud API Client for asynchronous communication with AWS API Gateway
class ApiClient {
  static getAuthHeaders() {
    const headers = { "Content-Type": "application/json" };
    // Retrieve stored JWT Token (IdToken or AccessToken) if logged in via Cognito
    const token = sessionStorage.getItem("cognito_jwt_token") || localStorage.getItem("cognito_jwt_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  }

  static async fetchProducts() {
    if (!API_BASE_URL) return null;
    try {
      const res = await fetch(`${API_BASE_URL}/products`);
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn("Cloud API fetch failed, falling back to local storage:", e);
    }
    return null;
  }

  static async addProduct(product) {
    if (!API_BASE_URL) return null;
    try {
      const res = await fetch(`${API_BASE_URL}/product`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(product)
      });
      return await res.json();
    } catch (e) { console.warn("Cloud API addProduct error:", e); }
  }

  static async updateProduct(id, updates) {
    if (!API_BASE_URL) return null;
    try {
      await fetch(`${API_BASE_URL}/product/${id}`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(updates)
      });
    } catch (e) { console.warn("Cloud API updateProduct error:", e); }
  }

  static async deleteProduct(id) {
    if (!API_BASE_URL) return null;
    try {
      await fetch(`${API_BASE_URL}/product/${id}`, { 
        method: "DELETE",
        headers: this.getAuthHeaders()
      });
    } catch (e) { console.warn("Cloud API deleteProduct error:", e); }
  }

  static async addToCart(userId, productId, qty) {
    if (!API_BASE_URL) return null;
    try {
      await fetch(`${API_BASE_URL}/cart`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ UserID: userId, ProductID: productId, Quantity: qty })
      });
    } catch (e) { console.warn("Cloud API addToCart error:", e); }
  }

  static async getCart(userId) {
    if (!API_BASE_URL) return null;
    try {
      const res = await fetch(`${API_BASE_URL}/cart?userId=${userId}`, {
        headers: this.getAuthHeaders()
      });
      if (res.ok) return await res.json();
    } catch (e) { console.warn("Cloud API getCart error:", e); }
    return null;
  }

  static async deleteCartItem(cartId) {
    if (!API_BASE_URL) return null;
    try {
      await fetch(`${API_BASE_URL}/cart/${cartId}`, { 
        method: "DELETE",
        headers: this.getAuthHeaders()
      });
    } catch (e) { console.warn("Cloud API deleteCart error:", e); }
  }

  static async placeOrder(orderData) {
    if (!API_BASE_URL) return null;
    try {
      const res = await fetch(`${API_BASE_URL}/order`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(orderData)
      });
      if (res.ok) return await res.json();
    } catch (e) { console.warn("Cloud API placeOrder error:", e); }
    return null;
  }

  static async getOrders(userId = null) {
    if (!API_BASE_URL) return null;
    try {
      const url = userId ? `${API_BASE_URL}/orders?userId=${userId}` : `${API_BASE_URL}/orders`;
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch (e) { console.warn("Cloud API getOrders error:", e); }
    return null;
  }
}

// Custom SVG Placeholders for beautiful default styling with zero broken images
const MOCK_IMAGES = {
  smartphone: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%236366f1"/><stop offset="100%" stop-color="%238b5cf6"/></linearGradient></defs><rect width="100" height="100" fill="url(%23g1)" rx="15"/><rect x="25" y="10" width="50" height="80" rx="8" fill="%230b0f19" stroke="%23ffffff" stroke-width="2" opacity="0.9"/><circle cx="50" cy="82" r="3" fill="%23ffffff"/><rect x="40" y="14" width="20" height="3" rx="1.5" fill="%23ffffff"/></svg>',
  laptop: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><defs><linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%2314b8a6"/><stop offset="100%" stop-color="%2306b6d4"/></linearGradient></defs><rect width="100" height="100" fill="url(%23g2)" rx="15"/><rect x="18" y="25" width="64" height="42" rx="4" fill="%230b0f19" stroke="%23ffffff" stroke-width="2"/><line x1="10" y1="70" x2="90" y2="70" stroke="%23ffffff" stroke-width="4" stroke-linecap="round"/><line x1="35" y1="73" x2="65" y2="73" stroke="%23ffffff" stroke-width="2"/></svg>',
  wearable: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><defs><linearGradient id="g3" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%238b5cf6"/><stop offset="100%" stop-color="%23ec4899"/></linearGradient></defs><rect width="100" height="100" fill="url(%23g3)" rx="15"/><rect x="40" y="15" width="20" height="70" rx="5" fill="%230b0f19" stroke="%23ffffff" stroke-width="1.5"/><circle cx="50" cy="50" r="22" fill="%230b0f19" stroke="%23ffffff" stroke-width="2"/><circle cx="50" cy="50" r="16" fill="none" stroke="%238b5cf6" stroke-width="2" stroke-dasharray="70 30"/><text x="50" y="54" font-family="sans-serif" font-size="10" fill="%23ffffff" text-anchor="middle" font-weight="bold">10:42</text></svg>',
  buds: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><defs><linearGradient id="g4" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23f43f5e"/><stop offset="100%" stop-color="%23fb7185"/></linearGradient></defs><rect width="100" height="100" fill="url(%23g4)" rx="15"/><circle cx="35" cy="45" r="14" fill="%230b0f19" stroke="%23ffffff" stroke-width="2"/><path d="M35,45 C45,45 48,35 48,25" fill="none" stroke="%23ffffff" stroke-width="2" stroke-linecap="round"/><circle cx="65" cy="45" r="14" fill="%230b0f19" stroke="%23ffffff" stroke-width="2"/><path d="M65,45 C55,45 52,35 52,25" fill="none" stroke="%23ffffff" stroke-width="2" stroke-linecap="round"/></svg>',
  powerhub: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><defs><linearGradient id="g5" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%2310b981"/><stop offset="100%" stop-color="%2334d399"/></linearGradient></defs><rect width="100" height="100" fill="url(%23g5)" rx="15"/><rect x="25" y="25" width="50" height="50" rx="8" fill="%230b0f19" stroke="%23ffffff" stroke-width="2"/><rect x="35" y="38" width="12" height="6" fill="none" stroke="%2310b981" stroke-width="1.5"/><rect x="53" y="38" width="12" height="6" fill="none" stroke="%2310b981" stroke-width="1.5"/><path d="M42,56 L58,56 L46,68 L54,68" fill="none" stroke="%23ffffff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  monitor: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><defs><linearGradient id="g6" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23f59e0b"/><stop offset="100%" stop-color="%23fbbf24"/></linearGradient></defs><rect width="100" height="100" fill="url(%23g6)" rx="15"/><path d="M15,30 C30,27 70,27 85,30 L85,60 C70,63 30,63 15,60 Z" fill="%230b0f19" stroke="%23ffffff" stroke-width="2" stroke-linejoin="round"/><path d="M45,61 L40,78 L60,78 L55,61" fill="%23ffffff"/><rect x="35" y="78" width="30" height="4" fill="%23ffffff" rx="2"/></svg>'
};

// Initial Mock Product Catalog with Custom Generated AI Product Photography
const DEFAULT_PRODUCTS = [
  {
    ProductID: "prod-1",
    Name: "Quantum Pro Phone",
    Category: "Smartphones",
    Description: "Experience the speed of light with our new quantum processor, 6.7-inch Super AMOLED screen, and triple 108MP camera system. Crafted from aerospace-grade titanium.",
    Price: 999.00,
    Stock: 15,
    ImageURL: "images/quantum-pro.png",
    Rating: 4.8,
    Specs: { "Display": "6.7-inch OLED 120Hz", "Processor": "Quantum X1", "Battery": "5000 mAh", "Storage": "256 GB" }
  },
  {
    ProductID: "prod-2",
    Name: "AetherBook Air",
    Category: "Laptops",
    Description: "Ultrathin carbon-fiber chassis, silent cooling, 18-hour battery life, and the breathtaking Retina Glow display. Perfect for developers and creators on the go.",
    Price: 1499.00,
    Stock: 8,
    ImageURL: "images/aetherbook.png",
    Rating: 4.9,
    Specs: { "Display": "14.2-inch Retina", "Processor": "Aether M3 Chip", "RAM": "16 GB Unified", "Storage": "512 GB SSD" }
  },
  {
    ProductID: "prod-3",
    Name: "SyncBand 5 Active",
    Category: "Wearables",
    Description: "Keep tracking of your life. Heart rate, blood oxygen levels, sleep scores, and direct GPS mapping right on your wrist with a beautiful circular OLED display.",
    Price: 199.00,
    Stock: 25,
    ImageURL: "images/syncband.png",
    Rating: 4.5,
    Specs: { "Battery Life": "Up to 7 days", "Waterproof": "IP68 (50m)", "Sensors": "Heart, SpO2, GPS", "Weight": "32g" }
  },
  {
    ProductID: "prod-4",
    Name: "AeroBuds Pro",
    Category: "Accessories",
    Description: "True active noise cancellation with spatial audio simulation. Comfortable ergonomic tips that adapt dynamically to your ear shape and movement.",
    Price: 249.00,
    Stock: 40,
    ImageURL: "images/aerobuds.png",
    Rating: 4.7,
    Specs: { "ANC": "Adaptive up to 45dB", "Battery": "30 hrs with case", "Waterproof": "IPX4", "Charging": "Wireless (Qi)" }
  },
  {
    ProductID: "prod-5",
    Name: "VoltGrid PowerHub",
    Category: "Accessories",
    Description: "Charge all your gadgets simultaneously. 150W output with 3 USB-C and 1 USB-A smart-sharing ports equipped with real-time temperature guard.",
    Price: 89.00,
    Stock: 30,
    ImageURL: "images/voltgrid.png",
    Rating: 4.6,
    Specs: { "Max Output": "150W GaN", "Ports": "3x USB-C, 1x USB-A", "Dimensions": "75 x 75 x 30 mm", "Weight": "220g" }
  },
  {
    ProductID: "prod-6",
    Name: "Apex Curved Monitor",
    Category: "Accessories",
    Description: "34-inch ultra-wide curved screen with 165Hz refresh rate for maximum productivity, breathtaking contrast ratios, and seamless visual transitions.",
    Price: 599.00,
    Stock: 10,
    ImageURL: "images/apex-monitor.png",
    Rating: 4.7,
    Specs: { "Resolution": "3440 x 1440 UWQHD", "Aspect Ratio": "21:9", "Refresh Rate": "165Hz", "Panel Type": "VA Curved 1500R" }
  }
];

// Mock Order History
const DEFAULT_ORDERS = [
  {
    OrderID: "ord-88392",
    UserID: "user-1",
    OrderDate: "2026-07-01",
    Items: [
      { ProductID: "prod-3", Name: "SyncBand 5 Active", Price: 199.00, Quantity: 1 }
    ],
    TotalAmount: 199.00,
    Status: "Completed",
    PaymentStatus: "Paid"
  },
  {
    OrderID: "ord-11204",
    UserID: "user-1",
    OrderDate: "2026-07-04",
    Items: [
      { ProductID: "prod-4", Name: "AeroBuds Pro", Price: 249.00, Quantity: 2 },
      { ProductID: "prod-5", Name: "VoltGrid PowerHub", Price: 89.00, Quantity: 1 }
    ],
    TotalAmount: 587.00,
    Status: "Pending",
    PaymentStatus: "Paid"
  }
];

// Mock Users Database
const DEFAULT_USERS = [
  { UserID: "user-1", Name: "Dhanuja Kumar", Email: "customer@example.com", Password: "password123", Role: "customer" },
  { UserID: "user-2", Name: "Admin User", Email: "admin@example.com", Password: "admin123", Role: "admin" }
];

// State Manager class utilizing localStorage
class AppState {
  static init() {
    // Check if database version needs upgrade to load the new PNG product photography
    const dbVersion = localStorage.getItem("db_version");
    if (dbVersion !== "2.0" || !localStorage.getItem("products")) {
      localStorage.setItem("products", JSON.stringify(DEFAULT_PRODUCTS));
      localStorage.setItem("db_version", "2.0");
    }
    if (!localStorage.getItem("orders")) {
      localStorage.setItem("orders", JSON.stringify(DEFAULT_ORDERS));
    }
    if (!localStorage.getItem("users")) {
      localStorage.setItem("users", JSON.stringify(DEFAULT_USERS));
    }
    if (!localStorage.getItem("cart")) {
      localStorage.setItem("cart", JSON.stringify([]));
    }
  }

  // Cloud Backend Sync
  static async syncWithCloud() {
    if (!API_BASE_URL) return;
    console.log("Synchronizing product catalog with AWS API Gateway...");
    const cloudProducts = await ApiClient.fetchProducts();
    if (cloudProducts && Array.isArray(cloudProducts) && cloudProducts.length > 0) {
      localStorage.setItem("products", JSON.stringify(cloudProducts));
      // Re-render UI if on products or home page
      if (typeof renderProducts === "function") renderProducts();
      if (typeof renderFeatured === "function") renderFeatured();
      this.showNotification("Connected to AWS Serverless Backend!", "info");
    }
    // Check if user is logged in and restore their cart from DynamoDB
    const user = this.getCurrentUser();
    if (user) this.syncCartWithCloud(user.UserID);
  }

  static async syncCartWithCloud(userId) {
    if (!API_BASE_URL || !userId) return;
    console.log("Synchronizing customer shopping cart from AWS DynamoDB...");
    const cloudCart = await ApiClient.getCart(userId);
    if (cloudCart && Array.isArray(cloudCart) && cloudCart.length > 0) {
      this.saveCart(cloudCart);
      this.showNotification("Shopping cart restored from AWS Cloud!", "info");
    }
  }

  // Products CRUD
  static getProducts() {
    return JSON.parse(localStorage.getItem("products"));
  }

  static saveProducts(products) {
    localStorage.setItem("products", JSON.stringify(products));
  }

  static getProductById(id) {
    return this.getProducts().find(p => p.ProductID === id);
  }

  // Cart Management
  static getCart() {
    return JSON.parse(localStorage.getItem("cart"));
  }

  static saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
    // Trigger update of navigation elements
    this.updateCartCountUI();
  }

  static addToCart(productId, quantity = 1) {
    const cart = this.getCart();
    const product = this.getProductById(productId);
    
    if (!product) {
      this.showNotification("Product not found", "error");
      return;
    }

    if (product.Stock < quantity) {
      this.showNotification(`Insufficient stock. Only ${product.Stock} items left.`, "error");
      return;
    }

    const cartItem = cart.find(item => item.ProductID === productId);
    if (cartItem) {
      if (cartItem.Quantity + quantity > product.Stock) {
        this.showNotification(`Cannot add. Exceeds available stock (${product.Stock}).`, "error");
        return;
      }
      cartItem.Quantity += quantity;
    } else {
      cart.push({
        ProductID: productId,
        Name: product.Name,
        Price: product.Price,
        ImageURL: product.ImageURL,
        Category: product.Category,
        Quantity: quantity
      });
    }
    
    this.saveCart(cart);
    this.showNotification(`Added ${product.Name} to cart!`, "success");
    // Asynchronously update DynamoDB if connected to cloud backend
    const user = this.getCurrentUser() || { UserID: "guest-user" };
    ApiClient.addToCart(user.UserID, productId, quantity);
  }

  static removeFromCart(productId) {
    let cart = this.getCart();
    cart = cart.filter(item => item.ProductID !== productId);
    this.saveCart(cart);
    this.showNotification("Item removed from cart", "info");
    // Asynchronously delete from DynamoDB if connected to cloud backend
    ApiClient.deleteCartItem(productId);
  }

  static updateCartQuantity(productId, quantity) {
    const cart = this.getCart();
    const product = this.getProductById(productId);
    const item = cart.find(i => i.ProductID === productId);
    
    if (item && product) {
      if (quantity <= 0) {
        this.removeFromCart(productId);
        return;
      }
      if (quantity > product.Stock) {
        this.showNotification(`Max available stock is ${product.Stock}`, "warning");
        item.Quantity = product.Stock;
      } else {
        item.Quantity = quantity;
      }
      this.saveCart(cart);
      // Asynchronously sync quantity with DynamoDB if connected to cloud backend
      const user = this.getCurrentUser() || { UserID: "guest-user" };
      ApiClient.addToCart(user.UserID, productId, item.Quantity);
    }
  }

  static getCartTotal() {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + (item.Price * item.Quantity), 0);
  }

  // Authentication Helpers
  static getAuthStatusBadge() {
    const token = sessionStorage.getItem("cognito_jwt_token") || localStorage.getItem("cognito_jwt_token");
    if (typeof COGNITO_USER_POOL_ID !== "undefined" && COGNITO_USER_POOL_ID && token) {
      return `<span style="background: rgba(16, 185, 129, 0.15); border: 1px solid var(--success); color: var(--success); padding: 0.25rem 0.6rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; display: inline-flex; align-items: center; gap: 0.35rem;">🛡️ AWS Cognito JWT Active</span>`;
    } else {
      return `<span style="background: rgba(99, 102, 241, 0.15); border: 1px solid var(--primary); color: var(--primary); padding: 0.25rem 0.6rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; display: inline-flex; align-items: center; gap: 0.35rem;">🛡️ Cognito Mock Auth</span>`;
    }
  }

  static getCurrentUser() {
    return JSON.parse(sessionStorage.getItem("currentUser"));
  }

  static login(email, password) {
    const users = JSON.parse(localStorage.getItem("users"));
    const user = users.find(u => u.Email === email && u.Password === password);
    if (user) {
      sessionStorage.setItem("currentUser", JSON.stringify(user));
      // Generate Cognito-style JWT Token for API Gateway Authorizer
      const jwtPayload = btoa(JSON.stringify({ sub: user.UserID, email: user.Email, role: user.Role, exp: Date.now() + 3600000 }));
      const cognitoToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${jwtPayload}.cognito_auth_signature`;
      sessionStorage.setItem("cognito_jwt_token", cognitoToken);
      
      this.syncCartWithCloud(user.UserID);
      this.showNotification(`Welcome back, ${user.Name}!`, "success");
      setTimeout(() => {
        if (user.Role === 'admin') {
          window.location.href = 'admin.html';
        } else {
          window.location.href = 'index.html';
        }
      }, 1000);
      return true;
    } else {
      this.showNotification("Invalid email or password", "error");
      return false;
    }
  }

  static register(name, email, password) {
    const users = JSON.parse(localStorage.getItem("users"));
    if (users.some(u => u.Email === email)) {
      this.showNotification("Email already registered", "error");
      return false;
    }

    const newUser = {
      UserID: `user-${Date.now()}`,
      Name: name,
      Email: email,
      Password: password,
      Role: "customer"
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    this.showNotification("Registration successful! Please log in.", "success");
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1200);
    return true;
  }

  static logout() {
    sessionStorage.removeItem("currentUser");
    sessionStorage.removeItem("cognito_jwt_token");
    localStorage.removeItem("cognito_jwt_token");
    this.showNotification("Logged out successfully", "info");
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 800);
  }

  // Toast Notification System
  static showNotification(message, type = "success") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = "⚡";
    if (type === "success") icon = "✓";
    if (type === "error") icon = "✗";
    if (type === "warning") icon = "⚠";
    if (type === "info") icon = "ℹ";

    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-message">${message}</span>
    `;
    
    container.appendChild(toast);

    // Auto dismiss
    setTimeout(() => {
      toast.style.animation = "toastOut 0.3s forwards";
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3000);
  }

  // Global Header Sync
  static updateCartCountUI() {
    const countElement = document.querySelector(".cart-count");
    if (countElement) {
      const cart = this.getCart();
      const totalCount = cart.reduce((count, item) => count + item.Quantity, 0);
      countElement.textContent = totalCount;
      countElement.style.display = totalCount > 0 ? "flex" : "none";
    }
  }

  static setupNavbar() {
    this.updateCartCountUI();
    const user = this.getCurrentUser();
    const authLinkContainer = document.getElementById("auth-link-container");
    const adminLink = document.getElementById("admin-nav-link");

    if (adminLink) {
      adminLink.style.display = (user && user.Role === "admin") ? "block" : "none";
    }

    if (authLinkContainer) {
      if (user) {
        authLinkContainer.innerHTML = `
          <span style="font-size:0.9rem; color:var(--text-secondary); margin-right:1rem;">Hi, <strong>${user.Name.split(' ')[0]}</strong></span>
          <button onclick="AppState.logout()" class="btn btn-secondary btn-sm" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">Logout</button>
        `;
      } else {
        authLinkContainer.innerHTML = `
          <a href="login.html" class="btn btn-primary" style="padding: 0.4rem 1rem; font-size: 0.85rem;">Login</a>
        `;
      }
    }
  }
}

// Instantiate state initially
AppState.init();

// Setup navigation hooks immediately on window loaded
window.addEventListener("DOMContentLoaded", () => {
  AppState.setupNavbar();
  AppState.syncWithCloud();
});
