window.GAME_DATA = {
  rarities: {
    common: { label: "Обычное", mult: 1.0, color: "rarity-common" },
    rare: { label: "Редкое", mult: 1.38, color: "rarity-rare" },
    epic: { label: "Эпическое", mult: 1.82, color: "rarity-epic" },
    legendary: { label: "Легендарное", mult: 2.35, color: "rarity-legendary" }
  },

  lootTemplates: {
    weapon: [
      { name: "Стальной клинок", atk: 4, crit: 3 },
      { name: "Боевой топор", atk: 6, crit: 0 },
      { name: "Кинжал теней", atk: 4, crit: 8 },
      { name: "Рунический посох", atk: 4, mp: 10 },
      { name: "Меч заката", atk: 7, crit: 5 }
    ],
    armor: [
      { name: "Кольчуга стража", def: 3, hp: 8 },
      { name: "Латный нагрудник", def: 5, hp: 12 },
      { name: "Накидка ночного ветра", def: 2, dodge: 7 },
      { name: "Мантия архимага", def: 2, mp: 14 },
      { name: "Броня из чешуи", def: 4, hp: 15 }
    ],
    relic: [
      { name: "Кольцо крови", hp: 12, atk: 2 },
      { name: "Амулет ястреба", crit: 9, dodge: 5 },
      { name: "Печать маны", mp: 14, atk: 2 },
      { name: "Оберег из кости", def: 3, hp: 10 },
      { name: "Осколок заката", atk: 4, crit: 6 }
    ]
  },

  consumables: [
    { id: "hp_potion", name: "Зелье здоровья", desc: "Восстанавливает 45% HP.", value: 20 },
    { id: "mp_potion", name: "Эликсир маны", desc: "Восстанавливает 55% MP.", value: 18 },
    { id: "fire_bomb", name: "Огненная бомба", desc: "Наносит врагу мощный урон огнём + поджог.", value: 28 },
    { id: "torch_oil", name: "Масло для факела", desc: "Разжигает факел в Бездне (+50% света).", value: 15 }
  ],

  events: [
    {
      id: "blood_altar",
      title: "Алтарь Крови",
      text: "Перед вами древний каменный алтарь с чашей, полной тёплого пепла. Надпись гласит: «Отдай часть жизни — обретёшь мощь».",
      choices: [
        { label: "Принести жертву (-22% HP)", sub: "+2 к Атаке навсегда", style: "btn-danger", effect: "altar_sacrifice" },
        { label: "Помолиться у алтаря", sub: "Восстановить часть MP", style: "btn-magic", effect: "altar_pray" },
        { label: "Пройти мимо", sub: "Без риска", style: "", effect: "leave" }
      ]
    },
    {
      id: "locked_chest",
      title: "Запертый сундук",
      text: "В нише стоит окованный железом сундук. На замке видны тонкие иглы — похоже на ловушку.",
      choices: [
        { label: "Взломать аккуратно", sub: "Шанс 62% (+крит) на редкий лут", style: "btn-gold", effect: "chest_pick" },
        { label: "Разбить замок силой", sub: "Гарантированный лут, но урон от ловушки", style: "btn-danger", effect: "chest_smash" },
        { label: "Оставить сундук", sub: "Двигаться дальше", style: "", effect: "leave" }
      ]
    },
    {
      id: "wounded_merc",
      title: "Раненый наёмник",
      text: "У стены сидит израненный воин. «Эй... поделись зельем здоровья, не останусь в долгу...»",
      choices: [
        { label: "Отдать зелье здоровья", sub: "Получить снаряжение, золото и Монеты Заката", style: "btn-heal", effect: "merc_help" },
        { label: "Обыскать его сумку", sub: "Забрать золото (есть риск)", style: "btn-danger", effect: "merc_rob" },
        { label: "Пожелать удачи и уйти", sub: "Ничего не терять", style: "", effect: "leave" }
      ]
    },
    {
      id: "ancient_library",
      title: "Забытая библиотека",
      text: "Среди пыльных полок светится нетронутый фолиант, перевязанный чёрной лентой.",
      choices: [
        { label: "Изучить руны", sub: "+Опыт, +Монеты Заката и +3 к Макс. MP", style: "btn-magic", effect: "lib_study" },
        { label: "Забрать свитки на продажу", sub: "Найти мешочек золота", style: "btn-gold", effect: "lib_gold" }
      ]
    },
    {
      id: "cursed_fountain",
      title: "Проклятый фонтан",
      text: "Из пасти каменного дракона течёт серебристая вода. Она манит своей чистотой, но аура вокруг тревожна.",
      choices: [
        { label: "Выпить из фонтана", sub: "Исцеление 50% HP или проклятие", style: "btn-magic", effect: "fountain_drink" },
        { label: "Бросить 20 золота на удачу", sub: "Благословение (+2 Защиты)", style: "btn-gold", effect: "fountain_coin" },
        { label: "Отойти", sub: "Идти дальше", style: "", effect: "leave" }
      ]
    },
    {
      id: "abandoned_cart",
      title: "Брошенная повозка",
      text: "На обочине лежит перевёрнутая телега купца. Рядом валяются разбитые ящики и следы когтей.",
      choices: [
        { label: "Обыскать обломки", sub: "Найти зелье, золото и Монеты Заката", style: "btn-gold", effect: "cart_loot" },
        { label: "Не задерживаться", sub: "Уйти поскорее", style: "", effect: "leave" }
      ]
    }
  ],

  buildContracts(heroTier) {
    const t = Math.max(1, Math.min(20, heroTier));
    const goldScale = Math.round(35 * Math.pow(1.18, t - 1));
    const ornsScale = Math.round(28 * Math.pow(1.2, t - 1));
    const xpScale = Math.round(45 * Math.pow(1.18, t - 1));

    // Pick 3 region contracts matching player's tier + 1 Abyss contract
    const eligibleRegions = WORLD_DATA.regions.filter(
      (r) => r.tierRange[0] <= t + 2 && r.tierRange[1] >= Math.max(1, t - 2)
    );
    const list = eligibleRegions.slice(0, 3).map((r) => ({
      id: `c_${r.id}`,
      title: `Охота: ${r.shortName}`,
      targetType: "region",
      regionId: r.id,
      targetKills: 5,
      rewardGold: goldScale,
      rewardOrns: ornsScale,
      rewardXp: xpScale,
      desc: `Победите 5 врагов в регионе «${r.name}» (${r.danger}).`
    }));

    list.push({
      id: "c_dungeon",
      title: "Зачистка Бездны",
      targetType: "dungeon",
      regionId: "dungeon",
      targetKills: 6,
      rewardGold: Math.round(goldScale * 1.25),
      rewardOrns: Math.round(ornsScale * 1.35),
      rewardXp: Math.round(xpScale * 1.25),
      desc: "Победите 6 врагов внутри 1000-этажного Подземелья Бездны."
    });

    return list;
  }
};
