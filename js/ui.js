(() => {
  const $ = (id) => document.getElementById(id);

  const screens = {
    start: $("screen-start"),
    game: $("screen-game"),
    end: $("screen-end")
  };

  let activeModal = null;
  let lastLogId = null;
  let selectedRegionId = "r1";
  let mapDrillRegionId = null; // null = 6-region World Map, string = 12 sub-locations inside region
  let ornaBranchIdx = 0;
  let ornaInspectId = null;
  let ornaInspectTab = null; // "skills" | "passive" | null
  let combatDrawer = null; // "skills" | "items" | null
  let combatLogOpen = false;
  let lastCombatSkillId = null;

  function initChromeIcons() {
    $("start-emblem").innerHTML = ICONS.svg("sword", "ico-xl");
    $("ico-gold").innerHTML = ICONS.svg("gold");
    $("ico-sunset").innerHTML = ICONS.svg("sunset");
    $("lbl-hp").innerHTML = `${ICONS.svg("heart")} HP`;
    $("lbl-mp").innerHTML = `${ICONS.svg("mana")} MP`;
    $("btn-sound").innerHTML = ICONS.svg("soundOn");
    $("btn-menu").innerHTML = ICONS.svg("menu");
    $("modal-close").innerHTML = ICONS.svg("close");
    $("nav-ico-inv").innerHTML = ICONS.svg("bag");
    $("nav-ico-cls").innerHTML = ICONS.svg("star");
    $("nav-ico-chr").innerHTML = ICONS.svg("scroll");
    $("nav-ico-map").innerHTML = ICONS.svg("map");
  }

  function showScreen(name) {
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    screens[name].classList.add("active");
  }

  function formatItemStats(item) {
    const parts = [];
    if (item.atk) parts.push(`АТК +${item.atk}`);
    if (item.def) parts.push(`ЗАЩ +${item.def}`);
    if (item.hp) parts.push(`HP +${item.hp}`);
    if (item.mp) parts.push(`MP +${item.mp}`);
    if (item.crit) parts.push(`КРИТ +${item.crit}%`);
    if (item.dodge) parts.push(`УКЛ +${item.dodge}%`);
    return parts.join(" • ");
  }

  function slotLabel(slot) {
    if (slot === "weapon") return "Оружие";
    if (slot === "armor") return "Броня";
    return "Реликвия";
  }

  function renderStartScreen() {
    $("app").dataset.biome = "town";
    const list = $("class-list");
    list.innerHTML = "";

    const novice = CLASSES_DATA.getClass("novice");
    const btn = document.createElement("button");
    btn.className = "class-card";
    btn.style.borderColor = "var(--border-gold)";
    btn.innerHTML = `
      <div class="class-card-head">
        <div class="class-icon">${ICONS.classIcon(novice.id)}</div>
        <div>
          <div class="class-title">Начать поход: ${novice.name} <span class="badge">Центр Кольца</span></div>
          <div class="class-desc">${novice.desc}</div>
        </div>
      </div>
      <div class="class-stats">
        <span class="stat-chip">${ICONS.svg("heart")} ${novice.hp}</span>
        <span class="stat-chip">${ICONS.svg("mana")} ${novice.mp}</span>
        <span class="stat-chip">${ICONS.svg("sword")} ${novice.atk}</span>
        <span class="stat-chip">${ICONS.svg("shield")} ${novice.def}</span>
        <span class="stat-chip">${ICONS.svg("star")} 7 лучей + 7 мультиклассов</span>
      </div>
    `;
    btn.addEventListener("click", () => {
      SFX.tap();
      lastLogId = null;
      GameEngine.startNewRun();
      showScreen("game");
    });
    list.appendChild(btn);

    const resumeBox = $("resume-container");
    const summary = GameEngine.getSaveSummary();
    if (summary) {
      resumeBox.classList.remove("hidden");
      $("resume-info").textContent = summary;
    } else {
      resumeBox.classList.add("hidden");
    }

    const best = GameEngine.getBestRun();
    $("best-run-info").textContent = best
      ? `Лучшая летопись: ${best.className} • Этаж ${best.floor}/1000 • Побед: ${best.kills}`
      : "Кольцо Судеб (★1–★20 + мультиклассы) • 6 регионов (72 зоны) • 1000 этажей Бездны";

    const importBtn = makeBtn(
      `${ICONS.svg("scroll")} Загрузить сохранение с устройства (.json)`,
      "Восстановить прогресс из резервного файла",
      "btn-block",
      () => triggerImportSave(true)
    );
    importBtn.style.marginTop = "6px";
    list.appendChild(importBtn);
  }

  function downloadSaveFile() {
    const payload = GameEngine.exportSavePayload();
    if (!payload) return;
    const st = GameEngine.getState();
    const lvl = st ? st.hero.level : 1;
    const flr = st ? st.unlockedFloor : 1;
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ash_save_lvl${lvl}_fl${flr}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function triggerImportSave(fromStart = false) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = GameEngine.importSavePayload(String(reader.result || ""));
        if (!res.ok) {
          alert(res.error);
          return;
        }
        SFX.levelUp();
        lastLogId = null;
        if (fromStart) showScreen("game");
        else closeModal();
      };
      reader.readAsText(file);
    });
    input.click();
  }

  function hasAnyUnlockableClass() {
    return CLASSES_DATA.classes.some((c) => GameEngine.canUnlockClass(c.id).ok);
  }

  function renderHud(state) {
    const h = state.hero;
    const cls = GameEngine.getActiveClass();
    const s = GameEngine.getHeroStats();

    if (state.mode === "dungeon") {
      $("app").dataset.biome = "dungeon";
    } else {
      const reg = GameEngine.getRegion(state.regionId);
      $("app").dataset.biome = reg.biome || "town";
    }

    $("hud-icon").innerHTML = ICONS.classIcon(cls.id);
    $("hud-name").textContent = cls.name;
    $("hud-lvl").textContent = cls.tier === 0 ? `Ур. ${h.level} • Старт` : `Ур. ${h.level} • ★${cls.tier}`;

    $("mini-atk").innerHTML = `${ICONS.svg("sword")}<b>${s.atk}</b>`;
    $("mini-def").innerHTML = `${ICONS.svg("shield")}<b>${s.def}</b>`;
    $("mini-crit").innerHTML = `${ICONS.svg("crit")}<b>${s.crit}%</b>`;

    $("hud-gold").textContent = state.gold;
    $("hud-orns").textContent = state.orns;

    $("hp-text").textContent = h.barrier > 0 ? `${h.hp}/${s.maxHp} (+${h.barrier})` : `${h.hp}/${s.maxHp}`;
    $("hp-bar").style.width = `${Math.max(0, Math.min(100, (h.hp / s.maxHp) * 100))}%`;

    $("mp-text").textContent = `${h.mp}/${s.maxMp}`;
    $("mp-bar").style.width = `${Math.max(0, Math.min(100, (h.mp / s.maxMp) * 100))}%`;

    $("xp-bar").style.width = `${Math.min(100, (h.xp / h.xpToNext) * 100)}%`;

    const sceneBadge = $("scene-badge");
    if (state.mode === "dungeon") {
      const info = DUNGEON_DATA.getFloorInfo(state.floor);
      $("scene-icon").innerHTML = ICONS.svg("gate");
      $("hud-floor").textContent = `Бездна • Эт. ${state.floor}/1000: ${info.name}`;
      $("scene-sub").textContent = `Комната ${Math.min(state.roomIndex + 1, state.rooms.length)}/${state.rooms.length} • ${DUNGEON_DATA.getTorchModifiers(state.torch).label}`;
      $("nav-map-label").textContent = "Этаж";
      sceneBadge.classList.remove("hidden");
      sceneBadge.innerHTML = `${ICONS.svg("flame")} ${state.torch}%`;
    } else {
      const loc = GameEngine.getSubLocation(state.locationId);
      const reg = GameEngine.getRegion(loc.regionId);
      $("scene-icon").innerHTML = ICONS.locationIcon(loc.id);
      $("hud-floor").textContent = loc.name;
      $("scene-sub").textContent = `День ${state.day} • ${reg.shortName} • ${loc.danger}`;
      $("nav-map-label").textContent = "Мир";

      if (state.activeContract) {
        const c = state.activeContract;
        sceneBadge.classList.remove("hidden");
        sceneBadge.textContent = c.progress >= c.targetKills
          ? "Контракт готов!"
          : `Контракт: ${c.progress}/${c.targetKills}`;
      } else {
        sceneBadge.classList.add("hidden");
      }
    }

    const totalBag =
      h.inventory.length +
      (h.consumables.hp_potion || 0) +
      (h.consumables.mp_potion || 0) +
      (h.consumables.fire_bomb || 0) +
      (h.consumables.torch_oil || 0);
    $("inv-count").textContent = totalBag;

    const canUpgrade = hasAnyUnlockableClass();
    $("btn-classes").innerHTML = canUpgrade
      ? `${ICONS.svg("star")} Классы <span class="tab-badge">!</span>`
      : `${ICONS.svg("star")} Классы`;
  }

  function renderEnemy(state) {
    const arena = $("battle-arena");
    const logBox = $("log-container");
    const e = state.enemy;
    if (state.phase !== "combat" || !e) {
      arena.classList.add("hidden");
      logBox.classList.remove("hidden");
      combatDrawer = null;
      return;
    }

    arena.classList.remove("hidden");
    logBox.classList.toggle("hidden", !combatLogOpen);
    $("btn-toggle-log").innerHTML = ICONS.svg("scroll");

    const h = state.hero;
    const cls = GameEngine.getActiveClass();
    const s = GameEngine.getHeroStats();

    const enemyTitle = e.isMegaBoss ? `${e.name} (Мега-Босс)` : e.isBoss ? `${e.name} (Босс)` : e.name;
    const enemyTierBadge = e.tier ? ` • Ур. ${e.level || 1} (★${e.tier}${e.isBoss ? " Пик" : ""})` : "";
    $("enemy-name").textContent = `${enemyTitle}${enemyTierBadge}`;
    const intentText = e.stunned > 0
      ? "Оглушён — пропустит ход"
      : e.intent.dmg > 0
        ? `Намерение: ${e.intent.label} (~${e.intent.dmg})`
        : `Намерение: ${e.intent.label}`;
    $("enemy-intent").textContent = intentText;

    // Sprites
    const heroBox = $("arena-hero-sprite");
    heroBox.innerHTML = ICONS.classSprite(cls.id);

    const minionBox = $("arena-minion-sprite");
    if (h.minion && h.minion.turns > 0) {
      minionBox.classList.remove("hidden");
      minionBox.innerHTML = `<img class="px-sprite" src="assets/sprites/minion.png" alt="" draggable="false" />`;
    } else {
      minionBox.classList.add("hidden");
    }

    const enemyBox = $("arena-enemy-sprite");
    enemyBox.innerHTML = ICONS.enemySprite(e, e.isBoss ? "boss-scale" : "");

    // Arena bars
    $("arena-hp-text").textContent = h.barrier > 0 ? `${h.hp}+${h.barrier}` : `${h.hp}/${s.maxHp}`;
    $("arena-hp-bar").style.width = `${Math.max(0, Math.min(100, (h.hp / s.maxHp) * 100))}%`;
    $("arena-mp-text").textContent = `${h.mp}/${s.maxMp}`;
    $("arena-mp-bar").style.width = `${Math.max(0, Math.min(100, (h.mp / s.maxMp) * 100))}%`;
    $("enemy-hp-text").textContent = `${e.hp}/${e.maxHp}`;
    $("enemy-hp-bar").style.width = `${Math.max(0, (e.hp / e.maxHp) * 100)}%`;

    // Status pills
    const statuses = $("enemy-statuses");
    statuses.innerHTML = "";
    if (e.affix) statuses.innerHTML += `<span class="status-pill">${e.affix.label}</span>`;
    if (e.stunned > 0) statuses.innerHTML += `<span class="status-pill">${ICONS.svg("bolt")} Огл. (${e.stunned})</span>`;
    if (e.poison > 0) statuses.innerHTML += `<span class="status-pill">${ICONS.svg("poison")} Яд (${e.poison})</span>`;
    if (e.burn > 0) statuses.innerHTML += `<span class="status-pill">${ICONS.svg("flame")} Ожог (${e.burn})</span>`;
    if (e.bleed > 0) statuses.innerHTML += `<span class="status-pill">${ICONS.svg("axe")} Кровь (${e.bleed})</span>`;
    if (e.marked > 0) statuses.innerHTML += `<span class="status-pill">${ICONS.svg("bow")} Метка (${e.marked})</span>`;
    if (e.weakened) statuses.innerHTML += `<span class="status-pill">${ICONS.svg("skull")} -20%</span>`;

    // Last log line on arena
    const logs = state.logs || [];
    const lastLog = logs.length ? logs[logs.length - 1].text : "Бой начался!";
    $("arena-last-log").innerHTML = lastLog;

    // Combat drawer (Skills / Items overlay)
    const drawer = $("combat-drawer");
    drawer.innerHTML = "";
    if (!combatDrawer) {
      drawer.classList.add("hidden");
      return;
    }
    drawer.classList.remove("hidden");
    const grid = document.createElement("div");
    grid.className = "combat-drawer-grid";

    if (combatDrawer === "skills") {
      cls.skills.forEach((sk) => {
        grid.appendChild(
          makeBtn(
            `${ICONS.svg("bolt")} ${sk.name}`,
            `${sk.mpCost} MP`,
            sk.kind === "buff" ? "btn-heal" : "btn-magic",
            () => {
              lastCombatSkillId = sk.id;
              combatDrawer = null;
              GameEngine.combatAction("skill", sk.id);
            },
            h.mp < sk.mpCost
          )
        );
      });
    } else if (combatDrawer === "items") {
      const items = [
        { id: "hp_potion", name: "Зелье HP", desc: "+45% HP", ico: "potion", cls: "btn-heal" },
        { id: "mp_potion", name: "Эликсир MP", desc: "+55% MP", ico: "mana", cls: "btn-magic" },
        { id: "fire_bomb", name: "Огненная бомба", desc: "Урон огнём", ico: "bomb", cls: "btn-danger" },
        { id: "torch_oil", name: "Масло факела", desc: "+50% света", ico: "flame", cls: "btn-gold" }
      ];
      items.forEach((it) => {
        const cnt = h.consumables[it.id] || 0;
        grid.appendChild(
          makeBtn(
            `${ICONS.svg(it.ico)} ${it.name} (${cnt})`,
            it.desc,
            it.cls,
            () => {
              combatDrawer = null;
              GameEngine.useConsumable(it.id);
            },
            cnt <= 0
          )
        );
      });
    }

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "combat-drawer-close";
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", () => {
      SFX.tap();
      combatDrawer = null;
      renderEnemy(GameEngine.getState());
    });
    drawer.append(grid, closeBtn);
  }

  function renderLogs(state) {
    const box = $("log-container");
    const logs = state.logs || [];
    if (logs.length === 0) {
      box.innerHTML = "";
      lastLogId = null;
      return;
    }

    const lastIdx = lastLogId ? logs.findIndex((e) => e.id === lastLogId) : -1;
    if (box.children.length === 0 || lastIdx === -1) {
      box.innerHTML = "";
      logs.forEach((entry) => appendLogEl(box, entry));
    } else if (lastIdx < logs.length - 1) {
      logs.slice(lastIdx + 1).forEach((entry) => appendLogEl(box, entry));
      while (box.children.length > 80) {
        box.removeChild(box.firstChild);
      }
    }

    lastLogId = logs[logs.length - 1].id;
    box.scrollTop = box.scrollHeight;
  }

  function appendLogEl(container, entry) {
    const div = document.createElement("div");
    div.className = `log-entry ${entry.type}`;
    div.innerHTML = entry.text;
    container.appendChild(div);
  }

  function makeBtn(labelHtml, sub, cls, onClick, disabled = false) {
    const b = document.createElement("button");
    b.className = `btn ${cls || ""}`;
    b.disabled = disabled;
    b.innerHTML = `<span>${labelHtml}</span>${sub ? `<small>${sub}</small>` : ""}`;
    b.addEventListener("click", onClick);
    return b;
  }

  function renderActions(state) {
    const grid = $("actions-grid");
    grid.innerHTML = "";
    grid.classList.remove("single-col");

    if (state.phase === "world") {
      const loc = GameEngine.getSubLocation(state.locationId);

      if (loc.type === "town") {
        const restCost = GameEngine.getRestCost();
        const forgeCost = GameEngine.getForgeCost();
        const c = state.activeContract;
        const contractDone = c && c.progress >= c.targetKills;
        const contractSub = contractDone
          ? "Готово! Забрать награду"
          : c
            ? `${c.progress}/${c.targetKills}`
            : "Задания (+Монеты Заката)";

        grid.appendChild(makeBtn(`${ICONS.svg("tavern")} Таверна`, `Полный HP/MP • ${restCost} з.`, "btn-heal", () => GameEngine.townRest(), state.gold < restCost));
        grid.appendChild(makeBtn(`${ICONS.svg("bag")} Лавка`, "Зелья, масло, вещи", "btn-gold", () => openModal("town_shop")));
        grid.appendChild(makeBtn(`${ICONS.svg("anvil")} Кузница`, `+2 АТК +1 ЗАЩ • ${forgeCost} з.`, "", () => GameEngine.townForge(), state.gold < forgeCost));
        grid.appendChild(makeBtn(`${ICONS.svg("scroll")} Контракты`, contractSub, contractDone ? "btn-gold" : "btn-magic", () => openModal("contracts")));
        grid.appendChild(makeBtn(`${ICONS.svg("map")} Карта мира (6 регионов • 72 зоны)`, "Путешествие и спуск в Бездну", "btn-gold btn-span-2", () => openModal("map")));
      } else if (loc.type === "wild") {
        grid.appendChild(makeBtn(`${ICONS.svg("compass")} Исследовать`, "События, тайники, бои", "btn-gold", () => GameEngine.exploreWild()));
        grid.appendChild(makeBtn(`${ICONS.svg("sword")} Охотиться`, `Враги ${loc.danger}`, "btn-danger", () => GameEngine.huntWild()));
        grid.appendChild(makeBtn(`${ICONS.svg("flame")} Лагерь`, "+38% HP/MP (риск)", "btn-heal", () => GameEngine.campWild()));
        grid.appendChild(makeBtn(`${ICONS.svg("map")} Карта мира`, "Сменить локацию / регион", "", () => openModal("map")));
      } else if (loc.type === "dungeon_gate") {
        grid.classList.add("single-col");
        const info = DUNGEON_DATA.getFloorInfo(state.unlockedFloor);
        grid.appendChild(
          makeBtn(
            `${ICONS.svg("gate")} Спуститься в Бездну (Этаж ${state.unlockedFloor}/1000)`,
            `${info.name} • 10 комнат`,
            "btn-danger",
            () => GameEngine.enterDungeon(state.unlockedFloor)
          )
        );
        if (state.unlockedFloor > 1) {
          grid.appendChild(makeBtn(`${ICONS.svg("scroll")} Чекпоинты Бездны (до эт. ${state.unlockedFloor})`, "Выбрать этаж спуска", "btn-gold", () => openModal("dungeon_floors")));
        }
        grid.appendChild(makeBtn(`${ICONS.svg("map")} Карта мира`, "Вернуться в Приют или регионы", "", () => openModal("map")));
      }
    } else if (state.phase === "explore") {
      const next = state.rooms[state.roomIndex];
      const label = next ? `${ICONS.svg(next.icon || "compass")} ${next.label}` : "Далее";
      const sub = next ? `Комната ${state.roomIndex + 1}/${state.rooms.length}` : "";
      grid.appendChild(makeBtn(label, sub, "btn-gold", () => GameEngine.enterNextRoom()));
      grid.appendChild(makeBtn(`${ICONS.svg("sun")} На поверхность`, "Выйти из Бездны", "", () => GameEngine.exitDungeonToWorld()));
    } else if (state.phase === "floor_cleared") {
      grid.classList.add("single-col");
      if (state.floor < DUNGEON_DATA.MAX_FLOOR) {
        const nextInfo = DUNGEON_DATA.getFloorInfo(state.floor + 1);
        const isCheckupNext = (state.floor + 1) % 10 === 0;
        grid.appendChild(
          makeBtn(
            `${ICONS.svg("gate")} Этаж ${state.floor + 1}: ${nextInfo.name}`,
            isCheckupNext ? "10 боёв • Чекап и Мега-Босс!" : "10 волн боя без передышки",
            "btn-danger",
            () => GameEngine.descendNextFloor()
          )
        );
      }
      grid.appendChild(
        makeBtn(
          `${ICONS.svg("sun")} Вернуться на поверхность`,
          "Заглянуть в Приют с добычей",
          "btn-gold",
          () => GameEngine.exitDungeonToWorld()
        )
      );
    } else if (state.phase === "combat") {
      grid.classList.add("orna-combat-grid");
      const h = state.hero;
      const cls = GameEngine.getActiveClass();
      const e = state.enemy;
      const quickSkill = cls.skills.find((s) => s.id === lastCombatSkillId) || cls.skills[0];

      // Row 1 (2 buttons): Quick Skill | Attack
      const row1 = document.createElement("div");
      row1.className = "orna-act-row-2";
      row1.appendChild(
        makeBtn(
          `${ICONS.svg("bolt")} ${quickSkill.name}`,
          `${quickSkill.mpCost} MP`,
          quickSkill.kind === "buff" ? "btn-heal" : "btn-magic",
          () => {
            lastCombatSkillId = quickSkill.id;
            combatDrawer = null;
            GameEngine.combatAction("skill", quickSkill.id);
          },
          h.mp < quickSkill.mpCost
        )
      );
      row1.appendChild(
        makeBtn(`${ICONS.svg("sword")} АТАКА`, "+2 MP", "btn-danger", () => {
          combatDrawer = null;
          GameEngine.combatAction("attack");
        })
      );

      // Row 2 (3 buttons): Defend | Flask | Skills
      const row2 = document.createElement("div");
      row2.className = "orna-act-row-3";
      row2.appendChild(
        makeBtn(`${ICONS.svg("shield")} Защита`, "+5 MP", "", () => {
          combatDrawer = null;
          GameEngine.combatAction("defend");
        })
      );
      const hpCnt = h.consumables.hp_potion || 0;
      row2.appendChild(
        makeBtn(`${ICONS.svg("potion")} Фляга (${hpCnt})`, "+45% HP", "btn-heal", () => {
          combatDrawer = null;
          GameEngine.useConsumable("hp_potion");
        }, hpCnt <= 0)
      );
      row2.appendChild(
        makeBtn(`${ICONS.svg("book")} Умения`, `${cls.skills.length} шт.`, combatDrawer === "skills" ? "btn-gold" : "", () => {
          SFX.tap();
          combatDrawer = combatDrawer === "skills" ? null : "skills";
          renderEnemy(GameEngine.getState());
          renderActions(GameEngine.getState());
        })
      );

      // Row 3 (2 buttons): Flee | Items
      const row3 = document.createElement("div");
      row3.className = "orna-act-row-2";
      row3.appendChild(
        makeBtn(`${ICONS.svg("flee")} Покинуть бой`, e.isBoss ? "Нельзя от босса" : "Шанс 65%", "", () => {
          combatDrawer = null;
          GameEngine.combatAction("flee");
        }, e.isBoss)
      );
      const totalItems = (h.consumables.hp_potion || 0) + (h.consumables.mp_potion || 0) + (h.consumables.fire_bomb || 0) + (h.consumables.torch_oil || 0);
      row3.appendChild(
        makeBtn(`${ICONS.svg("bag")} Предметы`, `${totalItems} шт.`, combatDrawer === "items" ? "btn-gold" : "", () => {
          SFX.tap();
          combatDrawer = combatDrawer === "items" ? null : "items";
          renderEnemy(GameEngine.getState());
          renderActions(GameEngine.getState());
        })
      );

      grid.append(row1, row2, row3);
    } else if (state.phase === "event") {
      grid.classList.add("single-col");
      state.currentEvent.choices.forEach((ch) => {
        grid.appendChild(makeBtn(ch.label, ch.sub, ch.style, () => GameEngine.resolveEventChoice(ch.effect)));
      });
    } else if (state.phase === "campfire") {
      grid.classList.add("single-col");
      grid.appendChild(makeBtn(`${ICONS.svg("flame")} Отдохнуть у костра`, "+55% HP и +55% MP", "btn-heal", () => GameEngine.campfireAction("rest")));
      if (state.mode === "dungeon") {
        grid.appendChild(makeBtn(`${ICONS.svg("sun")} Разжечь факел`, `+55% света (сейчас ${state.torch}%) и +25% HP`, "btn-gold", () => GameEngine.campfireAction("rekindle")));
      }
      grid.appendChild(makeBtn(`${ICONS.svg("anvil")} Наточить оружие`, "+2 АТК навсегда", "btn-gold", () => GameEngine.campfireAction("sharpen")));
      grid.appendChild(makeBtn(`${ICONS.svg("book")} Медитировать`, "+5 Макс. HP и опыт", "btn-magic", () => GameEngine.campfireAction("meditate")));
    } else if (state.phase === "merchant") {
      grid.classList.add("single-col");
      grid.appendChild(makeBtn(`${ICONS.svg("bag")} Открыть лавку торговца`, `У вас ${state.gold} золота`, "btn-gold", () => openModal("merchant")));
      grid.appendChild(makeBtn("Уйти дальше", "Покинуть торговца", "", () => GameEngine.leaveMerchant()));
    }
  }

  function openModal(type) {
    activeModal = type;
    const state = GameEngine.getState();
    if (type === "map" && state) {
      selectedRegionId = state.regionId;
      mapDrillRegionId = null;
    }
    const modalCard = document.querySelector(".modal-card");
    if (modalCard) modalCard.classList.toggle("orna-modal", type === "classes");
    if (type === "classes" && state) {
      const activeCls = GameEngine.getActiveClass();
      const branches = CLASSES_DATA.branches;
      let branchId = activeCls.branch;
      if (activeCls.isMulticlass && activeCls.parents && activeCls.parents.length) {
        branchId = CLASSES_DATA.getClass(activeCls.parents[0]).branch;
      }
      const foundIdx = branches.findIndex((b) => b.id === branchId);
      ornaBranchIdx = foundIdx >= 0 ? foundIdx : 0;
      ornaInspectId = null;
      ornaInspectTab = null;
    }
    $("modal-overlay").classList.remove("hidden");
    renderModal();
  }

  function closeModal() {
    activeModal = null;
    $("modal-overlay").classList.add("hidden");
  }

  function renderShopList(body, stock, gold, onBuy, unlimitedConsumables = false) {
    stock.forEach((entry, idx) => {
      const card = document.createElement("div");
      card.className = "item-card";
      if (entry.kind === "consumable") {
        const ico = entry.id === "hp_potion" ? "potion" : entry.id === "mp_potion" ? "mana" : entry.id === "torch_oil" ? "flame" : "bomb";
        card.innerHTML = `
          <div class="item-info">
            <div class="item-name">${ICONS.svg(ico)} ${entry.name}</div>
            <div class="item-meta">${entry.desc}</div>
          </div>
        `;
      } else {
        const r = GAME_DATA.rarities[entry.item.rarity];
        card.innerHTML = `
          <div class="item-info">
            <div class="item-name ${r.color}">${entry.item.name}</div>
            <div class="item-meta">${slotLabel(entry.item.slot)} • ${formatItemStats(entry.item)}</div>
          </div>
        `;
      }
      const isSold = entry.sold && !(unlimitedConsumables && entry.kind === "consumable");
      const actions = document.createElement("div");
      actions.className = "item-actions";
      actions.appendChild(
        makeBtn(
          isSold ? "Куплено" : `${entry.price} ${ICONS.svg("gold")}`,
          "",
          "btn-sm btn-gold",
          () => onBuy(idx),
          isSold || gold < entry.price
        )
      );
      card.appendChild(actions);
      body.appendChild(card);
    });
  }

  // ===== ORNA-STYLE CLASS PATHS, TIER LADDER & INSPECT OVERLAY =====
  function renderClassTreeModal(title, body, state) {
    const h = state.hero;
    const activeCls = GameEngine.getActiveClass();
    const unlockedSet = new Set(h.unlockedClasses);
    const branches = CLASSES_DATA.branches;
    const nBranches = branches.length;
    const curBranch = branches[ornaBranchIdx];
    const prevBranch = branches[(ornaBranchIdx - 1 + nBranches) % nBranches];
    const nextBranch = branches[(ornaBranchIdx + 1) % nBranches];

    title.innerHTML = `${ICONS.svg("star")} Классы (${h.unlockedClasses.length}/${CLASSES_DATA.classes.length}) • ${ICONS.svg("sunset")} ${state.orns}`;

    // 1) Top Path Carousel: < Prev | Path Title | Next >
    const carousel = document.createElement("div");
    carousel.className = "orna-carousel";

    const btnPrev = document.createElement("button");
    btnPrev.type = "button";
    btnPrev.className = "orna-nav-side";
    btnPrev.innerHTML = `
      <span class="orna-nav-arrow">‹</span>
      <span class="orna-nav-side-inner">${ICONS.svg(prevBranch.icon)}<span>${prevBranch.name}</span></span>
    `;
    btnPrev.addEventListener("click", () => {
      SFX.tap();
      ornaBranchIdx = (ornaBranchIdx - 1 + nBranches) % nBranches;
      ornaInspectId = null;
      renderModal();
    });

    const centerInfo = document.createElement("div");
    centerInfo.className = "orna-nav-center";
    centerInfo.innerHTML = `
      <div class="orna-nav-sub">Путь класса</div>
      <div class="orna-nav-title" style="color:${curBranch.color}">${ICONS.svg(curBranch.icon)} ${curBranch.name}</div>
    `;

    const btnNext = document.createElement("button");
    btnNext.type = "button";
    btnNext.className = "orna-nav-side";
    btnNext.innerHTML = `
      <span class="orna-nav-side-inner">${ICONS.svg(nextBranch.icon)}<span>${nextBranch.name}</span></span>
      <span class="orna-nav-arrow">›</span>
    `;
    btnNext.addEventListener("click", () => {
      SFX.tap();
      ornaBranchIdx = (ornaBranchIdx + 1) % nBranches;
      ornaInspectId = null;
      renderModal();
    });

    carousel.append(btnPrev, centerInfo, btnNext);
    body.appendChild(carousel);

    // 2) Vertical Tier Ladder (Novice + ★1..★20 + adjacent multiclasses on even tiers)
    const ladder = document.createElement("div");
    ladder.className = "orna-ladder";

    function starsText(tier) {
      if (tier === 0) return "Старт";
      if (tier <= 4) return "★".repeat(tier);
      return `★ ${tier}`;
    }

    function buildClassCard(cls, compact = false) {
      const unlocked = unlockedSet.has(cls.id);
      const isActive = h.activeClassId === cls.id;
      const check = GameEngine.canUnlockClass(cls.id);

      const card = document.createElement("button");
      card.type = "button";
      card.className = [
        "orna-card",
        compact ? "orna-card-compact" : "",
        unlocked ? "unlocked" : check.ok ? "can-buy" : "locked",
        isActive ? "active-cls" : ""
      ].filter(Boolean).join(" ");

      const borderCol = isActive ? "#f2c972" : (unlocked || check.ok) ? cls.color : "#3c3035";
      card.style.borderColor = borderCol;

      let parentBadges = "";
      if (cls.isMulticlass && cls.parents) {
        const pBranches = [];
        cls.parents.slice(0, 2).forEach((pId) => {
          const pCls = CLASSES_DATA.getClass(pId);
          if (pCls && !pCls.isMulticlass) pBranches.push(ICONS.svg(pCls.iconKey));
        });
        if (pBranches.length) {
          parentBadges = `<div class="orna-card-parents">${pBranches.join("")}</div>`;
        }
      }

      const activeTag = isActive ? `<span class="badge">Активен</span>` : check.ok ? `<span class="badge">${cls.cost} 🌅</span>` : "";

      if (compact) {
        card.innerHTML = `
          ${parentBadges}
          <div class="orna-card-ico" style="border-color:${borderCol}">${ICONS.classIcon(cls.id)}</div>
          <div class="orna-card-name">${cls.name}</div>
          <div class="orna-card-counts">
            <span>⚔ ${cls.skills.length}</span>
            <span>✦ 1</span>
            ${activeTag}
          </div>
        `;
      } else {
        card.innerHTML = `
          <div class="orna-card-ico" style="border-color:${borderCol}">${ICONS.classIcon(cls.id)}</div>
          <div class="orna-card-info">
            <div class="orna-card-name">${cls.name} ${activeTag}</div>
            <div class="orna-card-desc">${cls.passive.name}: ${cls.passive.desc}</div>
            <div class="orna-card-counts">
              <span>${ICONS.svg("sword")} Умения: ${cls.skills.length}</span>
              <span>${ICONS.svg("star")} Способности: 1</span>
            </div>
          </div>
        `;
      }

      card.addEventListener("click", () => {
        SFX.tap();
        ornaInspectId = cls.id;
        ornaInspectTab = null;
        renderModal();
      });
      return card;
    }

    // Novice starter card at top
    const novice = CLASSES_DATA.getClass("novice");
    const novHead = document.createElement("div");
    novHead.className = "orna-tier-head";
    novHead.innerHTML = `<span class="orna-tier-stars">Основа</span><span class="orna-tier-lvl">Уровень 1</span>`;
    ladder.appendChild(novHead);
    ladder.appendChild(buildClassCard(novice, false));

    // Tiers 1..20 for current branch
    for (let t = 1; t <= CLASSES_DATA.MAX_TIER; t++) {
      const arrow = document.createElement("div");
      arrow.className = "orna-arrow-down";
      arrow.textContent = "⌄";
      ladder.appendChild(arrow);

      const mainCls = CLASSES_DATA.getClass(`${curBranch.id}_t${t}`);
      const head = document.createElement("div");
      head.className = "orna-tier-head";
      head.innerHTML = `
        <span class="orna-tier-stars">${starsText(t)}</span>
        <span class="orna-tier-lvl">Уровень ${mainCls.reqLevel}</span>
      `;
      ladder.appendChild(head);

      // Even tiers also show the adjacent multiclass branching from this path
      const adjMc = t % 2 === 0
        ? CLASSES_DATA.classes.find(
            (c) => c.isMulticlass && c.tier === t && c.parents && c.parents.includes(`${curBranch.id}_t${t - 1}`)
          )
        : null;

      if (adjMc) {
        const pair = document.createElement("div");
        pair.className = "orna-row-pair";
        pair.appendChild(buildClassCard(mainCls, true));
        pair.appendChild(buildClassCard(adjMc, true));
        ladder.appendChild(pair);
      } else {
        ladder.appendChild(buildClassCard(mainCls, false));
      }
    }
    body.appendChild(ladder);

    // 3) Orna-style Class Inspect Overlay (opens on card tap)
    if (ornaInspectId) {
      const cls = CLASSES_DATA.getClass(ornaInspectId);
      const unlocked = unlockedSet.has(cls.id);
      const isActive = h.activeClassId === cls.id;
      const check = GameEngine.canUnlockClass(cls.id);

      const overlay = document.createElement("div");
      overlay.className = "orna-inspect";

      const titleEl = document.createElement("div");
      titleEl.className = "orna-inspect-title";
      titleEl.style.color = cls.color;
      titleEl.textContent = cls.name;

      const icoEl = document.createElement("div");
      icoEl.className = "orna-inspect-ico";
      icoEl.style.borderColor = cls.color;
      icoEl.innerHTML = ICONS.classIcon(cls.id);

      const descEl = document.createElement("div");
      descEl.className = "orna-inspect-desc";
      descEl.textContent = cls.desc;

      const metaEl = document.createElement("div");
      metaEl.className = "orna-inspect-meta";
      const tierStr = cls.tier === 0 ? "Стартовый класс" : `${cls.isMulticlass ? "Мультикласс" : cls.branchName} • ★${cls.tier} • Треб. ур. ${cls.reqLevel}`;
      metaEl.textContent = tierStr;

      overlay.append(titleEl, icoEl, descEl, metaEl);

      // Action button: Switch / Unlock / Active
      if (isActive) {
        overlay.appendChild(makeBtn("АКТИВЕН", "", "btn-sm", () => {}, true));
      } else if (unlocked) {
        overlay.appendChild(
          makeBtn(
            "СМЕНИТЬ",
            state.phase === "combat" ? "Недоступно в бою" : "",
            "btn-sm btn-gold",
            () => {
              if (GameEngine.switchClass(cls.id)) {
                ornaInspectId = null;
                renderModal();
              }
            },
            state.phase === "combat"
          )
        );
      } else {
        overlay.appendChild(
          makeBtn(
            `ОТКРЫТЬ ЗА ${cls.cost} 🌅`,
            check.ok ? "Доступно для открытия" : check.reason,
            check.ok ? "btn-sm btn-magic" : "btn-sm",
            () => {
              if (GameEngine.unlockClass(cls.id)) {
                ornaInspectId = null;
                renderModal();
              }
            },
            !check.ok || state.phase === "combat"
          )
        );
      }

      // Stat difference preview vs currently active class (just like Orna)
      const statKeys = [
        ["hp", "Здоровье"],
        ["mp", "Мана"],
        ["atk", "АТК"],
        ["def", "ЗАЩ"],
        ["crit", "Крит"],
        ["dodge", "Укл"]
      ];
      const curBonus = activeCls.bonus || {};
      const newBonus = cls.bonus || {};
      const diffHtml = statKeys
        .map(([k, lbl]) => {
          const d = (newBonus[k] || 0) - (curBonus[k] || 0);
          if (!d) return "";
          const sign = d > 0 ? `+${d}` : `${d}`;
          return `<span class="${d > 0 ? "diff-pos" : "diff-neg"}">${lbl} ${sign}</span>`;
        })
        .filter(Boolean)
        .join("");
      if (diffHtml) {
        const diffEl = document.createElement("div");
        diffEl.className = "orna-stat-diff";
        diffEl.innerHTML = diffHtml;
        overlay.appendChild(diffEl);
      }

      // Expandable "УМЕНИЯ" and "СПОСОБНОСТИ" buttons
      const tabsWrap = document.createElement("div");
      tabsWrap.className = "orna-inspect-tabs";

      const skillsBtn = document.createElement("button");
      skillsBtn.type = "button";
      skillsBtn.className = `orna-tab-btn ${ornaInspectTab === "skills" ? "open" : ""}`;
      skillsBtn.innerHTML = `${ICONS.svg("sword")} УМЕНИЯ (${cls.skills.length})`;
      skillsBtn.addEventListener("click", () => {
        SFX.tap();
        ornaInspectTab = ornaInspectTab === "skills" ? null : "skills";
        renderModal();
      });
      tabsWrap.appendChild(skillsBtn);

      if (ornaInspectTab === "skills") {
        const p = document.createElement("div");
        p.className = "orna-tab-panel";
        p.innerHTML = cls.skills.map((sk) => `<b>${sk.name}</b> (${sk.mpCost} MP) — ${sk.desc}`).join("<br/>");
        tabsWrap.appendChild(p);
      }

      const passBtn = document.createElement("button");
      passBtn.type = "button";
      passBtn.className = `orna-tab-btn ${ornaInspectTab === "passive" ? "open" : ""}`;
      passBtn.innerHTML = `${ICONS.svg("star")} СПОСОБНОСТИ (1)`;
      passBtn.addEventListener("click", () => {
        SFX.tap();
        ornaInspectTab = ornaInspectTab === "passive" ? null : "passive";
        renderModal();
      });
      tabsWrap.appendChild(passBtn);

      if (ornaInspectTab === "passive") {
        const p = document.createElement("div");
        p.className = "orna-tab-panel";
        p.innerHTML = `<b>${cls.passive.name}</b> — ${cls.passive.desc}`;
        tabsWrap.appendChild(p);
      }

      overlay.appendChild(tabsWrap);

      const closeInspect = document.createElement("button");
      closeInspect.type = "button";
      closeInspect.className = "orna-close-circle";
      closeInspect.textContent = "✕";
      closeInspect.addEventListener("click", () => {
        SFX.tap();
        ornaInspectId = null;
        renderModal();
      });
      overlay.appendChild(closeInspect);

      body.appendChild(overlay);
    }
  }

  // ===== 2-LEVEL VISUAL WORLD MAP (6 REGIONS -> 12 SUB-LOCATIONS) =====
  function renderWorldMapModal(title, body, state) {
    const canTravel = state.phase === "world";

    if (mapDrillRegionId) {
      const reg = GameEngine.getRegion(mapDrillRegionId);
      title.innerHTML = `${ICONS.svg(reg.icon)} ${reg.name} (${reg.danger})`;

      body.appendChild(
        makeBtn("← Вернуться к Карте 6 регионов", "", "btn-sm", () => {
          SFX.tap();
          mapDrillRegionId = null;
          renderModal();
        })
      );

      reg.subLocations.forEach((sub, idx) => {
        const isHere = state.locationId === sub.id;
        const reqLvl = sub.tier === 1 ? 1 : (sub.tier - 1) * 25;
        const card = document.createElement("div");
        card.className = "item-card";
        if (isHere) card.style.borderColor = "var(--gold)";
        card.innerHTML = `
          <div class="item-info">
            <div class="item-name">${ICONS.locationIcon(sub.id)} ${idx + 1}. ${sub.name} <span class="badge">${sub.danger} • Ур. ${reqLvl}+</span></div>
            <div class="item-meta">${sub.desc}</div>
          </div>
        `;
        const actions = document.createElement("div");
        actions.className = "item-actions";
        actions.appendChild(
          makeBtn(
            isHere ? "Здесь" : "Идти",
            "",
            isHere ? "btn-sm" : "btn-sm btn-gold",
            () => {
              closeModal();
              GameEngine.travelTo(sub.id);
            },
            isHere || !canTravel
          )
        );
        card.appendChild(actions);
        body.appendChild(card);
      });
      return;
    }

    // Level 1: 6 Huge Regions SVG Map
    title.innerHTML = `${ICONS.svg("map")} Карта мира (6 регионов • 72 зоны)`;

    if (state.activeContract) {
      const c = state.activeContract;
      const banner = document.createElement("div");
      banner.className = "contract-banner";
      banner.innerHTML = `${ICONS.svg("scroll")} <b>Контракт:</b> ${c.title} (${c.progress}/${c.targetKills}) — ${c.desc}`;
      body.appendChild(banner);
    }

    const pos = {
      r1: [54, 108],
      r2: [128, 50],
      r3: [140, 162],
      r4: [222, 52],
      r5: [236, 162],
      r6: [302, 108]
    };

    const roads = [
      ["r1", "r2"], ["r1", "r3"], ["r2", "r4"],
      ["r3", "r4"], ["r3", "r5"], ["r4", "r6"], ["r5", "r6"]
    ];

    let roadsSvg = "";
    roads.forEach(([a, b]) => {
      const [x1, y1] = pos[a];
      const [x2, y2] = pos[b];
      roadsSvg += `<line class="map-road" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`;
    });

    let nodesSvg = "";
    WORLD_DATA.regions.forEach((reg, idx) => {
      const [x, y] = pos[reg.id];
      const isHere = state.regionId === reg.id;
      const isSel = (selectedRegionId || state.regionId) === reg.id;
      const hasQuest = state.activeContract && state.activeContract.regionId === reg.id;

      nodesSvg += `
        <g class="map-node-g ${isHere ? "here" : ""} ${isSel ? "selected" : ""}" data-reg="${reg.id}">
          <circle class="map-node-circle" cx="${x}" cy="${y}" r="20" />
          <text class="map-node-label" x="${x}" y="${y + 3}">${isHere ? "★" : idx + 1}</text>
          <text class="map-node-label" x="${x}" y="${y + 33}">${reg.shortName}${hasQuest ? " !" : ""}</text>
          <text class="map-node-sub" x="${x}" y="${y + 44}">${reg.danger}</text>
        </g>
      `;
    });

    const wrap = document.createElement("div");
    wrap.className = "world-map-wrap";
    wrap.innerHTML = `<svg viewBox="0 0 356 218" class="world-map-svg">${roadsSvg}${nodesSvg}</svg>`;
    wrap.querySelectorAll(".map-node-g").forEach((g) => {
      g.addEventListener("click", () => {
        SFX.tap();
        selectedRegionId = g.dataset.reg;
        renderModal();
      });
    });
    body.appendChild(wrap);

    const reg = GameEngine.getRegion(selectedRegionId || state.regionId);
    const detail = document.createElement("div");
    detail.className = "map-detail-card";
    detail.innerHTML = `
      <div class="item-name">${ICONS.svg(reg.icon)} ${reg.name} <span class="badge">${reg.danger}</span></div>
      <div class="item-meta">${reg.desc}</div>
    `;
    detail.appendChild(
      makeBtn(
        `${ICONS.svg("compass")} Открыть 12 локаций региона «${reg.shortName}»`,
        "Выбрать конкретную подлокацию для перехода",
        "btn-sm btn-gold",
        () => {
          SFX.tap();
          mapDrillRegionId = reg.id;
          renderModal();
        }
      )
    );
    detail.appendChild(
      makeBtn(
        `${ICONS.svg("gate")} Быстрый переход: Врата 1000-этажной Бездны`,
        `Открыт этаж ${state.unlockedFloor} из 1000`,
        "btn-sm btn-danger",
        () => {
          closeModal();
          GameEngine.travelTo("r1_abyss_gate");
        },
        !canTravel || state.locationId === "r1_abyss_gate"
      )
    );
    body.appendChild(detail);
  }

  function renderModal() {
    if (!activeModal) return;
    const state = GameEngine.getState();
    if (!state) return;

    const title = $("modal-title");
    const body = $("modal-body");
    body.innerHTML = "";

    if (activeModal === "classes") {
      renderClassTreeModal(title, body, state);
    } else if (activeModal === "combat_skills") {
      title.innerHTML = `${ICONS.svg("book")} Изученные навыки (${state.hero.mp} MP)`;
      state.hero.learnedSkills.forEach((skId) => {
        const sk = GameEngine.getSkillDef(skId);
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-info">
            <div class="item-name">${ICONS.svg("bolt")} ${sk.name} <span class="badge">${sk.mpCost} MP</span></div>
            <div class="item-meta">${sk.desc}</div>
          </div>
        `;
        const actions = document.createElement("div");
        actions.className = "item-actions";
        actions.appendChild(
          makeBtn(
            "Применить",
            "",
            "btn-sm btn-magic",
            () => {
              closeModal();
              GameEngine.combatAction("skill", sk.id);
            },
            state.hero.mp < sk.mpCost
          )
        );
        card.appendChild(actions);
        body.appendChild(card);
      });
    } else if (activeModal === "inventory") {
      title.innerHTML = `${ICONS.svg("bag")} Инвентарь и Снаряжение`;

      const consLabel = document.createElement("div");
      consLabel.className = "section-label";
      consLabel.textContent = "Расходники";
      body.appendChild(consLabel);

      GAME_DATA.consumables.forEach((c) => {
        const count = state.hero.consumables[c.id] || 0;
        const ico = c.id === "hp_potion" ? "potion" : c.id === "mp_potion" ? "mana" : c.id === "torch_oil" ? "flame" : "bomb";
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-info">
            <div class="item-name">${ICONS.svg(ico)} ${c.name} <span class="badge">×${count}</span></div>
            <div class="item-meta">${c.desc}</div>
          </div>
        `;
        const actions = document.createElement("div");
        actions.className = "item-actions";
        const disabled =
          count <= 0 ||
          (c.id === "fire_bomb" && state.phase !== "combat") ||
          (c.id === "torch_oil" && state.mode !== "dungeon");
        actions.appendChild(
          makeBtn("Исп.", "", "btn-sm btn-heal", () => {
            GameEngine.useConsumable(c.id);
            if (c.id === "fire_bomb") closeModal();
          }, disabled)
        );
        card.appendChild(actions);
        body.appendChild(card);
      });

      const eqLabel = document.createElement("div");
      eqLabel.className = "section-label";
      eqLabel.textContent = "Надето";
      body.appendChild(eqLabel);

      ["weapon", "armor", "relic"].forEach((slot) => {
        const item = state.hero.equipment[slot];
        const card = document.createElement("div");
        card.className = "item-card";
        if (item) {
          const r = GAME_DATA.rarities[item.rarity];
          card.innerHTML = `
            <div class="item-info">
              <div class="item-name ${r.color}">${item.name}</div>
              <div class="item-meta">${slotLabel(slot)} • ${formatItemStats(item)}</div>
            </div>
          `;
        } else {
          card.innerHTML = `<div class="item-info"><div class="item-meta">${slotLabel(slot)}: пусто</div></div>`;
        }
        body.appendChild(card);
      });

      const bagLabel = document.createElement("div");
      bagLabel.className = "section-label";
      bagLabel.textContent = `Рюкзак (${state.hero.inventory.length})`;
      body.appendChild(bagLabel);

      if (state.hero.inventory.length === 0) {
        body.innerHTML += `<div class="item-meta">В рюкзаке пока пусто.</div>`;
      } else {
        state.hero.inventory.forEach((item) => {
          const r = GAME_DATA.rarities[item.rarity];
          const sellPrice = Math.max(4, Math.round(item.value * 0.6));
          const card = document.createElement("div");
          card.className = "item-card";
          card.innerHTML = `
            <div class="item-info">
              <div class="item-name ${r.color}">${item.name}</div>
              <div class="item-meta">${slotLabel(item.slot)} • ${formatItemStats(item)}</div>
            </div>
          `;
          const actions = document.createElement("div");
          actions.className = "item-actions";
          actions.appendChild(makeBtn("Надеть", "", "btn-sm btn-gold", () => GameEngine.equipItem(item.id)));
          actions.appendChild(makeBtn(`+${sellPrice} ${ICONS.svg("gold")}`, "", "btn-sm", () => GameEngine.sellItem(item.id)));
          card.appendChild(actions);
          body.appendChild(card);
        });
      }
    } else if (activeModal === "character") {
      const cls = GameEngine.getActiveClass();
      title.innerHTML = `${ICONS.classIcon(cls.id)} ${cls.name} (★${cls.tier})`;
      const s = GameEngine.getHeroStats();
      const h = state.hero;

      body.innerHTML = `
        <div class="info-grid">
          <div class="info-box"><span>Уровень</span><b>${h.level} (${h.xp}/${h.xpToNext} XP)</b></div>
          <div class="info-box"><span>День / Убито</span><b>Д.${state.day} • ${state.kills}</b></div>
          <div class="info-box"><span>Атака</span><b>${s.atk}</b></div>
          <div class="info-box"><span>Защита</span><b>${s.def}</b></div>
          <div class="info-box"><span>Шанс крита</span><b>${s.crit}%</b></div>
          <div class="info-box"><span>Уклонение</span><b>${s.dodge}%</b></div>
        </div>
        <div class="item-card">
          <div class="item-info">
            <div class="item-name">${ICONS.svg("star")} Пассивка: ${cls.passive.name}</div>
            <div class="item-meta">${cls.passive.desc}</div>
          </div>
        </div>
        <div class="info-box">
          <span>Бездна / Прогресс</span>
          <b>Этаж ${state.unlockedFloor}/1000 • Классов: ${h.unlockedClasses.length}/${CLASSES_DATA.classes.length}</b>
        </div>
      `;

      const skLabel = document.createElement("div");
      skLabel.className = "section-label";
      skLabel.textContent = `Навыки класса (${cls.skills.length})`;
      body.appendChild(skLabel);

      cls.skills.forEach((sk) => {
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-info">
            <div class="item-name">${ICONS.svg("bolt")} ${sk.name} <span class="badge">${sk.mpCost} MP</span></div>
            <div class="item-meta">${sk.desc}</div>
          </div>
        `;
        body.appendChild(card);
      });
    } else if (activeModal === "map") {
      if (state.mode === "dungeon") {
        const info = DUNGEON_DATA.getFloorInfo(state.floor);
        title.innerHTML = `${ICONS.svg("gate")} Бездна • Этаж ${state.floor}/1000`;
        const sub = document.createElement("div");
        sub.className = "contract-banner";
        sub.innerHTML = `<b>${info.name}</b> • Факел: <b>${state.torch}%</b> (${DUNGEON_DATA.getTorchModifiers(state.torch).label})`;
        body.appendChild(sub);

        const list = document.createElement("div");
        list.className = "map-list";
        state.rooms.forEach((rm, idx) => {
          const div = document.createElement("div");
          const isCurrent = idx === state.roomIndex;
          div.className = `map-node ${rm.done ? "done" : ""} ${isCurrent ? "current" : ""}`;
          div.innerHTML = `
            <span>${ICONS.svg(rm.icon || "sword")}</span>
            <div>
              <b>${idx + 1}. ${rm.label}</b>
              <div class="item-meta">${rm.done ? "Пройдено ✓" : isCurrent ? "Текущая цель" : "Впереди"}</div>
            </div>
          `;
          list.appendChild(div);
        });
        body.appendChild(list);

        if (state.phase === "explore" || state.phase === "floor_cleared") {
          body.appendChild(
            makeBtn(`${ICONS.svg("sun")} Подняться на поверхность`, "Вернуться к Вратам Бездны", "btn-gold", () => {
              closeModal();
              GameEngine.exitDungeonToWorld();
            })
          );
        }
      } else {
        renderWorldMapModal(title, body, state);
      }
    } else if (activeModal === "town_shop") {
      title.innerHTML = `${ICONS.svg("bag")} Лавка Приюта • ${ICONS.svg("gold")} ${state.gold}`;
      renderShopList(body, state.townShopStock, state.gold, (idx) => GameEngine.buyTownShopItem(idx), true);
    } else if (activeModal === "merchant") {
      title.innerHTML = `${ICONS.svg("bag")} Лавка теней • ${ICONS.svg("gold")} ${state.gold}`;
      renderShopList(body, state.merchantStock, state.gold, (idx) => GameEngine.buyMerchantItem(idx), false);
    } else if (activeModal === "contracts") {
      title.innerHTML = `${ICONS.svg("scroll")} Доска контрактов`;
      if (state.activeContract) {
        const c = state.activeContract;
        const done = c.progress >= c.targetKills;
        const box = document.createElement("div");
        box.className = "contract-banner";
        box.innerHTML = `
          <div><b>${c.title}</b> (${c.progress}/${c.targetKills})</div>
          <div class="item-meta" style="margin-top:4px">${c.desc}</div>
          <div class="item-meta" style="margin-top:4px">Награда: ${c.rewardGold} з. • ${c.rewardOrns || 0} Мон. Заката • ${c.rewardXp} XP</div>
        `;
        body.appendChild(box);
        if (done) {
          body.appendChild(
            makeBtn("Сдать контракт и забрать награду", `+${c.rewardGold} з., +${c.rewardOrns || 0} Мон. Заката, +${c.rewardXp} XP`, "btn-gold", () => {
              GameEngine.claimContract();
            })
          );
        }
      } else {
        GameEngine.getAvailableContracts().forEach((c) => {
          const card = document.createElement("div");
          card.className = "item-card";
          card.innerHTML = `
            <div class="item-info">
              <div class="item-name">${ICONS.svg("scroll")} ${c.title}</div>
              <div class="item-meta">${c.desc}</div>
              <div class="item-meta">Награда: ${c.rewardGold} з. • ${c.rewardOrns || 0} Мон. Заката • ${c.rewardXp} XP</div>
            </div>
          `;
          const actions = document.createElement("div");
          actions.className = "item-actions";
          actions.appendChild(makeBtn("Взять", "", "btn-sm btn-gold", () => GameEngine.takeContract(c.id)));
          card.appendChild(actions);
          body.appendChild(card);
        });
      }
    } else if (activeModal === "dungeon_floors") {
      title.innerHTML = `${ICONS.svg("gate")} Чекпоинты Бездны (1–${state.unlockedFloor})`;
      const cps = DUNGEON_DATA.getCheckpoints(state.unlockedFloor).reverse();
      cps.forEach((floorNum) => {
        const info = DUNGEON_DATA.getFloorInfo(floorNum);
        const cleared = state.clearedFloors.includes(floorNum);
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-info">
            <div class="item-name">Этаж ${floorNum}: ${info.name} ${cleared ? "✓" : ""}</div>
            <div class="item-meta">${info.isMegaBossFloor ? "Мега-Босс на 10-й комнате" : "10 комнат • Босс этажа"}</div>
          </div>
        `;
        const actions = document.createElement("div");
        actions.className = "item-actions";
        actions.appendChild(
          makeBtn("Войти", "", "btn-sm btn-danger", () => {
            closeModal();
            GameEngine.enterDungeon(floorNum);
          })
        );
        card.appendChild(actions);
        body.appendChild(card);
      });
    } else if (activeModal === "menu") {
      title.innerHTML = `${ICONS.svg("menu")} Меню летописи`;

      const rates = GameEngine.getRates();
      const rateBox = document.createElement("div");
      rateBox.className = "map-detail-card";
      rateBox.innerHTML = `<div class="section-label">Настройки рейтов (для теста)</div>`;

      [
        ["xp", "Опыт (XP)"],
        ["orns", "Монеты Заката (🌅)"]
      ].forEach(([key, lbl]) => {
        const row = document.createElement("div");
        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.alignItems = "center";
        row.style.gap = "6px";
        const nameEl = document.createElement("span");
        nameEl.style.fontSize = "12.5px";
        nameEl.textContent = lbl;
        const btns = document.createElement("div");
        btns.style.display = "flex";
        btns.style.gap = "5px";
        [1, 5, 10].forEach((val) => {
          const b = makeBtn(`×${val}`, "", rates[key] === val ? "btn-sm btn-gold" : "btn-sm", () => {
            SFX.tap();
            GameEngine.setRate(key, val);
            renderModal();
          });
          btns.appendChild(b);
        });
        row.append(nameEl, btns);
        rateBox.appendChild(row);
      });
      body.appendChild(rateBox);

      body.appendChild(
        makeBtn("Сохранить сейчас", "Записать прогресс в память браузера", "btn-gold", () => {
          SFX.tap();
          GameEngine.manualSave();
          closeModal();
        })
      );
      body.appendChild(
        makeBtn("Скачать сохранение на устройство (.json)", "Резервная копия в «Загрузки» телефона", "btn-magic", () => {
          SFX.tap();
          downloadSaveFile();
        })
      );
      body.appendChild(
        makeBtn("Загрузить сохранение с устройства (.json)", "Восстановить поход из файла", "", () => {
          SFX.tap();
          triggerImportSave(false);
        })
      );
      body.appendChild(
        makeBtn("На главный экран", "Прогресс сохранится автоматически", "", () => {
          closeModal();
          renderStartScreen();
          showScreen("start");
        })
      );
      body.appendChild(
        makeBtn("Сбросить текущий поход", "Удалить сохранение и начать заново", "btn-danger", () => {
          closeModal();
          GameEngine.abandonRun();
        })
      );
    }
  }

  function renderEndScreen(victory) {
    const state = GameEngine.getState();
    const cls = GameEngine.getActiveClass();
    $("end-emblem").innerHTML = ICONS.svg(victory ? "crown" : "skull", "ico-xl");
    $("end-title").textContent = victory ? "Бездна покорена! Этаж 1000" : "Вы пали в бою";
    $("end-subtitle").textContent = victory
      ? `Вы прошли все 1000 этажей Бездны за ${state.day} дн.!`
      : state.mode === "dungeon"
        ? `Ваш путь оборвался в Бездне (Этаж ${state.floor}/1000).`
        : `Ваш путь оборвался в локации ${GameEngine.getSubLocation(state.locationId).name}.`;

    $("end-stats").innerHTML = `
      <div class="info-box"><span>Класс</span><b>${cls.name} (★${cls.tier})</b></div>
      <div class="info-box"><span>Уровень</span><b>${state.hero.level}</b></div>
      <div class="info-box"><span>Открыто классов</span><b>${state.hero.unlockedClasses.length} / ${CLASSES_DATA.classes.length}</b></div>
      <div class="info-box"><span>Рекорд Бездны</span><b>Этаж ${state.unlockedFloor} / 1000</b></div>
      <div class="info-box"><span>Побеждено врагов</span><b>${state.kills}</b></div>
      <div class="info-box"><span>Монеты Заката</span><b>${state.orns}</b></div>
    `;
    showScreen("end");
  }

  function triggerShake(target) {
    const el = target === "enemy" ? $("arena-enemy-sprite") : $("arena-hero-sprite");
    if (!el) return;
    el.classList.remove("hit-flash");
    void el.offsetWidth;
    el.classList.add("hit-flash");
    setTimeout(() => el.classList.remove("hit-flash"), 300);
  }

  function spawnFx({ target, text, kind, flash }) {
    const layer = $("fx-layer");
    if (layer && text) {
      const pop = document.createElement("div");
      pop.className = `fx-pop ${kind || "dmg"}`;
      pop.textContent = text;
      const topPct = 34 + Math.random() * 6;
      const leftPct = target === "enemy" ? 68 + Math.random() * 8 : 22 + Math.random() * 8;
      pop.style.top = `${topPct}%`;
      pop.style.left = `${leftPct}%`;
      layer.appendChild(pop);
      setTimeout(() => pop.remove(), 980);
    }

    if (flash) {
      const vig = $("damage-vignette");
      if (vig) {
        vig.classList.remove("flash-hit", "flash-crit");
        void vig.offsetWidth;
        vig.classList.add(flash === "crit" ? "flash-crit" : "flash-hit");
        setTimeout(() => vig.classList.remove("flash-hit", "flash-crit"), 220);
      }
    }
  }

  $("btn-toggle-log").addEventListener("click", () => {
    SFX.tap();
    combatLogOpen = !combatLogOpen;
    $("log-container").classList.toggle("hidden", !combatLogOpen);
  });

  $("btn-resume").addEventListener("click", () => {
    SFX.tap();
    lastLogId = null;
    if (GameEngine.resumeRun()) {
      showScreen("game");
    }
  });

  $("btn-sound").addEventListener("click", () => {
    const on = SFX.toggle();
    $("btn-sound").innerHTML = ICONS.svg(on ? "soundOn" : "soundOff");
  });

  $("btn-menu").addEventListener("click", () => openModal("menu"));
  $("btn-inventory").addEventListener("click", () => openModal("inventory"));
  $("btn-classes").addEventListener("click", () => openModal("classes"));
  $("btn-character").addEventListener("click", () => openModal("character"));
  $("btn-map").addEventListener("click", () => openModal("map"));
  $("modal-close").addEventListener("click", closeModal);
  $("modal-overlay").addEventListener("click", (e) => {
    if (e.target === $("modal-overlay")) closeModal();
  });

  $("btn-restart").addEventListener("click", () => {
    SFX.tap();
    renderStartScreen();
    showScreen("start");
  });

  GameEngine.subscribe((ev, payload) => {
    if (ev === "update") {
      const state = GameEngine.getState();
      if (!state) return;
      renderHud(state);
      renderEnemy(state);
      renderLogs(state);
      renderActions(state);
      if (activeModal) renderModal();
    } else if (ev === "shake") {
      triggerShake(payload);
    } else if (ev === "fx") {
      spawnFx(payload);
    } else if (ev === "end") {
      closeModal();
      renderEndScreen(payload.victory);
    } else if (ev === "reset") {
      renderStartScreen();
      showScreen("start");
    }
  });

  initChromeIcons();
  renderStartScreen();
  showScreen("start");
})();
