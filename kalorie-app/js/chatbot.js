// ============================================
//  chatbot.js – Offline chatbot bez API
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  const apiSection = document.querySelector('.api-key-section');
  if (apiSection) apiSection.style.display = 'none';
  const hint = document.querySelector('.chat-hint');
  if (hint) hint.style.display = 'none';
});

document.getElementById('chat-send').addEventListener('click', sendMessage);
document.getElementById('chat-input').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});

function sendMessage() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  addUserMessage(text);
  const typingId = addTypingIndicator();
  setTimeout(() => {
    removeTypingIndicator(typingId);
    const reply = generateReply(text.toLowerCase());
    addBotMessage(reply);
  }, 600 + Math.random() * 600);
}

function generateReply(msg) {
  const prof = loadProfile();
  const foods = loadFoods();
  const entries = getTodayEntries();

  let totalKcal = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0;
  entries.forEach(e => {
    const food = foods.find(f => f.id === e.foodId);
    if (!food) return;
    const r = e.amount / 100;
    totalKcal += Math.round(food.kcal * r);
    totalProtein += food.protein * r;
    totalCarbs += food.carbs * r;
    totalFat += food.fat * r;
  });

  const zbyvajiciKcal = Math.max(0, (prof.kcalGoal || 2000) - totalKcal);
  const goal = prof.goal || 'udrzovat';

  // POZDRAV
  if (match(msg, ['ahoj','nazdar','čau','cau','hello','hi','dobrý den','dobry den','zdar'])) {
    const jmeno = prof.name ? `, ${prof.name}` : '';
    return `Ahoj${jmeno}! 👋 Jsem tvůj výživový asistent. Mohu ti pomoct s:\n• Výběrem jídla podle tvých cílů\n• Výpočtem kalorií a maker\n• Radami pro ${goalText(goal)}\n• Informacemi o potravinách v databázi\n\nNa co se chceš zeptat?`;
  }

  // DNEŠNÍ PŘÍJEM
  if (match(msg, ['kolik jsem','dnes jsem','dnešní příjem','dnesni prijem','dnes snědl','dnes snedl','co jsem dnes','příjem dnes','prijem dnes'])) {
    if (entries.length === 0) return `Dnes ještě nemáš žádný záznam v deníku. Přidej první jídlo přes tlačítko "+ Přidat jídlo" na stránce Deník! 📓`;
    return `📊 Dnešní příjem:\n• Kalorie: ${Math.round(totalKcal)} / ${prof.kcalGoal || 2000} kcal\n• Bílkoviny: ${totalProtein.toFixed(1)} / ${prof.proteinGoal || 150} g\n• Sacharidy: ${totalCarbs.toFixed(1)} / ${prof.carbsGoal || 250} g\n• Tuky: ${totalFat.toFixed(1)} / ${prof.fatGoal || 70} g\n\nZbývá ti ještě ${zbyvajiciKcal} kcal do denního cíle.`;
  }

  // CO MÁM SNÍST
  if (match(msg, ['co mám jíst','co mam jist','co si dám','co si dam','doporuč','doporuc','navrhni','poraď','porad'])) {
    return getRecommendation(goal, zbyvajiciKcal, foods, totalProtein, prof);
  }

  // SNÍDANĚ
  if (match(msg, ['snídaně','snidane','ráno','k snídani','k snidani'])) {
    return `🌅 Tipy na snídani (${goalText(goal)}):\n\n${getSnejdaOptions(goal)}`;
  }

  // OBĚD
  if (match(msg, ['oběd','obed','k obědu','k obedu','na oběd','na obed'])) {
    return `☀️ Tipy na oběd (${goalText(goal)}):\n\n${getObedOptions(goal)}`;
  }

  // VEČEŘE
  if (match(msg, ['večeře','vecere','k večeři','k veceri','na večeři','na veceri'])) {
    return getVecereOptions(goal, zbyvajiciKcal);
  }

  // SVAČINA
  if (match(msg, ['svačina','svacina','ke svačině','ke svacine'])) {
    return getSvacinaOptions(goal);
  }

  // HUBNUTÍ
  if (match(msg, ['hubnout','zhubnout','hubnutí','dieta','deficit','méně jíst','mene jist'])) {
    return `🥗 Tipy pro hubnutí:\n\n• Kalorický deficit 300–500 kcal pod tvým TDEE\n• Prioritizuj bílkoviny – min. 1,6 g / kg váhy\n• Zelenina tě zasytí za málo kalorií\n• Vyhni se tekutým kaloriím (džusy, slazené nápoje)\n\nZ tvé databáze doporučuji:\n• ${getTopFoodsByCategory(foods, 'zelenina', 2)}\n• ${getTopFoodsByCategory(foods, 'maso', 2)}\n\nTvůj cíl je ${prof.kcalGoal || 2000} kcal/den.`;
  }

  // NABÍRÁNÍ
  if (match(msg, ['nabírat','nabirat','nabírání','svalová hmota','svalova hmota','přibrat','pribrát','bulk'])) {
    return `💪 Tipy pro nabírání:\n\n• Kalorický přebytek 200–400 kcal nad TDEE\n• Bílkoviny: 1,8–2,2 g / kg tělesné váhy\n• Sacharidy jsou palivo pro tréninky\n• Jez každé 3–4 hodiny\n\nZ tvé databáze doporučuji:\n• ${getTopFoodsByCategory(foods, 'maso', 2)}\n• ${getTopFoodsByCategory(foods, 'obilniny', 2)}\n\nTvůj cíl je ${prof.kcalGoal || 2000} kcal/den.`;
  }

  // BÍLKOVINY
  if (match(msg, ['bílkoviny','bilkoviny','protein','proteiny'])) {
    const highProtein = foods.filter(f => f.protein >= 15).sort((a,b) => b.protein - a.protein).slice(0,5);
    const list = highProtein.map(f => `• ${f.name}: ${f.protein}g / 100g`).join('\n');
    return `💪 Nejbohatší zdroje bílkovin v databázi:\n\n${list}\n\nDenní potřeba: 1,6–2,2 g / kg váhy. Tvůj cíl je ${prof.proteinGoal || 150}g/den.`;
  }

  // SACHARIDY
  if (match(msg, ['sacharidy','sacharid','cukry','uhlohydráty'])) {
    const highCarb = foods.filter(f => f.carbs >= 20).sort((a,b) => b.carbs - a.carbs).slice(0,5);
    const list = highCarb.map(f => `• ${f.name}: ${f.carbs}g / 100g`).join('\n');
    return `🌾 Potraviny s vysokým obsahem sacharidů:\n\n${list}\n\nSacharidy jsou hlavní zdroj energie. Tvůj cíl je ${prof.carbsGoal || 250}g/den.`;
  }

  // TUKY
  if (match(msg, ['tuky','tuk','tučné','tucne','zdravé tuky','zdrave tuky'])) {
    const highFat = foods.filter(f => f.fat >= 10).sort((a,b) => b.fat - a.fat).slice(0,5);
    const list = highFat.map(f => `• ${f.name}: ${f.fat}g / 100g`).join('\n');
    return `🥑 Potraviny s vyšším obsahem tuku:\n\n${list}\n\nZdravé tuky jsou důležité pro hormony. Tvůj cíl je ${prof.fatGoal || 70}g/den.`;
  }

  // KONKRÉTNÍ POTRAVINA VE VĚTĚ
  const foundFood = foods.find(f =>
    msg.includes(f.name.toLowerCase()) ||
    f.name.toLowerCase().split(' ').some(w => w.length > 4 && msg.includes(w))
  );

  // VÝPOČET PORCE (např. "kuřecí 150g")
  const gramMatch = msg.match(/(\d+)\s*g/);
  if (gramMatch && foundFood) {
    const grams = parseInt(gramMatch[1]);
    const r = grams / 100;
    return `🔢 ${foundFood.name} – ${grams}g:\n• Kalorie: ${Math.round(foundFood.kcal * r)} kcal\n• Bílkoviny: ${(foundFood.protein * r).toFixed(1)}g\n• Sacharidy: ${(foundFood.carbs * r).toFixed(1)}g\n• Tuky: ${(foundFood.fat * r).toFixed(1)}g`;
  }

  if (foundFood) {
    return `📋 ${foundFood.name} (na 100g):\n• Kalorie: ${foundFood.kcal} kcal\n• Bílkoviny: ${foundFood.protein}g\n• Sacharidy: ${foundFood.carbs}g\n• Tuky: ${foundFood.fat}g${foundFood.fiber ? `\n• Vláknina: ${foundFood.fiber}g` : ''}\n\nChceš vědět hodnoty pro konkrétní porci? Napiš třeba "${foundFood.name} 150g".`;
  }

  // KOLIK KALORIÍ
  if (match(msg, ['kolik kalorií','kolik kalorii','kolik kcal','kolik má','kolik ma'])) {
    return `Napiš mi název konkrétní potraviny z databáze – třeba:\n"kolik kalorií má kuřecí prsa" nebo "losos 200g"\n\nPotraviny si můžeš také prohlédnout na stránce 🗃️ Databáze jídel.`;
  }

  // VODA
  if (match(msg, ['voda','pití','piti','pitný režim','pitny rezim','hydratace'])) {
    return `💧 Pitný režim:\n\n• Minimum: 2–3 litry vody denně\n• Při sportu: +0,5–1 litr na hodinu\n• Káva a čaj se počítají, ale nespoléhej jen na ně\n• Nejlepší signál: světle žlutá moč = dobrá hydratace\n\nTip: sklenice vody před každým jídlem pomáhá s kontrolou hladu.`;
  }

  // SPORT
  if (match(msg, ['cvičení','cviceni','sport','trénink','trenink','před tréninkem','po tréninku'])) {
    if (match(msg, ['před','pred'])) return `🏋️ Před tréninkem:\n\n• Jez 1,5–2 hodiny předem\n• Ideální: sacharidy + bílkoviny\n• Příklad: rýže + kuřecí prsa, nebo ovesné vločky s jogurtem\n• Vyhni se tučným jídlům (pomalu se tráví)`;
    if (match(msg, ['po '])) return `🏋️ Po tréninku:\n\n• Jez do 30–60 minut po výkonu\n• Priorita: bílkoviny pro regeneraci svalů\n• Doplň sacharidy pro obnovu glykogenu\n• Příklad: tvaroh + ovoce, nebo kuřecí prsa s rýží`;
    return `💪 Výživa pro sport:\n\n• Před tréninkem: sacharidy + bílkoviny (1,5–2h předem)\n• Po tréninku: bílkoviny do 60 minut\n• Hydratace: klíčová před, během i po\n\nNa co konkrétně se ptáš – přípravu před nebo regeneraci po tréninku?`;
  }

  // PROFIL
  if (match(msg, ['profil','cíl','cil','nastavení','nastaveni','moje cíle'])) {
    return `👤 Tvůj profil:\n• Cíl: ${goalText(goal)}\n• Denní cíl: ${prof.kcalGoal || 2000} kcal\n• Bílkoviny: ${prof.proteinGoal || 150}g | Sacharidy: ${prof.carbsGoal || 250}g | Tuky: ${prof.fatGoal || 70}g\n\nProfil a cíle upravíš na stránce 👤 Profil.`;
  }

  // NÁVOD
  if (match(msg, ['jak přidat','jak pridat','jak funguje','jak použít','jak pouzit','návod','navod','pomoc','help'])) {
    return `📖 Jak používat aplikaci:\n\n1️⃣ Deník – klikni "+ Přidat jídlo", vyber potravinu a zadej gramáže\n2️⃣ Databáze – prohlédni nebo přidej vlastní potraviny\n3️⃣ Profil – nastav cíle (hubnutí / nabírání / udržování)\n4️⃣ Asistent – jsem tu pro tipy a doporučení`;
  }

  // VLÁKNINA
  if (match(msg, ['vláknina','vlaknina','trávení','traveni'])) {
    const highFiber = foods.filter(f => f.fiber >= 3).sort((a,b) => b.fiber - a.fiber).slice(0,5);
    const list = highFiber.map(f => `• ${f.name}: ${f.fiber}g / 100g`).join('\n');
    return `🌿 Potraviny bohaté na vlákninu:\n\n${list || '• Přidej do databáze více zeleniny a luštěnin'}\n\nDoporučeno: 25–35g vlákniny denně.`;
  }

  // PODĚKOVÁNÍ
  if (match(msg, ['díky','diky','děkuji','dekuji','super','skvělé','paráda','parada'])) {
    return `Rádo se stalo! 😊 Pokud máš další otázky ohledně jídla nebo výživy, klidně se ptej.`;
  }

  // VÝCHOZÍ
  return getFallbackReply(goal);
}

// ===== POMOCNÉ FUNKCE =====

function match(msg, keywords) {
  return keywords.some(k => msg.includes(k));
}

function goalText(goal) {
  if (goal === 'hubnout') return 'hubnutí';
  if (goal === 'nabírat') return 'nabírání svalové hmoty';
  return 'udržování váhy';
}

function getTopFoodsByCategory(foods, category, count) {
  return foods.filter(f => f.category === category).slice(0, count).map(f => f.name).join(', ') || 'žádné v databázi';
}

function getRecommendation(goal, zbyvajiciKcal, foods, totalProtein, prof) {
  if (goal === 'hubnout') {
    const list = foods.filter(f => f.protein >= 20 && f.kcal <= 200).slice(0,3).map(f => `• ${f.name} – ${f.kcal} kcal, ${f.protein}g bílkovin`).join('\n');
    return `🥗 Doporučení pro hubnutí:\n\nMáš ještě ${zbyvajiciKcal} kcal do denního cíle. Sytá jídla s nízkými kaloriemi:\n\n${list || '• Přidej více potravin do databáze'}\n\nNejlepší volba: zelenina + libové maso.`;
  }
  if (goal === 'nabírat') {
    const list = foods.filter(f => f.kcal >= 150 && f.protein >= 15).slice(0,3).map(f => `• ${f.name} – ${f.kcal} kcal, ${f.protein}g bílkovin`).join('\n');
    return `💪 Doporučení pro nabírání:\n\nMáš ještě ${zbyvajiciKcal} kcal do denního cíle. Kaloricky vydatná jídla:\n\n${list || '• Přidej více potravin do databáze'}\n\nPrioritizuj bílkoviny a sacharidy kolem tréninků.`;
  }
  const list = foods.filter(f => f.protein >= 15 && f.kcal >= 100 && f.kcal <= 300).slice(0,3).map(f => `• ${f.name} – ${f.kcal} kcal`).join('\n');
  return `⚖️ Doporučení pro udržování:\n\nMáš ještě ${zbyvajiciKcal} kcal do cíle. Vyvážená jídla:\n\n${list || '• Přidej více potravin do databáze'}`;
}

function getSnejdaOptions(goal) {
  if (goal === 'hubnout') return `• Řecký jogurt 0% (150g) + borůvky (100g) = ~155 kcal\n• Vejce (2ks) + špenát = ~180 kcal\n• Ovesné vločky (50g) s vodou + jablko = ~250 kcal`;
  if (goal === 'nabírat') return `• Ovesné vločky (100g) + banán + řecký jogurt = ~450 kcal\n• 3 vejce + toastový chléb (2ks) + avokádo = ~500 kcal\n• Tvaroh (200g) + ovesné vločky (80g) + med = ~420 kcal`;
  return `• Ovesné vločky (60g) + řecký jogurt + ovoce = ~320 kcal\n• 2 vejce + celozrnný chleba (2ks) = ~300 kcal\n• Tvaroh (150g) + banán = ~250 kcal`;
}

function getObedOptions(goal) {
  if (goal === 'hubnout') return `• Kuřecí prsa (150g) + brokolice (200g) + rýže (80g vařené) = ~420 kcal\n• Treska (200g) + batáty (150g) + zelenina = ~380 kcal\n• Salát s tuňákem + vejce = ~300 kcal`;
  if (goal === 'nabírat') return `• Kuřecí prsa (200g) + rýže (150g vařené) + zelenina = ~580 kcal\n• Hovězí mleté (150g) + těstoviny (200g vařené) = ~620 kcal\n• Losos (200g) + quinoa (150g vařená) = ~560 kcal`;
  return `• Kuřecí prsa (150g) + rýže (100g vařené) + salát = ~450 kcal\n• Losos (150g) + brambory (200g) + zelenina = ~480 kcal\n• Cizrna (150g) + zelenina + olivový olej = ~400 kcal`;
}

function getVecereOptions(goal, zbyvajiciKcal) {
  if (goal === 'hubnout' || zbyvajiciKcal < 400) {
    return `🌙 Lehká večeře (zbývá ${zbyvajiciKcal} kcal):\n\n• Tvaroh (200g) + okurka + rajče = ~160 kcal\n• Kuřecí prsa (120g) + zelenina na páře = ~220 kcal\n• Vejce (2ks) + špenát = ~180 kcal\n\nVečeře by měla být lehká a bohatá na bílkoviny.`;
  }
  return `🌙 Tipy na večeři (zbývá ${zbyvajiciKcal} kcal):\n\n• Losos (150g) + batáty (150g) + brokolice = ~450 kcal\n• Krůtí prsa (150g) + quinoa (100g) + zelenina = ~380 kcal\n• Vejce (3ks) + celozrnný chleba + avokádo = ~420 kcal`;
}

function getSvacinaOptions(goal) {
  if (goal === 'hubnout') return `🍎 Svačiny pro hubnutí:\n\n• Jablko + 10 mandlí = ~140 kcal\n• Tvaroh (100g) + jahody = ~120 kcal\n• Okurka + mrkev = ~50 kcal`;
  if (goal === 'nabírat') return `💪 Svačiny pro nabírání:\n\n• Banán + arašídové máslo (2 lžíce) = ~300 kcal\n• Řecký jogurt (200g) + granola = ~350 kcal\n• Celozrnný chleba + vajíčko + sýr = ~320 kcal`;
  return `🍎 Vyvážené svačiny:\n\n• Řecký jogurt (150g) + ovoce = ~180 kcal\n• Celozrnný chleba + tvaroh = ~200 kcal\n• Banán + hrst ořechů = ~230 kcal`;
}

function getFallbackReply(goal) {
  const options = [
    `Hmm, tuhle otázku přesně nerozumím 🤔 Zkus se zeptat jinak! Mohu pomoct s:\n• "Co mám jíst k obědu?"\n• "Kolik kalorií má kuřecí prsa?"\n• "Tipy na hubnutí"\n• "Co jsem dnes snědl?"`,
    `Na tohle nemám přímou odpověď, ale zeptej se mě na konkrétní potravinu nebo jídlo! 😊`,
    `Zkus to jinak – mohu ti pomoct s:\n• Doporučením jídel pro ${goalText(goal)}\n• Výpočtem kalorií konkrétní potraviny\n• Tipy na snídani, oběd, večeři nebo svačinu`,
  ];
  return options[Math.floor(Math.random() * options.length)];
}

// ===== UI =====

function addUserMessage(text) {
  const messages = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-message user';
  div.innerHTML = `<div class="chat-avatar">👤</div><div class="chat-bubble">${escapeHtml(text)}</div>`;
  messages.appendChild(div);
  scrollToBottom();
}

function addBotMessage(text) {
  const messages = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-message bot';
  div.innerHTML = `<div class="chat-avatar">🥦</div><div class="chat-bubble">${escapeHtml(text)}</div>`;
  messages.appendChild(div);
  scrollToBottom();
}

function addTypingIndicator() {
  const messages = document.getElementById('chat-messages');
  const id = 'typing-' + Date.now();
  const div = document.createElement('div');
  div.className = 'chat-message bot';
  div.id = id;
  div.innerHTML = `<div class="chat-avatar">🥦</div><div class="chat-bubble"><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>`;
  messages.appendChild(div);
  scrollToBottom();
  return id;
}

function removeTypingIndicator(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function scrollToBottom() {
  const messages = document.getElementById('chat-messages');
  messages.scrollTop = messages.scrollHeight;
}

function escapeHtml(text) {
  return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>');
}
