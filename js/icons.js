// JavaQst — Bespoke Minecraft × Apple SVG Icon Registry
// Strict allowlisted SVG templates — zero emojis, zero unescaped external inputs.
(function (global) {
  'use strict';

  var SVG_ICONS = {
    // Brand: Isometric Emerald Cube + Java Steam
    brand: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">'
      + '<polygon points="12,3 20,7.5 12,12 4,7.5" fill="#4ADE80" stroke="#065F46" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<polygon points="4,7.5 12,12 12,20.5 4,16" fill="#16A34A" stroke="#065F46" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<polygon points="12,12 20,7.5 20,16 12,20.5" fill="#15803D" stroke="#065F46" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<polygon points="12,5.6 15.8,7.7 12,9.8 8.2,7.7" fill="#DCFCE7" opacity="0.72"/>'
      + '<path d="M9.5 14.5l1.8 1.8 3.2-3.2" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'
      + '</svg>',

    // Nav: Isometric Cabin / Home Hearth
    home: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<path d="M3 9.5L10 3.5l7 6V16.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 16.5z"/>'
      + '<rect x="8" y="11" width="4" height="7" rx="0.6"/>'
      + '</svg>',

    // Nav: Biome Atlas Compass Map
    map: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<polygon points="2,4.5 7.5,2.5 12.5,4.5 18,2.5 18,15.5 12.5,17.5 7.5,15.5 2,17.5"/>'
      + '<line x1="7.5" y1="2.5" x2="7.5" y2="15.5"/>'
      + '<line x1="12.5" y1="4.5" x2="12.5" y2="17.5"/>'
      + '</svg>',

    // Nav: Command Block Code Brackets
    code: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<rect x="2.5" y="2.5" width="15" height="15" rx="3"/>'
      + '<polyline points="7.5,7.5 5,10 7.5,12.5"/>'
      + '<polyline points="12.5,7.5 15,10 12.5,12.5"/>'
      + '<line x1="10.7" y1="7" x2="9.3" y2="13"/>'
      + '</svg>',

    // Nav: Crafted Chalice / Trophy
    badges: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<path d="M6 3h8v5.5a4 4 0 0 1-8 0z"/>'
      + '<path d="M6 4.5H3.5a1.5 1.5 0 0 0 0 3H6"/>'
      + '<path d="M14 4.5h2.5a1.5 1.5 0 0 1 0 3H14"/>'
      + '<line x1="10" y1="12.5" x2="10" y2="16.5"/>'
      + '<line x1="6.5" y1="17" x2="13.5" y2="17"/>'
      + '</svg>',

    // Nav: Voxel Helm / Avatar
    avatar: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<rect x="4" y="3.5" width="12" height="10" rx="2.5"/>'
      + '<rect x="6.5" y="7" width="2.2" height="2" rx="0.4" fill="currentColor"/>'
      + '<rect x="11.3" y="7" width="2.2" height="2" rx="0.4" fill="currentColor"/>'
      + '<path d="M4 17.5a5 5 0 0 1 12 0"/>'
      + '</svg>',

    // Nav: Redstone Precision Gear
    settings: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<circle cx="10" cy="10" r="2.7"/>'
      + '<path d="M10 2.5v1.7M10 15.8v1.7M2.5 10h1.7M15.8 10h1.7M4.7 4.7l1.2 1.2M14.1 14.1l1.2 1.2M4.7 15.3l1.2-1.2M14.1 5.9l1.2-1.2"/>'
      + '</svg>',

    // Crafted Emerald Gem
    emerald: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">'
      + '<polygon points="10,2 16,6.5 16,13.5 10,18 4,13.5 4,6.5" fill="#22C55E" stroke="#15803D" stroke-width="1.5" stroke-linejoin="round"/>'
      + '<polygon points="10,4.5 13.5,7.4 13.5,12.6 10,15.5 6.5,12.6 6.5,7.4" fill="#86EFAC" opacity="0.55"/>'
      + '<polygon points="10,2 16,6.5 13.5,7.4 10,4.5" fill="#DCFCE7" opacity="0.8"/>'
      + '</svg>',

    // Lit Torch / Streak Flame
    flame: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">'
      + '<path d="M10.5 2c-.4 2-1.8 3.2-1.8 4.8 0 1.3.9 2.2 2 2.2s1.8-.8 2-2.2c2.2 1.7 3.3 4.2 2.9 6.8-.4 2.7-2.8 4.4-5.6 4.4-3.1 0-5.5-2.3-5.5-5.3 0-3.2 2.5-6.1 6-10.7z" fill="#F97316"/>'
      + '<path d="M10.2 9.5c-1.5 1.7-2.2 3-2.2 4.3a2.2 2.2 0 0 0 4.4 0c0-1.4-.8-2.6-2.2-4.3z" fill="#FDE047"/>'
      + '</svg>',

    // Ice Crystal / Freeze Charm
    freeze: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="#0EA5E9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<line x1="10" y1="2" x2="10" y2="18"/>'
      + '<line x1="2.5" y1="10" x2="17.5" y2="10"/>'
      + '<line x1="4.7" y1="4.7" x2="15.3" y2="15.3"/>'
      + '<line x1="15.3" y1="4.7" x2="4.7" y2="15.3"/>'
      + '<circle cx="10" cy="10" r="2.2" fill="#E0F2FE"/>'
      + '</svg>',

    // Crafting Tome / Lessons
    tome: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">'
      + '<rect x="3" y="3" width="14" height="14" rx="2.5" fill="#EDE9FE" stroke="#6D28D9" stroke-width="1.6"/>'
      + '<line x1="7" y1="3" x2="7" y2="17" stroke="#6D28D9" stroke-width="1.6"/>'
      + '<line x1="10" y1="7.5" x2="14" y2="7.5" stroke="#7C3AED" stroke-width="1.6" stroke-linecap="round"/>'
      + '<line x1="10" y1="11" x2="13.2" y2="11" stroke="#7C3AED" stroke-width="1.6" stroke-linecap="round"/>'
      + '</svg>',

    // Arrow / Chevron / Action symbols (for zero raw Unicode glyph leaks)
    arrowRight: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="2" y1="8" x2="13.5" y2="8"/><polyline points="9,3.5 13.5,8 9,12.5"/></svg>',
    arrowLeft: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="14" y1="8" x2="2.5" y2="8"/><polyline points="7,3.5 2.5,8 7,12.5"/></svg>',
    arrowDown: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="2" x2="8" y2="13.5"/><polyline points="3.5,9 8,13.5 12.5,9"/></svg>',
    chevronDown: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3.5,5.5 8,10.5 12.5,5.5"/></svg>',
    chevronRight: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="5.5,3 11,8 5.5,13"/></svg>',
    play: '<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true"><polygon points="4,2.5 13.5,8 4,13.5"/></svg>',
    pause: '<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true"><rect x="3.5" y="3" width="3.2" height="10" rx="0.8"/><rect x="9.3" y="3" width="3.2" height="10" rx="0.8"/></svg>',
    reset: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8a5.5 5.5 0 1 1 1.6 3.9"/><polyline points="2.5,4.2 2.5,8.2 6.5,8.2"/></svg>',
    check: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3,8.5 6.5,12 13,4.5"/></svg>',
    close: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><line x1="3.5" y1="3.5" x2="12.5" y2="12.5"/><line x1="12.5" y1="3.5" x2="3.5" y2="12.5"/></svg>',
    bolt: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="9,1.5 3.5,9 8,9 7,14.5 12.5,7 8,7"/></svg>',
    diamond: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true"><polygon points="8,1.5 14,8 8,14.5 2,8" fill="#22C55E" stroke="#15803D" stroke-width="1.3"/></svg>',
    spark: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.5l1.6 4.9L14.5 8l-4.9 1.6L8 14.5l-1.6-4.9L1.5 8l4.9-1.6z"/></svg>',
    lock: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.8"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>',
    keyboard: '<svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.5" y="4" width="15" height="10" rx="2"/><line x1="4.5" y1="7.5" x2="5.5" y2="7.5"/><line x1="8" y1="7.5" x2="9" y2="7.5"/><line x1="11.5" y1="7.5" x2="12.5" y2="7.5"/><line x1="5" y1="11" x2="13" y2="11"/></svg>',
    enterKey: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 4v4a2 2 0 0 1-2 2H4"/><polyline points="6.5,7.5 3.5,10 6.5,12.5"/></svg>',
    cpu: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="10" height="10" rx="2"/><rect x="7.8" y="7.8" width="4.4" height="4.4" rx="0.8"/><path d="M8 2v3M12 2v3M8 15v3M12 15v3M2 8h3M2 12h3M15 8h3M15 12h3"/></svg>',
    memory: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="14" height="12" rx="2"/><line x1="3" y1="10" x2="17" y2="10"/><line x1="10" y1="4" x2="10" y2="16"/></svg>',
    tree: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="4.5" r="2"/><circle cx="5" cy="14" r="2"/><circle cx="15" cy="14" r="2"/><line x1="8.8" y1="6.2" x2="6" y2="12.2"/><line x1="11.2" y1="6.2" x2="14" y2="12.2"/></svg>',
    stream: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7c2.2-2 4.5-2 6.8 0 2.2 2 4.5 2 8.2 0"/><path d="M2.5 13c2.2-2 4.5-2 6.8 0 2.2 2 4.5 2 8.2 0"/></svg>',
    thread: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3v14M15 3v14M5 7h10M5 13h10"/></svg>',
    branch: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5.5" cy="5" r="2"/><circle cx="5.5" cy="15" r="2"/><circle cx="14.5" cy="10" r="2"/><path d="M5.5 7v6M7.5 14c3.5 0 4.5-2 5.2-3"/></svg>',
    target: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="4"/><circle cx="10" cy="10" r="1.4" fill="currentColor"/></svg>',
    blocks: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="11" y="3" width="6" height="6" rx="1"/><rect x="7" y="11" width="6" height="6" rx="1"/></svg>',
    warning: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2.5L2 17h16L10 2.5z"/><line x1="10" y1="8" x2="10" y2="12"/><circle cx="10" cy="14.7" r="0.6" fill="currentColor"/></svg>',
    checkCircle: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><polyline points="5.5,8.2 7.3,10 10.8,6"/></svg>',
    xCircle: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><line x1="5.8" y1="5.8" x2="10.2" y2="10.2"/><line x1="10.2" y1="5.8" x2="5.8" y2="10.2"/></svg>'
  };

  global.JQ_ICONS = SVG_ICONS;
  global.jqSvg = function (name, extraClass) {
    var raw = SVG_ICONS[name] || SVG_ICONS.blocks;
    if (!extraClass) return raw;
    var safeClass = String(extraClass).replace(/[^a-zA-Z0-9_\-\s]/g, '').trim();
    if (!safeClass) return raw;
    return raw.replace('<svg ', '<svg class="' + safeClass + '" ');
  };
})(window);
