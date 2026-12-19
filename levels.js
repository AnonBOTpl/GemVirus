// levels.js
// v2.0 etap 1 (balans z audytu): cele punktowe scian obnizone do tempa
// ~380-450 pkt/ruch (bot greedy ~330, czlowiek planuje lepiej; boostery
// 1/rundę pomagaja na granicznych). Rosnaca trudnosc rozdzialow i bossow
// zachowana; gwiazdki/rekordy graczy bez kasowania.
const STORY_LEVELS = [
    { id: 1, moves: 15, iceCount: 0, targetScore: 800, targetIce: 0, desc_en: "Welcome! Score 800 points.", desc_pl: "Witaj! Zdobądź 800 punktów." },
    { id: 2, moves: 18, iceCount: 4, targetScore: 1000, targetIce: 4, desc_en: "Break the Ice blocks! Match next to them.", desc_pl: "Rozbij lód! Dopasuj owoce obok nich." },
    { id: 3, moves: 20, iceCount: 8, targetScore: 2000, targetIce: 8, desc_en: "Watch out! The Ice spreads if ignored!", desc_pl: "Uważaj! Lód zaraża jeśli go zignorujesz!" },
    { id: 4, moves: 20, iceCount: 0, targetScore: 4000, targetIce: 0, desc_en: "No Ice! Create Bombs (Match 4 or T-shape).", desc_pl: "Brak lodu! Twórz Bomby (Połącz 4 lub literę T)." },
    { id: 5, moves: 25, iceCount: 12, targetScore: 3000, targetIce: 12, desc_en: "Use Bombs to clear the Ice quickly!", desc_pl: "Użyj bomb, aby szybko wyczyścić lód!" },
    { id: 6, moves: 25, iceCount: 5, targetScore: 6000, targetIce: 5, desc_en: "Match 5 in a row to create Lightning ⚡!", desc_pl: "Połącz 5 w rzędzie by stworzyć Błyskawicę ⚡!" },
    { id: 7, moves: 15, iceCount: 15, targetScore: 2500, targetIce: 15, desc_en: "Heavy Infection! You have very few moves.", desc_pl: "Ciężka infekcja! Masz bardzo mało ruchów." },
    { id: 8, moves: 28, iceCount: 20, targetScore: 4500, targetIce: 20, desc_en: "It's taking over! Don't let the ice spread!", desc_pl: "Przejmuje kontrolę! Nie pozwól by lód się rozrósł!" },
    { id: 9, moves: 30, iceCount: 25, targetScore: 6000, targetIce: 25, desc_en: "Epic Combos needed! Try combining two Power-Ups!", desc_pl: "Epickie Combosy! Połącz dwa Power-Upy ze sobą!" },
    { id: 10, moves: 35, iceCount: 32, targetScore: 10000, targetIce: 32, desc_en: "BOSS LEVEL: Clear the frozen wasteland!", desc_pl: "BOSS: Oczyść te zamarznięte pustkowia!" },
    { id: 11, moves: 22, iceCount: 10, targetScore: 7500, targetIce: 10, desc_en: "Chapter 2 begins! Score big with combos.", desc_pl: "Rozdział 2! Zdobywaj punkty kombinacjami." },
    { id: 12, moves: 20, iceCount: 18, targetScore: 5000, targetIce: 18, desc_en: "Ice is everywhere! Prioritize breaking it.", desc_pl: "Lód wszędzie! Skup się na rozbijaniu." },
    { id: 13, moves: 18, iceCount: 0, targetScore: 7500, targetIce: 0, desc_en: "Score attack! No ice, just pure combos.", desc_pl: "Atak na punkty! Bez lodu, tylko combosy." },
    { id: 14, moves: 25, iceCount: 22, targetScore: 7000, targetIce: 22, desc_en: "The virus mutates — it spreads faster now!", desc_pl: "Wirus mutuje — teraz rozprzestrzenia się szybciej!" },
    { id: 15, moves: 30, iceCount: 15, targetScore: 10500, targetIce: 15, desc_en: "Halfway there! Score high AND clear the ice.", desc_pl: "Połowa drogi! Zdobądź dużo punktów I wyczyść lód." },
    { id: 16, moves: 20, iceCount: 28, targetScore: 6000, targetIce: 28, desc_en: "Near total freeze! You need Lightning fast.", desc_pl: "Prawie całkowite zamrożenie! Potrzebujesz Błyskawicy." },
    { id: 17, moves: 25, iceCount: 20, targetScore: 10500, targetIce: 20, desc_en: "Combo master required. Chain everything!", desc_pl: "Potrzebny mistrz combo. Łącz wszystko!" },
    { id: 18, moves: 15, iceCount: 30, targetScore: 6000, targetIce: 30, desc_en: "Nightmare mode! Few moves, massive infection.", desc_pl: "Koszmarny poziom! Mało ruchów, ogromna infekcja." },
    { id: 19, moves: 35, iceCount: 35, targetScore: 14000, targetIce: 35, desc_en: "Final stretch! Score 14k AND kill the virus.", desc_pl: "Ostatnia prosta! 14k punktów I wyeliminuj wirusa." },
    { id: 20, moves: 40, iceCount: 40, targetScore: 18000, targetIce: 40, desc_en: "🔥 FINAL BOSS: The virus fights back. End it!", desc_pl: "🔥 OSTATNI BOSS: Wirus odpowiada. Zniszcz go!" },
    // Rozdział 3 (v1.5): gruby lód 2 HP i rdzeń wirusa.
    // targetIce = liczba kafelków lodu do zniszczenia (gruby liczy się raz);
    // na poziomach z rdzeniem targetIce = 0, bo celem jest rdzeń, nie lód.
    { id: 21, moves: 25, iceCount: 0, thickIceCount: 6, targetScore: 4000, targetIce: 6, desc_en: "Chapter 3! Thick Ice needs TWO hits — or one power-up.", desc_pl: "Rozdział 3! Gruby lód wymaga DWÓCH trafień — albo jednego power-upa." },
    { id: 22, moves: 30, iceCount: 6, thickIceCount: 10, targetScore: 8000, targetIce: 16, desc_en: "More Thick Ice. Bombs crack it in one blast!", desc_pl: "Więcej grubego lodu. Bomby kruszą go jednym wybuchem!" },
    { id: 23, moves: 30, iceCount: 4, thickIceCount: 0, coreCount: 1, coreInterval: 4, targetScore: 6000, targetIce: 0, desc_en: "The Virus Core! It infects a neighbour every 4 moves. Destroy it!", desc_pl: "Rdzeń wirusa! Co 4 ruchy zaraża sąsiada. Zniszcz go!" },
    { id: 24, moves: 32, iceCount: 6, thickIceCount: 4, coreCount: 1, coreInterval: 3, targetScore: 9000, targetIce: 0, desc_en: "The Core spreads faster now — every 3 moves!", desc_pl: "Rdzeń zaraża szybciej — co 3 ruchy!" },
    { id: 25, moves: 32, iceCount: 8, thickIceCount: 6, coreCount: 1, coreInterval: 3, targetScore: 11000, targetIce: 0, desc_en: "Thick Ice guards the Core. Plan your blasts!", desc_pl: "Gruby lód strzeże rdzenia. Planuj wybuchy!" },
    { id: 26, moves: 34, iceCount: 8, thickIceCount: 8, coreCount: 1, coreInterval: 3, targetScore: 13000, targetIce: 0, desc_en: "The infection thickens. Kill the Core, ignore the rest!", desc_pl: "Infekcja gęstnieje. Zabij rdzeń, resztę zostaw!" },
    { id: 27, moves: 30, iceCount: 10, thickIceCount: 8, coreCount: 1, coreInterval: 3, targetScore: 12000, targetIce: 0, desc_en: "Fewer moves, higher goal. No time to waste!", desc_pl: "Mniej ruchów, wyższy cel. Nie ma czasu do stracenia!" },
    { id: 28, moves: 30, iceCount: 10, thickIceCount: 10, coreCount: 1, coreInterval: 3, targetScore: 12500, targetIce: 0, desc_en: "A frozen fortress around a beating Core.", desc_pl: "Zamarznięta forteca wokół bijącego rdzenia." },
    { id: 29, moves: 32, iceCount: 12, thickIceCount: 10, coreCount: 1, coreInterval: 3, targetScore: 13500, targetIce: 0, desc_en: "Almost there! Big combos or the Core wins.", desc_pl: "Już prawie! Wielkie combosy albo rdzeń wygrywa." },
    { id: 30, moves: 45, iceCount: 10, thickIceCount: 10, coreCount: 2, coreInterval: 3, coreStartCounters: [3, 2], targetScore: 19000, targetIce: 0, desc_en: "🔥 BOSS: TWO Virus Cores! Destroy them both!", desc_pl: "🔥 BOSS: DWA rdzenie wirusa! Zniszcz oba!" }
];
