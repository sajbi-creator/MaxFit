# 🥦 FitMax – Výživový asistent

Webová aplikace pro sledování kalorií a makronutrientů s AI chatbotem.

## 📁 Struktura projektu

```
kalorie-app/
├── index.html          ← Hlavní HTML soubor
├── css/
│   └── style.css       ← Všechny styly
├── js/
│   ├── data.js         ← Databáze potravin a localStorage
│   ├── app.js          ← Hlavní logika (deník, databáze, profil)
│   └── chatbot.js      ← Claude AI chatbot
└── README.md
```

## 🚀 Spuštění

1. Otevři složku ve VS Code
2. Otevři `index.html` v prohlížeči (nebo použij Live Server rozšíření)
3. Pro chatbota: vlož svůj Anthropic API klíč na stránce "Asistent"

## 🔑 API klíč

Chatbot používá Claude (Anthropic API). API klíč získáš na:
https://console.anthropic.com/

Klíč zadej na stránce Asistent → pole "Anthropic API klíč" → Uložit.
Klíč je uložen pouze v tvém prohlížeči (localStorage).

## ✨ Funkce

- **📓 Deník** – Zapisuj denní příjem jídel po kategoriích (snídaně, oběd, večeře, svačina)
- **🗃️ Databáze** – 46+ výchozích potravin, možnost přidávat vlastní
- **🤖 Asistent** – AI chatbot s přístupem k databázi a tvému profilu
- **👤 Profil** – Nastav si cíle (hubnutí/nabírání/udržování) a denní limity

## 📊 Ukládání dat

Vše se ukládá v localStorage prohlížeče – žádný backend není potřeba.

## 🛠️ Plánovaná rozšíření (pro budoucí iterace)

- [ ] Grafické přehledy (týdenní/měsíční)
- [ ] Import potravin ze souboru CSV
- [ ] Tmavý/světlý režim
- [ ] Recepty (více ingrediencí najednou)
- [ ] Export deníku do PDF
- [ ] Barcode scanner (mobilní verze)
