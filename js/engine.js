window.GameEngine = (() => {
  const SAVE_KEY = "ash_roguelike_save_v6";
  const BEST_KEY = "ash_roguelike_best_v5";
  const RATES_KEY = "ash_roguelike_rates_v1";

  let state = null;
  let listeners = [];
  let rates = { xp: 10, orns: 10 };
  try {
    const savedRates = localStorage.getItem(RATES_KEY);
    if (savedRates) rates = { ...rates, ...JSON.parse(savedRates) };
  } catch (_) {}

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function uid() {
    return Math.random().toString(36).slice(2, 9);
  }

  function emit(eventName, payload) {
    listeners.forEach((fn) => fn(eventName, payload));
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function save() {
    if (!state) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function clearSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (_) {}
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function getBestRun() {
    try {
      const raw = localStorage.getItem(BEST_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function updateBestRun(victory) {
    const prev = getBestRun();
    const activeCls = getActiveClass();
    const score =
      state.unlockedFloor * 50 +
      activeCls.tier * 120 +
      state.kills * 12 +
      state.orns +
      (victory ? 5000 : 0);
    if (!prev || score > prev.score) {
      const rec = {
        score,
        floor: state.unlockedFloor,
        kills: state.kills,
        className: `${activeCls.name} (★${activeCls.tier})`,
        victory
      };
      try {
        localStorage.setItem(BEST_KEY, JSON.stringify(rec));
      } catch (_) {}
    }
  }

  function getSubLocation(id) {
    return WORLD_DATA.getSubLocation(id);
  }

  function getRegion(id) {
    return WORLD_DATA.getRegion(id);
  }

  function getClassDef(id) {
    return CLASSES_DATA.getClass(id);
  }

  function getActiveClass() {
    return CLASSES_DATA.getClass(state.hero.activeClassId);
  }

  function getSkillDef(skillId) {
    return CLASSES_DATA.getSkill(skillId);
  }

  function getCurrentTier() {
    if (state.mode === "dungeon") {
      return Math.max(1, Math.round(DUNGEON_DATA.getFloorInfo(state.floor).effectiveTier));
    }
    return getSubLocation(state.locationId).tier || 1;
  }

  function addLog(text, type = "narrative") {
    state.logs.push({ id: uid(), text, type });
    if (state.logs.length > 80) {
      state.logs.shift();
    }
  }

  function getHeroStats() {
    const h = state.hero;
    const cls = getActiveClass();
    const eq = [h.equipment.weapon, h.equipment.armor, h.equipment.relic].filter(Boolean);
    let maxHp = h.baseMaxHp;
    let maxMp = h.baseMaxMp;
    let atk = h.baseAtk;
    let def = h.baseDef;
    let crit = h.baseCrit;
    let dodge = h.baseDodge;

    if (cls.bonus) {
      if (cls.bonus.hp) maxHp += cls.bonus.hp;
      if (cls.bonus.mp) maxMp += cls.bonus.mp;
      if (cls.bonus.atk) atk += cls.bonus.atk;
      if (cls.bonus.def) def += cls.bonus.def;
      if (cls.bonus.crit) crit += cls.bonus.crit;
      if (cls.bonus.dodge) dodge += cls.bonus.dodge;
    }

    eq.forEach((item) => {
      if (item.hp) maxHp += item.hp;
      if (item.mp) maxMp += item.mp;
      if (item.atk) atk += item.atk;
      if (item.def) def += item.def;
      if (item.crit) crit += item.crit;
      if (item.dodge) dodge += item.dodge;
    });

    return {
      maxHp,
      maxMp,
      atk,
      def,
      crit: Math.min(80, crit),
      dodge: Math.min(60, dodge)
    };
  }

  function clampVitals() {
    const s = getHeroStats();
    state.hero.hp = Math.max(0, Math.min(state.hero.hp, s.maxHp));
    state.hero.mp = Math.max(0, Math.min(state.hero.mp, s.maxMp));
  }

  function generateLoot(tierNum, forcedMinRarity = null, bonusRarityChance = 0) {
    const t = Math.max(1, tierNum);
    const slots = ["weapon", "armor", "relic"];
    const slot = pick(slots);
    const tpl = pick(GAME_DATA.lootTemplates[slot]);

    const roll = Math.random() + bonusRarityChance;
    let rarity = "common";
    if (roll > 0.94 || (t >= 8 && roll > 0.88)) rarity = "legendary";
    else if (roll > 0.76 || (t >= 5 && roll > 0.68)) rarity = "epic";
    else if (roll > 0.45) rarity = "rare";

    if (forcedMinRarity === "rare" && rarity === "common") rarity = "rare";
    if (forcedMinRarity === "epic" && (rarity === "common" || rarity === "rare")) rarity = "epic";

    const mult = GAME_DATA.rarities[rarity].mult;
    const scale = Math.pow(1.18, t - 1);

    const item = {
      id: uid(),
      name: `${tpl.name} ★${t}`,
      slot,
      rarity,
      value: Math.round((15 + t * 12) * mult)
    };

    if (tpl.atk) item.atk = Math.max(1, Math.round(tpl.atk * mult * scale));
    if (tpl.def) item.def = Math.max(1, Math.round(tpl.def * mult * scale));
    if (tpl.hp) item.hp = Math.max(4, Math.round(tpl.hp * mult * scale));
    if (tpl.mp) item.mp = Math.max(4, Math.round(tpl.mp * mult * scale));
    if (tpl.crit) item.crit = Math.max(2, Math.round(tpl.crit * mult));
    if (tpl.dodge) item.dodge = Math.max(2, Math.round(tpl.dodge * mult));

    return item;
  }

  function buildShopStock(tier) {
    const t = Math.max(1, tier);
    const gearScale = Math.round(Math.pow(1.18, t - 1));
    return [
      { kind: "consumable", id: "hp_potion", name: "Зелье здоровья", desc: "+45% HP", price: 20 },
      { kind: "consumable", id: "mp_potion", name: "Эликсир маны", desc: "+55% MP", price: 18 },
      { kind: "consumable", id: "torch_oil", name: "Масло для факела", desc: "+50% света в Бездне", price: 15 },
      { kind: "consumable", id: "fire_bomb", name: "Огненная бомба", desc: "Урон огнём в бою", price: 28 },
      { kind: "gear", item: generateLoot(t, "rare"), price: Math.round((32 + t * 18) * Math.max(1, gearScale * 0.7)) },
      { kind: "gear", item: generateLoot(t), price: Math.round((22 + t * 14) * Math.max(1, gearScale * 0.7)) }
    ];
  }

  function startNewRun() {
    // Every run begins as the single starting class in the center of the ring tree
    const cls = CLASSES_DATA.getClass("novice");
    state = {
      mode: "world",
      phase: "world",
      regionId: "r1",
      locationId: "r1_town",
      day: 1,
      floor: 1,
      unlockedFloor: 1,
      clearedFloors: [],
      roomIndex: 0,
      rooms: [],
      torch: 100,
      gold: 30,
      orns: 0,
      kills: 0,
      turns: 0,
      forgeLevel: 0,
      activeContract: null,
      completedContracts: 0,
      townShopDay: 1,
      townShopStock: buildShopStock(1),
      hero: {
        activeClassId: cls.id,
        unlockedClasses: [cls.id],
        level: 1,
        xp: 0,
        xpToNext: 55,
        baseMaxHp: cls.hp || 50,
        baseMaxMp: cls.mp || 25,
        baseAtk: cls.atk || 9,
        baseDef: cls.def || 3,
        baseCrit: cls.crit || 12,
        baseDodge: cls.dodge || 10,
        hp: 0,
        mp: 0,
        barrier: 0,
        minion: null,
        defending: false,
        equipment: {
          weapon: { id: uid(), ...cls.startWeapon },
          armor: { id: uid(), ...cls.startArmor },
          relic: null
        },
        inventory: [],
        consumables: {
          hp_potion: 2,
          mp_potion: 1,
          fire_bomb: 0,
          torch_oil: 1
        }
      },
      enemy: null,
      currentEvent: null,
      merchantStock: [],
      logs: []
    };

    const stats = getHeroStats();
    state.hero.hp = stats.maxHp;
    state.hero.mp = stats.maxMp;

    addLog(`Вы прибываете в <b>Пепельный Приют</b> как <b>${cls.name}</b>.`, "narrative");
    addLog("Из центра Кольца Судеб расходятся 7 лучей классов и 7 лучей мультиклассов (★1–★20). Открывайте соседние узлы за 🌅 Монеты Заката. Впереди — 6 регионов (72 зоны) и 1000 этажей Бездны.", "system");
    save();
    emit("update");
  }

  function resumeRun() {
    const saved = loadSave();
    if (!saved) return false;
    state = saved;
    emit("update");
    return true;
  }

  // ===== 20-STAR CLASS PROGRESSION (7 BRANCHES, CLEAN KIT, INTERCHANGEABLE TIERS) =====

  function canUnlockClass(classId) {
    const cls = CLASSES_DATA.getClass(classId);
    const h = state.hero;
    if (h.unlockedClasses.includes(classId)) {
      return { ok: false, reason: "Уже открыт" };
    }
    // Graph adjacency: at least one parent node must already be unlocked
    const parents = cls.parents || [];
    if (parents.length && !parents.some((p) => h.unlockedClasses.includes(p))) {
      const names = parents.map((p) => CLASSES_DATA.getClass(p).name).join(" или ");
      return { ok: false, reason: `Нужен соседний узел: ${names}` };
    }
    if (h.level < (cls.reqLevel || 1)) {
      return { ok: false, reason: `Нужен ур. ${cls.reqLevel}` };
    }
    if (state.orns < cls.cost) {
      return { ok: false, reason: `Нужно ${cls.cost} 🌅` };
    }
    return { ok: true, reason: "" };
  }

  function unlockClass(classId) {
    if (state.phase === "combat") {
      addLog("Нельзя менять класс прямо в бою!", "system");
      emit("update");
      return false;
    }
    const check = canUnlockClass(classId);
    if (!check.ok) {
      addLog(`Класс недоступен: ${check.reason}.`, "system");
      emit("update");
      return false;
    }
    const cls = CLASSES_DATA.getClass(classId);
    state.orns -= cls.cost;
    state.hero.unlockedClasses.push(cls.id);
    state.hero.activeClassId = cls.id;
    state.hero.barrier = 0;
    state.hero.minion = null;

    const s = getHeroStats();
    state.hero.hp = Math.min(s.maxHp, state.hero.hp + Math.round(s.maxHp * 0.35));
    state.hero.mp = Math.min(s.maxMp, state.hero.mp + Math.round(s.maxMp * 0.45));

    SFX.levelUp();
    const skillNames = cls.skills.map((k) => k.name).join(", ");
    addLog(
      `<b>Открыт класс: ${cls.name} (★${cls.tier})!</b> Навыки: ${skillNames}. Пассивка: «${cls.passive.name}».`,
      "loot"
    );
    save();
    emit("update");
    return true;
  }

  function switchClass(classId) {
    if (state.phase === "combat") {
      addLog("Нельзя менять класс прямо в бою!", "system");
      emit("update");
      return false;
    }
    if (!state.hero.unlockedClasses.includes(classId)) return false;
    if (state.hero.activeClassId === classId) return false;

    const cls = CLASSES_DATA.getClass(classId);
    state.hero.activeClassId = cls.id;
    state.hero.barrier = 0;
    state.hero.minion = null;
    clampVitals();
    SFX.tap();
    const skillNames = cls.skills.map((k) => k.name).join(", ");
    addLog(`Класс изменён на <b>${cls.name} (★${cls.tier})</b>. Активные навыки: ${skillNames}.`, "system");
    save();
    emit("update");
    return true;
  }

  // ===== WORLD ACTIONS (6 REGIONS × 12 SUB-LOCATIONS) =====

  function refreshTownShopIfNeeded() {
    if (state.day - state.townShopDay >= 2) {
      const shopTier = Math.min(20, Math.max(getActiveClass().tier, Math.ceil(state.unlockedFloor / 5)));
      state.townShopStock = buildShopStock(shopTier);
      state.townShopDay = state.day;
      addLog("В лавке Пепельного Приюта обновился ассортимент товаров!", "system");
    }
  }

  function travelTo(subLocId) {
    if (state.mode !== "world" || state.phase !== "world") return;
    if (state.locationId === subLocId) return;

    const dest = getSubLocation(subLocId);
    const prevRegion = state.regionId;
    state.regionId = dest.regionId;
    state.locationId = dest.id;
    state.day += prevRegion !== dest.regionId ? 2 : 1;
    SFX.tap();

    const reg = getRegion(dest.regionId);
    addLog(`<b>День ${state.day}:</b> Вы переходите в <b>${dest.name}</b> (${reg.shortName}, ${dest.danger}).`, "narrative");
    addLog(dest.desc, "system");

    if (dest.type === "town") {
      refreshTownShopIfNeeded();
      save();
      emit("update");
      return;
    }

    if (dest.type === "wild" && Math.random() < 0.28) {
      addLog("По пути на вас нападают из засады!", "combat-enemy");
      startWildCombat(false);
      return;
    }

    save();
    emit("update");
  }

  function exploreWild() {
    if (state.mode !== "world" || state.phase !== "world") return;
    const loc = getSubLocation(state.locationId);
    if (loc.type !== "wild") return;

    SFX.tap();
    const r = Math.random();
    if (r < 0.48) {
      startWildCombat(Math.random() < 0.2);
    } else if (r < 0.78) {
      startEvent();
    } else if (r < 0.91) {
      const t = loc.tier;
      const gold = Math.round((10 + t * 8) * Math.pow(1.12, t - 1));
      const orns = Math.round((6 + t * 4) * Math.pow(1.14, t - 1));
      state.gold += gold;
      state.orns += orns;
      SFX.coin();
      addLog(`Вы находите заброшенный тайник: <b>+${gold} з.</b> и <b>+${orns} 🌅</b>!`, "loot");
      if (Math.random() < 0.45) {
        const item = generateLoot(t);
        state.hero.inventory.push(item);
        const rInfo = GAME_DATA.rarities[item.rarity];
        addLog(`В тайнике лежало: <span class="${rInfo.color}"><b>${item.name}</b></span>!`, "loot");
      }
      save();
      emit("update");
    } else {
      startMerchant(loc.tier);
    }
  }

  function huntWild() {
    if (state.mode !== "world" || state.phase !== "world") return;
    const loc = getSubLocation(state.locationId);
    if (loc.type !== "wild") return;
    SFX.tap();
    addLog(`Вы выслеживаете добычу в локации <b>${loc.name}</b>...`, "system");
    startWildCombat(Math.random() < 0.22);
  }

  function campWild() {
    if (state.mode !== "world" || state.phase !== "world") return;
    const loc = getSubLocation(state.locationId);
    if (loc.type !== "wild") return;

    state.day += 1;
    const s = getHeroStats();
    const healHp = Math.round(s.maxHp * 0.38);
    const healMp = Math.round(s.maxMp * 0.42);
    state.hero.hp = Math.min(s.maxHp, state.hero.hp + healHp);
    state.hero.mp = Math.min(s.maxMp, state.hero.mp + healMp);
    SFX.heal();
    addLog(`<b>День ${state.day}:</b> Вы разбиваете лагерь и отдыхаете (+${healHp} HP, +${healMp} MP).`, "heal");

    if (Math.random() < 0.28) {
      addLog("Ночью на свет костра выходит враг!", "combat-enemy");
      startWildCombat(false);
      return;
    }

    save();
    emit("update");
  }

  function townRest() {
    if (state.mode !== "world" || state.locationId !== "r1_town") return;
    const cost = 15 + Math.floor(state.hero.level * 1.5);
    if (state.gold < cost) {
      addLog(`В таверне нужно ${cost} золота за ночлег.`, "system");
      emit("update");
      return;
    }
    state.gold -= cost;
    state.day += 1;
    const s = getHeroStats();
    state.hero.hp = s.maxHp;
    state.hero.mp = s.maxMp;
    SFX.heal();
    addLog(`<b>День ${state.day}:</b> Вы выспались в таверне «Угли». Здоровье и мана полностью восстановлены!`, "heal");
    refreshTownShopIfNeeded();
    save();
    emit("update");
  }

  function getRestCost() {
    return 15 + Math.floor(state.hero.level * 1.5);
  }

  function getForgeCost() {
    return Math.round(30 * Math.pow(1.32, state.forgeLevel));
  }

  function townForge() {
    if (state.mode !== "world" || state.locationId !== "r1_town") return;
    const cost = getForgeCost();
    if (state.gold < cost) {
      addLog(`Кузнец просит ${cost} золота за закалку оружия.`, "system");
      emit("update");
      return;
    }
    state.gold -= cost;
    state.forgeLevel += 1;
    state.hero.baseAtk += 2;
    state.hero.baseDef += 1;
    SFX.hit();
    addLog(`Кузнец закаляет ваше снаряжение (Ур. ${state.forgeLevel}): <b>+2 АТК и +1 ЗАЩ навсегда</b>!`, "loot");
    save();
    emit("update");
  }

  function buyTownShopItem(index) {
    if (state.mode !== "world" || state.locationId !== "r1_town") return;
    const entry = state.townShopStock[index];
    if (!entry || entry.sold) return;
    if (state.gold < entry.price) {
      addLog("Недостаточно золота!", "system");
      emit("update");
      return;
    }
    state.gold -= entry.price;
    if (entry.kind === "consumable") {
      state.hero.consumables[entry.id] = (state.hero.consumables[entry.id] || 0) + 1;
      addLog(`Куплено: <b>${entry.name}</b> за ${entry.price} золота.`, "loot");
    } else {
      entry.sold = true;
      state.hero.inventory.push(entry.item);
      addLog(`Куплено: <b>${entry.item.name}</b> — добавлено в инвентарь.`, "loot");
    }
    SFX.coin();
    save();
    emit("update");
  }

  function getAvailableContracts() {
    return GAME_DATA.buildContracts(getActiveClass().tier);
  }

  function takeContract(contractId) {
    if (state.activeContract) return;
    const tpl = getAvailableContracts().find((c) => c.id === contractId);
    if (!tpl) return;
    state.activeContract = { ...tpl, progress: 0 };
    SFX.tap();
    addLog(`Взят контракт: <b>${tpl.title}</b> — ${tpl.desc}`, "narrative");
    save();
    emit("update");
  }

  function claimContract() {
    const c = state.activeContract;
    if (!c || c.progress < c.targetKills) return;
    state.gold += c.rewardGold;
    state.orns += c.rewardOrns || 0;
    state.completedContracts += 1;
    state.activeContract = null;
    SFX.coin();
    addLog(
      `Контракт «<b>${c.title}</b>» сдан! Награда: <b>+${c.rewardGold} з.</b>, <b>+${c.rewardOrns || 0} 🌅</b> и <b>+${c.rewardXp} опыта</b>.`,
      "loot"
    );
    gainXp(c.rewardXp);
    save();
    emit("update");
  }

  // ===== 1000-FLOOR DUNGEON ENTRY / EXIT =====

  function enterDungeon(floorNum, keepTorch = false) {
    const targetFloor = Math.max(1, Math.min(state.unlockedFloor, floorNum || state.unlockedFloor));
    state.mode = "dungeon";
    state.floor = targetFloor;
    state.roomIndex = 0;
    state.rooms = DUNGEON_DATA.generateFloorRooms(targetFloor);
    state.phase = "explore";
    state.enemy = null;
    state.currentEvent = null;
    if (!keepTorch) state.torch = 100;

    const info = DUNGEON_DATA.getFloorInfo(targetFloor);
    SFX.tap();
    addLog(`Вы спускаетесь в <b>Бездну — Этаж ${targetFloor}/1000: ${info.name}</b> (10 комнат).`, "narrative");
    addLog(info.intro, "system");
    save();
    emit("update");
  }

  function exitDungeonToWorld() {
    state.mode = "world";
    state.phase = "world";
    state.regionId = "r1";
    state.locationId = "r1_abyss_gate";
    state.enemy = null;
    state.currentEvent = null;
    SFX.tap();
    addLog("Вы поднимаетесь из Бездны обратно к Вратам 1000-этажной Бездны.", "narrative");
    save();
    emit("update");
  }

  // ===== COMBAT & ENCOUNTERS =====

  function rollEnemyIntent(enemy) {
    const r = Math.random();
    if (enemy.style === "heavy" && r < 0.4) {
      enemy.intent = { type: "heavy", dmg: Math.round(enemy.atk * 1.45), label: "Тяжёлый удар" };
    } else if (enemy.style === "poison" && r < 0.4) {
      enemy.intent = { type: "poison", dmg: Math.round(enemy.atk * 0.95), label: "Ядовитый удар" };
    } else if (enemy.style === "magic" && r < 0.45) {
      enemy.intent = { type: "magic", dmg: Math.round(enemy.atk * 1.25), label: "Магический заряд" };
    } else if (r > 0.84) {
      enemy.intent = { type: "buff", dmg: 0, label: "Ярость (+АТК)" };
    } else {
      enemy.intent = { type: "attack", dmg: enemy.atk, label: "Атака" };
    }
  }

  function spawnEnemyObject(scaled) {
    state.enemy = {
      name: scaled.name,
      maxHp: scaled.hp,
      hp: scaled.hp,
      atk: scaled.atk,
      def: scaled.def,
      xp: scaled.xp,
      gold: scaled.gold,
      orns: scaled.orns,
      style: scaled.style,
      affix: scaled.affix || null,
      isBoss: !!scaled.isBoss,
      isMegaBoss: !!scaled.isMegaBoss,
      isFinalBoss: state.mode === "dungeon" && state.floor === DUNGEON_DATA.MAX_FLOOR && !!scaled.isBoss,
      stunned: 0,
      poison: 0,
      burn: 0,
      bleed: 0,
      marked: 0,
      weakened: false,
      intent: null
    };
    rollEnemyIntent(state.enemy);
    state.phase = "combat";
    state.hero.defending = false;
    state.hero.barrier = 0;
    state.hero.minion = null;
  }

  function startWildCombat(isElite = false) {
    const loc = getSubLocation(state.locationId);
    const reg = getRegion(loc.regionId);
    const tpl = pick(reg.enemyPool);
    const scaled = WORLD_DATA.buildScaledEnemy(tpl, loc.tier, false, isElite);
    spawnEnemyObject(scaled);
    addLog(`Перед вами появляется <b>${state.enemy.name}</b> (Угроза ★${loc.tier})!`, "narrative");
    save();
    emit("update");
  }

  function startDungeonCombat(isBoss = false, isElite = false) {
    const scaled = DUNGEON_DATA.buildFloorEnemy(state.floor, isBoss, isElite, state.torch);
    spawnEnemyObject(scaled);
    if (isBoss) {
      addLog(
        `<b>${scaled.isMegaBoss ? "МЕГА-БОСС СТРАТЫ" : "БОСС ЭТАЖА"}: ${state.enemy.name}</b> преграждает путь!`,
        "boss"
      );
    } else {
      addLog(`Из темноты выходит <b>${state.enemy.name}</b>!`, "narrative");
    }
    save();
    emit("update");
  }

  function startEvent() {
    const ev = pick(GAME_DATA.events);
    state.currentEvent = ev;
    state.phase = "event";
    addLog(`<b>${ev.title}</b> — ${ev.text}`, "narrative");
    save();
    emit("update");
  }

  function startMerchant(tierOverride = null) {
    const tier = tierOverride || getCurrentTier();
    state.phase = "merchant";
    state.merchantStock = buildShopStock(tier);
    addLog("В тусклом свете фонаря вас встречает <b>Странствующий торговец</b>. «Золото меняю на сталь и свет!»", "narrative");
    save();
    emit("update");
  }

  function startCampfire() {
    state.phase = "campfire";
    addLog("Вы находите укромный <b>костёр</b>. Здесь можно перевести дух, наточить сталь или разжечь факел.", "heal");
    save();
    emit("update");
  }

  function enterNextRoom() {
    if (state.mode !== "dungeon" || state.phase !== "explore") return;
    SFX.tap();
    const room = state.rooms[state.roomIndex];
    if (!room) {
      state.phase = "floor_cleared";
      save();
      emit("update");
      return;
    }

    // Torch dims each room in the Abyss
    state.torch = Math.max(0, state.torch - 7);

    if (room.type === "combat") startDungeonCombat(false, !!room.elite);
    else if (room.type === "boss") startDungeonCombat(true, false);
    else if (room.type === "event") startEvent();
    else if (room.type === "merchant") startMerchant(getCurrentTier());
    else if (room.type === "campfire") startCampfire();
  }

  function finishEncounter() {
    state.enemy = null;
    state.currentEvent = null;

    if (state.mode === "world") {
      state.phase = "world";
      save();
      emit("update");
      return;
    }

    if (state.rooms[state.roomIndex]) {
      state.rooms[state.roomIndex].done = true;
    }
    state.roomIndex += 1;

    if (state.roomIndex >= state.rooms.length) {
      if (!state.clearedFloors.includes(state.floor)) {
        state.clearedFloors.push(state.floor);
        const clearOrns = Math.round(18 * Math.pow(1.045, state.floor - 1) * (rates.orns || 1));
        state.orns += clearOrns;
        addLog(`Награда за первую зачистку Этажа ${state.floor}: <b>+${clearOrns} Монет Заката</b>!`, "loot");
      }
      if (state.floor < DUNGEON_DATA.MAX_FLOOR && state.unlockedFloor <= state.floor) {
        state.unlockedFloor = state.floor + 1;
      }
      if (state.floor % 10 === 0) {
        const s = getHeroStats();
        const healHp = Math.round(s.maxHp * 0.65);
        const healMp = Math.round(s.maxMp * 0.75);
        state.hero.hp = Math.min(s.maxHp, state.hero.hp + healHp);
        state.hero.mp = Math.min(s.maxMp, state.hero.mp + healMp);
        state.torch = 100;
        addLog(`<b>ЧЕКАП (Этаж ${state.floor})!</b> Восстановлено +${healHp} HP, +${healMp} MP, факел 100% и открыт чекпоинт!`, "heal");
      }
      state.phase = "floor_cleared";
      addLog(`<b>Этаж ${state.floor} зачищен!</b> Вперёд на Этаж ${state.floor + 1} или на поверхность.`, "loot");
      save();
      emit("update");
    } else {
      state.phase = "explore";
      save();
      emit("update");
    }
  }

  function descendNextFloor() {
    if (state.mode !== "dungeon" || state.phase !== "floor_cleared") return;
    if (state.floor >= DUNGEON_DATA.MAX_FLOOR) {
      exitDungeonToWorld();
      return;
    }
    const nextFloor = state.floor + 1;
    SFX.tap();
    enterDungeon(nextFloor, true);
  }

  function gainXp(amount) {
    state.hero.xp += Math.round(amount * (rates.xp || 1));
    while (state.hero.xp >= state.hero.xpToNext) {
      state.hero.xp -= state.hero.xpToNext;
      state.hero.level += 1;
      const lvl = state.hero.level;
      state.hero.xpToNext = Math.round(32 + lvl * 18 + Math.pow(lvl, 1.35) * 4);
      state.hero.baseMaxHp += 4;
      state.hero.baseMaxMp += 2;
      state.hero.baseAtk += 1;
      if (lvl % 2 === 0) state.hero.baseDef += 1;
      const s = getHeroStats();
      state.hero.hp = Math.min(s.maxHp, state.hero.hp + Math.round(s.maxHp * 0.35));
      state.hero.mp = Math.min(s.maxMp, state.hero.mp + Math.round(s.maxMp * 0.45));
      SFX.levelUp();
      addLog(`<b>Новый уровень (${lvl})!</b> +4 HP, +2 MP, +1 АТК${lvl % 2 === 0 ? ", +1 ЗАЩ" : ""}.`, "loot");
      if (lvl % 25 === 0) {
        const newTier = Math.min(20, Math.floor(lvl / 25) + 1);
        addLog(`<b>Доступна новая звезда классов ★${newTier}!</b> Откройте «Классы».`, "loot");
      }
    }
  }

  function updateContractProgress() {
    const c = state.activeContract;
    if (!c || c.progress >= c.targetKills) return;
    const matches =
      (state.mode === "dungeon" && c.targetType === "dungeon") ||
      (state.mode === "world" && c.targetType === "region" && c.regionId === state.regionId);
    if (matches) {
      c.progress += 1;
      if (c.progress >= c.targetKills) {
        addLog(`<b>Контракт «${c.title}» выполнен!</b> Вернитесь в Пепельный Приют за наградой.`, "loot");
      } else {
        addLog(`Контракт «${c.title}»: ${c.progress}/${c.targetKills}.`, "system");
      }
    }
  }

  function handleEnemyDefeated() {
    const e = state.enemy;
    const tier = getCurrentTier();
    const cls = getActiveClass();
    state.kills += 1;
    state.hero.barrier = 0;
    state.hero.minion = null;

    const goldGain = rand(e.gold[0], e.gold[1]);
    let ornsGain = Math.round(rand(e.orns[0], e.orns[1]) * (rates.orns || 1));
    const isHunter = cls.passive && cls.passive.id === "hunter_eye";
    if (isHunter) ornsGain = Math.round(ornsGain * 1.2);

    state.gold += goldGain;
    state.orns += ornsGain;
    SFX.coin();
    addLog(`<b>${e.name}</b> повержен! +<b>${e.xp} XP</b>, +<b>${goldGain} з.</b>, +<b>${ornsGain} 🌅</b>.`, "loot");

    if (cls.passive && cls.passive.id === "life_siphon") {
      const s = getHeroStats();
      const hGain = Math.round(s.maxHp * 0.12);
      const mGain = Math.round(s.maxMp * 0.15);
      state.hero.hp = Math.min(s.maxHp, state.hero.hp + hGain);
      state.hero.mp = Math.min(s.maxMp, state.hero.mp + mGain);
      addLog(`<b>${cls.passive.name}:</b> +${hGain} HP и +${mGain} MP!`, "heal");
    }

    gainXp(e.xp);
    updateContractProgress();

    const torchBonus = state.mode === "dungeon" ? DUNGEON_DATA.getTorchModifiers(state.torch).bonusRarity : 0;
    const dropChance = e.isBoss ? 1.0 : (isHunter ? 0.45 : 0.3);
    if (Math.random() < dropChance) {
      const minR = e.isMegaBoss ? "epic" : e.isBoss ? "rare" : null;
      const item = generateLoot(tier, minR, torchBonus);
      state.hero.inventory.push(item);
      const rInfo = GAME_DATA.rarities[item.rarity];
      addLog(`Добыча: <span class="${rInfo.color}"><b>${item.name}</b></span> (${rInfo.label}) — в инвентаре.`, "loot");
    }
    if (Math.random() < (e.isBoss ? 0.75 : 0.18)) {
      state.hero.consumables.hp_potion += 1;
      addLog("Вы нашли <b>Зелье здоровья</b>!", "heal");
    }

    if (e.isFinalBoss) {
      triggerVictory();
      return;
    }

    finishEncounter();
  }

  function calcHeroOutgoingMult(enemy) {
    const cls = getActiveClass();
    const s = getHeroStats();
    let mult = 1.0;
    if (cls.passive && cls.passive.id === "blood_rage") {
      const missingPct = Math.max(0, 1 - state.hero.hp / s.maxHp);
      mult += Math.min(0.65, missingPct * 0.85);
    }
    if (cls.passive && cls.passive.id === "boss_bane" && enemy.isBoss) {
      mult += 0.35;
    }
    if (enemy.marked > 0) {
      mult += 0.35;
    }
    return mult;
  }

  function enemyTurn() {
    const e = state.enemy;
    if (!e || e.hp <= 0) return;
    const tier = getCurrentTier();
    const cls = getActiveClass();
    const s = getHeroStats();

    if (cls.passive && cls.passive.id === "mana_flow") {
      state.hero.mp = Math.min(s.maxMp, state.hero.mp + 4);
    }

    // Necromancer minion attacks each turn
    if (state.hero.minion && state.hero.minion.turns > 0 && e.hp > 0) {
      const mDmg = Math.max(3, Math.round(s.atk * 0.75));
      e.hp = Math.max(0, e.hp - mDmg);
      state.hero.minion.turns -= 1;
      emit("fx", { target: "enemy", text: `Слуга -${mDmg}`, kind: "status" });
      addLog(`Призванный слуга атакует <b>${e.name}</b> на <b>${mDmg}</b> урона!`, "combat-player");
      if (state.hero.minion.turns <= 0) {
        state.hero.minion = null;
        addLog("Призванный слуга рассыпается в прах.", "system");
      }
    }

    if (e.poison > 0 && e.hp > 0) {
      const pDmg = Math.max(3, Math.round(s.atk * 0.35));
      e.hp = Math.max(0, e.hp - pDmg);
      e.poison -= 1;
      addLog(`Яд разъедает <b>${e.name}</b> на <b>${pDmg}</b> урона.`, "combat-player");
    }
    if (e.burn > 0 && e.hp > 0) {
      const bDmg = Math.max(3, Math.round(s.atk * 0.4));
      e.hp = Math.max(0, e.hp - bDmg);
      e.burn -= 1;
      addLog(`Огонь обжигает <b>${e.name}</b> на <b>${bDmg}</b> урона.`, "combat-player");
    }
    if (e.bleed > 0 && e.hp > 0) {
      const blDmg = Math.max(3, Math.round(s.atk * 0.38));
      e.hp = Math.max(0, e.hp - blDmg);
      e.bleed -= 1;
      addLog(`Кровотечение отнимает у <b>${e.name}</b> <b>${blDmg}</b> HP.`, "combat-player");
    }
    if (e.marked > 0) e.marked -= 1;

    if (e.hp <= 0) {
      handleEnemyDefeated();
      return;
    }

    if (e.stunned > 0) {
      e.stunned -= 1;
      emit("fx", { target: "enemy", text: "ОГЛУШЁН", kind: "status" });
      addLog(`<b>${e.name}</b> оглушён и пропускает ход!`, "system");
      rollEnemyIntent(e);
      state.hero.defending = false;
      save();
      emit("update");
      return;
    }

    const intent = e.intent;
    const isBulwark = cls.passive && cls.passive.id === "bulwark";

    if (intent.type === "buff") {
      e.atk += Math.max(2, Math.round(e.atk * 0.14));
      emit("fx", { target: "enemy", text: "+АТК", kind: "status" });
      addLog(`<b>${e.name}</b> впадает в ярость! Его атака выросла до <b>${e.atk}</b>.`, "combat-enemy");
    } else {
      if (Math.random() * 100 < s.dodge) {
        emit("fx", { target: "player", text: "УКЛОН!", kind: "miss" });
        addLog(`Вы ловко уклоняетесь от атаки <b>${e.name}</b>!`, "combat-player");
      } else {
        const effArmor = intent.type === "magic" ? Math.floor(s.def * 0.4) : s.def;
        const armorFactor = 100 / (100 + effArmor * 2.2);
        let rawDmg = intent.dmg;
        if (e.weakened) rawDmg = rawDmg * 0.8;
        let dmg = Math.max(2, Math.round(rawDmg * armorFactor) + rand(-1, 2));
        if (state.hero.defending) {
          dmg = Math.max(1, Math.round(dmg * (isBulwark ? 0.35 : 0.45)));
        }

        // Barrier absorbs damage first
        let absorbed = 0;
        if (state.hero.barrier > 0) {
          absorbed = Math.min(state.hero.barrier, dmg);
          state.hero.barrier -= absorbed;
          dmg -= absorbed;
        }

        state.hero.hp = Math.max(0, state.hero.hp - dmg);
        SFX.hurt();
        if (dmg > 0) {
          emit("shake", "app");
          emit("fx", { target: "player", text: `-${dmg} HP`, kind: "dmg", flash: "hit" });
        } else {
          emit("fx", { target: "player", text: `БАРЬЕР (${absorbed})`, kind: "status" });
        }
        addLog(
          `${intent.label}: <b>${e.name}</b> наносит <b>${dmg}</b> урона${absorbed > 0 ? ` (барьер поглотил ${absorbed})` : ""}${state.hero.defending ? " (блок)" : ""}!`,
          "combat-enemy"
        );

        if (e.affix && e.affix.lifesteal && dmg > 0) {
          const vHeal = Math.max(2, Math.round(dmg * e.affix.lifesteal));
          e.hp = Math.min(e.maxHp, e.hp + vHeal);
          addLog(`<b>${e.name}</b> вытягивает <b>+${vHeal} HP</b>!`, "combat-enemy");
        }

        if (state.hero.defending && e.hp > 0) {
          const counter = Math.max(2, Math.round(s.atk * (isBulwark ? 0.65 : 0.45)));
          e.hp = Math.max(0, e.hp - counter);
          emit("fx", { target: "enemy", text: `-${counter}`, kind: "status" });
          addLog(`Контратака! Вы раните врага на <b>${counter}</b> урона.`, "combat-player");
          if (e.hp <= 0) {
            state.hero.defending = false;
            handleEnemyDefeated();
            return;
          }
        }
      }
    }

    state.hero.defending = false;
    state.turns += 1;

    if (state.hero.hp <= 0) {
      triggerGameOver();
      return;
    }

    rollEnemyIntent(e);
    save();
    emit("update");
  }

  function executeSkill(skillId) {
    const sk = getSkillDef(skillId);
    if (state.hero.mp < sk.mpCost) {
      addLog(`Недостаточно маны для «${sk.name}» (нужно ${sk.mpCost} MP)!`, "system");
      emit("update");
      return false;
    }

    const s = getHeroStats();
    const e = state.enemy;
    const prevEnemyHp = e.hp;
    const prevHeroHp = state.hero.hp;
    state.hero.mp -= sk.mpCost;
    SFX.magic();

    if (sk.selfHpCostPct) {
      const hpCost = Math.max(2, Math.round(s.maxHp * sk.selfHpCostPct));
      state.hero.hp = Math.max(1, state.hero.hp - hpCost);
    }

    let anyCrit = false;
    if (sk.kind === "summon") {
      state.hero.minion = { name: "Костяной страж", turns: sk.summonTurns || 4 };
      emit("fx", { target: "player", text: "ПРИЗЫВ СЛУГИ", kind: "status" });
      addLog(`<b>${sk.name}!</b> Из пепла поднимается слуга на ${state.hero.minion.turns} хода.`, "combat-player");
    } else if (sk.kind === "buff") {
      if (sk.healPct) {
        const hVal = Math.round(s.maxHp * sk.healPct);
        state.hero.hp = Math.min(s.maxHp, state.hero.hp + hVal);
        SFX.heal();
      }
      if (sk.barrierPct) {
        const bVal = Math.round(s.maxHp * sk.barrierPct);
        state.hero.barrier = Math.min(s.maxHp, state.hero.barrier + bVal);
        emit("fx", { target: "player", text: `+${bVal} БАРЬЕР`, kind: "status" });
      }
      if (sk.defend) state.hero.defending = true;
      addLog(`<b>${sk.name}!</b> Вы укрепляете защиту и дух.`, "heal");
    } else {
      const hits = sk.hits || 1;
      const outMult = calcHeroOutgoingMult(e);
      let totalDmg = 0;

      for (let i = 0; i < hits; i++) {
        let mult = (sk.mult || 1.4) * outMult;
        if (sk.executeBonus && e.hp < e.maxHp * 0.5) {
          mult += sk.executeBonus;
        }
        let base;
        if (sk.kind === "magic") {
          const magDef = Math.floor(e.def * 0.38);
          const styleMult = e.style === "magic" ? 0.8 : e.style === "heavy" ? 1.12 : 1.0;
          base = Math.max(3, Math.round((s.atk * mult - magDef) * styleMult) + rand(-1, 2));
        } else {
          const physDef = Math.floor(e.def * 0.5);
          const styleMult = e.style === "heavy" ? 0.85 : 1.0;
          base = Math.max(2, Math.round((s.atk * mult - physDef) * styleMult) + rand(-1, 2));
        }
        const critChance = s.crit + (sk.bonusCrit || 0);
        if (sk.guaranteedCrit || Math.random() * 100 < critChance) {
          base = Math.round(base * (sk.guaranteedCrit ? 1.2 : 1.55));
          anyCrit = true;
        }
        totalDmg += base;
      }

      e.hp = Math.max(0, e.hp - totalDmg);

      if (sk.stun) e.stunned = Math.max(e.stunned, sk.stun);
      if (sk.stunChance && Math.random() < sk.stunChance) e.stunned = Math.max(e.stunned, 1);
      if (sk.poison) e.poison = Math.max(e.poison, sk.poison);
      if (sk.burn) e.burn = Math.max(e.burn, sk.burn);
      if (sk.bleed) e.bleed = Math.max(e.bleed, sk.bleed);
      if (sk.mark) e.marked = Math.max(e.marked, sk.mark);
      if (sk.weaken) e.weakened = true;
      if (sk.defend) state.hero.defending = true;
      if (sk.lifesteal) {
        const lHeal = Math.max(3, Math.round(totalDmg * sk.lifesteal));
        state.hero.hp = Math.min(s.maxHp, state.hero.hp + lHeal);
      }
      if (sk.healPct) {
        const pHeal = Math.round(s.maxHp * sk.healPct);
        state.hero.hp = Math.min(s.maxHp, state.hero.hp + pHeal);
      }
      if (sk.barrierPct) {
        const bVal = Math.round(s.maxHp * sk.barrierPct);
        state.hero.barrier = Math.min(s.maxHp, state.hero.barrier + bVal);
      }

      const dealt = prevEnemyHp - e.hp;
      if (anyCrit) SFX.crit();
      addLog(
        `<b>${sk.name}!</b> Нанесено <b>${dealt}</b> урона${sk.mark ? " + Метка" : ""}${sk.bleed ? " + Кровотечение" : ""}${sk.weaken ? " + Ослабление" : ""}.`,
        "combat-player"
      );
      if (dealt > 0) {
        emit("fx", { target: "enemy", text: anyCrit ? `КРИТ -${dealt}!` : `-${dealt}`, kind: anyCrit ? "crit" : "dmg", flash: anyCrit ? "crit" : null });
      }
      emit("shake", "enemy");
    }

    const healed = state.hero.hp - prevHeroHp;
    if (healed > 0) {
      emit("fx", { target: "player", text: `+${healed} HP`, kind: "heal" });
    }
    return true;
  }

  function combatAction(action, skillId = null) {
    if (state.phase !== "combat" || !state.enemy) return;
    const s = getHeroStats();
    const e = state.enemy;
    state.hero.defending = false;

    if (action === "attack") {
      const isCrit = Math.random() * 100 < s.crit;
      const outMult = calcHeroOutgoingMult(e);
      let dmg = Math.max(1, Math.round(s.atk * outMult) - Math.floor(e.def * 0.6) + rand(-1, 2));
      if (isCrit) dmg = Math.round(dmg * 1.75);
      e.hp = Math.max(0, e.hp - dmg);
      state.hero.mp = Math.min(s.maxMp, state.hero.mp + 2);
      if (isCrit) {
        SFX.crit();
        emit("fx", { target: "enemy", text: `КРИТ -${dmg}!`, kind: "crit", flash: "crit" });
        addLog(`<b>КРИТИЧЕСКИЙ УДАР!</b> Вы наносите <b>${dmg}</b> урона!`, "combat-player");
      } else {
        SFX.hit();
        emit("fx", { target: "enemy", text: `-${dmg}`, kind: "dmg" });
        addLog(`Вы атакуете <b>${e.name}</b> и наносите <b>${dmg}</b> урона.`, "combat-player");
      }
      emit("shake", "enemy");
    } else if (action === "skill") {
      const targetSkillId = skillId || getActiveClass().skills[0].id;
      const ok = executeSkill(targetSkillId);
      if (!ok) return;
    } else if (action === "defend") {
      state.hero.defending = true;
      state.hero.mp = Math.min(s.maxMp, state.hero.mp + 5);
      SFX.tap();
      emit("fx", { target: "player", text: "ЩИТ +5 MP", kind: "status" });
      const cls = getActiveClass();
      const pct = cls.passive && cls.passive.id === "bulwark" ? "65%" : "55%";
      addLog(`Вы встаёте в глухую оборону (-${pct} урона, +5 MP, контратака).`, "system");
    } else if (action === "flee") {
      if (e.isBoss) {
        addLog("От босса невозможно сбежать!", "system");
        emit("update");
        return;
      }
      if (Math.random() < 0.65) {
        SFX.tap();
        addLog("Вы бросаете дым под ноги и успешно отступаете!", "system");
        finishEncounter();
        return;
      } else {
        addLog("Побег не удался — враг перекрыл путь!", "combat-enemy");
      }
    }

    if (e.hp <= 0) {
      handleEnemyDefeated();
      return;
    }

    enemyTurn();
  }

  function useConsumable(id) {
    if (!state || !state.hero.consumables[id] || state.hero.consumables[id] <= 0) return false;
    const s = getHeroStats();

    if (state.phase === "combat" && (id === "hp_potion" || id === "mp_potion") && state.enemy) {
      if ((state.enemy.potionsUsed || 0) >= 3) {
        addLog("Лимит зелий в одном бою исчерпан (макс. 3)!", "system");
        emit("update");
        return false;
      }
      state.enemy.potionsUsed = (state.enemy.potionsUsed || 0) + 1;
    }

    if (id === "hp_potion") {
      const heal = Math.round(s.maxHp * 0.35);
      state.hero.hp = Math.min(s.maxHp, state.hero.hp + heal);
      state.hero.consumables.hp_potion -= 1;
      SFX.heal();
      emit("fx", { target: "player", text: `+${heal} HP`, kind: "heal" });
      addLog(`Вы выпили Зелье здоровья и восстановили <b>+${heal} HP</b>.`, "heal");
    } else if (id === "mp_potion") {
      const mana = Math.round(s.maxMp * 0.55);
      state.hero.mp = Math.min(s.maxMp, state.hero.mp + mana);
      state.hero.consumables.mp_potion -= 1;
      SFX.magic();
      emit("fx", { target: "player", text: `+${mana} MP`, kind: "status" });
      addLog(`Вы выпили Эликсир маны и восстановили <b>+${mana} MP</b>.`, "heal");
    } else if (id === "torch_oil") {
      if (state.mode !== "dungeon") {
        addLog("Масло для факела нужно внутри Подземелья Бездны.", "system");
        emit("update");
        return false;
      }
      state.torch = Math.min(100, state.torch + 50);
      state.hero.consumables.torch_oil -= 1;
      SFX.heal();
      emit("fx", { target: "player", text: "ФАКЕЛ +50%", kind: "status" });
      addLog(`Вы разжигаете факел маслом (свет: <b>${state.torch}%</b>).`, "heal");
    } else if (id === "fire_bomb") {
      if (state.phase !== "combat" || !state.enemy) {
        addLog("Огненную бомбу можно использовать только в бою.", "system");
        emit("update");
        return false;
      }
      const dmg = Math.round(28 * Math.pow(1.18, getCurrentTier() - 1));
      state.hero.consumables.fire_bomb -= 1;
      state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
      state.enemy.burn = 2;
      SFX.crit();
      emit("fx", { target: "enemy", text: `-${dmg}`, kind: "crit", flash: "crit" });
      emit("shake", "enemy");
      addLog(`<b>БАБАХ!</b> Огненная бомба наносит <b>${dmg}</b> урона и поджигает врага!`, "combat-player");
      if (state.enemy.hp <= 0) {
        handleEnemyDefeated();
        return true;
      }
      enemyTurn();
      return true;
    }

    save();
    emit("update");
    return true;
  }

  function resolveEventChoice(effect) {
    if (state.phase !== "event") return;
    const s = getHeroStats();
    const tier = getCurrentTier();
    SFX.tap();

    switch (effect) {
      case "altar_sacrifice": {
        const cost = Math.max(5, Math.round(s.maxHp * 0.22));
        state.hero.hp = Math.max(1, state.hero.hp - cost);
        state.hero.baseAtk += 2;
        SFX.hurt();
        addLog(`Вы проливаете кровь (-${cost} HP). Тёмная сила вливается в клинок: <b>+2 АТК навсегда</b>!`, "loot");
        break;
      }
      case "altar_pray": {
        const mpGain = Math.round(s.maxMp * 0.45);
        state.hero.mp = Math.min(s.maxMp, state.hero.mp + mpGain);
        SFX.magic();
        addLog(`Тихая молитва наполняет разум покоем: <b>+${mpGain} MP</b>.`, "heal");
        break;
      }
      case "chest_pick": {
        const chance = 0.62 + s.crit / 200;
        if (Math.random() < chance) {
          const item = generateLoot(tier, "rare");
          state.hero.inventory.push(item);
          SFX.coin();
          addLog(`Успешный взлом! Внутри вы находите <b>${item.name}</b>.`, "loot");
        } else {
          const dmg = Math.round(8 * Math.pow(1.16, tier - 1));
          state.hero.hp = Math.max(1, state.hero.hp - dmg);
          SFX.hurt();
          addLog(`Ловушка сработала (-${dmg} HP), сундук оказался пуст.`, "combat-enemy");
        }
        break;
      }
      case "chest_smash": {
        const dmg = Math.round(10 * Math.pow(1.16, tier - 1));
        state.hero.hp = Math.max(1, state.hero.hp - dmg);
        const item = generateLoot(tier, "rare");
        state.hero.inventory.push(item);
        SFX.hit();
        addLog(`Вы разбиваете замок (-${dmg} HP от игл), но забираете <b>${item.name}</b>!`, "loot");
        break;
      }
      case "merc_help": {
        if (state.hero.consumables.hp_potion > 0) {
          state.hero.consumables.hp_potion -= 1;
          const item = generateLoot(tier, "rare");
          const gold = Math.round(18 * Math.pow(1.14, tier - 1));
          const orns = Math.round(12 * Math.pow(1.15, tier - 1));
          state.hero.inventory.push(item);
          state.gold += gold;
          state.orns += orns;
          SFX.coin();
          addLog(`Наёмник благодарит вас и отдаёт <b>${item.name}</b>, <b>+${gold} з.</b> и <b>+${orns} 🌅</b>!`, "loot");
        } else {
          addLog("У вас нет зелья здоровья. Наёмник лишь устало кивает.", "system");
        }
        break;
      }
      case "merc_rob": {
        const gold = Math.round(20 * Math.pow(1.14, tier - 1));
        state.gold += gold;
        SFX.coin();
        if (Math.random() < 0.45) {
          const dmg = Math.round(9 * Math.pow(1.15, tier - 1));
          state.hero.hp = Math.max(1, state.hero.hp - dmg);
          addLog(`Вы забираете <b>${gold} з.</b>, но наёмник ранит вас (-${dmg} HP)!`, "combat-enemy");
        } else {
          addLog(`Вы тихо забираете <b>${gold} з.</b> и уходите во мрак.`, "loot");
        }
        break;
      }
      case "lib_study": {
        const xp = Math.round(24 * Math.pow(1.14, tier - 1));
        const orns = Math.round(10 * Math.pow(1.15, tier - 1));
        state.orns += orns;
        state.hero.baseMaxMp += 3;
        state.hero.mp = Math.min(getHeroStats().maxMp, state.hero.mp + 6);
        addLog(`Древние руны расширяют ваш разум: <b>+3 Макс. MP</b>, <b>+${orns} 🌅</b> и <b>+${xp} XP</b>!`, "loot");
        gainXp(xp);
        break;
      }
      case "lib_gold": {
        const gold = Math.round(22 * Math.pow(1.14, tier - 1));
        state.gold += gold;
        SFX.coin();
        addLog(`Между страницами спрятан кошель: <b>+${gold} з.</b>.`, "loot");
        break;
      }
      case "fountain_drink": {
        if (Math.random() < 0.72) {
          const heal = Math.round(s.maxHp * 0.5);
          state.hero.hp = Math.min(s.maxHp, state.hero.hp + heal);
          SFX.heal();
          addLog(`Вода затягивает раны: <b>+${heal} HP</b>!`, "heal");
        } else {
          const dmg = Math.round(10 * Math.pow(1.16, tier - 1));
          state.hero.hp = Math.max(1, state.hero.hp - dmg);
          SFX.hurt();
          addLog(`Вода отравлена пеплом! Вы теряете <b>-${dmg} HP</b>.`, "combat-enemy");
        }
        break;
      }
      case "fountain_coin": {
        if (state.gold >= 20) {
          state.gold -= 20;
          state.hero.baseDef += 2;
          SFX.magic();
          addLog("Монета тонет в сиянии. Вы получаете <b>+2 ЗАЩ навсегда</b>!", "loot");
        } else {
          addLog("Недостаточно золота (нужно 20).", "system");
          emit("update");
          return;
        }
        break;
      }
      case "cart_loot": {
        const gold = Math.round(16 * Math.pow(1.14, tier - 1));
        const orns = Math.round(9 * Math.pow(1.15, tier - 1));
        state.gold += gold;
        state.orns += orns;
        state.hero.consumables.hp_potion += 1;
        SFX.coin();
        addLog(`Среди обломков вы находите <b>+${gold} з.</b>, <b>+${orns} 🌅</b> и <b>Зелье здоровья</b>!`, "loot");
        break;
      }
      default:
        addLog("Вы осторожно уходите и продолжаете путь.", "system");
    }

    finishEncounter();
  }

  function campfireAction(choice) {
    if (state.phase !== "campfire") return;
    const s = getHeroStats();
    const tier = getCurrentTier();

    if (choice === "rest") {
      const heal = Math.round(s.maxHp * 0.55);
      const mana = Math.round(s.maxMp * 0.55);
      state.hero.hp = Math.min(s.maxHp, state.hero.hp + heal);
      state.hero.mp = Math.min(s.maxMp, state.hero.mp + mana);
      SFX.heal();
      addLog(`Вы отдыхаете у пламени: <b>+${heal} HP</b> и <b>+${mana} MP</b>.`, "heal");
    } else if (choice === "rekindle") {
      state.torch = Math.min(100, state.torch + 55);
      const heal = Math.round(s.maxHp * 0.25);
      state.hero.hp = Math.min(s.maxHp, state.hero.hp + heal);
      SFX.heal();
      addLog(`Вы разжигаете факел от костра (свет: <b>${state.torch}%</b>) и лечите <b>+${heal} HP</b>.`, "heal");
    } else if (choice === "sharpen") {
      state.hero.baseAtk += 2;
      SFX.hit();
      addLog("Вы точите клинок у костра: <b>+2 АТК навсегда</b>!", "loot");
    } else if (choice === "meditate") {
      const xp = Math.round(25 * Math.pow(1.14, tier - 1));
      state.hero.baseMaxHp += 5;
      state.hero.hp += 5;
      addLog(`Медитация укрепляет дух: <b>+5 Макс. HP</b> и <b>+${xp} XP</b>.`, "loot");
      gainXp(xp);
    }
    finishEncounter();
  }

  function buyMerchantItem(index) {
    if (state.phase !== "merchant") return;
    const entry = state.merchantStock[index];
    if (!entry || entry.sold) return;
    if (state.gold < entry.price) {
      addLog("Недостаточно золота!", "system");
      emit("update");
      return;
    }
    state.gold -= entry.price;
    entry.sold = true;
    SFX.coin();

    if (entry.kind === "consumable") {
      state.hero.consumables[entry.id] = (state.hero.consumables[entry.id] || 0) + 1;
      addLog(`Куплено: <b>${entry.name}</b> за ${entry.price} золота.`, "loot");
    } else {
      state.hero.inventory.push(entry.item);
      addLog(`Куплено: <b>${entry.item.name}</b> — добавлено в инвентарь.`, "loot");
    }
    save();
    emit("update");
  }

  function leaveMerchant() {
    if (state.phase !== "merchant") return;
    SFX.tap();
    addLog("Вы прощаетесь с торговцем и продолжаете путь.", "system");
    finishEncounter();
  }

  function equipItem(itemId) {
    const idx = state.hero.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = state.hero.inventory[idx];
    const maxGearTier = Math.max(1, getActiveClass().tier);
    if ((item.tier || 1) > maxGearTier) {
      addLog(`Нельзя надеть <b>${item.name}</b> (★${item.tier}): требуется класс не ниже ★${item.tier}.`, "system");
      emit("update");
      return;
    }
    const prev = state.hero.equipment[item.slot];
    state.hero.inventory.splice(idx, 1);
    if (prev) state.hero.inventory.push(prev);
    state.hero.equipment[item.slot] = item;
    clampVitals();
    SFX.tap();
    addLog(`Экипировано: <b>${item.name}</b>.`, "system");
    save();
    emit("update");
  }

  function sellItem(itemId) {
    const idx = state.hero.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = state.hero.inventory[idx];
    const sellPrice = Math.max(4, Math.round(item.value * 0.6));
    state.hero.inventory.splice(idx, 1);
    state.gold += sellPrice;
    SFX.coin();
    addLog(`Продано: <b>${item.name}</b> за <b>${sellPrice} з.</b>.`, "loot");
    save();
    emit("update");
  }

  function triggerGameOver() {
    state.phase = "gameover";
    SFX.death();
    updateBestRun(false);
    clearSave();
    emit("end", { victory: false });
  }

  function triggerVictory() {
    state.phase = "victory";
    SFX.levelUp();
    updateBestRun(true);
    clearSave();
    emit("end", { victory: true });
  }

  function abandonRun() {
    clearSave();
    state = null;
    emit("reset");
  }

  function exportSavePayload() {
    const current = state || loadSave();
    if (!current) return null;
    return JSON.stringify({
      app: "ash_roguelike",
      version: 6,
      savedAt: new Date().toISOString(),
      save: current,
      best: getBestRun()
    }, null, 2);
  }

  function importSavePayload(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      const loaded = parsed && parsed.save ? parsed.save : parsed;
      if (!loaded || !loaded.hero || !loaded.hero.activeClassId || !Array.isArray(loaded.hero.unlockedClasses)) {
        return { ok: false, error: "Неверный формат файла сохранения." };
      }
      state = loaded;
      save();
      if (parsed && parsed.best) {
        try {
          localStorage.setItem(BEST_KEY, JSON.stringify(parsed.best));
        } catch (_) {}
      }
      emit("update");
      return { ok: true };
    } catch (_) {
      return { ok: false, error: "Не удалось прочитать файл сохранения." };
    }
  }

  return {
    getState: () => state,
    getHeroStats,
    getSubLocation,
    getRegion,
    getClassDef,
    getActiveClass,
    getSkillDef,
    canUnlockClass,
    unlockClass,
    switchClass,
    getRestCost,
    getForgeCost,
    getAvailableContracts,
    getBestRun,
    hasSave: () => !!loadSave(),
    getSaveSummary() {
      const s = loadSave();
      if (!s) return null;
      const cls = CLASSES_DATA.getClass(s.hero.activeClassId);
      const where = s.mode === "dungeon"
        ? `Бездна (Этаж ${s.floor}/1000)`
        : WORLD_DATA.getSubLocation(s.locationId).name;
      return `${cls.name} (★${cls.tier}) • Ур. ${s.hero.level} • ${where}`;
    },
    manualSave() {
      save();
      addLog("Прогресс сохранён в памяти устройства.", "system");
      emit("update");
    },
    getRates: () => ({ ...rates }),
    setRate(key, val) {
      if (key !== "xp" && key !== "orns") return;
      rates[key] = Math.max(1, Math.min(20, Number(val) || 1));
      try {
        localStorage.setItem(RATES_KEY, JSON.stringify(rates));
      } catch (_) {}
      emit("update");
    },
    exportSavePayload,
    importSavePayload,
    subscribe,
    startNewRun,
    resumeRun,
    travelTo,
    exploreWild,
    huntWild,
    campWild,
    townRest,
    townForge,
    buyTownShopItem,
    takeContract,
    claimContract,
    enterDungeon,
    exitDungeonToWorld,
    enterNextRoom,
    descendNextFloor,
    combatAction,
    useConsumable,
    resolveEventChoice,
    campfireAction,
    buyMerchantItem,
    leaveMerchant,
    equipItem,
    sellItem,
    abandonRun
  };
})();
