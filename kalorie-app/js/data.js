// ============================================
//  data.js – Výchozí databáze potravin
//  Hodnoty jsou na 100 g potraviny
// ============================================

const DEFAULT_FOODS = [
  // Maso & ryby
  { id: 1, name: "Kuřecí prsa", category: "maso", kcal: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
  { id: 2, name: "Hovězí mleté (10% tuku)", category: "maso", kcal: 190, protein: 20, carbs: 0, fat: 12, fiber: 0 },
  { id: 3, name: "Losos", category: "maso", kcal: 208, protein: 20, carbs: 0, fat: 13, fiber: 0 },
  { id: 4, name: "Treska", category: "maso", kcal: 82, protein: 18, carbs: 0, fat: 0.7, fiber: 0 },
  { id: 5, name: "Tuňák ve vlastní šťávě", category: "maso", kcal: 116, protein: 26, carbs: 0, fat: 0.9, fiber: 0 },
  { id: 6, name: "Vepřová panenka", category: "maso", kcal: 143, protein: 22, carbs: 0, fat: 5.5, fiber: 0 },
  { id: 7, name: "Kuřecí stehno bez kosti", category: "maso", kcal: 209, protein: 26, carbs: 0, fat: 11, fiber: 0 },
  { id: 8, name: "Krůtí prsa", category: "maso", kcal: 135, protein: 29, carbs: 0, fat: 1.8, fiber: 0 },

  // Mléčné výrobky
  { id: 9, name: "Řecký jogurt 0%", category: "mlecne", kcal: 59, protein: 10, carbs: 3.6, fat: 0.4, fiber: 0 },
  { id: 10, name: "Tvaroh nízkotučný", category: "mlecne", kcal: 72, protein: 12, carbs: 3, fat: 0.6, fiber: 0 },
  { id: 11, name: "Vejce (celé)", category: "mlecne", kcal: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0 },
  { id: 12, name: "Bílý jogurt plnotučný", category: "mlecne", kcal: 61, protein: 3.5, carbs: 4.7, fat: 3.3, fiber: 0 },
  { id: 13, name: "Eidam 30%", category: "mlecne", kcal: 256, protein: 27, carbs: 0.5, fat: 16, fiber: 0 },
  { id: 14, name: "Mozzarella", category: "mlecne", kcal: 280, protein: 22, carbs: 2.2, fat: 21, fiber: 0 },
  { id: 15, name: "Plnotučné mléko", category: "mlecne", kcal: 61, protein: 3.2, carbs: 4.8, fat: 3.3, fiber: 0 },

  // Obiloviny & luštěniny
  { id: 16, name: "Ovesné vločky", category: "obilniny", kcal: 389, protein: 17, carbs: 66, fat: 7, fiber: 10.6 },
  { id: 17, name: "Rýže bílá (syrová)", category: "obilniny", kcal: 365, protein: 7, carbs: 80, fat: 0.7, fiber: 0.4 },
  { id: 18, name: "Těstoviny (syrové)", category: "obilniny", kcal: 371, protein: 13, carbs: 75, fat: 1.5, fiber: 2.5 },
  { id: 19, name: "Chleba celozrnný", category: "obilniny", kcal: 247, protein: 9, carbs: 41, fat: 3.4, fiber: 6 },
  { id: 20, name: "Čočka červená (syrová)", category: "obilniny", kcal: 352, protein: 25, carbs: 60, fat: 1.1, fiber: 11 },
  { id: 21, name: "Cizrna (vařená)", category: "obilniny", kcal: 164, protein: 9, carbs: 27, fat: 2.6, fiber: 7.6 },
  { id: 22, name: "Quinoa (vařená)", category: "obilniny", kcal: 120, protein: 4.4, carbs: 21, fat: 1.9, fiber: 2.8 },
  { id: 23, name: "Toastový chléb", category: "obilniny", kcal: 265, protein: 8, carbs: 49, fat: 3.2, fiber: 2.4 },

  // Zelenina
  { id: 24, name: "Brokolice", category: "zelenina", kcal: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6 },
  { id: 25, name: "Špenát", category: "zelenina", kcal: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2 },
  { id: 26, name: "Rajče", category: "zelenina", kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2 },
  { id: 27, name: "Okurka", category: "zelenina", kcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1, fiber: 0.5 },
  { id: 28, name: "Paprika červená", category: "zelenina", kcal: 31, protein: 1, carbs: 6, fat: 0.3, fiber: 2.1 },
  { id: 29, name: "Mrkev", category: "zelenina", kcal: 41, protein: 0.9, carbs: 10, fat: 0.2, fiber: 2.8 },
  { id: 30, name: "Cuketa", category: "zelenina", kcal: 17, protein: 1.2, carbs: 3.1, fat: 0.3, fiber: 1 },
  { id: 31, name: "Batáty", category: "zelenina", kcal: 86, protein: 1.6, carbs: 20, fat: 0.1, fiber: 3 },
  { id: 32, name: "Zelený hrášek", category: "zelenina", kcal: 81, protein: 5.4, carbs: 14, fat: 0.4, fiber: 5.7 },

  // Ovoce
  { id: 33, name: "Banán", category: "ovoce", kcal: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6 },
  { id: 34, name: "Jablko", category: "ovoce", kcal: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4 },
  { id: 35, name: "Jahody", category: "ovoce", kcal: 32, protein: 0.7, carbs: 7.7, fat: 0.3, fiber: 2 },
  { id: 36, name: "Borůvky", category: "ovoce", kcal: 57, protein: 0.7, carbs: 14, fat: 0.3, fiber: 2.4 },
  { id: 37, name: "Pomeranč", category: "ovoce", kcal: 47, protein: 0.9, carbs: 12, fat: 0.1, fiber: 2.4 },
  { id: 38, name: "Mango", category: "ovoce", kcal: 60, protein: 0.8, carbs: 15, fat: 0.4, fiber: 1.6 },

  // Tuky & oleje
  { id: 39, name: "Olivový olej", category: "tuky", kcal: 884, protein: 0, carbs: 0, fat: 100, fiber: 0 },
  { id: 40, name: "Avokádo", category: "tuky", kcal: 160, protein: 2, carbs: 9, fat: 15, fiber: 7 },
  { id: 41, name: "Mandlové máslo", category: "tuky", kcal: 614, protein: 21, carbs: 20, fat: 56, fiber: 10 },
  { id: 42, name: "Arašídové máslo", category: "tuky", kcal: 588, protein: 25, carbs: 20, fat: 50, fiber: 6 },
  { id: 43, name: "Vlašské ořechy", category: "tuky", kcal: 654, protein: 15, carbs: 14, fat: 65, fiber: 6.7 },
  { id: 44, name: "Mandle", category: "tuky", kcal: 579, protein: 21, carbs: 22, fat: 50, fiber: 12.5 },

  // Nápoje
  { id: 45, name: "Protein shake (prášek)", category: "napoje", kcal: 380, protein: 75, carbs: 10, fat: 5, fiber: 2 },
  { id: 46, name: "Plnotučné mléko (250ml)", category: "napoje", kcal: 152, protein: 8, carbs: 12, fat: 8.2, fiber: 0 },
];

// Načti potraviny z localStorage nebo použij výchozí
function loadFoods() {
  const saved = localStorage.getItem('kp_foods');
  if (saved) {
    return JSON.parse(saved);
  }
  localStorage.setItem('kp_foods', JSON.stringify(DEFAULT_FOODS));
  return [...DEFAULT_FOODS];
}

// Ulož potraviny do localStorage
function saveFoods(foods) {
  localStorage.setItem('kp_foods', JSON.stringify(foods));
}

// Načti deník z localStorage
function loadDiary() {
  const saved = localStorage.getItem('kp_diary');
  return saved ? JSON.parse(saved) : {};
}

// Ulož deník do localStorage
function saveDiary(diary) {
  localStorage.setItem('kp_diary', JSON.stringify(diary));
}

// Načti profil z localStorage
function loadProfile() {
  const saved = localStorage.getItem('kp_profile');
  return saved ? JSON.parse(saved) : {
    name: '',
    age: '',
    height: '',
    weight: '',
    goal: 'udrzovat',
    kcalGoal: 2000,
    proteinGoal: 150,
    carbsGoal: 250,
    fatGoal: 70,
  };
}

// Ulož profil
function saveProfile(profile) {
  localStorage.setItem('kp_profile', JSON.stringify(profile));
}

// Vrátí dnešní datum jako string klíč
function todayKey() {
  return new Date().toISOString().split('T')[0];
}

// Vygeneruje unikátní ID
function generateId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}
