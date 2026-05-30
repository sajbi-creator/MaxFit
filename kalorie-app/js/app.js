// ============================================
//  app.js – Hlavní logika aplikace
// ============================================

let foods = loadFoods();
let diary = loadDiary();
let profile = loadProfile();
let selectedFoodId = null;

// ===== NAVIGACE =====
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const page = item.dataset.page;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    item.classList.add('active');
    document.getElementById(`page-${page}`).classList.add('active');
    if (page === 'databaze') renderFoodGrid();
    if (page === 'profil') loadProfileForm();
  });
});

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('denik-date').textContent = formatDate(new Date());
  renderDiary();
  renderFoodGrid();
  loadProfileForm();
});

// ===== DENÍK =====

function getTodayEntries() {
  return diary[todayKey()] || [];
}

function renderDiary() {
  const entries = getTodayEntries();
  const mealTypes = ['snidane', 'obed', 'vecere', 'svacina'];

  let totalKcal = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0;

  mealTypes.forEach(type => {
    const list = document.getElementById(`list-${type}`);
    const typeEntries = entries.filter(e => e.mealType === type);
    let typeKcal = 0;
    list.innerHTML = '';

    typeEntries.forEach(entry => {
      const food = foods.find(f => f.id === entry.foodId);
      if (!food) return;
      const ratio = entry.amount / 100;
      const kcal = Math.round(food.kcal * ratio);
      const protein = +(food.protein * ratio).toFixed(1);
      const carbs = +(food.carbs * ratio).toFixed(1);
      const fat = +(food.fat * ratio).toFixed(1);
      typeKcal += kcal;
      totalKcal += kcal;
      totalProtein += protein;
      totalCarbs += carbs;
      totalFat += fat;

      const item = document.createElement('div');
      item.className = 'meal-item';
      item.innerHTML = `
        <div>
          <div class="meal-item-name">${food.name}</div>
          <div class="meal-item-amount">${entry.amount} g</div>
        </div>
        <div class="meal-item-right">
          <div>
            <div class="meal-item-kcal">${kcal} kcal</div>
            <div class="meal-item-macros">B: ${protein}g · S: ${carbs}g · T: ${fat}g</div>
          </div>
          <button class="meal-item-delete" data-id="${entry.id}" title="Smazat">✕</button>
        </div>`;
      item.querySelector('.meal-item-delete').addEventListener('click', () => deleteEntry(entry.id));
      list.appendChild(item);
    });

    document.getElementById(`kcal-${type}`).textContent = `${typeKcal} kcal`;
  });

  // Aktualizuj stats
  document.getElementById('stat-kcal').textContent = totalKcal;
  document.getElementById('stat-protein').textContent = `${totalProtein.toFixed(1)} g`;
  document.getElementById('stat-carbs').textContent = `${totalCarbs.toFixed(1)} g`;
  document.getElementById('stat-fat').textContent = `${totalFat.toFixed(1)} g`;

  // Progress bary
  const kcalGoal = profile.kcalGoal || 2000;
  const proteinGoal = profile.proteinGoal || 150;
  const carbsGoal = profile.carbsGoal || 250;
  const fatGoal = profile.fatGoal || 70;

  setBar('bar-kcal', totalKcal, kcalGoal);
  setBar('bar-protein', totalProtein, proteinGoal);
  setBar('bar-carbs', totalCarbs, carbsGoal);
  setBar('bar-fat', totalFat, fatGoal);

  // Sidebar
  document.getElementById('sidebar-kcal').textContent = totalKcal;
  document.getElementById('sidebar-goal').textContent = kcalGoal;
  const pct = Math.min(100, Math.round((totalKcal / kcalGoal) * 100));
  document.getElementById('sidebar-bar').style.width = pct + '%';
}

function setBar(id, value, goal) {
  const pct = Math.min(100, Math.round((value / goal) * 100));
  document.getElementById(id).style.width = pct + '%';
}

function deleteEntry(id) {
  const key = todayKey();
  diary[key] = (diary[key] || []).filter(e => e.id !== id);
  saveDiary(diary);
  renderDiary();
}

// ===== MODAL: PŘIDAT DO DENÍKU =====

document.getElementById('open-add-modal').addEventListener('click', () => {
  document.getElementById('modal-add').style.display = 'flex';
  document.getElementById('add-food-search').value = '';
  document.getElementById('food-dropdown').classList.remove('open');
  document.getElementById('selected-food-info').style.display = 'none';
  selectedFoodId = null;
});

['close-add-modal', 'cancel-add-modal'].forEach(id => {
  document.getElementById(id).addEventListener('click', () => {
    document.getElementById('modal-add').style.display = 'none';
  });
});

document.getElementById('modal-add').addEventListener('click', e => {
  if (e.target === document.getElementById('modal-add')) {
    document.getElementById('modal-add').style.display = 'none';
  }
});

// Vyhledávání v dropdown
document.getElementById('add-food-search').addEventListener('input', function () {
  const q = this.value.toLowerCase().trim();
  const dropdown = document.getElementById('food-dropdown');
  if (!q) { dropdown.classList.remove('open'); return; }
  const matches = foods.filter(f => f.name.toLowerCase().includes(q)).slice(0, 8);
  if (!matches.length) { dropdown.classList.remove('open'); return; }
  dropdown.innerHTML = matches.map(f =>
    `<div class="food-dropdown-item" data-id="${f.id}">
      <span>${f.name}</span>
      <span class="food-dropdown-kcal">${f.kcal} kcal</span>
    </div>`
  ).join('');
  dropdown.classList.add('open');
  dropdown.querySelectorAll('.food-dropdown-item').forEach(item => {
    item.addEventListener('click', () => selectFood(parseInt(item.dataset.id)));
  });
});

function selectFood(id) {
  selectedFoodId = id;
  const food = foods.find(f => f.id === id);
  if (!food) return;
  document.getElementById('add-food-search').value = food.name;
  document.getElementById('food-dropdown').classList.remove('open');
  document.getElementById('sel-name').textContent = food.name;
  document.getElementById('sel-macros').textContent =
    `Na 100g: ${food.kcal} kcal · B: ${food.protein}g · S: ${food.carbs}g · T: ${food.fat}g`;
  document.getElementById('selected-food-info').style.display = 'block';
  updateCalcMacros(food, parseInt(document.getElementById('add-amount').value) || 100);
}

document.getElementById('add-amount').addEventListener('input', function () {
  if (!selectedFoodId) return;
  const food = foods.find(f => f.id === selectedFoodId);
  if (food) updateCalcMacros(food, parseInt(this.value) || 0);
});

function updateCalcMacros(food, amount) {
  const r = amount / 100;
  document.getElementById('calc-macros').textContent =
    `→ ${Math.round(food.kcal * r)} kcal · Bílkoviny: ${(food.protein * r).toFixed(1)}g · Sacharidy: ${(food.carbs * r).toFixed(1)}g · Tuky: ${(food.fat * r).toFixed(1)}g`;
}

document.getElementById('confirm-add-meal').addEventListener('click', () => {
  if (!selectedFoodId) return alert('Vyber potravinu ze seznamu.');
  const amount = parseInt(document.getElementById('add-amount').value);
  if (!amount || amount < 1) return alert('Zadej množství v gramech.');
  const mealType = document.getElementById('add-meal-type').value;
  const key = todayKey();
  if (!diary[key]) diary[key] = [];
  diary[key].push({ id: generateId(), foodId: selectedFoodId, amount, mealType });
  saveDiary(diary);
  renderDiary();
  document.getElementById('modal-add').style.display = 'none';
});

// ===== DATABÁZE POTRAVIN =====

function renderFoodGrid(filter = '') {
  const grid = document.getElementById('food-grid');
  const filtered = filter
    ? foods.filter(f => f.name.toLowerCase().includes(filter.toLowerCase()))
    : foods;

  if (!filtered.length) {
    grid.innerHTML = '<p style="color:var(--text3);grid-column:1/-1;padding:20px 0">Žádná potravina nenalezena.</p>';
    return;
  }

  const categoryEmoji = { maso: '🥩', mlecne: '🧀', obilniny: '🌾', zelenina: '🥦', ovoce: '🍎', tuky: '🥑', napoje: '🥤', ostatni: '🍽️' };
  const categoryName = { maso: 'Maso & ryby', mlecne: 'Mléčné', obilniny: 'Obiloviny', zelenina: 'Zelenina', ovoce: 'Ovoce', tuky: 'Tuky', napoje: 'Nápoje', ostatni: 'Ostatní' };

  grid.innerHTML = filtered.map(f => `
    <div class="food-card" data-id="${f.id}">
      <div class="food-card-header">
        <div class="food-card-name">${f.name}</div>
        <div class="food-card-category">${categoryEmoji[f.category] || '🍽️'} ${categoryName[f.category] || f.category}</div>
      </div>
      <div class="food-card-kcal">${f.kcal}</div>
      <div class="food-card-kcal-label">kcal / 100 g</div>
      <div class="food-card-macros">
        <span class="macro-pill p">B: ${f.protein}g</span>
        <span class="macro-pill c">S: ${f.carbs}g</span>
        <span class="macro-pill f">T: ${f.fat}g</span>
      </div>
      <div class="food-card-actions">
        <button class="btn-add-to-diary" data-id="${f.id}">+ Do deníku</button>
        <button class="btn-delete-food" data-id="${f.id}">🗑 Smazat</button>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.btn-add-to-diary').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelector('[data-page="denik"]').click();
      setTimeout(() => {
        document.getElementById('open-add-modal').click();
        setTimeout(() => selectFood(parseInt(btn.dataset.id)), 100);
      }, 100);
    });
  });

  grid.querySelectorAll('.btn-delete-food').forEach(btn => {
    btn.addEventListener('click', () => {
      if (confirm('Opravdu smazat tuto potravinu?')) {
        foods = foods.filter(f => f.id !== parseInt(btn.dataset.id));
        saveFoods(foods);
        renderFoodGrid(document.getElementById('food-search').value);
      }
    });
  });
}

document.getElementById('food-search').addEventListener('input', function () {
  renderFoodGrid(this.value);
});

// ===== MODAL: PŘIDAT POTRAVINU =====

document.getElementById('open-add-food-modal').addEventListener('click', () => {
  document.getElementById('modal-add-food').style.display = 'flex';
  ['new-food-name', 'new-food-kcal', 'new-food-protein', 'new-food-carbs', 'new-food-fat', 'new-food-fiber']
    .forEach(id => document.getElementById(id).value = '');
});

['close-add-food-modal', 'cancel-add-food'].forEach(id => {
  document.getElementById(id).addEventListener('click', () => {
    document.getElementById('modal-add-food').style.display = 'none';
  });
});

document.getElementById('modal-add-food').addEventListener('click', e => {
  if (e.target === document.getElementById('modal-add-food')) {
    document.getElementById('modal-add-food').style.display = 'none';
  }
});

document.getElementById('confirm-add-food').addEventListener('click', () => {
  const name = document.getElementById('new-food-name').value.trim();
  const kcal = parseFloat(document.getElementById('new-food-kcal').value);
  const protein = parseFloat(document.getElementById('new-food-protein').value);
  const carbs = parseFloat(document.getElementById('new-food-carbs').value);
  const fat = parseFloat(document.getElementById('new-food-fat').value);
  const fiber = parseFloat(document.getElementById('new-food-fiber').value) || 0;
  const category = document.getElementById('new-food-category').value;

  if (!name) return alert('Zadej název potraviny.');
  if (isNaN(kcal) || isNaN(protein) || isNaN(carbs) || isNaN(fat))
    return alert('Zadej všechny povinné hodnoty (kcal, bílkoviny, sacharidy, tuky).');

  const newFood = { id: generateId(), name, category, kcal, protein, carbs, fat, fiber };
  foods.push(newFood);
  saveFoods(foods);
  renderFoodGrid(document.getElementById('food-search').value);
  document.getElementById('modal-add-food').style.display = 'none';
});

// ===== PROFIL =====

function loadProfileForm() {
  document.getElementById('prof-name').value = profile.name || '';
  document.getElementById('prof-age').value = profile.age || '';
  document.getElementById('prof-height').value = profile.height || '';
  document.getElementById('prof-weight').value = profile.weight || '';
  document.getElementById('prof-goal').value = profile.goal || 'udrzovat';
  document.getElementById('prof-kcal-goal').value = profile.kcalGoal || 2000;
  document.getElementById('prof-protein-goal').value = profile.proteinGoal || 150;
  document.getElementById('prof-carbs-goal').value = profile.carbsGoal || 250;
  document.getElementById('prof-fat-goal').value = profile.fatGoal || 70;
}

document.getElementById('save-profile').addEventListener('click', () => {
  profile = {
    name: document.getElementById('prof-name').value,
    age: document.getElementById('prof-age').value,
    height: document.getElementById('prof-height').value,
    weight: document.getElementById('prof-weight').value,
    goal: document.getElementById('prof-goal').value,
    kcalGoal: parseInt(document.getElementById('prof-kcal-goal').value) || 2000,
    proteinGoal: parseInt(document.getElementById('prof-protein-goal').value) || 150,
    carbsGoal: parseInt(document.getElementById('prof-carbs-goal').value) || 250,
    fatGoal: parseInt(document.getElementById('prof-fat-goal').value) || 70,
  };
  saveProfile(profile);
  renderDiary();
  const notice = document.getElementById('profile-saved');
  notice.style.display = 'block';
  setTimeout(() => notice.style.display = 'none', 2000);
});

// ===== HELPERS =====

function formatDate(date) {
  return date.toLocaleDateString('cs-CZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}
