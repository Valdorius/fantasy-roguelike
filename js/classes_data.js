window.CLASSES_DATA = (() => {
  // Кольцевое древо классов в стиле Path of Exile:
  // Центр (★0): Новичок
  // 7 основных лучей (★1 → ★20): Бастион, Ярость, Тени, Охота, Стихии, Некромантия, Свет
  // 7 мультиклассовых лучей между соседними ветками (★2, ★4, ★6, ... ★20)
  // Чистый кит: у каждого класса свой набор навыков; при смене класса навыки заменяются.

  const PRIMARY_ORDER = ["tank", "berserk", "rogue", "ranger", "mage", "necro", "cleric"];

  const primaryLineages = {
    tank: {
      branchName: "Бастион",
      icon: "shield",
      color: "#d9a84e",
      titles: [
        "Воин", "Рыцарь", "Латник Пепла", "Титан Пепла", "Страж Заката",
        "Храмовник Углей", "Железный Колосс", "Бастион Бездны", "Рыцарь Затмения", "Владыка Щита",
        "Несокрушимый", "Хранитель Цитадели", "Авангард Пепла", "Каратель Бездны", "Монолит Заката",
        "Полубог Стали", "Страж Миров", "Предвестник Щита", "Вечный Колосс", "Владыка Незыблемости"
      ],
      passive: { id: "bulwark", name: "Бастион", desc: "Защита снижает 65% урона и усиливает контратаку." },
      kit: [
        { id: "power_strike", name: "Мощный удар", mpCost: 6, mult: 1.45, kind: "phys", desc: "145% физ. урона." },
        { id: "shield_wall", name: "Стена щитов", mpCost: 8, mult: 0, kind: "buff", barrierPct: 0.28, defend: true, desc: "Барьер 28% HP и защита." },
        { id: "shield_bash", name: "Удар щитом", mpCost: 11, mult: 1.65, kind: "phys", stun: 1, minTier: 2, desc: "165% урона и оглушение." },
        { id: "titan_crush", name: "Сокрушение титана", mpCost: 14, mult: 1.85, kind: "phys", weaken: true, minTier: 3, desc: "185% урона и -20% АТК врага." },
        { id: "aegis_bastion", name: "Несокрушимая эгида", mpCost: 16, mult: 0, kind: "buff", barrierPct: 0.4, healPct: 0.15, defend: true, minTier: 6, desc: "Барьер 40% + 15% HP + блок." },
        { id: "bastion_wrath", name: "Кара Бастиона", mpCost: 20, mult: 2.25, kind: "phys", stun: 1, minTier: 10, desc: "225% урона и оглушение." }
      ]
    },
    berserk: {
      branchName: "Ярость",
      icon: "axe",
      color: "#e05a5a",
      titles: [
        "Берсерк", "Потрошитель", "Кровавый Вождь", "Гнев Пепла", "Крушитель",
        "Ярость Заката", "Палач Арены", "Безумный Титан", "Кровавый Жнец", "Владыка Ярости",
        "Рассекатель", "Дух Битвы", "Алый Берсерк", "Убийца Великанов", "Пламя Крови",
        "Неудержимый", "Аватар Гнева", "Бич Бездны", "Вечный Берсерк", "Бог Ярости"
      ],
      passive: { id: "blood_rage", name: "Кровавая ярость", desc: "До +65% урона по мере потери HP." },
      kit: [
        { id: "rend", name: "Рваный удар", mpCost: 6, mult: 1.35, kind: "phys", bleed: 3, desc: "135% урона и кровотечение." },
        { id: "blood_frenzy", name: "Крик ярости", mpCost: 5, mult: 2.05, kind: "phys", selfHpCostPct: 0.12, desc: "-12% HP ради 205% урона!" },
        { id: "blood_reap", name: "Кровавая жатва", mpCost: 11, mult: 1.75, kind: "phys", lifesteal: 0.3, minTier: 2, desc: "175% урона и отхил 30%." },
        { id: "axe_whirl", name: "Вихрь секиры", mpCost: 13, mult: 1.05, hits: 2, kind: "phys", bleed: 3, minTier: 3, desc: "2 удара по 105% + кровотечение." },
        { id: "berserk_rampage", name: "Неистовство", mpCost: 14, mult: 2.35, kind: "phys", selfHpCostPct: 0.14, minTier: 6, desc: "-14% HP ради 235% урона!" },
        { id: "titan_exec", name: "Казнь титана", mpCost: 19, mult: 2.25, kind: "phys", executeBonus: 0.6, lifesteal: 0.25, minTier: 10, desc: "225% + добивание + отхил." }
      ]
    },
    rogue: {
      branchName: "Тени",
      icon: "dagger",
      color: "#9b72cf",
      titles: [
        "Вор", "Ассасин", "Мастер Клинков", "Повелитель Теней", "Призрачный Клинок",
        "Ночной Жнец", "Охотник Заката", "Танцор Стали", "Кровавый Призрак", "Тень Бездны",
        "Палач Сумерек", "Клинок Затмения", "Безликий", "Убийца Титанов", "Владыка Ядов",
        "Фантом Пепла", "Смертный Вихрь", "Зеркальный Клинок", "Вечная Тень", "Абсолютный Жнец"
      ],
      passive: { id: "lethality", name: "Смертоносность", desc: "Высокий шанс крита и уклонения." },
      kit: [
        { id: "venom_strike", name: "Ядовитый выпад", mpCost: 7, mult: 1.25, kind: "phys", poison: 3, desc: "125% урона и яд (3 хода)." },
        { id: "backstab", name: "Удар в спину", mpCost: 9, mult: 1.7, kind: "phys", guaranteedCrit: true, desc: "Гарантированный крит." },
        { id: "steel_flurry", name: "Вихрь стали", mpCost: 13, mult: 0.72, hits: 3, kind: "phys", executeBonus: 0.25, minTier: 2, desc: "3 быстрых удара + добивание." },
        { id: "deadly_toxin", name: "Смертельный яд", mpCost: 14, mult: 1.55, kind: "phys", poison: 4, weaken: true, minTier: 3, desc: "155% урона, сильный яд и -20% АТК." },
        { id: "blade_dance", name: "Танец клинков", mpCost: 17, mult: 0.65, hits: 4, kind: "phys", minTier: 6, desc: "4 стремительных удара клинками." },
        { id: "phantom_cut", name: "Призрачный удар", mpCost: 20, mult: 2.35, kind: "phys", guaranteedCrit: true, minTier: 10, desc: "235% урона с гарантированным критом." }
      ]
    },
    ranger: {
      branchName: "Охота",
      icon: "bow",
      color: "#5fbf82",
      titles: [
        "Следопыт", "Егерь", "Снайпер Заката", "Охотник Бездны", "Мастер Лука",
        "Зверолов", "Тень Лесов", "Соколиный Глаз", "Охотник на Боссов", "Владыка Охоты",
        "Стрелок Пепла", "Гроза Чудовищ", "Призрачный Лучник", "Хранитель Троп", "Вестник Стрел",
        "Смертный Выстрел", "Король Следопытов", "Архонт Охоты", "Вечный Егерь", "Бог Охоты"
      ],
      passive: { id: "hunter_eye", name: "Глаз охотника", desc: "+20% к Монетам Заката и +15% к луту." },
      kit: [
        { id: "hunter_mark", name: "Метка добычи", mpCost: 6, mult: 1.15, kind: "phys", mark: 3, desc: "115% урона + Метка (+35% урона)." },
        { id: "heart_shot", name: "Выстрел в сердце", mpCost: 9, mult: 1.75, kind: "phys", bonusCrit: 25, desc: "175% урона (+25% крит)." },
        { id: "bear_trap", name: "Капкан охотника", mpCost: 11, mult: 1.4, kind: "phys", bleed: 3, stun: 1, minTier: 2, desc: "140% урона, кровь и оглушение." },
        { id: "arrow_volley", name: "Залп стрел", mpCost: 14, mult: 0.72, hits: 3, kind: "phys", minTier: 3, desc: "3 выстрела по 72% урона." },
        { id: "sniper_shot", name: "Снайперский выстрел", mpCost: 17, mult: 2.15, kind: "phys", bonusCrit: 35, minTier: 6, desc: "215% урона (+35% крит)." },
        { id: "wild_wrath", name: "Гнев природы", mpCost: 20, mult: 2.2, kind: "phys", mark: 4, bleed: 4, minTier: 10, desc: "220% урона, метка и кровотечение." }
      ]
    },
    mage: {
      branchName: "Стихии",
      icon: "orb",
      color: "#5aa9ff",
      titles: [
        "Маг", "Чародей", "Пиромант", "Архимаг Бездны", "Повелитель Бури",
        "Хранитель Рун", "Звёздный Маг", "Маг Заката", "Магистр Огня", "Владыка Стихий",
        "Астральный Мудрец", "Ткач Затмения", "Магистр Бездны", "Пожиратель Маны", "Солнцеед",
        "Архонт Пламени", "Хрономант", "Голос Бездны", "Вечный Архимаг", "Творец Катаклизма"
      ],
      passive: { id: "mana_flow", name: "Поток маны", desc: "Восстанавливает +4 MP каждый ход." },
      kit: [
        { id: "fireball", name: "Огненный шар", mpCost: 8, mult: 1.6, kind: "magic", burn: 2, desc: "Маг. урон + огонь." },
        { id: "frost_bolt", name: "Ледяная стрела", mpCost: 9, mult: 1.45, kind: "magic", stunChance: 0.45, desc: "Маг. урон + 45% оглушение." },
        { id: "cataclysm", name: "Цепь Катаклизма", mpCost: 15, mult: 2.1, kind: "magic", burn: 3, minTier: 2, desc: "Мощная магия + огонь." },
        { id: "chain_lightning", name: "Цепная молния", mpCost: 16, mult: 0.95, hits: 2, kind: "magic", stunChance: 0.4, minTier: 3, desc: "2 разряда молнии + шанс оглушения." },
        { id: "meteor_rain", name: "Метеоритный дождь", mpCost: 19, mult: 2.35, kind: "magic", burn: 3, minTier: 6, desc: "235% маг. урона + сильный ожог." },
        { id: "absolute_zero", name: "Абсолютный ноль", mpCost: 22, mult: 2.45, kind: "magic", stun: 1, weaken: true, minTier: 10, desc: "245% урона, заморозка и -20% АТК." }
      ]
    },
    necro: {
      branchName: "Некромантия",
      icon: "skull",
      color: "#4ec4b2",
      titles: [
        "Адепт Бездны", "Некромант", "Призыватель Душ", "Лич Пепла", "Владыка Костей",
        "Тёмный Жрец", "Повелитель Склепа", "Архилич", "Жнец Бездны", "Король Мёртвых",
        "Хранитель Душ", "Проклятый Маг", "Некролорд", "Тень Могил", "Повелитель Теней",
        "Вестник Смерти", "Творец Нежити", "Архонт Бездны", "Вечный Лич", "Бог Смерти"
      ],
      passive: { id: "life_siphon", name: "Жатва душ", desc: "+12% HP и +15% MP после победы." },
      kit: [
        { id: "summon_skeleton", name: "Призыв слуги", mpCost: 9, mult: 0, kind: "summon", summonTurns: 4, desc: "Слуга бьёт врага 4 хода." },
        { id: "soul_drain", name: "Похищение души", mpCost: 9, mult: 1.55, kind: "magic", lifesteal: 0.35, desc: "Маг. урон + отхил 35%." },
        { id: "curse_weak", name: "Проклятие Бездны", mpCost: 12, mult: 1.5, kind: "magic", weaken: true, poison: 3, minTier: 2, desc: "Урон, яд и -20% АТК врага." },
        { id: "bone_spear", name: "Костяное копьё", mpCost: 14, mult: 1.8, kind: "magic", bleed: 3, minTier: 3, desc: "180% маг. урона + кровотечение." },
        { id: "ash_legion", name: "Легион праха", mpCost: 16, mult: 0, kind: "summon", summonTurns: 7, minTier: 6, desc: "Призывает могучего слугу на 7 ходов." },
        { id: "abyss_harvest", name: "Жатва Бездны", mpCost: 21, mult: 2.35, kind: "magic", lifesteal: 0.4, minTier: 10, desc: "235% маг. урона + отхил 40%." }
      ]
    },
    cleric: {
      branchName: "Свет",
      icon: "light",
      color: "#f5d782",
      titles: [
        "Клирик Заката", "Жрец Света", "Инквизитор", "Экзорцист", "Хранитель Веры",
        "Светоч Пепла", "Епископ Заката", "Каратель Тьмы", "Пророк Света", "Архижрец",
        "Святой Страж", "Голос Заката", "Серафим Углей", "Судья Бездны", "Посланник Света",
        "Архангел Пепла", "Хранитель Душ", "Владыка Света", "Вечный Клирик", "Бог Заката"
      ],
      passive: { id: "boss_bane", name: "Свет Заката", desc: "+35% урона по боссам." },
      kit: [
        { id: "sunset_ray", name: "Луч заката", mpCost: 8, mult: 1.45, kind: "magic", burn: 2, desc: "Святой маг. урон + горение." },
        { id: "prayer", name: "Молитва света", mpCost: 11, mult: 0, kind: "buff", healPct: 0.24, barrierPct: 0.12, desc: "Лечит 24% HP + Барьер 12%." },
        { id: "holy_judgment", name: "Святой суд", mpCost: 15, mult: 1.55, kind: "magic", healPct: 0.12, minTier: 2, desc: "155% маг. урона + отхил 12%." },
        { id: "heaven_smite", name: "Кара небес", mpCost: 16, mult: 1.85, kind: "magic", stunChance: 0.45, minTier: 3, desc: "185% маг. урона + 45% оглушение." },
        { id: "consecrate", name: "Освящение", mpCost: 18, mult: 0, kind: "buff", healPct: 0.3, barrierPct: 0.25, defend: true, minTier: 6, desc: "Лечит 30%, Барьер 25% и блок." },
        { id: "solar_verdict", name: "Солнечный приговор", mpCost: 22, mult: 2.3, kind: "magic", burn: 3, healPct: 0.16, minTier: 10, desc: "230% маг. урона, огонь и отхил 16%." }
      ]
    }
  };

  // 7 мультиклассовых лучей (на стыке соседних основных веток, чётные кольца ★2..★20)
  const multiclassLineages = [
    {
      id: "mc_juggernaut",
      between: ["tank", "berserk"],
      branchName: "Мультикласс: Бастион × Ярость",
      icon: "shield",
      color: "#e6854c",
      baseTitle: "Джаггернаут",
      passive: { id: "blood_rage", name: "Ярость стали", desc: "До +65% урона при потере HP + крепкая броня." },
      kit: [
        { id: "mc_jug_1", name: "Кровавый щит", mpCost: 8, mult: 1.45, kind: "phys", barrierPct: 0.24, bleed: 3, desc: "145% урона, кровотечение и Барьер 24%." },
        { id: "mc_jug_2", name: "Таран ярости", mpCost: 11, mult: 1.85, kind: "phys", stun: 1, desc: "185% урона и оглушение." },
        { id: "mc_jug_3", name: "Неудержимый рёв", mpCost: 13, mult: 1.7, kind: "phys", lifesteal: 0.28, defend: true, desc: "170% урона, вампиризм и блок." }
      ]
    },
    {
      id: "mc_bloodblade",
      between: ["berserk", "rogue"],
      branchName: "Мультикласс: Ярость × Тени",
      icon: "dagger",
      color: "#d4558a",
      baseTitle: "Кровавый Клинок",
      passive: { id: "blood_rage", name: "Жажда крови", desc: "До +65% урона при низком HP + высокий крит." },
      kit: [
        { id: "mc_bb_1", name: "Кровавый выпад", mpCost: 7, mult: 1.35, kind: "phys", bleed: 3, poison: 3, desc: "135% урона + яд и кровотечение." },
        { id: "mc_bb_2", name: "Танец алой тени", mpCost: 11, mult: 0.78, hits: 3, kind: "phys", desc: "3 быстрых удара с критами." },
        { id: "mc_bb_3", name: "Казнь берсерка", mpCost: 13, mult: 2.0, kind: "phys", executeBonus: 0.55, lifesteal: 0.25, desc: "Казнь раненых + вампиризм." }
      ]
    },
    {
      id: "mc_shadowhunter",
      between: ["rogue", "ranger"],
      branchName: "Мультикласс: Тени × Охота",
      icon: "bow",
      color: "#76b888",
      baseTitle: "Теневой Стрелок",
      passive: { id: "hunter_eye", name: "Тень охотника", desc: "+20% к Монетам Заката, +15% к луту и криты." },
      kit: [
        { id: "mc_sh_1", name: "Ядовитая метка", mpCost: 7, mult: 1.25, kind: "phys", mark: 3, poison: 3, desc: "Метка (+35% урона) и яд." },
        { id: "mc_sh_2", name: "Выстрел из тени", mpCost: 10, mult: 1.85, kind: "phys", guaranteedCrit: true, desc: "Гарантированный критический выстрел." },
        { id: "mc_sh_3", name: "Теневой капкан", mpCost: 12, mult: 1.55, kind: "phys", stun: 1, bleed: 3, desc: "155% урона, кровь и оглушение." }
      ]
    },
    {
      id: "mc_arcaneranger",
      between: ["ranger", "mage"],
      branchName: "Мультикласс: Охота × Стихии",
      icon: "bolt",
      color: "#5bc0cc",
      baseTitle: "Чародей-Стрелок",
      passive: { id: "mana_flow", name: "Рунный колчан", desc: "+4 MP каждый ход и стихийные стрелы." },
      kit: [
        { id: "mc_ar_1", name: "Метка молнии", mpCost: 8, mult: 1.4, kind: "magic", mark: 3, desc: "Маг. урон + Метка (+35% урона)." },
        { id: "mc_ar_2", name: "Огненный залп", mpCost: 11, mult: 1.75, kind: "magic", burn: 3, desc: "Маг. выстрел (игнор брони) + огонь." },
        { id: "mc_ar_3", name: "Грозовая стрела", mpCost: 13, mult: 1.95, kind: "magic", stunChance: 0.6, desc: "195% маг. урона + 60% оглушение." }
      ]
    },
    {
      id: "mc_archlich",
      between: ["mage", "necro"],
      branchName: "Мультикласс: Стихии × Некромантия",
      icon: "skull",
      color: "#529bd6",
      baseTitle: "Архилич Бездны",
      passive: { id: "life_siphon", name: "Поглощение душ", desc: "+12% HP и +15% MP за каждую победу." },
      kit: [
        { id: "mc_al_1", name: "Призыв огненного духа", mpCost: 10, mult: 0, kind: "summon", summonTurns: 5, desc: "Призывает духа Бездны на 5 ходов." },
        { id: "mc_al_2", name: "Пламя душ", mpCost: 11, mult: 1.75, kind: "magic", burn: 2, lifesteal: 0.3, desc: "Маг. урон + горение + отхил 30%." },
        { id: "mc_al_3", name: "Катаклизм Смерти", mpCost: 15, mult: 2.2, kind: "magic", weaken: true, poison: 3, desc: "220% маг. урона + ослабление + яд." }
      ]
    },
    {
      id: "mc_inquisitor",
      between: ["necro", "cleric"],
      branchName: "Мультикласс: Некромантия × Свет",
      icon: "light",
      color: "#a4cc9a",
      baseTitle: "Инквизитор Сумерек",
      passive: { id: "boss_bane", name: "Суд Сумерек", desc: "+35% урона по боссам + вампиризм." },
      kit: [
        { id: "mc_in_1", name: "Призыв серафима", mpCost: 10, mult: 0, kind: "summon", summonTurns: 4, desc: "Призывает духа Света на 4 хода." },
        { id: "mc_in_2", name: "Кара заката", mpCost: 10, mult: 1.7, kind: "magic", lifesteal: 0.3, burn: 2, desc: "170% маг. урона, огонь и отхил." },
        { id: "mc_in_3", name: "Щит очищения", mpCost: 12, mult: 0, kind: "buff", healPct: 0.3, barrierPct: 0.25, desc: "Отхил 30% HP + Барьер 25% HP." }
      ]
    },
    {
      id: "mc_paladin",
      between: ["cleric", "tank"],
      branchName: "Мультикласс: Свет × Бастион",
      icon: "crown",
      color: "#ebc56b",
      baseTitle: "Паладин Заката",
      passive: { id: "bulwark", name: "Святой Бастион", desc: "Блок снижает 65% урона + мощные барьеры." },
      kit: [
        { id: "mc_pa_1", name: "Святой молот", mpCost: 9, mult: 1.6, kind: "phys", stun: 1, desc: "160% урона и оглушение на 1 ход." },
        { id: "mc_pa_2", name: "Эгида Заката", mpCost: 10, mult: 0, kind: "buff", healPct: 0.25, barrierPct: 0.3, defend: true, desc: "Отхил 25%, Барьер 30% и блок." },
        { id: "mc_pa_3", name: "Приговор Света", mpCost: 14, mult: 1.9, kind: "magic", healPct: 0.22, desc: "190% святого урона + отхил 22%." }
      ]
    }
  ];

  const classes = [];
  const classById = {};
  const skillsById = {};
  const edges = [];

  const RING_STEP = 76;

  // ===== CENTER NODE (★0): НОВИЧОК =====
  const noviceSkills = [
    { id: "novice_slash", name: "Удар клинком", mpCost: 5, mult: 1.3, kind: "phys", desc: "Простой, но надёжный удар (130% урона)." },
    { id: "novice_mend", name: "Перевязка", mpCost: 7, mult: 0, kind: "buff", healPct: 0.24, desc: "Восстанавливает 24% HP в бою." }
  ];
  noviceSkills.forEach((s) => (skillsById[s.id] = s));

  const novice = {
    id: "novice",
    branch: "novice",
    branchName: "Начало пути",
    tier: 0,
    cost: 0,
    reqLevel: 1,
    parents: [],
    name: "Новичок",
    iconKey: "compass",
    color: "#efe5d2",
    desc: "Единый стартовый класс в центре Кольца. Накопите 25 Монет Заката и выберите первую ветку на кольце ★1!",
    hp: 52, mp: 26, atk: 9, def: 3, crit: 12, dodge: 10,
    bonus: { hp: 0 },
    passive: { id: "novice_spirit", name: "Искра странника", desc: "Открывает доступ ко всем 7 лучам на кольце ★1." },
    skills: noviceSkills,
    skill: noviceSkills[0],
    startWeapon: { name: "Потёртый клинок", slot: "weapon", rarity: "common", atk: 3, value: 10 },
    startArmor: { name: "Дорожный плащ", slot: "armor", rarity: "common", def: 2, hp: 5, value: 10 },
    x: 0,
    y: 0,
    isMulticlass: false
  };
  classes.push(novice);
  classById[novice.id] = novice;

  function calcTierCost(tier) {
    if (tier <= 0) return 0;
    if (tier === 1) return 25;
    return Math.round((85 * Math.pow(1.45, tier - 2)) / 5) * 5;
  }

  function calcBonus(branch, tier, isMulti = false) {
    const t = tier;
    const scale = Math.pow(1.25, t - 1) * (isMulti ? 1.1 : 1.0);
    if (isMulti) {
      return {
        hp: Math.round(12 * scale + t * 6),
        mp: Math.round(10 * scale + t * 4),
        atk: Math.round(3.1 * scale + t * 1.7),
        def: Math.round(2.3 * scale + t * 1.1),
        crit: Math.min(30, 5 + Math.floor(t * 1.3))
      };
    }
    switch (branch) {
      case "tank":
        return { hp: Math.round(15 * scale + t * 8), mp: Math.round(4 * scale), atk: Math.round(2 * scale + t * 1.3), def: Math.round(3.2 * scale + t * 1.6) };
      case "berserk":
        return { hp: Math.round(14 * scale + t * 7), mp: Math.round(3 * scale), atk: Math.round(3.6 * scale + t * 2.0), def: Math.round(1.3 * scale + t * 0.5), crit: Math.min(28, 4 + Math.floor(t * 1.2)) };
      case "rogue":
        return { hp: Math.round(9 * scale + t * 4), mp: Math.round(6 * scale), atk: Math.round(3.2 * scale + t * 1.8), def: Math.round(1.5 * scale + t * 0.7), crit: Math.min(36, 5 + t * 2), dodge: Math.min(30, 5 + Math.floor(t * 1.4)) };
      case "ranger":
        return { hp: Math.round(10 * scale + t * 5), mp: Math.round(7 * scale), atk: Math.round(3.1 * scale + t * 1.7), def: Math.round(1.7 * scale + t * 0.8), crit: Math.min(34, 6 + Math.floor(t * 1.6)), dodge: Math.min(26, 4 + Math.floor(t * 1.2)) };
      case "mage":
        return { hp: Math.round(8 * scale + t * 3), mp: Math.round(15 * scale + t * 6), atk: Math.round(3.1 * scale + t * 1.8), def: Math.round(1.2 * scale + t * 0.5), crit: Math.min(24, 3 + t) };
      case "necro":
        return { hp: Math.round(10 * scale + t * 4), mp: Math.round(13 * scale + t * 5), atk: Math.round(2.9 * scale + t * 1.6), def: Math.round(1.6 * scale + t * 0.7) };
      case "cleric":
      default:
        return { hp: Math.round(12 * scale + t * 6), mp: Math.round(12 * scale + t * 5), atk: Math.round(2.6 * scale + t * 1.5), def: Math.round(2.5 * scale + t * 1.2) };
    }
  }

  // ===== 7 PRIMARY RAYS (★1 → ★20) =====
  for (let tier = 1; tier <= 20; tier++) {
    const reqLevel = tier === 1 ? 1 : (tier - 1) * 25;
    const cost = calcTierCost(tier);
    const radius = tier * RING_STEP;

    PRIMARY_ORDER.forEach((branch, bIdx) => {
      const lin = primaryLineages[branch];
      const angle = (bIdx * 2 * Math.PI) / PRIMARY_ORDER.length - Math.PI / 2;
      const x = Math.round(Math.cos(angle) * radius);
      const y = Math.round(Math.sin(angle) * radius);
      const id = `${branch}_t${tier}`;
      const parents = tier === 1 ? ["novice"] : [`${branch}_t${tier - 1}`];

      const skills = lin.kit
        .filter((sk) => !sk.minTier || tier >= sk.minTier)
        .map((sk) => {
          const s = {
            ...sk,
            id: `${sk.id}_t${tier}`,
            mpCost: Math.round(sk.mpCost * (1 + (tier - 1) * 0.08)),
            mult: sk.mult ? Number((sk.mult + (tier - 1) * 0.04).toFixed(2)) : 0
          };
          skillsById[s.id] = s;
          return s;
        });

      const cls = {
        id,
        branch,
        branchName: lin.branchName,
        tier,
        cost,
        reqLevel,
        parents,
        name: lin.titles[tier - 1],
        iconKey: lin.icon,
        color: lin.color,
        desc: `${lin.branchName} • ★${tier}. ${lin.passive.desc}`,
        bonus: calcBonus(branch, tier, false),
        passive: lin.passive,
        skills,
        skill: skills[0],
        x,
        y,
        isMulticlass: false
      };

      classes.push(cls);
      classById[id] = cls;
      parents.forEach((pId) => edges.push([pId, id]));
    });

    // ===== 7 MULTICLASS RAYS ON EVEN TIERS (★2, ★4, ★6 ... ★20) =====
    if (tier % 2 === 0) {
      const roman = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][tier / 2] || `${tier / 2}`;
      const mcCost = Math.round(cost * 1.15 / 5) * 5;

      multiclassLineages.forEach((mc, mIdx) => {
        const angle = ((mIdx + 0.5) * 2 * Math.PI) / PRIMARY_ORDER.length - Math.PI / 2;
        const x = Math.round(Math.cos(angle) * radius);
        const y = Math.round(Math.sin(angle) * radius);
        const id = `${mc.id}_t${tier}`;
        const [b1, b2] = mc.between;
        const parents = [`${b1}_t${tier - 1}`, `${b2}_t${tier - 1}`];
        if (tier > 2) parents.push(`${mc.id}_t${tier - 2}`);

        const skills = mc.kit.map((sk) => {
          const s = {
            ...sk,
            id: `${sk.id}_t${tier}`,
            mpCost: Math.round(sk.mpCost * (1 + (tier - 1) * 0.08)),
            mult: sk.mult ? Number((sk.mult + (tier - 1) * 0.04).toFixed(2)) : 0
          };
          skillsById[s.id] = s;
          return s;
        });

        const cls = {
          id,
          branch: mc.id,
          branchName: mc.branchName,
          tier,
          cost: mcCost,
          reqLevel,
          parents,
          name: tier === 2 ? mc.baseTitle : `${mc.baseTitle} ${roman}`,
          iconKey: mc.icon,
          color: mc.color,
          desc: `${mc.branchName} • ★${tier}. ${mc.passive.desc}`,
          bonus: calcBonus(mc.id, tier, true),
          passive: mc.passive,
          skills,
          skill: skills[0],
          x,
          y,
          isMulticlass: true
        };

        classes.push(cls);
        classById[id] = cls;
        // Connect from both flanking primary nodes of tier-1 (and previous multiclass node)
        edges.push([`${b1}_t${tier - 1}`, id]);
        edges.push([`${b2}_t${tier - 1}`, id]);
        if (tier > 2) edges.push([`${mc.id}_t${tier - 2}`, id]);
      });
    }
  }

  const branches = PRIMARY_ORDER.map((id) => ({
    id,
    name: primaryLineages[id].branchName,
    icon: primaryLineages[id].icon,
    color: primaryLineages[id].color
  }));

  return {
    MAX_TIER: 20,
    RING_STEP,
    branches,
    classes,
    edges,
    getClass(id) {
      return classById[id] || novice;
    },
    getSkill(id) {
      return skillsById[id] || noviceSkills[0];
    }
  };
})();
