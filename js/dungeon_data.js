window.DUNGEON_DATA = (() => {
  const MAX_FLOOR = 1000;
  const ROOMS_PER_FLOOR = 10;

  const strata = [
    {
      name: "Катакомбы Пепла",
      intro: "Холодный воздух пахнет гарью и старой кровью. Факелы едва пробивают тьму.",
      enemies: [
        { name: "Гоблин-мародёр", style: "normal" },
        { name: "Скелет-страж", style: "heavy" },
        { name: "Пепельный волк", style: "poison" }
      ],
      bossName: "Гризлак, Вожак Мародёров"
    },
    {
      name: "Затопленный Склеп",
      intro: "Под сапогами хлюпает чёрная вода. Из саркофагов доносится тихий шёпот.",
      enemies: [
        { name: "Утопший рыцарь", style: "heavy" },
        { name: "Болотная пиявка", style: "poison" },
        { name: "Культист тины", style: "magic" }
      ],
      bossName: "Хранитель Склепа"
    },
    {
      name: "Костяные Чертоги",
      intro: "Колонны сложены из тысяч черепов. Здесь правят некроманты и голодные тени.",
      enemies: [
        { name: "Рыцарь-скелет", style: "heavy" },
        { name: "Тень жнеца", style: "poison" },
        { name: "Костяной голем", style: "heavy" }
      ],
      bossName: "Архинекромант Малгор"
    },
    {
      name: "Чумные Казематы",
      intro: "Зелёный туман стелется по решёткам старых темниц. Яд висит в самом воздухе.",
      enemies: [
        { name: "Чумной алхимик", style: "poison" },
        { name: "Тюремщик Бездны", style: "heavy" },
        { name: "Крысолак", style: "normal" }
      ],
      bossName: "Мастер Чумы Ворган"
    },
    {
      name: "Алтарь Багровой Луны",
      intro: "Сквозь трещины в своде льётся багровый свет. Воздух вибрирует от древней магии.",
      enemies: [
        { name: "Вампир-дуэлянт", style: "poison" },
        { name: "Кровавая горгулья", style: "heavy" },
        { name: "Инквизитор пепла", style: "magic" }
      ],
      bossName: "Леди Кармилла"
    },
    {
      name: "Обсидиановая Кузня",
      intro: "Под ногами гудят реки расплавленного камня. В воздухе летит раскалённый пепел.",
      enemies: [
        { name: "Кузнец Углей", style: "heavy" },
        { name: "Лавовый элементаль", style: "magic" },
        { name: "Страж Обсидиана", style: "heavy" }
      ],
      bossName: "Молот Заката"
    },
    {
      name: "Залы Теней",
      intro: "Стены отражают ваш силуэт, но отражения двигаются сами по себе.",
      enemies: [
        { name: "Безликий клинок", style: "poison" },
        { name: "Пожиратель душ", style: "magic" },
        { name: "Призрачный рыцарь", style: "normal" }
      ],
      bossName: "Князь Сумерек"
    },
    {
      name: "Разлом Пламени",
      intro: "Пылающие мосты над бездонной пропастью. Каждый шаг обжигает лёгкие.",
      enemies: [
        { name: "Демон Пепла", style: "magic" },
        { name: "Пылающий берсерк", style: "heavy" },
        { name: "Ифрит Заката", style: "magic" }
      ],
      bossName: "Повелитель Разлома"
    },
    {
      name: "Астральный Лабиринт",
      intro: "Звёздная пыль кружится в невесомости. Время здесь течёт по чужим законам.",
      enemies: [
        { name: "Звёздный жнец", style: "magic" },
        { name: "Хранитель Врат", style: "heavy" },
        { name: "Астральная тень", style: "poison" }
      ],
      bossName: "Архонт Звёзд"
    },
    {
      name: "Трон Вечного Пепла",
      intro: "Раскалённый обсидиан и вечный закат. Сердце Бездны ждёт достойного.",
      enemies: [
        { name: "Гвардеец Владыки", style: "heavy" },
        { name: "Вестник Заката", style: "magic" },
        { name: "Палач Бездны", style: "poison" }
      ],
      bossName: "Владыка Пепла"
    }
  ];

  const affixes = [
    { id: "fiery", label: "Огненный", atkMult: 1.18, hpMult: 1.0, defMult: 1.0, ornsMult: 1.2 },
    { id: "armored", label: "Бронированный", atkMult: 1.0, hpMult: 1.15, defMult: 1.45, ornsMult: 1.2 },
    { id: "vampiric", label: "Вампирский", atkMult: 1.1, hpMult: 1.1, defMult: 1.0, lifesteal: 0.25, ornsMult: 1.3 },
    { id: "cursed", label: "Проклятый", atkMult: 1.15, hpMult: 1.12, defMult: 1.05, ornsMult: 1.3 },
    { id: "ancient", label: "Древний", atkMult: 1.18, hpMult: 1.3, defMult: 1.15, ornsMult: 1.5 }
  ];

  function getFloorInfo(floorNum) {
    const f = Math.max(1, Math.min(MAX_FLOOR, floorNum));
    const stratumIdx = Math.floor((f - 1) / 10) % strata.length;
    const cycle = Math.floor((f - 1) / 100) + 1;
    const st = strata[stratumIdx];
    const roman = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][cycle] || `${cycle}`;
    const isMegaBossFloor = f % 10 === 0;
    // Map floor 1..1000 evenly into 20 stars (50 floors per star)
    const effectiveTier = Math.min(20, 1 + (f - 1) / 50);

    return {
      floor: f,
      stratum: st,
      name: cycle > 1 ? `${st.name} (${roman})` : st.name,
      intro: st.intro,
      cycle,
      isMegaBossFloor,
      effectiveTier
    };
  }

  function generateFloorRooms(floorNum) {
    const info = getFloorInfo(floorNum);
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const midOptions = [
      { type: "campfire", label: "Затухающий костёр", icon: "flame" },
      { type: "merchant", label: "Лавка теней", icon: "bag" }
    ];
    const eventOrFight = () =>
      Math.random() < 0.52
        ? { type: "event", label: "Таинственный зал", icon: "scroll" }
        : { type: "combat", label: "Засада во тьме", icon: "sword" };

    return [
      { type: "combat", label: "Врата этажа", icon: "sword", done: false },
      { ...eventOrFight(), done: false },
      { type: "event", label: "Забытая комната", icon: "scroll", done: false },
      { type: "combat", label: "Патруль Бездны", icon: "sword", done: false },
      { ...pick(midOptions), done: false },
      { ...eventOrFight(), done: false },
      { type: "event", label: "Алтарь в тени", icon: "scroll", done: false },
      { type: "combat", label: "Элитный страж", icon: "skull", elite: true, done: false },
      { ...pick(midOptions), done: false },
      {
        type: "boss",
        label: info.isMegaBossFloor ? `Мега-Босс Этажа ${floorNum}` : `Босс Этажа ${floorNum}`,
        icon: "crown",
        mega: info.isMegaBossFloor,
        done: false
      }
    ];
  }

  function getTorchModifiers(torch) {
    if (torch >= 60) {
      return { label: "Яркий свет", enemyAtkMult: 1.0, enemyHpMult: 1.0, lootOrnsMult: 1.0, bonusRarity: 0 };
    }
    if (torch >= 25) {
      return { label: "Сумерки (+30% 🌅)", enemyAtkMult: 1.15, enemyHpMult: 1.05, lootOrnsMult: 1.3, bonusRarity: 0.12 };
    }
    return { label: "Кромешная тьма (+65% 🌅)", enemyAtkMult: 1.3, enemyHpMult: 1.15, lootOrnsMult: 1.65, bonusRarity: 0.25 };
  }

  function buildFloorEnemy(floorNum, isBoss = false, isElite = false, torch = 100) {
    const info = getFloorInfo(floorNum);
    const st = info.stratum;
    const tpl = isBoss
      ? { name: info.isMegaBossFloor ? `Владыка страты: ${st.bossName}` : st.bossName, style: "heavy" }
      : st.enemies[Math.floor(Math.random() * st.enemies.length)];

    const scaled = WORLD_DATA.buildScaledEnemy(tpl, info.effectiveTier, isBoss, isElite);
    const torchMod = getTorchModifiers(torch);

    scaled.hp = Math.round(scaled.hp * torchMod.enemyHpMult * (isBoss && info.isMegaBossFloor ? 1.3 : 1));
    scaled.atk = Math.round(scaled.atk * torchMod.enemyAtkMult * (isBoss && info.isMegaBossFloor ? 1.15 : 1));
    scaled.orns = [
      Math.round(scaled.orns[0] * torchMod.lootOrnsMult * (isBoss && info.isMegaBossFloor ? 1.6 : 1)),
      Math.round(scaled.orns[1] * torchMod.lootOrnsMult * (isBoss && info.isMegaBossFloor ? 1.6 : 1))
    ];
    scaled.isMegaBoss = isBoss && info.isMegaBossFloor;

    // Affix chance from Floor 4+
    if (floorNum >= 4 && (isElite || isBoss || Math.random() < 0.3)) {
      const af = affixes[Math.floor(Math.random() * affixes.length)];
      scaled.affix = af;
      scaled.name = `${af.label} ${scaled.name}`;
      scaled.hp = Math.round(scaled.hp * af.hpMult);
      scaled.atk = Math.round(scaled.atk * af.atkMult);
      scaled.def = Math.round(scaled.def * af.defMult);
      scaled.orns = [Math.round(scaled.orns[0] * af.ornsMult), Math.round(scaled.orns[1] * af.ornsMult)];
    }

    return scaled;
  }

  function getCheckpoints(unlockedFloor) {
    const list = [1];
    for (let f = 5; f <= unlockedFloor; f += 5) {
      list.push(f);
    }
    if (!list.includes(unlockedFloor)) {
      list.push(unlockedFloor);
    }
    return list;
  }

  return {
    MAX_FLOOR,
    ROOMS_PER_FLOOR,
    getFloorInfo,
    generateFloorRooms,
    getTorchModifiers,
    buildFloorEnemy,
    getCheckpoints
  };
})();
