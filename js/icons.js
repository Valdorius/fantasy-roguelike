window.ICONS = (() => {
  const paths = {
    sword: `<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>`,
    shield: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>`,
    dagger: `<path d="M19 5l-9 9M14 4l6 6M9 15l-4 4-2 2 2-2 4-4m-3-1l4 4"/>`,
    orb: `<circle cx="12" cy="11" r="6"/><path d="M9.5 9.5a2.5 2.5 0 013.5 0M7 20h10M9 17h6"/>`,
    heart: `<path d="M12 20.5S4 15.2 4 9.5A4.5 4.5 0 0112 6.6 4.5 4.5 0 0120 9.5c0 5.7-8 11-8 11z"/>`,
    mana: `<path d="M12 2.5C12 2.5 6 9.5 6 14a6 6 0 0012 0c0-4.5-6-11.5-6-11.5z"/>`,
    gold: `<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10.5c0-1 1.1-1.5 2.5-1.5s2.5.5 2.5 1.5-1 1.5-2.5 1.5-2.5.5-2.5 1.5 1.1 1.5 2.5 1.5 2.5-.5 2.5-1.5"/>`,
    sunset: `<path d="M12 3v3M4.9 6.9l2.1 2.1M19.1 6.9l-2.1 2.1M3 15h18M7 15a5 5 0 0110 0M5 19h14"/>`,
    potion: `<path d="M9 3h6M10 3v4.5L5.5 15a4 4 0 003.4 6h6.2a4 4 0 003.4-6L14 7.5V3M7.5 14h9"/>`,
    bomb: `<circle cx="11" cy="14" r="6"/><path d="M15.5 9.5L18 7m0 0l2-2m-2 2l2 2m-2-2l-2-2"/>`,
    crit: `<path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z"/>`,
    skull: `<path d="M12 3a7 7 0 00-7 7c0 2.5 1.3 4.6 3 5.8V19h8v-3.2c1.7-1.2 3-3.3 3-5.8a7 7 0 00-7-7z"/><circle cx="9.5" cy="10.5" r="1.2"/><circle cx="14.5" cy="10.5" r="1.2"/><path d="M10 19v2m4-2v2"/>`,
    crown: `<path d="M3 18h18l-2-10-4 4-3-6-3 6-4-4-2 10zM4 21h16"/>`,
    flame: `<path d="M12 2c1 4-2 6-2 9a4 4 0 008 0c0-3.5-2.5-6-2.5-6s-.5 2-1.5 2c0-2-1-4-2-5z"/><path d="M8 14a4 4 0 008 0"/>`,
    bolt: `<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>`,
    poison: `<path d="M12 3v3m-4 2h8l2 10a2 2 0 01-2 2H8a2 2 0 01-2-2l2-10z"/><circle cx="10" cy="14" r="1"/><circle cx="14" cy="15" r="1"/>`,
    bag: `<path d="M6 8h12l1 12a2 2 0 01-2 2H7a2 2 0 01-2-2L6 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>`,
    star: `<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2 2 9.3l6.9-1z"/>`,
    scroll: `<path d="M6 3h11a2 2 0 012 2v12a3 3 0 01-3 3H5a2 2 0 01-2-2v-1h11v1M6 3a2 2 0 00-2 2v12M8 8h7M8 12h6"/>`,
    map: `<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6zM9 3v15M15 6v15"/>`,
    book: `<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z"/><path d="M4 19a2 2 0 012-2h13"/>`,
    town: `<path d="M3 21h18M5 21V10l7-6 7 6v11M9 21v-6h6v6"/>`,
    forest: `<path d="M12 3l-6 8h4l-5 7h14l-5-7h4l-6-8zM12 18v4"/>`,
    ruins: `<path d="M4 21h16M6 21V8l2-2v4h2V5l2-2 2 2v5h2V6l2 2v13M10 21v-5h4v5"/>`,
    swamp: `<path d="M3 16c2-1.5 4 1.5 6 0s4 1.5 6 0 4 1.5 6 0M5 20c2-1 4 1 6 0s4 1 6 0M12 13V5m0 3l-3-2m3 1l3-2"/>`,
    mountains: `<path d="M2 20L9 7l4 6 3-4 6 11H2z"/>`,
    gate: `<path d="M4 21V11a8 8 0 0116 0v10M8 21v-9a4 4 0 018 0v9M2 21h20"/>`,
    anvil: `<path d="M3 10h13a4 4 0 004-4H7a4 4 0 00-4 4zM7 10v4l-2 4h12l-2-4v-4"/>`,
    tavern: `<path d="M5 7h10v9a3 3 0 01-3 3H8a3 3 0 01-3-3V7zM15 9h3a2 2 0 012 2v2a2 2 0 01-2 2h-3M6 7c0-2 2-3 4-3s4 1 4 3"/>`,
    compass: `<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2.2 5.3-5.3 2.2 2.2-5.3 5.3-2.2z"/>`,
    flee: `<path d="M13 4a2 2 0 100 4 2 2 0 000-4zM6 20l4-6 3 2 2 4M10 14l2-4 4 1 3-2"/>`,
    soundOn: `<path d="M11 5L6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>`,
    soundOff: `<path d="M11 5L6 9H3v6h3l5 4V5zM22 9l-6 6M16 9l6 6"/>`,
    menu: `<path d="M4 7h16M4 12h16M4 17h16"/>`,
    close: `<path d="M6 6l12 12M18 6L6 18"/>`,
    lock: `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>`,
    sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4l1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4l1.4-1.4"/>`,
    axe: `<path d="M14 4l6 6-4 4-6-6 4-4zM10 8L3 15l2 2 7-7M14 4c-2-1-4 0-5 2"/>`,
    bow: `<path d="M4 20L20 4M15 4h5v5M5 9c3-3 8-3 11 0s3 8 0 11"/>`,
    light: `<path d="M12 2v20M5 9h14M8 5l4 4 4-4"/>`
  };

  function svg(name, cls = "") {
    const p = paths[name] || paths.star;
    return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }

  function classIcon(classId) {
    if (window.CLASSES_DATA) {
      const cls = CLASSES_DATA.getClass(classId);
      if (cls && cls.iconKey) return svg(cls.iconKey);
    }
    return svg("shield");
  }

  function locationIcon(subLocId) {
    if (window.WORLD_DATA) {
      const sub = WORLD_DATA.getSubLocation(subLocId);
      if (sub) {
        if (sub.type === "town") return svg("town");
        if (sub.type === "dungeon_gate") return svg("gate");
        const reg = WORLD_DATA.getRegion(sub.regionId);
        if (reg && reg.icon) return svg(reg.icon);
      }
    }
    return svg("compass");
  }

  const CLASS_SPRITE_MAP = {
    novice: "novice",
    tank: "tank",
    berserk: "berserk",
    rogue: "rogue",
    ranger: "ranger",
    mage: "mage",
    necro: "necro",
    cleric: "cleric",
    mc_juggernaut: "tank",
    mc_bloodblade: "berserk",
    mc_shadowhunter: "rogue",
    mc_arcaneranger: "ranger",
    mc_archlich: "necro",
    mc_inquisitor: "cleric",
    mc_paladin: "tank"
  };

  function classSprite(classId, extraCls = "") {
    let key = "novice";
    if (window.CLASSES_DATA) {
      const cls = CLASSES_DATA.getClass(classId);
      if (cls && CLASS_SPRITE_MAP[cls.branch]) key = CLASS_SPRITE_MAP[cls.branch];
    }
    return `<img class="px-sprite ${extraCls}" src="assets/sprites/${key}.png" alt="" draggable="false" />`;
  }

  function enemySprite(e, extraCls = "") {
    const n = (e && e.name ? e.name : "").toLowerCase();
    let key = "enemy_goblin";
    if (e && e.isMegaBoss || /дракон|виверн|змей/.test(n)) key = "enemy_dragon";
    else if (e && e.isBoss || /демон|архи|повелитель|владыка|дьявол/.test(n)) key = "enemy_demon";
    else if (/волк|звер|пёс|медведь|вепрь|паук|гонч/.test(n)) key = "enemy_wolf";
    else if (/голем|страж|колосс|титан|камен/.test(n) || (e && e.style === "heavy")) key = "enemy_golem";
    else if (/вампир|упыр|рыцарь|барон|лорд/.test(n)) key = "enemy_vampire";
    else if (/скелет|кост|лич|мертв|нежит|призрак/.test(n)) key = "enemy_skeleton";
    else if (/культ|маг|чернокниж|ведьм|шаман|жрец/.test(n) || (e && e.style === "magic")) key = "enemy_cultist";
    return `<img class="px-sprite ${extraCls}" src="assets/sprites/${key}.png" alt="" draggable="false" />`;
  }

  return { svg, classIcon, locationIcon, classSprite, enemySprite };
})();
