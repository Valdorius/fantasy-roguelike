window.WORLD_DATA = (() => {
  const regions = [
    {
      id: "r1",
      name: "Земли Пепельного Приюта",
      shortName: "Приют",
      biome: "town",
      icon: "town",
      tierRange: [1, 3],
      danger: "★1–★3",
      desc: "Пограничные земли вокруг последнего укреплённого посёлка. Отсюда начинаются дороги в мир и спуск в Бездну.",
      enemyPool: [
        { name: "Лесной разбойник", style: "normal" },
        { name: "Пепельный волк", style: "poison" },
        { name: "Дикий вепрь", style: "heavy" },
        { name: "Гоблин-мародёр", style: "normal" },
        { name: "Бродячий скелет", style: "heavy" }
      ],
      subNames: [
        { id: "r1_town", name: "Пепельный Приют", type: "town", tier: 1, desc: "Безопасный город-хаб: таверна, лавка, кузница и доска контрактов." },
        { id: "r1_road", name: "Старый Тракт", type: "wild", tier: 1, desc: "Разбитая дорога, где рыщут разбойники и голодные звери." },
        { id: "r1_forest", name: "Шепчущий Лес", type: "wild", tier: 1, desc: "Густая чаща с пепельной листвой и волчьими тропами." },
        { id: "r1_mill", name: "Заброшенная Мельница", type: "wild", tier: 1, desc: "Скрипящие крылья мельницы скрывают логово мародёров." },
        { id: "r1_wolfden", name: "Волчье Логово", type: "wild", tier: 2, desc: "Каменистый овраг, где собираются стаи пепельных волков." },
        { id: "r1_graveyard", name: "Старое Кладбище", type: "wild", tier: 2, desc: "Покосившиеся надгробия. По ночам здесь поднимаются скелеты." },
        { id: "r1_ravine", name: "Овраг Разбойников", type: "wild", tier: 2, desc: "Лагерь беглых наёмников и торговцев краденым." },
        { id: "r1_chapel", name: "Забытая Часовня", type: "wild", tier: 2, desc: "Полуразрушенный храм, окутанный тревожным шёпотом." },
        { id: "r1_mine", name: "Медная Шахта", type: "wild", tier: 3, desc: "Тёмные штольни, захваченные гоблинами-рудокопами." },
        { id: "r1_grove", name: "Туманная Роща", type: "wild", tier: 3, desc: "Древние деревья, где обитают лесные духи и тени." },
        { id: "r1_tower", name: "Сторожевая Башня", type: "wild", tier: 3, desc: "Форпост на границе земель, занятый элитными мародёрами." },
        { id: "r1_abyss_gate", name: "Врата 1000-этажной Бездны", type: "dungeon_gate", tier: 1, desc: "Массивный спуск в Подземелье Бездны (1000 этажей по 10 комнат)." }
      ]
    },
    {
      id: "r2",
      name: "Пустоши Забытой Короны",
      shortName: "Пустоши",
      biome: "ruins",
      icon: "ruins",
      tierRange: [4, 6],
      danger: "★4–★6",
      desc: "Остовы древнего королевства, павшего под пеплом. Полны нежити, реликвий и забытых склепов.",
      enemyPool: [
        { name: "Скелет-рыцарь", style: "heavy" },
        { name: "Блуждающий огонёк", style: "magic" },
        { name: "Тень мародёра", style: "poison" },
        { name: "Костяной голем", style: "heavy" },
        { name: "Культист Короны", style: "magic" }
      ],
      subNames: [
        { name: "Сломанный Акведук", tier: 4 },
        { name: "Руины Обсерватории", tier: 4 },
        { name: "Пепельное Поле", tier: 4 },
        { name: "Катакомбы Барона", tier: 4 },
        { name: "Мёртвая Деревня", tier: 5 },
        { name: "Костяной Мост", tier: 5 },
        { name: "Бастион Теней", tier: 5 },
        { name: "Склеп Рыцарей", tier: 5 },
        { name: "Разрушенный Монастырь", tier: 6 },
        { name: "Ущелье Ворон", tier: 6 },
        { name: "Алтарь Упавшей Звезды", tier: 6 },
        { name: "Цитадель Короны", tier: 6 }
      ]
    },
    {
      id: "r3",
      name: "Бездонные Топи",
      shortName: "Топи",
      biome: "swamp",
      icon: "swamp",
      tierRange: [7, 10],
      danger: "★7–★10",
      desc: "Ядовитые болота и затопленные храмы. Туман разъедает сталь, но здесь рождаются редчайшие артефакты.",
      enemyPool: [
        { name: "Болотная ведьма", style: "magic" },
        { name: "Гнилостный тролль", style: "heavy" },
        { name: "Ядовитый ползун", style: "poison" },
        { name: "Утопший паладин", style: "heavy" },
        { name: "Болотная гидра", style: "poison" }
      ],
      subNames: [
        { name: "Гнилая Гать", tier: 7 },
        { name: "Ведьмин Остров", tier: 7 },
        { name: "Чумная Роща", tier: 7 },
        { name: "Затопленный Храм", tier: 8 },
        { name: "Болото Пиявок", tier: 8 },
        { name: "Туманная Заводь", tier: 8 },
        { name: "Хижина Алхимика", tier: 9 },
        { name: "Могильник Троллей", tier: 9 },
        { name: "Трясина Душ", tier: 9 },
        { name: "Ядовитый Источник", tier: 10 },
        { name: "Сердце Топей", tier: 10 },
        { name: "Гнездо Гидры", tier: 10 }
      ]
    },
    {
      id: "r4",
      name: "Хребет Обсидиана",
      shortName: "Хребет",
      biome: "mountains",
      icon: "mountains",
      tierRange: [11, 14],
      danger: "★11–★14",
      desc: "Острые скалы из чёрного вулканического стекла. Владения горгулий, виверн и Ордена Инквизиции.",
      enemyPool: [
        { name: "Обсидиановая горгулья", style: "heavy" },
        { name: "Рыцарь-отступник", style: "normal" },
        { name: "Пиромант пепла", style: "magic" },
        { name: "Пепельная виверна", style: "poison" },
        { name: "Страж Великанов", style: "heavy" }
      ],
      subNames: [
        { name: "Перевал Пепла", tier: 11 },
        { name: "Кузня Великанов", tier: 11 },
        { name: "Кровавый Пик", tier: 11 },
        { name: "Утёс Горгулий", tier: 12 },
        { name: "Обсидиановые Пещеры", tier: 12 },
        { name: "Лагерь Инквизиции", tier: 12 },
        { name: "Мост Титанов", tier: 13 },
        { name: "Ледяная Расселина", tier: 13 },
        { name: "Гнездо Виверн", tier: 13 },
        { name: "Башня Грома", tier: 14 },
        { name: "Врата Бастиона", tier: 14 },
        { name: "Вершина Багровой Луны", tier: 14 }
      ]
    },
    {
      id: "r5",
      name: "Выжженные Пределы Заката",
      shortName: "Закат",
      biome: "mountains",
      icon: "sunset",
      tierRange: [15, 18],
      danger: "★15–★18",
      desc: "Земли вечного багрового заката, где текут реки лавы и бродят древние титаны пламени.",
      enemyPool: [
        { name: "Титан Пламени", style: "heavy" },
        { name: "Архиинквизитор", style: "magic" },
        { name: "Вампир-лорд", style: "poison" },
        { name: "Жнец Заката", style: "normal" },
        { name: "Пожиратель Солнца", style: "magic" }
      ],
      subNames: [
        { name: "Море Лавы", tier: 15 },
        { name: "Разлом Бездны", tier: 15 },
        { name: "Башня Затмения", tier: 15 },
        { name: "Долина Титанов", tier: 16 },
        { name: "Пепельная Пустыня", tier: 16 },
        { name: "Огненный Каньон", tier: 16 },
        { name: "Кузня Заката", tier: 17 },
        { name: "Храм Солнцееда", tier: 17 },
        { name: "Забытый Колизей", tier: 17 },
        { name: "Багровые Врата", tier: 18 },
        { name: "Обитель Феникса", tier: 18 },
        { name: "Алтарь Заката", tier: 18 }
      ]
    },
    {
      id: "r6",
      name: "Престол Вечного Пепла",
      shortName: "Престол",
      biome: "dungeon",
      icon: "crown",
      tierRange: [19, 20],
      danger: "★19–★20",
      desc: "Последний рубеж реальности. Здесь обитают первородные сущности Бездны и Хранители Вечности.",
      enemyPool: [
        { name: "Первородный Страж", style: "heavy" },
        { name: "Астральный Пожиратель", style: "magic" },
        { name: "Клинок Вечности", style: "poison" },
        { name: "Архонт Пепла", style: "magic" },
        { name: "Тень Владыки", style: "heavy" }
      ],
      subNames: [
        { name: "Астральные Врата", tier: 19 },
        { name: "Сад Мёртвых Богов", tier: 19 },
        { name: "Обсидиановый Монолит", tier: 19 },
        { name: "Залы Вечности", tier: 19 },
        { name: "Тронная Дорога", tier: 19 },
        { name: "Зеркало Бездны", tier: 19 },
        { name: "Склеп Первородных", tier: 20 },
        { name: "Расколотое Небо", tier: 20 },
        { name: "Кузня Миров", tier: 20 },
        { name: "Чертог Теней", tier: 20 },
        { name: "Преддверие Владыки", tier: 20 },
        { name: "Корона Заката", tier: 20 }
      ]
    }
  ];

  // Normalize sub-locations with unique IDs and descriptions
  const subById = {};
  const regionById = {};

  regions.forEach((reg) => {
    regionById[reg.id] = reg;
    reg.subLocations = reg.subNames.map((sub, idx) => {
      const id = sub.id || `${reg.id}_s${idx + 1}`;
      const full = {
        id,
        regionId: reg.id,
        name: sub.name,
        type: sub.type || "wild",
        tier: sub.tier,
        danger: sub.type === "town" ? "Безопасно" : sub.type === "dungeon_gate" ? "Этажи 1–1000" : `Угроза ★${sub.tier}`,
        desc: sub.desc || `${reg.name}: дикая зона уровня ★${sub.tier}. Враги здесь опасны, но щедры на добычу.`
      };
      subById[id] = full;
      return full;
    });
    delete reg.subNames;
  });

  function buildScaledEnemy(template, tier, isBoss = false, isElite = false) {
    const baseTier = Math.max(1, Math.floor(tier));
    const minLvl = baseTier === 1 ? 1 : (baseTier - 1) * 25;
    const levelOffset = isBoss
      ? (baseTier === 1 ? 23 : 24)
      : isElite
        ? 16 + Math.floor(Math.random() * 7)
        : Math.floor(Math.random() * 19);
    const level = minLvl + levelOffset;

    // Bosses stand at the peak of their star (practically next tier)
    const t = isBoss ? Math.max(1, tier) + 0.85 : Math.max(1, tier);
    const effLvl = isBoss ? level + 16 : level;
    const scale = Math.pow(1.16, t - 1);
    const mult = isBoss ? 1.85 : isElite ? 1.35 : 1.0;

    const hp = Math.round((48 + effLvl * 5.0) * scale * mult);
    const atk = Math.round((10 + effLvl * 0.78) * scale * (isBoss ? 1.15 : isElite ? 1.12 : 1.0));
    const def = Math.round((3 + effLvl * 0.38) * Math.pow(1.15, t - 1) * (isBoss ? 1.15 : 1.0));
    const xp = Math.round((16 * Math.pow(1.18, t - 1) + t * 5) * (isBoss ? 2.8 : isElite ? 1.45 : 1.0));
    const baseGold = Math.round((9 * Math.pow(1.16, t - 1) + t * 3) * (isBoss ? 2.8 : isElite ? 1.4 : 1.0));
    const baseOrns = Math.round((6 * Math.pow(1.18, t - 1) + t * 2.5) * (isBoss ? 3.2 : isElite ? 1.5 : 1.0));

    return {
      name: isElite && !isBoss ? `Элитный ${template.name}` : template.name,
      style: template.style || "normal",
      tier: baseTier,
      level,
      hp,
      atk,
      def,
      xp,
      gold: [Math.round(baseGold * 0.85), Math.round(baseGold * 1.2)],
      orns: [Math.round(baseOrns * 0.85), Math.round(baseOrns * 1.2)],
      isBoss,
      isElite
    };
  }

  return {
    regions,
    getRegion(id) {
      return regionById[id] || regions[0];
    },
    getSubLocation(id) {
      return subById[id] || subById["r1_town"];
    },
    buildScaledEnemy,
    getTotalSubLocations() {
      return Object.keys(subById).length;
    }
  };
})();
