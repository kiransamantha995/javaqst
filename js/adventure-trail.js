// JavaQst — js/adventure-trail.js
// Rebuilt Ground-Up 2.5D Isometric Voxel Diorama Map Engine
// Apple-Crafted HiDPI Canvas Terrain + Dynamic Lighting + Interactive Biome Props + Frosted Glass Pin Overlay
// Zero External Dependencies, Zero Emojis, 100% Day/Night & Mobile Responsive.

(function() {
  'use strict';

  var STORAGE_KEY_RELICS = 'javaqst_map_relics_v1';
  var STORAGE_KEY_ATMOS = 'javaqst_map_atmos_v1';
  var _activeCleanup = null;

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hexToRgb(hex) {
    if (!hex) return [0, 0, 0];
    var str = String(hex).trim();
    if (str.indexOf('rgb') === 0) {
      var rm = str.match(/\d+(\.\d+)?/g);
      if (rm && rm.length >= 3) {
        return [
          clamp(Math.round(parseFloat(rm[0])), 0, 255),
          clamp(Math.round(parseFloat(rm[1])), 0, 255),
          clamp(Math.round(parseFloat(rm[2])), 0, 255)
        ];
      }
    }
    var m3 = /^#?([a-f\d])([a-f\d])([a-f\d])$/i.exec(str);
    if (m3) {
      return [parseInt(m3[1] + m3[1], 16), parseInt(m3[2] + m3[2], 16), parseInt(m3[3] + m3[3], 16)];
    }
    var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(str);
    return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [0, 0, 0];
  }

  function mixRgbStr(c1, c2, t, alpha) {
    var a = hexToRgb(c1);
    var b = hexToRgb(c2);
    var r = Math.round(lerp(a[0], b[0], clamp(t, 0, 1)));
    var g = Math.round(lerp(a[1], b[1], clamp(t, 0, 1)));
    var bl = Math.round(lerp(a[2], b[2], clamp(t, 0, 1)));
    if (typeof alpha === 'number') {
      return 'rgba(' + r + ',' + g + ',' + bl + ',' + alpha + ')';
    }
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  // ── 1. Persistent Relics & View Mode Storage ──────────────────────────────
  function loadCollectedRelics() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY_RELICS);
      var parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveCollectedRelic(key) {
    try {
      var map = loadCollectedRelics();
      map[String(key)] = true;
      localStorage.setItem(STORAGE_KEY_RELICS, JSON.stringify(map));
    } catch (e) {}
  }

  function getAtmospherePref() {
    try {
      return localStorage.getItem(STORAGE_KEY_ATMOS) !== '0';
    } catch (e) {
      return true;
    }
  }

  function setAtmospherePref(on) {
    try {
      localStorage.setItem(STORAGE_KEY_ATMOS, on ? '1' : '0');
    } catch (e) {}
  }

  var _mapViewMode = 'trail';
  try {
    var savedMode = localStorage.getItem('javaqst_map_view_mode') || localStorage.getItem('javaquest_map_view_mode');
    if (savedMode === 'trail' || savedMode === 'list') _mapViewMode = savedMode;
  } catch (e) {}

  function setMapViewMode(mode) {
    if (mode) _mapViewMode = (mode === 'list') ? 'list' : 'trail';
    try {
      localStorage.setItem('javaqst_map_view_mode', _mapViewMode);
      localStorage.setItem('javaquest_map_view_mode', _mapViewMode);
    } catch (e) {}

    var btnTrail = document.getElementById('btn-map-view-trail');
    var btnList = document.getElementById('btn-map-view-list');
    var trailWrap = document.getElementById('adventure-trail-wrap');
    var listWrap = document.getElementById('chapters-accordion');

    if (btnTrail && btnList) {
      btnTrail.classList.toggle('active', _mapViewMode === 'trail');
      btnList.classList.toggle('active', _mapViewMode === 'list');
    }
    if (trailWrap && listWrap) {
      trailWrap.classList.toggle('hidden', _mapViewMode !== 'trail');
      listWrap.classList.toggle('hidden', _mapViewMode === 'trail');
    }
    if (_mapViewMode === 'trail' && typeof window.relayoutAdventurePaths === 'function') {
      requestAnimationFrame(window.relayoutAdventurePaths);
    }
  }
  window.setMapViewMode = setMapViewMode;

  // ── 2. Inline SVG UI Icons (Zero Unicode Emojis) ──────────────────────────
  var SVGS = {
    grassCube: '<svg viewBox="0 0 32 32" width="28" height="28"><polygon points="16,3 29,10 16,17 3,10" fill="#6CBF5B"/><polygon points="3,10 16,17 16,28 3,21" fill="#7D5337"/><polygon points="3,10 16,17 16,20.2 3,13.2" fill="#4E9440"/><polygon points="16,17 29,10 29,21 16,28" fill="#563824"/><polygon points="16,17 29,10 29,13.2 16,20.2" fill="#6CBF5B"/><polygon points="16,3 29,10 29,21 16,28 3,21 3,10" fill="none" stroke="rgba(11,11,14,0.65)" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    netherCube: '<svg viewBox="0 0 32 32" width="28" height="28"><polygon points="16,3 29,10 16,17 3,10" fill="#991B1B"/><polygon points="3,10 16,17 16,28 3,21" fill="#450A0A"/><polygon points="16,17 29,10 29,21 16,28" fill="#6B141A"/><rect x="14" y="8" width="3" height="2.5" rx="0.5" fill="#F97316"/><rect x="8" y="17" width="3" height="2.5" rx="0.5" fill="#FBBF24"/><polygon points="16,3 29,10 29,21 16,28 3,21 3,10" fill="none" stroke="rgba(0,0,0,0.65)" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    endCube: '<svg viewBox="0 0 32 32" width="28" height="28"><polygon points="16,3 29,10 16,17 3,10" fill="#DCD89E"/><polygon points="3,10 16,17 16,28 3,21" fill="#3D325C"/><polygon points="16,17 29,10 29,21 16,28" fill="#241C3A"/><circle cx="15" cy="9" r="1.5" fill="#7C3AED"/><circle cx="22" cy="18" r="1.4" fill="#C084FC"/><polygon points="16,3 29,10 29,21 16,28 3,21 3,10" fill="none" stroke="rgba(0,0,0,0.65)" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    gem: '<svg viewBox="0 0 16 16" width="13" height="13" fill="#38BDF8" stroke="rgba(11,11,14,0.7)" stroke-width="1.1"><polygon points="4,2 12,2 15,6 8,14 1,6"/></svg>',
    compass: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8" cy="8" r="6"/><polygon points="10.5,5.5 9,9.5 5.5,10.5 7,6.5" fill="currentColor"/></svg>',
    sparkles: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 1.5V4M8 12v2.5M1.5 8H4M12 8h2.5M3.5 3.5l1.8 1.8M10.7 10.7l1.8 1.8M12.5 3.5l-1.8 1.8M5.3 10.7l-1.8 1.8"/></svg>',
    check: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 8.5 6.5 12 13 4"/></svg>',
    lock: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5 7V4.5a3 3 0 0 1 6 0V7"/></svg>',
    star: '<svg viewBox="0 0 16 16" width="14" height="14" fill="#FFE600" stroke="#0B0B0E" stroke-width="1.2"><polygon points="8 1 10.2 5.5 15 6.2 11.5 9.6 12.3 14.5 8 12.2 3.7 14.5 4.5 9.6 1 6.2 5.8 5.5 8 1"/></svg>',
    coin: '<svg viewBox="0 0 16 16" width="14" height="14" fill="#FFE600" stroke="#0B0B0E" stroke-width="1.4"><circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="3.2" fill="#F59E0B"/></svg>',
    close: '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="2" y1="2" x2="12" y2="12"/><line x1="12" y1="2" x2="2" y2="12"/></svg>'
  };

  // ── 3. Tamed Biome Palettes (Day & Night Seamless) ────────────────────────
  var BIOME_PALETTES = {
    overworld: {
      day: {
        topA: '#70C15F', topB: '#61B451', topTrim: '#8AD97A',
        wallLeft: '#7B5336', wallRight: '#573924', subLeft: '#4E443C', subRight: '#38302A',
        bedrock: '#28221E', edge: 'rgba(11,11,14,0.16)',
        roadA: '#E5DCC5', roadB: '#D8CEB3', roadLeft: '#B0A386', roadRight: '#8E8267',
        waterTop: '#38BDF8', waterDeep: '#0284C7', waterLeft: '#0369A1', waterRight: '#075985', foam: '#F0F9FF',
        bridgeTop: '#9A6334', bridgeRail: '#754822', bridgeDark: '#523015',
        treeLeavesA: '#439E46', treeLeavesB: '#2E7D34', treeTopHi: '#6CD46F', trunkL: '#7B4F2B', trunkR: '#56361D',
        litGlow: '#10B981', hoverGlow: '#FFE600', fireGlow: '#F59E0B', mote: '#FBBF24',
        skyTop: 'rgba(224, 242, 254, 0.42)', skyBottom: 'rgba(247, 245, 238, 0.05)'
      },
      night: {
        topA: '#2D604E', topB: '#255040', topTrim: '#3E826A',
        wallLeft: '#3E2D24', wallRight: '#291D17', subLeft: '#282C38', subRight: '#1A1E28',
        bedrock: '#10131A', edge: 'rgba(255,255,255,0.08)',
        roadA: '#4A5568', roadB: '#3B4557', roadLeft: '#2D3748', roadRight: '#1E2533',
        waterTop: '#0EA5E9', waterDeep: '#0369A1', waterLeft: '#075985', waterRight: '#0C4A6E', foam: '#BAE6FD',
        bridgeTop: '#784A26', bridgeRail: '#59351A', bridgeDark: '#3B2210',
        treeLeavesA: '#1E6141', treeLeavesB: '#154730', treeTopHi: '#2E8B57', trunkL: '#593920', trunkR: '#3D2614',
        litGlow: '#34D399', hoverGlow: '#FFE600', fireGlow: '#FB923C', mote: '#FDE047',
        skyTop: 'rgba(15, 23, 42, 0.55)', skyBottom: 'rgba(13, 17, 23, 0.0)'
      }
    },
    nether: {
      day: {
        topA: '#7F232D', topB: '#6B1C25', topTrim: '#9F323E',
        wallLeft: '#461C24', wallRight: '#2B1016', subLeft: '#292226', subRight: '#1A1518',
        bedrock: '#110C0F', edge: 'rgba(255,140,80,0.14)',
        roadA: '#54353D', roadB: '#442930', roadLeft: '#2E1A1F', roadRight: '#1E1014',
        waterTop: '#F97316', waterDeep: '#EA580C', waterLeft: '#C2410C', waterRight: '#9A3412', foam: '#FEF08A',
        bridgeTop: '#4A3238', bridgeRail: '#332025', bridgeDark: '#1F1216',
        treeLeavesA: '#B91C1C', treeLeavesB: '#991B1B', treeTopHi: '#F59E0B', trunkL: '#4B2335', trunkR: '#311522',
        litGlow: '#F59E0B', hoverGlow: '#FFE600', fireGlow: '#FB923C', mote: '#FB923C',
        skyTop: 'rgba(69, 10, 10, 0.35)', skyBottom: 'rgba(24, 9, 13, 0.1)'
      },
      night: {
        topA: '#6E1E28', topB: '#5B1720', topTrim: '#8C2A36',
        wallLeft: '#3B161E', wallRight: '#240C12', subLeft: '#221C22', subRight: '#151115',
        bedrock: '#0C080B', edge: 'rgba(255,140,80,0.12)',
        roadA: '#462A32', roadB: '#382027', roadLeft: '#261419', roadRight: '#180B0F',
        waterTop: '#FB923C', waterDeep: '#EA580C', waterLeft: '#C2410C', waterRight: '#7C2D12', foam: '#FEF08A',
        bridgeTop: '#3E282E', bridgeRail: '#2B1B20', bridgeDark: '#1A0F13',
        treeLeavesA: '#991B1B', treeLeavesB: '#7F1D1D', treeTopHi: '#FB923C', trunkL: '#3F1C2C', trunkR: '#29101C',
        litGlow: '#FBBF24', hoverGlow: '#FFE600', fireGlow: '#F97316', mote: '#FDBA74',
        skyTop: 'rgba(42, 10, 14, 0.5)', skyBottom: 'rgba(13, 7, 10, 0.05)'
      }
    },
    end: {
      day: {
        topA: '#DEDAA0', topB: '#CEC98B', topTrim: '#ECE8B8',
        wallLeft: '#4C3D6E', wallRight: '#31264A', subLeft: '#271E3E', subRight: '#19122B',
        bedrock: '#0F0A1B', edge: 'rgba(168,85,247,0.18)',
        roadA: '#6A529B', roadB: '#5A4486', roadLeft: '#3E2D60', roadRight: '#2B1E45',
        waterTop: '#8B5CF6', waterDeep: '#6D28D9', waterLeft: '#5B21B6', waterRight: '#4C1D95', foam: '#F3E8FF',
        bridgeTop: '#58447D', bridgeRail: '#3F2F5E', bridgeDark: '#2A1E42',
        treeLeavesA: '#A855F7', treeLeavesB: '#7E22CE', treeTopHi: '#E9D5FF', trunkL: '#2D2148', trunkR: '#1D1432',
        litGlow: '#C084FC', hoverGlow: '#FFE600', fireGlow: '#A855F7', mote: '#E9D5FF',
        skyTop: 'rgba(46, 16, 101, 0.35)', skyBottom: 'rgba(15, 7, 32, 0.08)'
      },
      night: {
        topA: '#ABA679', topB: '#999469', topTrim: '#C7C291',
        wallLeft: '#3B2E59', wallRight: '#241B3B', subLeft: '#1D1530', subRight: '#120D20',
        bedrock: '#090612', edge: 'rgba(192,132,252,0.15)',
        roadA: '#55417D', roadB: '#46346A', roadLeft: '#31234E', roadRight: '#211637',
        waterTop: '#9333EA', waterDeep: '#6B21A8', waterLeft: '#581C87', waterRight: '#3B0764', foam: '#F5D0FE',
        bridgeTop: '#473669', bridgeRail: '#32244D', bridgeDark: '#1F1533',
        treeLeavesA: '#9333EA', treeLeavesB: '#6B21A8', treeTopHi: '#E9D5FF', trunkL: '#23183A', trunkR: '#160E26',
        litGlow: '#D8B4FE', hoverGlow: '#FFE600', fireGlow: '#C084FC', mote: '#C084FC',
        skyTop: 'rgba(24, 10, 54, 0.52)', skyBottom: 'rgba(9, 4, 20, 0.05)'
      }
    }
  };

  // ── 4. Player Voxel Skin Helper ───────────────────────────────────────────
  function getPlayerSpriteMeta(player) {
    var p = player || (window.STATE && window.STATE.player) || {};
    var rawSkin = p.minecraftSkin || (p.avatar && p.avatar.skin) || p.avatarSkin || 'blockhead';
    var skinAlias = {
      steve: 'blockhead', alex: 'scout', creeper: 'hisser', diamond_knight: 'crystal_knight',
      ender_coder: 'void_coder', redstone: 'circuit_mage', cyber_steve: 'cyber_crafter', golden_king: 'gilded_monarch'
    };
    if (skinAlias[rawSkin]) rawSkin = skinAlias[rawSkin];

    var skins = window.MINECRAFT_SKINS || (typeof MINECRAFT_SKINS !== 'undefined' ? MINECRAFT_SKINS : {});
    var skinData = skins[rawSkin] || skins.blockhead || null;
    var hatKey = p.avatarHat || (p.avatar && p.avatar.hat) || 'none';
    var hats = window.MINECRAFT_HATS || (typeof MINECRAFT_HATS !== 'undefined' ? MINECRAFT_HATS : {});
    var hatData = hats[hatKey] || null;
    var capeKey = p.avatarCape || (p.avatar && p.avatar.cape) || 'none';
    var capes = window.MINECRAFT_CAPES || (typeof MINECRAFT_CAPES !== 'undefined' ? MINECRAFT_CAPES : {});
    var capeData = capes[capeKey] || null;

    var bodyColors = {
      blockhead: {
        shirt: '#0EA5C6', sleeve: '#0EA5C6', belt: '#5C3A21', buckle: '#E2E8F0',
        pants: '#2C3E82', boots: '#33363F', sole: '#1A1D24',
        skin: '#C68B59', hair: '#4A2E18', hairTrim: '#512818', accent: '#38BDF8', item: 'sword'
      },
      scout: {
        shirt: '#4C7837', sleeve: '#4C7837', belt: '#3E2723', buckle: '#D4A84E',
        pants: '#6E4C3E', boots: '#3E2723', sole: '#231612',
        skin: '#E5B28B', hair: '#AF5623', hairTrim: '#8A3E15', accent: '#A3E635', item: 'sword'
      },
      crystal_knight: {
        shirt: '#36B3A8', sleeve: '#2A9D92', belt: '#237B73', buckle: '#00F0FF',
        pants: '#227C74', boots: '#26968D', sole: '#163D3B',
        skin: '#36B3A8', hair: '#4ECCC0', hairTrim: '#26968D', accent: '#00F0FF', item: 'diamond_sword'
      },
      hisser: {
        shirt: '#45A03A', sleeve: '#5EBA43', belt: '#2F6F28', buckle: '#1E1E24',
        pants: '#347C2C', boots: '#1E1E24', sole: '#121216',
        skin: '#45A03A', hair: '#5EBA43', hairTrim: '#347C2C', accent: '#A3E635', item: 'sword'
      },
      void_coder: {
        shirt: '#241D35', sleeve: '#1E182D', belt: '#181424', buckle: '#D634EB',
        pants: '#181424', boots: '#120E1D', sole: '#0B0812',
        skin: '#181424', hair: '#241D35', hairTrim: '#D634EB', accent: '#FA7DFF', item: 'ender_blade'
      },
      circuit_mage: {
        shirt: '#D93442', sleeve: '#B92431', belt: '#64748B', buckle: '#FFE600',
        pants: '#38210F', boots: '#4B5563', sole: '#1F2937',
        skin: '#C68B59', hair: '#38210F', hairTrim: '#7F7F7F', accent: '#FF6B6B', item: 'redstone_staff'
      },
      cyber_crafter: {
        shirt: '#1E212B', sleeve: '#171922', belt: '#00D8EC', buckle: '#00F0FF',
        pants: '#13161E', boots: '#101218', sole: '#00B4D8',
        skin: '#E5B28B', hair: '#15161D', hairTrim: '#00F0FF', accent: '#00F0FF', item: 'cyber_blade'
      },
      gilded_monarch: {
        shirt: '#EAB308', sleeve: '#CA8A04', belt: '#92400E', buckle: '#FEF08A',
        pants: '#3B2314', boots: '#B45309', sole: '#451A03',
        skin: '#C68B59', hair: '#4A2E18', hairTrim: '#FFD700', accent: '#FDE047', item: 'gold_sword'
      }
    };

    var colors = bodyColors[rawSkin] || bodyColors.blockhead;
    if (hatKey === 'scholar_cap' && colors.item === 'sword') {
      colors = Object.assign({}, colors, { item: 'codex' });
    }

    return {
      skinKey: rawSkin,
      hatKey: hatKey,
      capeKey: capeKey,
      skinData: skinData,
      hatData: hatData,
      capeColor: (capeData && capeData.color && capeData.color !== 'transparent') ? capeData.color : null,
      capeSecondary: (capeData && capeData.secondary) ? capeData.secondary : null,
      colors: colors
    };
  }

  // ── 5. Terrain & Waypoint Sculptor ────────────────────────────────────────
  function buildStationCoords(isCompact) {
    var ux = isCompact ? 2.1 : 3.0;
    var uxS = isCompact ? 1.6 : 2.3;
    return [
      { u: -uxS, v: 6,    labelSide: 'right' }, // 01
      { u: ux,   v: 11,   labelSide: 'left'  }, // 02
      { u: -uxS, v: 15.5, labelSide: 'right' }, // 03 (pre-river overlook)
      { u: ux,   v: 26.5, labelSide: 'left'  }, // 04 (post-bridge riverbank)
      { u: -ux,  v: 31,   labelSide: 'right' }, // 05
      { u: ux,   v: 35.5, labelSide: 'left'  }, // 06
      { u: -uxS, v: 40,   labelSide: 'right' }, // 07
      { u: uxS,  v: 44,   labelSide: 'left'  }, // 08
      { u: 0,    v: 48.5, labelSide: 'bottom', isCapstone: true } // Capstone Vault
    ];
  }

  function buildRoadSplinePoints(stationCoords) {
    // Route cleanly through stations and across center wooden bridge (u=0, v=19..23)
    var pts = [
      { u: stationCoords[0].u, v: stationCoords[0].v },
      { u: stationCoords[1].u, v: stationCoords[1].v },
      { u: stationCoords[2].u, v: stationCoords[2].v },
      { u: 0, v: 18.5 },
      { u: 0, v: 23.0 },
      { u: stationCoords[3].u, v: stationCoords[3].v },
      { u: stationCoords[4].u, v: stationCoords[4].v },
      { u: stationCoords[5].u, v: stationCoords[5].v },
      { u: stationCoords[6].u, v: stationCoords[6].v },
      { u: stationCoords[7].u, v: stationCoords[7].v },
      { u: stationCoords[8].u, v: stationCoords[8].v }
    ];
    return pts;
  }

  function pointToSegmentDistSq(u, v, a, b) {
    var dx = b.u - a.u;
    var dy = b.v - a.v;
    var len2 = dx * dx + dy * dy;
    if (len2 === 0) return (u - a.u) * (u - a.u) + (v - a.v) * (v - a.v);
    var t = clamp(((u - a.u) * dx + (v - a.v) * dy) / len2, 0, 1);
    var px = a.u + t * dx;
    var py = a.v + t * dy;
    return (u - px) * (u - px) + (v - py) * (v - py);
  }

  function buildIslandVoxels(isCompact, stationCoords) {
    var vMax = 53;
    var maxHalfW = isCompact ? 6.2 : 8.4;
    var roadPts = buildRoadSplinePoints(stationCoords);
    var tiles = [];
    var tileMap = Object.create(null);

    function islandHalfW(v) {
      if (v < 3 || v > 51) return 0;
      if (v < 7) return lerp(2.2, maxHalfW * 0.85, (v - 3) / 4);
      if (v >= 18 && v <= 23.5) {
        // Gorge canyon narrowing subtly + waterfall mouth notch on left
        return maxHalfW * 0.96;
      }
      if (v > 43) return lerp(maxHalfW * 0.88, 2.8, (v - 43) / 8);
      return maxHalfW * (0.9 + 0.1 * Math.sin(v * 0.35));
    }

    function baseElevAt(u, v) {
      var elev = 2.6;
      // Upper northern bluff peak
      if (v < 18) {
        elev += Math.max(0, 1.4 * (1 - v / 18));
        if (u < -2) elev += 0.55;
        if (u > 3 && v < 14) elev += 0.35;
      } else if (v > 23) {
        // Lower southern rising ridge toward capstone temple
        elev += 0.3 * Math.sin((v - 23) * 0.25);
        if (v >= 45 && Math.abs(u) <= 2.5) elev = 3.5;
        else if (v >= 43 && Math.abs(u) <= 3.5) elev = 3.1;
      }
      // Quantize gently to crisp half-block isometric terraces!
      return Math.round(elev * 2) / 2;
    }

    for (var v = 2; v <= vMax; v++) {
      var hw = islandHalfW(v);
      if (hw <= 0) continue;

      var uStart = Math.ceil(-hw);
      var uEnd = Math.floor(hw);
      for (var u = uStart; u <= uEnd; u++) {
        // Isometric staggered diamond lattice parity: (u + v) must be even
        if (((u + v) & 1) !== 0) continue;

        // Waterfall notch cut cleanly into upper-left rock face (u <= -4, v 12..19)
        var inRiverChannel = (v >= 19 && v <= 23);
        var isWaterfallLedge = (v >= 13 && v <= 18 && u <= -4 && u >= -6);

        var topZ = baseElevAt(u, v);
        var botZ = -1.6 - Math.max(0, 1.4 * (1 - Math.abs(u) / (hw + 0.5)));
        // Taper jagged hanging bedrock at extreme bottom point & flanks
        if (v > 44) botZ += 0.6;
        if (Math.abs(u) >= hw - 1.2) botZ += 1.0;

        var kind = 'grass';
        if (inRiverChannel) {
          kind = 'water';
          topZ = 1.45;
          // Recessed canyon rock frame on outermost bank tip
          if (Math.abs(u) >= hw - 0.8 && u > 0) {
            kind = 'cliff';
            topZ = 2.3;
          }
        } else if (isWaterfallLedge) {
          kind = 'waterfall';
          topZ = (v <= 15) ? 3.2 : (v <= 17 ? 2.55 : 1.75);
        } else {
          // Check proximity to road or bridge deck or stations
          var onBridge = (v >= 18 && v <= 24 && Math.abs(u) <= 1.2);
          if (onBridge) {
            kind = 'bridge';
            topZ = 2.6;
          } else {
            var minD2 = 99;
            for (var s = 0; s < roadPts.length - 1; s++) {
              var d2 = pointToSegmentDistSq(u, v, roadPts[s], roadPts[s + 1]);
              if (d2 < minD2) minD2 = d2;
            }
            if (minD2 <= 1.05) {
              kind = 'road';
            }
            // Level stations evenly on sculpted pedestals
            for (var stIdx = 0; stIdx < stationCoords.length; stIdx++) {
              var st = stationCoords[stIdx];
              var sd2 = (u - st.u) * (u - st.u) + (v - st.v) * (v - st.v);
              if (sd2 <= 2.3) {
                topZ = baseElevAt(st.u, st.v);
                if (sd2 <= 1.1) kind = 'road';
              }
            }
          }
        }

        var tile = {
          u: u,
          v: v,
          topZ: topZ,
          botZ: botZ,
          kind: kind,
          shadeSeed: (((u * 13 + v * 7) & 3) === 0) ? 1 : 0,
          hasFlower: (kind === 'grass' && ((u * 29 + v * 17) & 15) === 3)
        };
        tiles.push(tile);
        tileMap[u + ',' + v] = tile;
      }
    }

    // Flatten road elevations slightly at bridge approaches
    for (var ti = 0; ti < tiles.length; ti++) {
      var tl = tiles[ti];
      if (tl.kind === 'road' && tl.v >= 16 && tl.v <= 25) {
        tl.topZ = 2.6;
      }
    }

    return { tiles: tiles, tileMap: tileMap, roadPts: roadPts };
  }

  // ── 6. Main Interactive 2.5D Voxel Map Renderer ───────────────────────────
  function renderAdventureTrail(container, filteredMods, activeTrackFilter) {
    if (!container) return;
    if (typeof _activeCleanup === 'function') {
      _activeCleanup();
      _activeCleanup = null;
    }
    container.innerHTML = '';

    var player = (typeof getPlayerState === 'function') ? getPlayerState() : { completedLessons: [], completedModules: [] };
    var completedModules = player.completedModules || [];
    var allCurriculum = window.CURRICULUM || [];

    var currentTrack = 'beginner';
    if (activeTrackFilter === 'intermediate') currentTrack = 'intermediate';
    else if (activeTrackFilter === 'advanced') currentTrack = 'advanced';
    else if (activeTrackFilter === 'all') {
      var hasIntermediate = completedModules.some(function(id) { return id.startsWith('b8') || id.startsWith('i'); });
      var hasAdvanced = completedModules.some(function(id) { return id.startsWith('i8') || id.startsWith('a'); });
      if (hasAdvanced) currentTrack = 'advanced';
      else if (hasIntermediate) currentTrack = 'intermediate';
    }

    var trackMods = allCurriculum.filter(function(m) { return m.level === currentTrack; });
    if (!trackMods.length && filteredMods && filteredMods.length) {
      trackMods = filteredMods.slice(0, 8);
    }

    var trackMeta = {
      beginner: {
        title: 'Beginner Overworld',
        sub: 'Tap stone road to walk • Mine crystals, stoke fire, light bridge & chase the bee!',
        cubeSvg: SVGS.grassCube,
        biomeName: 'overworld',
        capstoneId: 'proj-beginner',
        capstoneTitle: 'Personal Expense Tracker',
        lore: {
          tree: 'Oak Canopy: In Java, every object inherits java.lang.Object.',
          campfire: 'Hearth stoked! HotSpot JIT warms hot loops dynamically.',
          ore1: 'Crystal Vein mined! Java 21 brings Virtual Threads.',
          ore2: 'Emerald Pocket unlocked! Prefer immutable records where safe.',
          boat: 'River Skiff launched across Whispering Falls Gorge!',
          critter: 'Honeybee Spotted! String templates & records keep data immutable.',
          lantern: 'Bridge Lanterns lit! Threads stay bright under clean synchronization.',
          water: 'Ripple! Streams evaluate lazily only at terminal ops.',
          ground: 'Walking stone road — tap any pedestal to start its chapter!'
        }
      },
      intermediate: {
        title: 'The Nether Realm',
        sub: 'Tap basalt trail to walk • Master OOP, Collections, Streams & I/O across terraces!',
        cubeSvg: SVGS.netherCube,
        biomeName: 'nether',
        capstoneId: 'proj-intermediate',
        capstoneTitle: 'Library Management System',
        lore: {
          tree: 'Crimson Shroom: Polymorphism dispatches at runtime.',
          campfire: 'Soul Brazier blazing! try-with-resources closes streams safely.',
          ore1: 'Nether Gold mined! HashMap lookup averages O(1).',
          ore2: 'Quartz Seam discovered! Generics enforce compile-time safety.',
          boat: 'Magma Skiff surging through Basalt Gorge!',
          critter: 'Blaze Wisp Tamed! Sealed classes lock down domain hierarchies cleanly.',
          lantern: 'Soul Lanterns lit! Pattern matching avoids unsafe casts.',
          water: 'Magma ripple! CompletableFuture chains async work cleanly.',
          ground: 'Obsidian path active — choose your next chapter!'
        }
      },
      advanced: {
        title: 'The End Gateway',
        sub: 'Tap endstone trail to walk • Conquer JVM Memory, Virtual Threads & Cloud spires!',
        cubeSvg: SVGS.endCube,
        biomeName: 'end',
        capstoneId: 'proj-advanced',
        capstoneTitle: 'Cloud Banking Core Engine',
        lore: {
          tree: 'Chorus Spire hums: G1 & ZGC keep tail latency tiny.',
          campfire: 'Void Beacon ignited! Structured concurrency prevents leaks.',
          ore1: 'Amethyst Geode mined! Escape analysis scalar-replaces objects.',
          ore2: 'Ender Shard extracted! Spring Actuator exposes live health.',
          boat: 'Astral Skiff gliding across Void Rift Rapids!',
          critter: 'Ender Moth Charmed! ScopedValues share context safely without overhead.',
          lantern: 'Astral Beacons pulsed! Observability keeps distributed services clear.',
          water: 'Void ripple! Reactive backpressure regulates throughput.',
          ground: 'Endstone dais ready — tap a portal stone!'
        }
      }
    }[currentTrack];

    var doneModCount = 0;
    var firstActiveFound = false;
    var activeStationIdx = 0;

    var stationData = trackMods.slice(0, 8).map(function(mod, idx) {
      var isDone = completedModules.indexOf(mod.id) !== -1;
      var isUnlocked = (typeof window.isModUnlocked === 'function') ? window.isModUnlocked(mod.id) : true;
      var isActive = !isDone && isUnlocked && !firstActiveFound;
      if (isActive) {
        firstActiveFound = true;
        activeStationIdx = idx;
      } else if (isDone) {
        activeStationIdx = Math.max(activeStationIdx, idx + 1);
      }

      var pCompletedLessons = player.completedLessons || [];
      var lessonsList = mod.lessons || [];
      var modDoneEx = 0;
      var modTotalEx = lessonsList.length + (mod.challenge ? 1 : 0) + (mod.codingTask ? 1 : 0);
      lessonsList.forEach(function(l) { if (pCompletedLessons.indexOf(l.id) !== -1) modDoneEx++; });
      if (mod.challenge && (player.completedChallenges || []).indexOf(mod.challenge.id) !== -1) modDoneEx++;
      if (mod.codingTask && (player.completedCoding || []).indexOf(mod.id) !== -1) modDoneEx++;

      if (isDone) doneModCount++;
      return {
        idx: idx,
        mod: mod,
        isDone: isDone,
        isUnlocked: isUnlocked,
        isActive: isActive,
        doneEx: modDoneEx,
        totalEx: modTotalEx,
        pct: modTotalEx > 0 ? Math.round((modDoneEx / modTotalEx) * 100) : 0
      };
    });

    var isCapstoneReady = doneModCount >= trackMods.length && trackMods.length > 0;
    var relicKeys = [
      trackMeta.biomeName + '_campfire',
      trackMeta.biomeName + '_ore_1',
      trackMeta.biomeName + '_ore_2',
      trackMeta.biomeName + '_boat',
      trackMeta.biomeName + '_critter'
    ];
    function countBiomeRelics() {
      var r = loadCollectedRelics();
      var cnt = 0;
      relicKeys.forEach(function(k) { if (r[k]) cnt++; });
      return cnt;
    }

    // ── Build Diorama Frame DOM ───────────────────────────────────────────
    var board = document.createElement('div');
    board.className = 'diorama-board';
    board.setAttribute('data-biome', trackMeta.biomeName);

    var atmosphereOn = getAtmospherePref();
    var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    board.innerHTML = (
      '<div class="diorama-hud-top">'
      + '  <div class="diorama-hud-pill diorama-title-pill">'
      + '    <span class="diorama-cube-badge">' + trackMeta.cubeSvg + '</span>'
      + '    <div class="diorama-title-copy">'
      + '      <div class="diorama-realm-title">' + esc(trackMeta.title) + '</div>'
      + '      <div class="diorama-realm-sub">' + esc(trackMeta.sub) + '</div>'
      + '    </div>'
      + '  </div>'
      + '  <div class="diorama-hud-actions">'
      + '    <button type="button" class="diorama-hud-btn" id="btn-diorama-relics" title="Discover all 5 realm secrets on the island">'
      +        SVGS.gem + ' <span id="island-relic-count">' + countBiomeRelics() + '/' + relicKeys.length + '</span>'
      + '    </button>'
      + '    <button type="button" class="diorama-hud-btn ' + (atmosphereOn ? 'is-on' : '') + '" id="btn-diorama-atmos" title="Toggle fireflies & floating sparks">'
      +        SVGS.sparkles + ' <span>Glow</span>'
      + '    </button>'
      + '    <button type="button" class="diorama-hud-btn diorama-locate-btn" id="btn-locate-champion" title="Bring champion back to active quest pedestal">'
      +        SVGS.compass + ' <span>Locate</span>'
      + '    </button>'
      + '  </div>'
      + '</div>'
      + '<div class="diorama-viewport" id="diorama-viewport">'
      + '  <canvas class="diorama-canvas" id="diorama-canvas"></canvas>'
      + '  <svg class="diorama-leader-svg" aria-hidden="true"></svg>'
      + '  <div class="diorama-pins-layer"></div>'
      + '</div>'
      + '<div class="diorama-footer-bar">'
      + '  <div class="diorama-hover-hint" id="diorama-hover-hint">Tap the stone road to walk hero • Click props or cards to explore</div>'
      + '</div>'
    );
    container.appendChild(board);

    var viewport = board.querySelector('#diorama-viewport');
    var canvas = board.querySelector('#diorama-canvas');
    var leaderSvg = board.querySelector('.diorama-leader-svg');
    var pinsLayer = board.querySelector('.diorama-pins-layer');
    var hoverHint = board.querySelector('#diorama-hover-hint');
    var ctx = canvas.getContext('2d');

    var spriteMeta = getPlayerSpriteMeta(player);

    // ── Interactive Diorama World State ───────────────────────────────────
    var worldState = {
      width: 740,
      height: 1180,
      isCompact: false,
      ox: 370,
      oy: 88,
      tw: 36,
      th: 18,
      bh: 15,
      dpr: Math.min(window.devicePixelRatio || 1, 2.5),
      mx: 0,
      my: 0,
      pointerX: 0,
      pointerY: 0,
      hoveredTarget: null,
      hoveredStationIdx: -1,
      hoveredRoadPt: null,
      campfireLevel: loadCollectedRelics()[trackMeta.biomeName + '_campfire'] ? 2 : 1,
      bridgeLanternsLit: true,
      oreHits: {
        ore1: loadCollectedRelics()[trackMeta.biomeName + '_ore_1'] ? 3 : 0,
        ore2: loadCollectedRelics()[trackMeta.biomeName + '_ore_2'] ? 3 : 0
      },
      boatSurge: 0,
      boatDir: 1,
      boatU: -4.2,
      boatBobBoost: 0,
      heroHopY: 0,
      heroHopVel: 0,
      heroFacingIdx: activeStationIdx,
      heroWalkDist: -1,
      heroTargetDist: -1,
      heroHomeDist: 0,
      heroWalkBlend: 0,
      heroWalkCycle: 0,
      heroWalkYaw: -0.50,
      heroStepDustT: 0,
      walkMarker: null,
      critterExcitedT: 0,
      critterFound: Boolean(loadCollectedRelics()[trackMeta.biomeName + '_critter']),
      beaconPulseT: 0,
      hintSecretsTimer: 0,
      sanctuaryLit: true,
      companionHopY: 0,
      companionHopVel: 0,
      treeSprings: {
        t1: { angle: 0, vel: 0 },
        t2: { angle: 0, vel: 0 },
        t3: { angle: 0, vel: 0 },
        t4: { angle: 0, vel: 0 },
        t5: { angle: 0, vel: 0 },
        t6: { angle: 0, vel: 0 },
        t7: { angle: 0, vel: 0 },
        t8: { angle: 0, vel: 0 }
      },
      pedestalLifts: [0, 0, 0, 0, 0, 0, 0, 0, 0],
      particles: [],
      smokePuffs: [],
      ripples: [],
      motes: [],
      stationCoords: [],
      roadArc: null,
      terrain: null,
      hitTargets: []
    };

    for (var m = 0; m < 18; m++) {
      worldState.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.4 + Math.random() * 2.2,
        speedY: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2
      });
    }

    function refreshRelicCounter() {
      var el = board.querySelector('#island-relic-count');
      if (el) el.textContent = countBiomeRelics() + '/' + relicKeys.length;
    }

    var stationToRoadIdx = [0, 1, 2, 5, 6, 7, 8, 9, 10];
    function buildRoadArc(roadPts) {
      var segs = [];
      var cumDist = [0];
      var total = 0;
      for (var i = 0; i < roadPts.length - 1; i++) {
        var a = roadPts[i];
        var b = roadPts[i + 1];
        var len = Math.hypot(b.u - a.u, b.v - a.v);
        segs.push({ a: a, b: b, len: len, start: total, end: total + len });
        total += len;
        cumDist.push(total);
      }
      return { pts: roadPts, segs: segs, cumDist: cumDist, total: total };
    }

    function sampleRoadAtDist(dist) {
      var arc = worldState.roadArc;
      if (!arc || !arc.segs.length) return { u: 0, v: 6, topZ: 3.4, yaw: -0.50 };
      var d = clamp(dist, 0, arc.total);
      var seg = arc.segs[arc.segs.length - 1];
      for (var i = 0; i < arc.segs.length; i++) {
        if (d <= arc.segs[i].end || i === arc.segs.length - 1) {
          seg = arc.segs[i];
          break;
        }
      }
      var frac = seg.len > 1e-4 ? (d - seg.start) / seg.len : 0;
      var u = lerp(seg.a.u, seg.b.u, frac);
      var v = lerp(seg.a.v, seg.b.v, frac);
      var du = seg.b.u - seg.a.u;
      var dv = seg.b.v - seg.a.v;
      var tA = (worldState.terrain && worldState.terrain.tileMap[Math.round(seg.a.u) + ',' + Math.round(seg.a.v)]);
      var tB = (worldState.terrain && worldState.terrain.tileMap[Math.round(seg.b.u) + ',' + Math.round(seg.b.v)]);
      var curT = (worldState.terrain && worldState.terrain.tileMap[Math.round(u) + ',' + Math.round(v)]);
      var z = curT ? curT.topZ : lerp(tA ? tA.topZ : 2.8, tB ? tB.topZ : 2.8, frac);
      var yaw = Math.atan2(-(du - dv), (du + dv));
      return { u: u, v: v, topZ: z, yaw: yaw };
    }

    function screenToGridApprox(cx, cy, assumedZ) {
      var zOff = (assumedZ || 2.8) * worldState.bh;
      var dx = cx - worldState.ox;
      var dy = (cy + zOff - worldState.oy);
      var a = dx / Math.max(1, worldState.tw);
      var b = dy / Math.max(1, worldState.th);
      return { u: (b + a) * 0.5, v: (b - a) * 0.5 };
    }

    function nearestRoadAtScreen(cx, cy) {
      var arc = worldState.roadArc;
      if (!arc || !arc.segs.length) return null;
      var best = null;
      var bestPixD2 = Infinity;
      for (var i = 0; i < arc.segs.length; i++) {
        var seg = arc.segs[i];
        var steps = 10;
        for (var k = 0; k <= steps; k++) {
          var frac = k / steps;
          var dist = lerp(seg.start, seg.end, frac);
          var sample = sampleRoadAtDist(dist);
          var p = proj(sample.u, sample.v, sample.topZ);
          var d2 = (p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy);
          if (d2 < bestPixD2) {
            bestPixD2 = d2;
            best = { dist: dist, u: sample.u, v: sample.v, topZ: sample.topZ, px: p.x, py: p.y, pixDist: Math.sqrt(d2) };
          }
        }
      }
      return (best && best.pixDist <= (worldState.isCompact ? 28 : 34)) ? best : null;
    }

    function showMapCallout(px, py, text) {
      if (!viewport || !text) return;
      var old = viewport.querySelector('.diorama-callout');
      if (old) old.remove();

      var pop = document.createElement('div');
      pop.className = 'diorama-callout';
      pop.textContent = text;
      var left = clamp(px, 118, Math.max(122, worldState.width - 118));
      var top = clamp(py - 18, 22, worldState.height - 60);
      pop.style.left = Math.round(left) + 'px';
      pop.style.top = Math.round(top) + 'px';
      viewport.appendChild(pop);

      setTimeout(function() {
        pop.classList.add('fading-out');
        setTimeout(function() { if (pop.parentNode) pop.remove(); }, 220);
      }, 2500);
    }

    function emitCanvasParticles(x, y, colors, count, spread) {
      if (reducedMotion) return;
      var n = count || 10;
      var sp = spread || 36;
      for (var i = 0; i < n; i++) {
        var ang = (Math.PI * 2 * i / n) + (Math.random() - 0.5) * 0.45;
        var spd = sp * (0.5 + Math.random() * 0.8);
        worldState.particles.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          size: 3 + Math.random() * 3.5,
          color: colors[i % colors.length],
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35
        });
      }
    }

    // ── Project Voxel Coordinates to Canvas Screen Space ──────────────────
    function proj(u, v, z) {
      var pxOff = worldState.mx * 4.5;
      var pyOff = worldState.my * 2.5;
      return {
        x: worldState.ox + u * worldState.tw + pxOff,
        y: worldState.oy + v * worldState.th - (z || 0) * worldState.bh + pyOff
      };
    }

    // ── Build Frosted Pin Overlay Cards (Zero Truncation & Clean Alignment)
    var pinRefs = [];
    var capstonePinEl = null;

    function createPinOverlay() {
      pinsLayer.innerHTML = '';
      pinRefs = [];

      stationData.forEach(function(st) {
        var numPrefix = (st.idx + 1 < 10) ? ('0' + (st.idx + 1)) : String(st.idx + 1);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'diorama-pin-card '
          + (st.isDone ? 'pin-done' : (st.isActive ? 'pin-active' : (st.isUnlocked ? 'pin-unlocked' : 'pin-locked')));
        btn.setAttribute('data-station-idx', String(st.idx));

        btn.innerHTML = (
          '<span class="dpin-badge">' + numPrefix + '</span>'
          + '<span class="dpin-copy">'
          + '  <span class="dpin-title">' + esc(st.mod.title) + '</span>'
          + '  <span class="dpin-meta">'
          + '    <span class="dpin-sub">' + st.doneEx + '/' + st.totalEx + ' Quests • ' + esc(st.mod.biome || 'Realm') + '</span>'
          + '    <span class="dpin-bar"><span class="dpin-bar-fill" style="width:' + st.pct + '%"></span></span>'
          + '  </span>'
          + '</span>'
          + '<span class="dpin-status">'
          + (st.isDone
              ? '<span class="st-pill st-done">' + SVGS.check + ' Done</span>'
              : (st.isActive
                  ? '<span class="st-pill st-active">Start</span>'
                  : (st.isUnlocked ? '<span class="st-pill st-ready">Ready</span>' : '<span class="st-pill st-lock">' + SVGS.lock + '</span>')
                )
            )
          + '</span>'
        );

        btn.onpointerenter = function() {
          worldState.hoveredStationIdx = st.idx;
          worldState.heroFacingIdx = st.idx;
          if (reducedMotion) requestAnimationFrame(renderFrame);
        };
        btn.onpointerleave = function() {
          if (worldState.hoveredStationIdx === st.idx) {
            worldState.hoveredStationIdx = -1;
            worldState.heroFacingIdx = activeStationIdx;
            if (reducedMotion) requestAnimationFrame(renderFrame);
          }
        };
        btn.onclick = function() {
          openChapterNodeModal(st.mod, st.isDone, st.isUnlocked);
        };

        pinsLayer.appendChild(btn);
        pinRefs.push({ btn: btn, data: st });
      });

      // Hero speech badge anchored above active pedestal
      var heroBadge = document.createElement('div');
      heroBadge.className = 'diorama-hero-tag';
      heroBadge.textContent = 'Next Quest';
      pinsLayer.appendChild(heroBadge);
      worldState.heroBadgeEl = heroBadge;

      // Capstone Card pinned cleanly beneath summit chest
      capstonePinEl = document.createElement('button');
      capstonePinEl.type = 'button';
      capstonePinEl.className = 'diorama-capstone-card ' + (isCapstoneReady ? 'cap-ready' : 'cap-locked');
      capstonePinEl.innerHTML = (
        '<div class="dcap-tag">' + esc(trackMeta.biomeName.toUpperCase()) + ' CAPSTONE • ' + doneModCount + '/' + trackMods.length + '</div>'
        + '<div class="dcap-title">' + esc(trackMeta.capstoneTitle) + '</div>'
        + '<div class="dcap-xp">' + (isCapstoneReady ? 'Open Workbench (+250 XP)' : '+250 XP Reward') + '</div>'
      );
      capstonePinEl.onclick = function() {
        var stCap = worldState.stationCoords[8];
        if (stCap) {
          var pt = proj(stCap.u, stCap.v, 3.6);
          emitCanvasParticles(pt.x, pt.y - 24, ['#FFE600', '#10B981', '#F59E0B'], 14, 48);
        }
        if (typeof window.openProjectModal === 'function') {
          window.openProjectModal(trackMeta.capstoneId);
        } else if (typeof openProjectModal === 'function') {
          openProjectModal(trackMeta.capstoneId);
        }
      };
      pinsLayer.appendChild(capstonePinEl);
    }

    // ── Layout Calculator on Init / Container Resize ──────────────────────
    function computeLayoutGeometry() {
      var cw = viewport.clientWidth || container.clientWidth || 720;
      worldState.isCompact = cw < 560;
      worldState.width = cw;
      worldState.dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      if (worldState.isCompact) {
        worldState.tw = Math.max(20, cw * 0.052);
        worldState.th = worldState.tw * 0.58;
        worldState.bh = worldState.tw * 0.44;
        worldState.oy = 78;
        worldState.height = Math.round(worldState.oy + 54 * worldState.th + 105);
      } else {
        worldState.tw = clamp(cw * 0.043, 27, 35);
        worldState.th = worldState.tw * 0.5;
        worldState.bh = worldState.tw * 0.42;
        worldState.oy = 88;
        worldState.height = Math.round(worldState.oy + 54 * worldState.th + 108);
      }

      worldState.ox = Math.round(cw * 0.5);
      viewport.style.height = worldState.height + 'px';
      canvas.width = Math.round(worldState.width * worldState.dpr);
      canvas.height = Math.round(worldState.height * worldState.dpr);
      canvas.style.width = worldState.width + 'px';
      canvas.style.height = worldState.height + 'px';

      leaderSvg.setAttribute('viewBox', '0 0 ' + worldState.width + ' ' + worldState.height);
      leaderSvg.setAttribute('width', worldState.width);
      leaderSvg.setAttribute('height', worldState.height);

      worldState.stationCoords = buildStationCoords(worldState.isCompact);
      worldState.terrain = buildIslandVoxels(worldState.isCompact, worldState.stationCoords);
      worldState.roadArc = buildRoadArc(worldState.terrain.roadPts);

      var homeRoadIdx = stationToRoadIdx[clamp(activeStationIdx, 0, stationToRoadIdx.length - 1)] || 0;
      var homeDist = (worldState.roadArc && worldState.roadArc.cumDist[homeRoadIdx] !== undefined)
        ? worldState.roadArc.cumDist[homeRoadIdx]
        : 0;
      worldState.heroHomeDist = homeDist;
      if (worldState.heroWalkDist < 0) {
        worldState.heroWalkDist = homeDist;
        worldState.heroTargetDist = homeDist;
      }

      syncOverlayPositions();
    }

    function syncOverlayPositions() {
      var leaderHtml = '';
      var isDark = document.body.classList.contains('dark-theme');
      var leaderStroke = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.18)';
      var activeLeaderStroke = '#F59E0B';
      var hoveredIdx = worldState.hoveredStationIdx;

      pinRefs.forEach(function(item) {
        var stCoord = worldState.stationCoords[item.data.idx];
        var tile = worldState.terrain.tileMap[Math.round(stCoord.u) + ',' + Math.round(stCoord.v)]
          || { topZ: 2.8 };
        var pPt = proj(stCoord.u, stCoord.v, tile.topZ);

        var cardW = worldState.isCompact
          ? Math.min(146, Math.floor(worldState.width * 0.42))
          : clamp(Math.floor(worldState.width * 0.295), 188, 228);
        item.btn.style.width = cardW + 'px';

        var edgePad = worldState.isCompact ? 6 : 14;
        var leftPx;
        var anchorX;
        if (stCoord.labelSide === 'right') {
          leftPx = worldState.width - cardW - edgePad;
          anchorX = leftPx;
        } else {
          leftPx = edgePad;
          anchorX = leftPx + cardW;
        }

        var topPx = clamp(pPt.y - (worldState.isCompact ? 2 : 0), 46, worldState.height - 150);
        item.btn.style.left = Math.round(leftPx) + 'px';
        item.btn.style.top = Math.round(topPx) + 'px';

        var isHighlighted = item.data.isActive || (hoveredIdx === item.data.idx);
        var strokeColor = isHighlighted ? activeLeaderStroke : (item.data.isDone ? 'rgba(16,185,129,0.45)' : leaderStroke);
        var pedEdgeX = pPt.x + (stCoord.labelSide === 'right' ? 18 : -18);
        var pedEdgeY = pPt.y;
        var cpx1 = pedEdgeX + (anchorX - pedEdgeX) * 0.45;
        var cpx2 = anchorX - (anchorX - pedEdgeX) * 0.28;
        leaderHtml += '<path d="M ' + pedEdgeX.toFixed(1) + ' ' + pedEdgeY.toFixed(1)
          + ' C ' + cpx1.toFixed(1) + ' ' + pedEdgeY.toFixed(1) + ', '
          + cpx2.toFixed(1) + ' ' + topPx.toFixed(1) + ', '
          + anchorX.toFixed(1) + ' ' + topPx.toFixed(1)
          + '" fill="none" stroke="' + strokeColor + '" stroke-width="' + (isHighlighted ? '1.8' : '1.35')
          + '" stroke-dasharray="' + (isHighlighted || item.data.isDone ? 'none' : '3 3') + '" />';
        leaderHtml += '<circle cx="' + pedEdgeX.toFixed(1) + '" cy="' + pedEdgeY.toFixed(1) + '" r="2.2" fill="' + strokeColor + '" opacity="0.7" />';
        leaderHtml += '<circle cx="' + anchorX.toFixed(1) + '" cy="' + topPx.toFixed(1) + '" r="' + (isHighlighted ? '3.8' : '2.8') + '" fill="' + (isHighlighted ? '#FFE600' : strokeColor) + '" />';
      });

      leaderSvg.innerHTML = leaderHtml;

      // Active hero badge positioned cleanly above current champion spot (pedestal or walking trail)
      if (worldState.heroBadgeEl && worldState.stationCoords[activeStationIdx]) {
        var hc = worldState.stationCoords[activeStationIdx];
        var hTile = worldState.terrain.tileMap[Math.round(hc.u) + ',' + Math.round(hc.v)] || { topZ: 3.0 };
        var hp = proj(hc.u, hc.v, hTile.topZ);
        worldState.heroBadgeEl.style.left = Math.round(hp.x) + 'px';
        worldState.heroBadgeEl.style.top = Math.round(hp.y - (worldState.isCompact ? 76 : 90)) + 'px';
      }

      // Capstone card anchored beneath 3D treasure chest
      if (capstonePinEl && worldState.stationCoords[8]) {
        var capC = worldState.stationCoords[8];
        var capP = proj(capC.u, capC.v, 3.5);
        capstonePinEl.style.left = Math.round(capP.x) + 'px';
        capstonePinEl.style.top = Math.round(capP.y + 18) + 'px';
      }
    }

    // ── Canvas Low-Level Isometric Block & Entity Drawing Primitives ────────
    function drawDiamondTile(px, py, tw, th, fill, stroke, useSunSheen) {
      ctx.beginPath();
      ctx.moveTo(px, py - th);
      ctx.lineTo(px + tw, py);
      ctx.lineTo(px, py + th);
      ctx.lineTo(px - tw, py);
      ctx.closePath();
      if (useSunSheen) {
        var g = ctx.createLinearGradient(px - tw * 0.65, py - th * 0.65, px + tw * 0.65, py + th * 0.65);
        g.addColorStop(0, mixRgbStr(fill, '#FFFFFF', 0.08));
        g.addColorStop(1, mixRgbStr(fill, '#0F172A', 0.07));
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = fill;
      }
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
    }

    function drawIsoPrism(u, v, botZ, topZ, topFill, leftFill, rightFill, edgeStroke, trimTopFill) {
      var tw = worldState.tw;
      var th = worldState.th;
      var pTop = proj(u, v, topZ);
      var pBot = proj(u, v, botZ);

      if (topZ > botZ + 0.02) {
        // Left shaded wall with subtle ambient-occlusion top-to-bottom depth
        ctx.beginPath();
        ctx.moveTo(pTop.x - tw, pTop.y);
        ctx.lineTo(pTop.x, pTop.y + th);
        ctx.lineTo(pBot.x, pBot.y + th);
        ctx.lineTo(pBot.x - tw, pBot.y);
        ctx.closePath();
        var lGrad = ctx.createLinearGradient(pTop.x, pTop.y, pBot.x, pBot.y + th);
        lGrad.addColorStop(0, leftFill);
        lGrad.addColorStop(1, mixRgbStr(leftFill, '#090D16', 0.24));
        ctx.fillStyle = lGrad;
        ctx.fill();

        // Right deep-shaded wall
        ctx.beginPath();
        ctx.moveTo(pTop.x, pTop.y + th);
        ctx.lineTo(pTop.x + tw, pTop.y);
        ctx.lineTo(pBot.x + tw, pBot.y);
        ctx.lineTo(pBot.x, pBot.y + th);
        ctx.closePath();
        var rGrad = ctx.createLinearGradient(pTop.x, pTop.y, pBot.x, pBot.y + th);
        rGrad.addColorStop(0, rightFill);
        rGrad.addColorStop(1, mixRgbStr(rightFill, '#090D16', 0.28));
        ctx.fillStyle = rGrad;
        ctx.fill();

        // Turf lip overhang on upper rim of exposed cliffs
        if (trimTopFill) {
          var lipD = Math.min(worldState.bh * 0.34, (pBot.y - pTop.y) * 0.45);
          ctx.beginPath();
          ctx.moveTo(pTop.x - tw, pTop.y);
          ctx.lineTo(pTop.x, pTop.y + th);
          ctx.lineTo(pTop.x, pTop.y + th + lipD);
          ctx.lineTo(pTop.x - tw, pTop.y + lipD);
          ctx.closePath();
          ctx.fillStyle = trimTopFill;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(pTop.x, pTop.y + th);
          ctx.lineTo(pTop.x + tw, pTop.y);
          ctx.lineTo(pTop.x + tw, pTop.y + lipD);
          ctx.lineTo(pTop.x, pTop.y + th + lipD);
          ctx.closePath();
          ctx.fillStyle = leftFill;
          ctx.globalAlpha = 0.25;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      drawDiamondTile(pTop.x, pTop.y, tw, th, topFill, edgeStroke, true);
      return pTop;
    }

    function drawMiniIsoBox(cx, cy, rX, rY, heightPx, topCol, leftCol, rightCol, outline) {
      ctx.beginPath();
      ctx.moveTo(cx - rX, cy);
      ctx.lineTo(cx, cy + rY);
      ctx.lineTo(cx, cy + rY + heightPx);
      ctx.lineTo(cx - rX, cy + heightPx);
      ctx.closePath();
      ctx.fillStyle = leftCol;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx, cy + rY);
      ctx.lineTo(cx + rX, cy);
      ctx.lineTo(cx + rX, cy + heightPx);
      ctx.lineTo(cx, cy + rY + heightPx);
      ctx.closePath();
      ctx.fillStyle = rightCol;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx, cy - rY);
      ctx.lineTo(cx + rX, cy);
      ctx.lineTo(cx, cy + rY);
      ctx.lineTo(cx - rX, cy);
      ctx.closePath();
      ctx.fillStyle = topCol;
      ctx.fill();

      if (outline) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = 0.7;
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
    }

    function draw3DPedestal(pt, stData, t, pal) {
      var idx = stData.idx;
      var isHovered = (worldState.hoveredStationIdx === idx) || (worldState.hoveredTarget && worldState.hoveredTarget.id === 'station_' + idx);
      var targetLift = isHovered ? 5 : (stData.isActive ? 2.5 : 0);
      worldState.pedestalLifts[idx] += (targetLift - worldState.pedestalLifts[idx]) * 0.2;
      var lift = worldState.pedestalLifts[idx];

      var rx = worldState.tw * 0.72;
      var ry = worldState.th * 0.68;
      var depth = 8;
      var cy = pt.y - lift;

      // Ground shadow
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y + 4, rx * 1.06, ry * 1.1, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fill();

      // Active portal aura ring
      if (stData.isActive || isHovered) {
        var pulse = 0.85 + 0.15 * Math.sin(t * 3.4);
        ctx.beginPath();
        ctx.ellipse(pt.x, cy - 1, rx * 1.24 * pulse, ry * 1.28 * pulse, 0, 0, Math.PI * 2);
        ctx.strokeStyle = stData.isActive ? 'rgba(192,132,252,0.75)' : 'rgba(255,230,0,0.85)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // Stone pedestal skirt
      var skirtCol = stData.isDone ? '#065F46' : (stData.isActive ? '#4C1D95' : (stData.isUnlocked ? '#92400E' : '#27272A'));
      var topCol = stData.isDone ? '#10B981' : (stData.isActive ? '#8B5CF6' : (stData.isUnlocked ? '#FBBF24' : '#52525B'));
      var innerCol = stData.isDone ? '#059669' : (stData.isActive ? '#C084FC' : (stData.isUnlocked ? '#F59E0B' : '#3F3F46'));

      ctx.beginPath();
      ctx.ellipse(pt.x, cy + depth, rx, ry, 0, 0, Math.PI);
      ctx.lineTo(pt.x - rx, cy);
      ctx.ellipse(pt.x, cy, rx, ry, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fillStyle = skirtCol;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Top disc
      ctx.beginPath();
      ctx.ellipse(pt.x, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = topCol;
      ctx.fill();
      ctx.strokeStyle = isHovered ? '#FFE600' : 'rgba(0,0,0,0.6)';
      ctx.lineWidth = isHovered ? 2 : 1.3;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(pt.x, cy, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = innerCol;
      ctx.fill();

      // Emblem on pedestal center
      ctx.save();
      ctx.strokeStyle = '#FFFFFF';
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (stData.isDone) {
        ctx.beginPath();
        ctx.moveTo(pt.x - 5, cy);
        ctx.lineTo(pt.x - 1, cy + 3);
        ctx.lineTo(pt.x + 6, cy - 4);
        ctx.stroke();
      } else if (stData.isActive) {
        ctx.beginPath();
        ctx.ellipse(pt.x, cy, rx * 0.36, ry * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (stData.isUnlocked) {
        ctx.beginPath();
        ctx.arc(pt.x, cy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#E4E4E7';
        ctx.fillRect(pt.x - 4, cy - 1, 8, 5);
        ctx.beginPath();
        ctx.arc(pt.x, cy - 2, 2.5, Math.PI, 0);
        ctx.strokeStyle = '#E4E4E7';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.restore();

      // Soft volumetric halo & tapered aurora plume on active station (no boxy edges)
      if (stData.isActive) {
        var glowPulse = reducedMotion ? 1 : (0.88 + 0.12 * Math.sin(t * 2.6));
        var radialHalo = ctx.createRadialGradient(pt.x, cy - 16, 2, pt.x, cy - 16, rx * 1.45);
        radialHalo.addColorStop(0, 'rgba(192,132,252,' + (0.28 * glowPulse).toFixed(3) + ')');
        radialHalo.addColorStop(0.55, 'rgba(168,85,247,' + (0.11 * glowPulse).toFixed(3) + ')');
        radialHalo.addColorStop(1, 'rgba(168,85,247,0)');
        ctx.fillStyle = radialHalo;
        ctx.beginPath();
        ctx.ellipse(pt.x, cy - 16, rx * 1.45, ry * 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      worldState.hitTargets.push({
        id: 'station_' + idx,
        type: 'station',
        idx: idx,
        x: pt.x,
        y: cy,
        rx: rx + 6,
        ry: ry + 8,
        hint: 'Ch ' + (idx + 1) + ' • ' + stData.mod.title
      });
    }

    function draw3DChampion(pt, t, pal, stationIdx, walkPose) {
      pal = pal || {};
      walkPose = walkPose || {};
      var sIdx = typeof stationIdx === 'number' ? stationIdx : 0;
      var onPedestal = walkPose.onPedestal !== false;
      var pedLift = onPedestal
        ? ((worldState.pedestalLifts && typeof worldState.pedestalLifts[sIdx] === 'number') ? worldState.pedestalLifts[sIdx] : 2.5)
        : 0;
      var isNightMode = (typeof document !== 'undefined' && document.body && document.body.classList.contains('dark-theme'));
      var isHoveredHero = Boolean(worldState.hoveredTarget && worldState.hoveredTarget.id === 'hero');

      var sScale = worldState.isCompact ? 0.88 : 1.06;
      var isoRatio = worldState.th / Math.max(1, worldState.tw);
      var elev = Math.atan(isoRatio);
      var cosE = Math.cos(elev);
      var sinE = Math.sin(elev);
      var unit = 1.62 * sScale;

      var walkBlend = clamp(walkPose.walkBlend || 0, 0, 1);
      var walkCycle = walkPose.walkCycle || 0;
      var strideBob = Math.abs(Math.sin(walkCycle)) * 1.45 * walkBlend;
      var hopY = (worldState.heroHopY || 0) + strideBob;
      var hopRatio = clamp((worldState.heroHopY || 0) / 24, 0, 1);
      var floorY = onPedestal ? (pt.y - pedLift + 1.2) : (pt.y + 0.8);
      var footY = floorY - hopY;

      // Ground contact shadows anchored strictly on pedestal or stone trail plane
      var shScale = clamp(1 - hopY * 0.016, 0.48, 1);
      var shAlpha = clamp(0.42 - hopY * 0.012, 0.12, 0.42);
      ctx.save();
      // Cast directional shadow pushed toward bottom-right from upper-left sun
      ctx.beginPath();
      ctx.ellipse(pt.x + 3.2 * sScale, floorY + 0.8, 13.5 * sScale * shScale, 5.6 * sScale * shScale, 0.14, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(8, 10, 18, ' + (shAlpha * 0.62).toFixed(3) + ')';
      ctx.fill();
      // Tight dark AO contact shadows beneath Left & Right boots
      ctx.beginPath();
      ctx.ellipse(pt.x - 3.6 * sScale, floorY - 0.1, 5.1 * sScale * shScale, 2.5 * sScale * shScale, 0, 0, Math.PI * 2);
      ctx.ellipse(pt.x + 3.9 * sScale, floorY + 0.4, 5.1 * sScale * shScale, 2.5 * sScale * shScale, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(5, 7, 14, ' + (shAlpha * 0.88).toFixed(3) + ')';
      ctx.fill();

      // Subtle rising portal motes on the active pedestal
      if (!reducedMotion && onPedestal) {
        for (var spIdx = 0; spIdx < 3; spIdx++) {
          var orbAng = t * 2.0 + spIdx * ((Math.PI * 2) / 3);
          var oxOrb = pt.x + Math.cos(orbAng) * 19.5 * sScale;
          var oyOrb = floorY - 5 - ((t * 14 + spIdx * 9) % 30);
          ctx.fillStyle = spIdx === 0 ? '#FFE600' : (isNightMode ? '#C4B5FD' : '#E9D5FF');
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.arc(oxOrb, oyOrb, 1.55 * sScale, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Articulated pose angles (idle weight shift + athletic walk cycle + responsive tap cheer)
      var idleT = t * 2.2;
      var stride = Math.sin(walkCycle) * walkBlend;
      var breath = (reducedMotion ? 0 : Math.sin(idleT) * 0.28) * (1 - walkBlend * 0.6);
      var idleYaw = -0.50 + (reducedMotion ? 0 : Math.sin(idleT * 0.5) * 0.03);
      var targetYaw = typeof walkPose.walkYaw === 'number' ? walkPose.walkYaw : idleYaw;
      var yawDelta = Math.atan2(Math.sin(targetYaw - idleYaw), Math.cos(targetYaw - idleYaw));
      var bodyYaw = idleYaw + yawDelta * walkBlend;
      var torsoRoll = (reducedMotion ? 0 : Math.sin(idleT * 0.5) * 0.018) + Math.cos(walkCycle) * 0.035 * walkBlend;
      var headLookOffset = isHoveredHero ? 0.14 : ((reducedMotion ? 0.04 : 0.05 + Math.sin(t * 0.92) * 0.09) * (1 - walkBlend * 0.7));
      var headYaw = bodyYaw + headLookOffset;
      var headPitch = (reducedMotion ? 0 : Math.sin(idleT) * 0.022) - hopRatio * 0.14 + walkBlend * 0.05;
      var rArmPitch = 0.08 + (reducedMotion ? 0 : Math.sin(idleT) * 0.05) + hopRatio * 1.48 - stride * 0.48;
      var lArmPitch = -0.10 - (reducedMotion ? 0 : Math.sin(idleT) * 0.05) + hopRatio * 1.15 + stride * 0.48;
      var rLegPitch = 0.04 + hopRatio * 0.24 + stride * 0.52;
      var lLegPitch = -0.05 - hopRatio * 0.18 - stride * 0.52;
      var capePitch = -0.18 - (reducedMotion ? 0 : Math.sin(t * 3.3) * 0.065) - hopRatio * 0.26 - walkBlend * (0.24 + Math.abs(stride) * 0.08);
      var tasselSway = reducedMotion ? 0 : Math.sin(t * 2.8) * 0.14 + hopRatio * 0.35 + walkBlend * 0.18;

      // Key upper-left-front sun matching terrain prism shading + subtle campfire warmth
      var Lx = -0.58, Ly = 0.44, Lz = 0.684;
      var hasCampfireWarmth = (sIdx === 0 && pal.fireGlow);

      function makeXform(piv, pitchX, rollY, yawZ, off) {
        var px = piv ? piv[0] : 0;
        var py = piv ? piv[1] : 0;
        var pz = piv ? piv[2] : 0;
        var ox = off ? off[0] : 0;
        var oy = off ? off[1] : 0;
        var oz = off ? off[2] : 0;
        var cosP = Math.cos(pitchX || 0), sinP = Math.sin(pitchX || 0);
        var cosR = Math.cos(rollY || 0), sinR = Math.sin(rollY || 0);
        var cosY = Math.cos(yawZ || 0), sinY = Math.sin(yawZ || 0);
        return function (lx, ly, lz) {
          var dx = lx - px;
          var dy = ly - py;
          var dz = lz - pz;
          var y1 = dy * cosP - dz * sinP;
          var z1 = dy * sinP + dz * cosP;
          var x2 = dx * cosR + z1 * sinR;
          var z2 = -dx * sinR + z1 * cosR;
          var bx = x2 + px + ox;
          var by = y1 + py + oy;
          var bz = z2 + pz + oz;
          var wx = bx * cosY - by * sinY;
          var wy = bx * sinY + by * cosY;
          var wz = bz;
          return {
            wx: wx, wy: wy, wz: wz,
            sx: pt.x + wx * unit,
            sy: footY + (wy * sinE - wz * cosE) * unit,
            depth: wy * cosE + wz * sinE
          };
        };
      }

      var faceQueue = [];
      // Face definitions in CCW outward winding for corner ordering 0..7
      var boxFaceIndices = [
        { idx: [4, 5, 6, 7], role: 'top' },    // +Z
        { idx: [0, 3, 2, 1], role: 'bottom' }, // -Z
        { idx: [7, 6, 2, 3], role: 'front' },  // +Y
        { idx: [5, 4, 0, 1], role: 'back' },   // -Y
        { idx: [6, 5, 1, 2], role: 'left' },   // +X
        { idx: [4, 7, 3, 0], role: 'right' }   // -X
      ];

      function shadeHexForNormal(baseHex, nx, ny, nz, emissive, aoTint) {
        if (emissive) return baseHex;
        var ndotl = nx * Lx + ny * Ly + nz * Lz;
        var keyDiff = Math.max(0, ndotl);
        var wrapDiff = Math.max(0, (ndotl + 0.55) / 1.55) * 0.32;
        var upBounce = Math.max(0, -nz) * 0.14;
        var luma = clamp(0.24 + keyDiff * 0.54 + wrapDiff + upBounce - (aoTint || 0), 0.12, 1.0);
        var res = luma >= 0.52
          ? mixRgbStr(baseHex, '#FFFFFF', (luma - 0.52) * 0.42)
          : mixRgbStr(baseHex, isNightMode ? '#090D18' : '#161E2E', (0.52 - luma) * 0.72);
        if (hasCampfireWarmth && nx < 0.1 && ny > -0.2) {
          res = mixRgbStr(res, pal.fireGlow || '#FB923C', (0.45 - nx * 0.4) * (isNightMode ? 0.18 : 0.08));
        }
        if (nz > 0.5 && !isNightMode) {
          res = mixRgbStr(res, '#F0F9FF', 0.07);
        }
        return res;
      }

      function addBox(b, xform, cfg) {
        cfg = cfg || {};
        var cs = [
          xform(b.x0, b.y0, b.z0), // 0
          xform(b.x1, b.y0, b.z0), // 1
          xform(b.x1, b.y1, b.z0), // 2
          xform(b.x0, b.y1, b.z0), // 3
          xform(b.x0, b.y0, b.z1), // 4
          xform(b.x1, b.y0, b.z1), // 5
          xform(b.x1, b.y1, b.z1), // 6
          xform(b.x0, b.y1, b.z1)  // 7
        ];
        for (var fi = 0; fi < 6; fi++) {
          var fDef = boxFaceIndices[fi];
          var i0 = fDef.idx[0], i1 = fDef.idx[1], i2 = fDef.idx[2], i3 = fDef.idx[3];
          var w0 = cs[i0], w1 = cs[i1], w2 = cs[i2], w3 = cs[i3];
          var ux = w1.wx - w0.wx, uy = w1.wy - w0.wy, uz = w1.wz - w0.wz;
          var vx = w2.wx - w0.wx, vy = w2.wy - w0.wy, vz = w2.wz - w0.wz;
          var nx = uy * vz - uz * vy;
          var ny = uz * vx - ux * vz;
          var nz = ux * vy - uy * vx;
          var nLen = Math.hypot(nx, ny, nz);
          if (nLen < 1e-5) continue;
          nx /= nLen; ny /= nLen; nz /= nLen;

          var viewDot = ny * cosE + nz * sinE;
          if (viewDot <= 0.015) continue;

          var baseCol = (cfg.faceColors && cfg.faceColors[fDef.role]) || cfg.color || '#C68B59';
          var faceDepth = (w0.depth + w1.depth + w2.depth + w3.depth) * 0.25 + (cfg.bias || 0);
          faceQueue.push({
            pts: [w0, w1, w2, w3],
            role: fDef.role,
            nx: nx, ny: ny, nz: nz,
            depth: faceDepth,
            color: baseCol,
            emissive: Boolean(cfg.emissive),
            aoTop: cfg.aoTop || 0,
            aoBottom: cfg.aoBottom !== undefined ? cfg.aoBottom : 0.16,
            textureGrid: (cfg.textures && cfg.textures[fDef.role]) || null,
            hatOverlayGrid: (cfg.hatOverlay && cfg.hatOverlay[fDef.role]) || null,
            isFaceFront: Boolean(cfg.isHead && fDef.role === 'front'),
            hasBrimShadow: Boolean(cfg.isHead && fDef.role === 'front' && cfg.hasBrimShadow),
            isSideHead: Boolean(cfg.isHead && (fDef.role === 'right' || fDef.role === 'left')),
            hairCol: cfg.hairCol || '#4A2E18',
            skinCol: cfg.skinCol || '#C68B59',
            accentCol: cfg.accentCol || '#38BDF8',
            skinKey: cfg.skinKey || 'blockhead'
          });
        }
      }

      var liveMeta = getPlayerSpriteMeta((typeof getPlayerState === 'function') ? getPlayerState() : null);
      var c = liveMeta.colors;
      var sKey = liveMeta.skinKey || 'blockhead';
      var hKey = liveMeta.hatKey || 'none';
      var armored = (sKey === 'crystal_knight' || sKey === 'void_coder' || sKey === 'hisser' || sKey === 'gilded_monarch');

      // 1. Optional 3D Flowing Cape behind shoulders
      if (liveMeta.capeColor) {
        var capeXf = makeXform([0, -2.0, 23.0], capePitch, torsoRoll, bodyYaw, [0, 0, breath * 0.5]);
        var capeTone = liveMeta.capeColor;
        var capeTrim = liveMeta.capeSecondary || mixRgbStr(capeTone, '#0F172A', 0.35);
        addBox({ x0: -3.9, x1: 3.9, y0: -2.85, y1: -2.05, z0: 11.8, z1: 23.1 }, capeXf, {
          color: capeTone, bias: -0.35, aoBottom: 0.22
        });
        addBox({ x0: -3.7, x1: 3.7, y0: -2.8, y1: -2.05, z0: 3.4, z1: 11.8 }, capeXf, {
          color: capeTone, bias: -0.38, aoBottom: 0.28
        });
        // Decorative vertical tail crest on cape
        addBox({ x0: -1.1, x1: 1.1, y0: -2.98, y1: -2.7, z0: 4.4, z1: 21.8 }, capeXf, {
          color: capeTrim, bias: -0.34, aoBottom: 0.14
        });
      }

      // 2. Right & Left Legs with 3D Trousers, Leather Boots & Jutting Soles
      var rLegXf = makeXform([-2.15, 0, 12.2], rLegPitch, 0, bodyYaw, [0, 0, 0]);
      var lLegXf = makeXform([2.15, 0, 12.2], lLegPitch, 0, bodyYaw, [0, 0, 0]);
      function buildLeg(xCenter, xform) {
        // Sole jutting forward +0.45 for realistic planted footwear
        addBox({ x0: xCenter - 1.98, x1: xCenter + 1.98, y0: -2.0, y1: 2.45, z0: 0.0, z1: 1.15 }, xform, {
          color: c.sole, aoBottom: 0.25, bias: 0.02
        });
        // Boot upper
        addBox({ x0: xCenter - 1.9, x1: xCenter + 1.9, y0: -1.92, y1: 2.15, z0: 1.15, z1: 4.35 }, xform, {
          color: c.boots, aoTop: 0.08, aoBottom: 0.18
        });
        // Boot leather collar rim
        addBox({ x0: xCenter - 1.96, x1: xCenter + 1.96, y0: -1.96, y1: 1.96, z0: 4.1, z1: 4.7 }, xform, {
          color: mixRgbStr(c.boots, '#FFFFFF', 0.14), aoBottom: 0.12
        });
        // Trouser / Greave shaft
        addBox({ x0: xCenter - 1.82, x1: xCenter + 1.82, y0: -1.82, y1: 1.82, z0: 4.7, z1: 12.3 }, xform, {
          color: c.pants, aoTop: 0.18, aoBottom: 0.14
        });
      }
      buildLeg(-2.15, rLegXf);
      buildLeg(2.15, lLegXf);

      // 3. Sculpted Torso, Belt + Clasp, Shirt Collar / Chest Core & Neck Column
      var torsoXf = makeXform([0, 0, 12.2], 0, torsoRoll, bodyYaw, [0, 0, breath]);
      // Belt waistband
      addBox({ x0: -4.2, x1: 4.2, y0: -2.2, y1: 2.2, z0: 12.0, z1: 14.0 }, torsoXf, {
        color: c.belt, aoBottom: 0.20, bias: 0.04
      });
      // Metallic Belt Buckle
      addBox({ x0: -1.25, x1: 1.25, y0: 2.0, y1: 2.45, z0: 12.25, z1: 13.85 }, torsoXf, {
        color: c.buckle, bias: 0.08, aoBottom: 0.08
      });
      // Torso tunic / chestplate
      addBox({ x0: -4.1, x1: 4.1, y0: -2.1, y1: 2.1, z0: 14.0, z1: 23.35 }, torsoXf, {
        color: c.shirt, aoBottom: 0.15
      });
      // Shirt collar V-neck or chest crest
      if (sKey === 'crystal_knight' || sKey === 'cyber_crafter' || sKey === 'void_coder') {
        addBox({ x0: -1.35, x1: 1.35, y0: 1.95, y1: 2.35, z0: 17.6, z1: 20.6 }, torsoXf, {
          color: c.accent, emissive: sKey !== 'blockhead', bias: 0.10
        });
      } else {
        addBox({ x0: -1.45, x1: 1.45, y0: 1.95, y1: 2.18, z0: 21.85, z1: 23.4 }, torsoXf, {
          color: c.skin, aoTop: 0.22, aoBottom: 0.10, bias: 0.06
        });
      }
      // Shaded cylindrical neck bridging torso collar to jaw
      addBox({ x0: -1.6, x1: 1.6, y0: -1.45, y1: 1.45, z0: 23.0, z1: 24.6 }, torsoXf, {
        color: mixRgbStr(c.skin, '#1E1B18', 0.18), aoTop: 0.28, aoBottom: 0.06, bias: -0.02
      });

      // 4. Right & Left Arms cleanly separated outside torso + Rolled Sleeves + Hands
      var rArmXf = makeXform([-6.2, 0, 22.8], rArmPitch, -0.06, bodyYaw, [0, 0, breath]);
      var lArmXf = makeXform([6.2, 0, 22.8], lArmPitch, 0.06, bodyYaw, [0, 0, breath]);
      function buildArm(xCenter, xform) {
        var forearmCol = armored ? c.shirt : c.skin;
        var handCol = armored ? c.boots : c.skin;
        // Upper shoulder & sleeve
        addBox({ x0: xCenter - 1.75, x1: xCenter + 1.75, y0: -1.8, y1: 1.8, z0: 18.6, z1: 23.35 }, xform, {
          color: c.sleeve, aoBottom: 0.16
        });
        // Forearm
        addBox({ x0: xCenter - 1.58, x1: xCenter + 1.58, y0: -1.62, y1: 1.62, z0: 13.2, z1: 18.6 }, xform, {
          color: forearmCol, aoTop: 0.16, aoBottom: 0.12
        });
        // Wrist cuff / Hand
        addBox({ x0: xCenter - 1.62, x1: xCenter + 1.62, y0: -1.65, y1: 1.65, z0: 11.4, z1: 13.2 }, xform, {
          color: handCol, aoTop: 0.08, aoBottom: 0.18
        });
      }
      buildArm(-6.2, rArmXf);
      buildArm(6.2, lArmXf);

      // 5. Held Java Codex / Crafted Blade angled cleanly outside the Right Hand
      if (c.item === 'codex') {
        var tomeXf = makeXform([-6.2, 1.5, 12.1], rArmPitch - 0.55, -0.24, bodyYaw, [0, 0, breath]);
        // Leather tome cover
        addBox({ x0: -7.5, x1: -4.9, y0: 0.5, y1: 4.5, z0: 10.6, z1: 13.2 }, tomeXf, {
          color: '#78350F', aoBottom: 0.18, bias: 0.06
        });
        // Cream parchment pages inset
        addBox({ x0: -7.2, x1: -5.1, y0: 0.9, y1: 4.25, z0: 10.95, z1: 12.85 }, tomeXf, {
          color: '#FDE68A', aoBottom: 0.10, bias: 0.08
        });
        // Emerald bookmark clasp
        addBox({ x0: -6.5, x1: -5.7, y0: 4.15, y1: 4.65, z0: 11.3, z1: 12.6 }, tomeXf, {
          color: '#10B981', bias: 0.10
        });
      } else {
        var bladeXf = makeXform([-6.2, 1.2, 12.1], rArmPitch - 0.62, -0.36, bodyYaw, [0, 0, breath]);
        var bladeCol = (c.item === 'diamond_sword' || c.item === 'cyber_blade')
          ? '#38BDF8'
          : (c.item === 'ender_blade' ? '#D946EF'
            : (c.item === 'redstone_staff' ? '#EF4444'
              : (c.item === 'gold_sword' ? '#FACC15' : '#CBD5E1')));
        var hiltCol = c.item === 'gold_sword' ? '#B45309' : '#64748B';
        // Pommel & Grip
        addBox({ x0: -6.6, x1: -5.8, y0: -1.4, y1: 1.6, z0: 11.6, z1: 12.5 }, bladeXf, { color: '#5C3A21', bias: 0.05 });
        // Crossguard
        addBox({ x0: -7.6, x1: -4.8, y0: 1.6, y1: 2.35, z0: 11.2, z1: 12.9 }, bladeXf, { color: hiltCol, bias: 0.06 });
        // Blade / Staff Spire
        addBox({ x0: -6.55, x1: -5.85, y0: 2.35, y1: 10.6, z0: 11.55, z1: 12.55 }, bladeXf, {
          color: bladeCol, emissive: sKey === 'void_coder' || sKey === 'cyber_crafter', bias: 0.08
        });
      }

      // 6. Sculpted 3D Head + Affine-Mapped 8x8 Face & Side Hair + Overhanging Hat Geometry
      var headXf = makeXform([0, 0, 24.4], headPitch, torsoRoll * 0.6, headYaw, [0, 0, breath]);
      var sGrid = (liveMeta.skinData && Array.isArray(liveMeta.skinData.grid)) ? liveMeta.skinData.grid : null;
      var hGrid = (liveMeta.hatData && Array.isArray(liveMeta.hatData.grid)) ? liveMeta.hatData.grid : null;

      addBox({ x0: -4.1, x1: 4.1, y0: -4.1, y1: 4.1, z0: 24.2, z1: 32.4 }, headXf, {
        color: c.skin,
        faceColors: { top: c.hair, back: c.hair, left: c.hair, right: c.skin },
        textures: sGrid ? { front: sGrid } : null,
        hatOverlay: (hKey === 'none' && hGrid) ? { front: hGrid } : null,
        isHead: true,
        hasBrimShadow: hKey !== 'none',
        hairCol: c.hair,
        skinCol: c.skin,
        accentCol: c.accent,
        skinKey: sKey,
        aoBottom: 0.14
      });

      // Skin-specific 3D crown/headset when not covered by a bulky hat
      if (sKey === 'gilded_monarch' && hKey === 'none') {
        addBox({ x0: -4.35, x1: 4.35, y0: -4.35, y1: 4.35, z0: 31.3, z1: 32.8 }, headXf, { color: '#FACC15', bias: 0.10 });
        addBox({ x0: -1.1, x1: 1.1, y0: 4.15, y1: 4.6, z0: 31.6, z1: 33.4 }, headXf, { color: '#EF4444', bias: 0.14 });
      } else if (sKey === 'circuit_mage' && hKey === 'none') {
        addBox({ x0: -4.45, x1: 4.45, y0: -1.2, y1: 1.2, z0: 31.8, z1: 32.8 }, headXf, { color: '#94A3B8', bias: 0.10 });
        addBox({ x0: -4.65, x1: -4.1, y0: -0.6, y1: 0.6, z0: 29.0, z1: 34.4 }, headXf, { color: '#EF4444', emissive: true, bias: 0.12 });
      }

      // Authentic 3D Hats
      if (hKey === 'scholar_cap') {
        // Fitted dark cloth cap gripping head
        addBox({ x0: -4.38, x1: 4.38, y0: -4.38, y1: 4.38, z0: 30.8, z1: 32.75 }, headXf, {
          color: '#22242E', aoBottom: 0.20, bias: 0.08
        });
        // Tilted mortarboard panel
        var boardXf = makeXform([0, 0, 33.0], -0.09, torsoRoll * 0.6, headYaw, [0, 0, breath]);
        addBox({ x0: -5.9, x1: 5.9, y0: -5.9, y1: 5.9, z0: 32.7, z1: 33.65 }, boardXf, {
          color: '#2B2E3B', faceColors: { top: '#353848', front: '#1E202A', right: '#252734' }, aoBottom: 0.12, bias: 0.16
        });
        // Brass center button
        addBox({ x0: -0.7, x1: 0.7, y0: -0.7, y1: 0.7, z0: 33.65, z1: 34.2 }, boardXf, {
          color: '#FACC15', bias: 0.22
        });
        // Slim gold cord to left-front brim + dangling golden tassel beside temple
        addBox({ x0: -6.05, x1: 0.0, y0: -0.32, y1: 0.32, z0: 33.66, z1: 33.98 }, boardXf, {
          color: '#EAB308', bias: 0.20
        });
        var tasselXf = makeXform([-6.0, 0.0, 33.1], tasselSway, 0, headYaw, [0, 0, breath]);
        addBox({ x0: -6.38, x1: -5.56, y0: -0.42, y1: 0.42, z0: 28.4, z1: 33.2 }, tasselXf, {
          color: '#FACC15', bias: 0.24
        });
      } else if (hKey === 'miner_helm') {
        // Hard-hat dome & reinforced crest
        addBox({ x0: -4.48, x1: 4.48, y0: -4.48, y1: 4.48, z0: 30.7, z1: 33.9 }, headXf, {
          color: '#F59E0B', aoBottom: 0.18, bias: 0.10
        });
        addBox({ x0: -1.35, x1: 1.35, y0: -4.55, y1: 4.55, z0: 33.9, z1: 34.7 }, headXf, {
          color: '#FACC15', bias: 0.14
        });
        // Front visor brim
        addBox({ x0: -4.5, x1: 4.5, y0: 4.15, y1: 6.35, z0: 30.4, z1: 31.2 }, headXf, {
          color: '#D97706', aoBottom: 0.24, bias: 0.16
        });
        // Steel lamp mount + glowing LED headlamp lens
        addBox({ x0: -1.45, x1: 1.45, y0: 4.3, y1: 5.2, z0: 31.4, z1: 33.3 }, headXf, {
          color: '#475569', bias: 0.16
        });
        addBox({ x0: -0.95, x1: 0.95, y0: 5.05, y1: 5.4, z0: 31.7, z1: 33.0 }, headXf, {
          color: '#FEF9C3', emissive: true, bias: 0.20
        });
      } else if (hKey === 'wizard_hat') {
        // Wide brimmed mage hat + gold ribbon band + 3-tier crooked spire
        addBox({ x0: -6.3, x1: 6.3, y0: -6.3, y1: 6.3, z0: 30.8, z1: 31.65 }, headXf, {
          color: '#3B1E66', aoBottom: 0.20, bias: 0.10
        });
        addBox({ x0: -4.4, x1: 4.4, y0: -4.4, y1: 4.4, z0: 31.65, z1: 32.7 }, headXf, {
          color: '#FACC15', bias: 0.14
        });
        addBox({ x0: -3.7, x1: 3.7, y0: -3.9, y1: 3.5, z0: 32.7, z1: 35.5 }, headXf, {
          color: '#4C2882', bias: 0.15
        });
        addBox({ x0: -2.4, x1: 2.6, y0: -3.2, y1: 1.8, z0: 35.5, z1: 38.2 }, headXf, {
          color: '#5B329B', bias: 0.16
        });
        addBox({ x0: -1.1, x1: 1.6, y0: -2.9, y1: -0.2, z0: 38.2, z1: 40.6 }, headXf, {
          color: '#6D3DB8', bias: 0.17
        });
      }

      // Painter sort: back-to-front by view depth
      faceQueue.sort(function (a, b) { return a.depth - b.depth; });

      function fillTexturedFace(f, grid, isHatLayer) {
        var p00 = f.pts[0], p10 = f.pts[1], p11 = f.pts[2], p01 = f.pts[3];
        var ex = (p10.sx - p00.sx) / 8;
        var ey = (p10.sy - p00.sy) / 8;
        var fx = (p01.sx - p00.sx) / 8;
        var fy = (p01.sy - p00.sy) / 8;
        if (Math.hypot(ex, ey) < 0.05 || Math.hypot(fx, fy) < 0.05) return;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p00.sx, p00.sy);
        ctx.lineTo(p10.sx, p10.sy);
        ctx.lineTo(p11.sx, p11.sy);
        ctx.lineTo(p01.sx, p01.sy);
        ctx.closePath();
        ctx.clip();
        ctx.transform(ex, ey, fx, fy, p00.sx, p00.sy);

        for (var r = 0; r < 8; r++) {
          var row = grid[r] || [];
          for (var col = 0; col < 8; col++) {
            var pxCol = row[col];
            if (!pxCol || pxCol === 'transparent') continue;
            ctx.fillStyle = pxCol;
            ctx.fillRect(col - 0.02, r - 0.02, 1.05, 1.05);
          }
        }
        // Subtle 3D eye catchlights when face grid is drawn (gives living depth!)
        if (!isHatLayer && f.isFaceFront && f.skinKey !== 'hisser') {
          ctx.fillStyle = (f.skinKey === 'crystal_knight' || f.skinKey === 'void_coder' || f.skinKey === 'cyber_crafter')
            ? 'rgba(255,255,255,0.65)'
            : 'rgba(255,255,255,0.42)';
          ctx.fillRect(2.05, 3.05, 0.34, 0.34);
          ctx.fillRect(5.05, 3.05, 0.34, 0.34);
        }
        ctx.restore();
      }

      function fillSideHeadTexture(f) {
        var p00 = f.pts[0], p10 = f.pts[1], p11 = f.pts[2], p01 = f.pts[3];
        var ex = (p10.sx - p00.sx) / 8;
        var ey = (p10.sy - p00.sy) / 8;
        var fx = (p01.sx - p00.sx) / 8;
        var fy = (p01.sy - p00.sy) / 8;
        if (Math.hypot(ex, ey) < 0.05 || Math.hypot(fx, fy) < 0.05) return;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p00.sx, p00.sy);
        ctx.lineTo(p10.sx, p10.sy);
        ctx.lineTo(p11.sx, p11.sy);
        ctx.lineTo(p01.sx, p01.sy);
        ctx.closePath();
        ctx.clip();
        ctx.transform(ex, ey, fx, fy, p00.sx, p00.sy);

        var hairTone = shadeHexForNormal(f.hairCol, f.nx, f.ny, f.nz, false, 0.04);
        var cheekTone = shadeHexForNormal(f.skinCol, f.nx, f.ny, f.nz, false, 0.04);
        var earTone = mixRgbStr(cheekTone, '#1F1612', 0.22);

        // Full hair base covering back & crown
        ctx.fillStyle = hairTone;
        ctx.fillRect(-0.05, -0.05, 8.1, 8.1);
        // Sculpted cheek / temple stepped profile wrapping cleanly into front face
        if (f.skinKey !== 'hisser' && f.skinKey !== 'crystal_knight' && f.skinKey !== 'void_coder') {
          var isLeft = f.role === 'left';
          ctx.fillStyle = cheekTone;
          if (isLeft) {
            ctx.fillRect(-0.05, 2.95, 4.1, 3.1);
            ctx.fillRect(-0.05, 3.95, 5.1, 2.1);
            ctx.fillStyle = earTone;
            ctx.fillRect(3.65, 4.05, 0.9, 1.35);
            if (f.skinKey === 'cyber_crafter' || f.skinKey === 'circuit_mage') {
              ctx.fillStyle = f.accentCol;
              ctx.fillRect(-0.05, 2.0, 3.6, 1.1);
            }
          } else {
            ctx.fillRect(3.95, 2.95, 4.1, 3.1);
            ctx.fillRect(2.95, 3.95, 5.1, 2.1);
            ctx.fillStyle = earTone;
            ctx.fillRect(3.45, 4.05, 0.9, 1.35);
            if (f.skinKey === 'cyber_crafter' || f.skinKey === 'circuit_mage') {
              ctx.fillStyle = f.accentCol;
              ctx.fillRect(4.5, 2.0, 3.6, 1.1);
            }
          }
        }
        ctx.restore();
      }

      for (var qIdx = 0; qIdx < faceQueue.length; qIdx++) {
        var f = faceQueue[qIdx];
        var p0 = f.pts[0], p1 = f.pts[1], p2 = f.pts[2], p3 = f.pts[3];
        var shadedCol = shadeHexForNormal(f.color, f.nx, f.ny, f.nz, f.emissive, 0);

        if (f.textureGrid) {
          fillTexturedFace(f, f.textureGrid, false);
          if (f.hatOverlayGrid) {
            fillTexturedFace(f, f.hatOverlayGrid, true);
          }
          // Soft 3D lighting & hat brim shadow glaze over textured head front
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.lineTo(p3.sx, p3.sy);
          ctx.closePath();
          var gTopX = (p0.sx + p1.sx) * 0.5, gTopY = (p0.sy + p1.sy) * 0.5;
          var gBotX = (p2.sx + p3.sx) * 0.5, gBotY = (p2.sy + p3.sy) * 0.5;
          if (Math.hypot(gBotX - gTopX, gBotY - gTopY) > 0.5) {
            var faceGlaze = ctx.createLinearGradient(gTopX, gTopY, gBotX, gBotY);
            faceGlaze.addColorStop(0, f.hasBrimShadow ? 'rgba(8,10,20,0.34)' : 'rgba(255,255,255,0.06)');
            faceGlaze.addColorStop(0.28, 'rgba(0,0,0,0.03)');
            faceGlaze.addColorStop(1, isNightMode ? 'rgba(6,10,22,0.22)' : 'rgba(15,20,35,0.12)');
            ctx.fillStyle = faceGlaze;
            ctx.fill();
          }
        } else if (f.isSideHead) {
          fillSideHeadTexture(f);
        } else {
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.lineTo(p3.sx, p3.sy);
          ctx.closePath();

          if (f.emissive) {
            ctx.fillStyle = f.color;
            ctx.fill();
          } else {
            var cTopX = (p0.sx + p1.sx) * 0.5, cTopY = (p0.sy + p1.sy) * 0.5;
            var cBotX = (p2.sx + p3.sx) * 0.5, cBotY = (p2.sy + p3.sy) * 0.5;
            if (Math.hypot(cBotX - cTopX, cBotY - cTopY) > 0.5) {
              var grad = ctx.createLinearGradient(cTopX, cTopY, cBotX, cBotY);
              grad.addColorStop(0, mixRgbStr(shadedCol, '#FFFFFF', 0.08 - f.aoTop));
              grad.addColorStop(1, mixRgbStr(shadedCol, '#0B1020', f.aoBottom));
              ctx.fillStyle = grad;
            } else {
              ctx.fillStyle = shadedCol;
            }
            ctx.fill();
          }
        }

        // Subtle beveled edge definition instead of heavy black outlines
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.lineTo(p3.sx, p3.sy);
        ctx.closePath();
        ctx.lineWidth = isHoveredHero ? 0.8 : 0.55;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = isHoveredHero
          ? 'rgba(255,230,120,0.45)'
          : ((f.nz > 0.4 || f.nx < -0.3) ? 'rgba(255,255,255,0.14)' : 'rgba(10,14,24,0.22)');
        ctx.stroke();
      }

      // Soft warm miner headlamp light cone in front of explorer
      if (hKey === 'miner_helm') {
        var lampOrigin = headXf(0, 5.2, 32.3);
        var beamLen = (isNightMode ? 48 : 26) * sScale;
        var beamDirX = -Math.sin(headYaw) * beamLen;
        var beamDirY = Math.cos(headYaw) * sinE * beamLen;
        var coneGrad = ctx.createLinearGradient(lampOrigin.sx, lampOrigin.sy, lampOrigin.sx + beamDirX, lampOrigin.sy + beamDirY);
        coneGrad.addColorStop(0, isNightMode ? 'rgba(254, 240, 138, 0.38)' : 'rgba(254, 240, 138, 0.18)');
        coneGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.beginPath();
        ctx.moveTo(lampOrigin.sx, lampOrigin.sy);
        ctx.lineTo(lampOrigin.sx + beamDirX - 11 * sScale, lampOrigin.sy + beamDirY + 5 * sScale);
        ctx.lineTo(lampOrigin.sx + beamDirX + 11 * sScale, lampOrigin.sy + beamDirY - 5 * sScale);
        ctx.closePath();
        ctx.fillStyle = coneGrad;
        ctx.fill();
      }

      ctx.restore();

      worldState.hitTargets.push({
        id: 'hero',
        type: 'hero',
        x: pt.x,
        y: footY - 28 * sScale,
        rx: 20 * sScale,
        ry: 34 * sScale,
        hint: walkBlend > 0.15 ? 'Exploring trail! Tap Locate to return home' : 'Tap Champion to cheer!'
      });
    }

    function draw3DTree(id, u, v, tile, pal, biome, t, variant) {
      var sp = worldState.treeSprings[id] || { angle: 0, vel: 0 };
      var basePt = proj(u, v, tile.topZ);
      var idleSway = reducedMotion ? 0 : Math.sin(t * 1.4 + u * 0.8 + v * 0.2) * 0.024;
      var swayAngle = idleSway + sp.angle;
      var isHover = worldState.hoveredTarget && worldState.hoveredTarget.id === id;
      var kind = variant || 'oak';

      // Ground soft penumbra + umbra shadow
      ctx.beginPath();
      ctx.ellipse(basePt.x + 3, basePt.y + 3.2, kind === 'pine' ? 16 : 18.5, 8.8, 0.1, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10,14,22,0.20)';
      ctx.fill();

      ctx.save();
      ctx.translate(basePt.x, basePt.y);

      var trunkTop = (biome === 'overworld' && kind === 'blossom') ? '#E2E8F0' : pal.trunkL;
      var trunkRight = (biome === 'overworld' && kind === 'blossom') ? '#94A3B8' : pal.trunkR;
      var trunkH = (kind === 'pine') ? 21 : 18;
      drawMiniIsoBox(0, -trunkH, 5.0, 2.8, trunkH, trunkTop, trunkTop, trunkRight, 'rgba(12,16,24,0.22)');

      ctx.rotate(swayAngle);
      var edgeCol = isHover ? 'rgba(255,230,100,0.68)' : 'rgba(12,18,24,0.18)';

      if (biome === 'end') {
        if (kind === 'blossom') {
          drawMiniIsoBox(0, -37, 15.5, 8.0, 12, '#FEF08A', '#C084FC', '#7E22CE', edgeCol);
          drawMiniIsoBox(0, -49, 10.5, 5.5, 10, '#FEF9C3', '#E9D5FF', '#9333EA', edgeCol);
          drawMiniIsoBox(0, -56, 5.5, 3.0, 6, '#FFFFFF', '#FEF08A', '#C084FC', null);
        } else {
          drawMiniIsoBox(0, -40, 12.5, 6.2, 18, pal.treeLeavesA, pal.treeLeavesA, pal.treeLeavesB, edgeCol);
          drawMiniIsoBox(0, -55, 7.2, 3.6, 14, pal.treeTopHi, pal.treeLeavesA, pal.treeLeavesB, edgeCol);
        }
      } else if (biome === 'nether') {
        if (kind === 'blossom') {
          // Contrasting Warped Teal Shroom Canopy
          drawMiniIsoBox(0, -35, 16.5, 8.6, 12, '#5EEAD4', '#14B8A6', '#0F766E', edgeCol);
          drawMiniIsoBox(-5, -33, 3.2, 1.8, 4, '#99F6E4', '#2DD4BF', '#0D9488', null);
          drawMiniIsoBox(5, -31, 2.8, 1.6, 3, '#FEF08A', '#14B8A6', '#0F766E', null);
        } else {
          drawMiniIsoBox(0, -34, 17, 9, 12, pal.treeLeavesA, pal.treeLeavesA, pal.treeLeavesB, edgeCol);
          drawMiniIsoBox(-6, -32, 3.5, 2, 4, pal.treeTopHi, pal.treeTopHi, '#D97706', null);
          drawMiniIsoBox(6, -30, 3, 1.8, 3, pal.treeTopHi, pal.treeTopHi, '#D97706', null);
        }
      } else if (kind === 'blossom') {
        // Lush Sakura Cherry Blossom Canopy
        drawMiniIsoBox(0, -34, 17.5, 9.2, 12, '#FBCFE8', '#F472B6', '#DB2777', edgeCol);
        drawMiniIsoBox(0, -45, 12.5, 6.5, 10, '#FCE7F3', '#F472B6', '#EC4899', edgeCol);
        drawMiniIsoBox(-5, -32, 3.0, 1.6, 4, '#FFFFFF', '#FBCFE8', '#F472B6', null);
        drawMiniIsoBox(5, -43, 2.6, 1.5, 3, '#FEF08A', '#FBCFE8', '#EC4899', null);
      } else if (kind === 'pine') {
        // Layered Deep Spruce Evergreen
        drawMiniIsoBox(0, -32, 16.0, 8.4, 10, '#34D399', '#059669', '#065F46', edgeCol);
        drawMiniIsoBox(0, -43, 12.2, 6.4, 11, '#34D399', '#10B981', '#047857', edgeCol);
        drawMiniIsoBox(0, -53, 8.2, 4.4, 10, '#6EE7B7', '#10B981', '#059669', edgeCol);
        drawMiniIsoBox(0, -61, 4.2, 2.4, 7, '#A7F3D0', '#34D399', '#059669', null);
      } else {
        drawMiniIsoBox(0, -34, 17.5, 9.2, 13, pal.treeTopHi, pal.treeLeavesA, pal.treeLeavesB, edgeCol);
        drawMiniIsoBox(0, -46, 12.2, 6.5, 11, pal.treeTopHi, pal.treeLeavesA, pal.treeLeavesB, edgeCol);
        drawMiniIsoBox(0, -55, 6.8, 3.6, 6, mixRgbStr(pal.treeTopHi, '#FFFFFF', 0.16), pal.treeTopHi, pal.treeLeavesA, null);
      }
      ctx.restore();

      worldState.hitTargets.push({
        id: id,
        type: 'tree',
        variant: kind,
        u: u,
        v: v,
        x: basePt.x,
        y: basePt.y - 26,
        rx: 20,
        ry: 28,
        hint: kind === 'blossom' ? 'Tap blossom tree to scatter petals' : 'Tap foliage to shake down leaves'
      });
    }

    function draw3DBush(id, u, v, tile, pal, biome, t) {
      var pt = proj(u, v, tile.topZ);
      var isHover = worldState.hoveredTarget && worldState.hoveredTarget.id === id;
      var sway = reducedMotion ? 0 : Math.sin(t * 2.1 + u) * 0.6;
      ctx.beginPath();
      ctx.ellipse(pt.x + 1.5, pt.y + 1.5, 10.5, 5.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10,14,22,0.16)';
      ctx.fill();

      var bushTop = biome === 'nether' ? '#FB923C' : (biome === 'end' ? '#E9D5FF' : pal.treeTopHi);
      var bushSide = biome === 'nether' ? '#991B1B' : (biome === 'end' ? '#9333EA' : pal.treeLeavesA);
      var bushDark = biome === 'nether' ? '#7F1D1D' : (biome === 'end' ? '#6B21A8' : pal.treeLeavesB);
      var rim = isHover ? 'rgba(255,230,100,0.75)' : 'rgba(12,18,24,0.18)';

      drawMiniIsoBox(pt.x + sway, pt.y - 7, 9.5, 5.0, 6.8, bushTop, bushSide, bushDark, rim);
      drawMiniIsoBox(pt.x - 3 + sway, pt.y - 10, 5.2, 2.8, 4.2, mixRgbStr(bushTop, '#FFFFFF', 0.2), bushTop, bushSide, null);

      // Tiny bright flower/berry accents
      var berryCol = biome === 'nether' ? '#FEF08A' : (biome === 'end' ? '#FEF08A' : '#F43F5E');
      ctx.fillStyle = berryCol;
      ctx.fillRect(pt.x - 4 + sway, pt.y - 6, 2, 2);
      ctx.fillRect(pt.x + 2 + sway, pt.y - 4.5, 2, 2);

      worldState.hitTargets.push({
        id: id,
        type: 'bush',
        u: u,
        v: v,
        x: pt.x,
        y: pt.y - 6,
        rx: 13,
        ry: 11,
        hint: 'Tap flowering shrub'
      });
    }

    function drawSummitPillar(id, u, v, tile, biome, t) {
      var pt = proj(u, v, tile.topZ);
      var lit = worldState.sanctuaryLit;
      var isHover = worldState.hoveredTarget && worldState.hoveredTarget.id === id;
      var pulse = lit ? (0.82 + 0.18 * Math.sin(t * 4 + u)) : 0.25;

      ctx.beginPath();
      ctx.ellipse(pt.x + 1.5, pt.y + 1.5, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(8,12,20,0.24)';
      ctx.fill();

      var baseTop = biome === 'nether' ? '#475569' : (biome === 'end' ? '#6D28D9' : '#94A3B8');
      var baseL = biome === 'nether' ? '#334155' : (biome === 'end' ? '#4C1D95' : '#64748B');
      var baseR = biome === 'nether' ? '#1E293B' : (biome === 'end' ? '#2E1065' : '#475569');
      var rim = isHover ? 'rgba(255,230,100,0.8)' : 'rgba(12,16,24,0.26)';

      drawMiniIsoBox(pt.x, pt.y - 5, 9.2, 4.8, 5.0, baseTop, baseL, baseR, rim);
      drawMiniIsoBox(pt.x, pt.y - 18, 5.4, 2.9, 13.0, baseTop, baseL, baseR, rim);

      var fireCol = biome === 'nether' ? '#38BDF8' : (biome === 'end' ? '#E879F9' : '#FACC15');
      if (lit) {
        var pg = ctx.createRadialGradient(pt.x, pt.y - 23, 1, pt.x, pt.y - 23, 22);
        pg.addColorStop(0, mixRgbStr(fireCol, '#FFFFFF', 0.35, 0.45 * pulse));
        pg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(pt.x, pt.y - 23, 22, 0, Math.PI * 2); ctx.fill();
      }
      var orbBob = (lit && !reducedMotion) ? Math.sin(t * 3.8 + u) * 1.6 : 0;
      drawMiniIsoBox(pt.x, pt.y - 23 + orbBob, 3.6, 2.0, 4.2,
        lit ? '#FFFFFF' : '#64748B',
        lit ? fireCol : '#475569',
        lit ? mixRgbStr(fireCol, '#0F172A', 0.25) : '#334155',
        'rgba(255,255,255,0.35)'
      );

      worldState.hitTargets.push({
        id: id,
        type: 'pillar',
        x: pt.x,
        y: pt.y - 14,
        rx: 13,
        ry: 18,
        hint: lit ? 'Tap Sanctuary Beacon' : 'Reignite Sanctuary Beacon'
      });
    }

    function drawSouthCompanion(u, v, tile, biome, t) {
      var pt = proj(u, v, tile.topZ);
      var hop = worldState.companionHopY || 0;
      var cy = pt.y - hop;
      var isHover = worldState.hoveredTarget && worldState.hoveredTarget.id === 'southCompanion';
      var tailWag = reducedMotion ? 0 : Math.sin(t * 7) * 1.4;
      var shSc = clamp(1 - hop * 0.02, 0.5, 1);

      ctx.beginPath();
      ctx.ellipse(pt.x + 1, pt.y + 1.5, 8.5 * shSc, 4.2 * shSc, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10,14,22,0.22)';
      ctx.fill();

      var rim = isHover ? '#FFE600' : 'rgba(12,16,24,0.24)';
      if (biome === 'nether') {
        // Cute Strider / Baby Magma Pet
        drawMiniIsoBox(pt.x, cy - 6, 7.2, 3.8, 6.2, '#F97316', '#EA580C', '#9A3412', rim);
        drawMiniIsoBox(pt.x + 1, cy - 11, 5.2, 2.8, 4.6, '#FEF08A', '#FB923C', '#C2410C', rim);
      } else if (biome === 'end') {
        // Mini Floating Void Companion
        var floatY = cy - 9 + (reducedMotion ? 0 : Math.sin(t * 3.5) * 2.5);
        drawMiniIsoBox(pt.x, floatY, 6.0, 3.2, 6.2, '#F5D0FE', '#C084FC', '#7E22CE', rim);
        ctx.fillStyle = '#FFE600';
        ctx.fillRect(pt.x - 1.5, floatY + 1, 3, 2);
      } else {
        // Cute Overworld Cozy Fox resting by southern meadow
        drawMiniIsoBox(pt.x - 3 + tailWag * 0.5, cy - 5, 4.2, 2.2, 3.4, '#FFFFFF', '#EA580C', '#C2410C', null);
        drawMiniIsoBox(pt.x, cy - 7, 7.4, 3.9, 5.2, '#FB923C', '#EA580C', '#C2410C', rim);
        drawMiniIsoBox(pt.x + 3.5, cy - 11, 4.8, 2.6, 4.5, '#FB923C', '#F8FAFC', '#EA580C', rim);
        // Ears + tiny nose
        ctx.fillStyle = '#C2410C';
        ctx.fillRect(pt.x + 1.5, cy - 14.5, 1.8, 2.8);
        ctx.fillRect(pt.x + 5.2, cy - 14.2, 1.8, 2.6);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(pt.x + 4.8, cy - 8.2, 1.8, 1.5);
      }

      worldState.hitTargets.push({
        id: 'southCompanion',
        type: 'companion',
        x: pt.x,
        y: cy - 8,
        rx: 14,
        ry: 14,
        hint: biome === 'nether' ? 'Pet Lava Buddy' : (biome === 'end' ? 'Pet Void Sprite' : 'Pet Meadow Fox')
      });
    }

    function draw3DCampfire(u, v, tile, pal, t) {
      var pt = proj(u, v, tile.topZ);
      var lvl = worldState.campfireLevel;
      var flicker = reducedMotion ? 0 : Math.sin(t * 11) * 1.8 + Math.cos(t * 7) * 1.1;
      var isHover = worldState.hoveredTarget && worldState.hoveredTarget.id === 'campfire';

      // Dynamic warm radial halo baked over hearth ground
      var haloR = 34 + lvl * 15;
      var g = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, haloR);
      g.addColorStop(0, mixRgbStr(pal.fireGlow, '#FFE600', 0.42, 0.36 + lvl * 0.08));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, haloR, haloR * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();

      // River-stone hearth ring pebbles around logs
      for (var pbi = 0; pbi < 6; pbi++) {
        var pAng = pbi * (Math.PI / 3) + 0.35;
        var pbx = pt.x + Math.cos(pAng) * 11.5;
        var pby = pt.y + Math.sin(pAng) * 5.8 - 1;
        ctx.fillStyle = (pbi % 2 === 0) ? '#64748B' : '#475569';
        ctx.beginPath();
        ctx.ellipse(pbx, pby, 3.2, 2.0, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crossed bevel logs without heavy dark outline
      var logRim = isHover ? 'rgba(255,230,100,0.6)' : 'rgba(15,18,26,0.28)';
      drawMiniIsoBox(pt.x - 3, pt.y - 4, 7.6, 3.4, 3.8, '#854D0E', '#6B3410', '#4A2208', logRim);
      drawMiniIsoBox(pt.x + 3, pt.y - 3, 6.8, 3.4, 3.8, '#9A5812', '#7C3E12', '#52260A', logRim);

      // Multi-layered animated flame cone
      var fh = 13 + lvl * 4.5 + flicker;
      var flameGrad = ctx.createLinearGradient(pt.x, pt.y - 6 - fh, pt.x, pt.y - 2);
      flameGrad.addColorStop(0, lvl >= 3 ? '#38BDF8' : '#FB923C');
      flameGrad.addColorStop(1, pal.fireGlow);
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y - 6 - fh);
      ctx.quadraticCurveTo(pt.x + 8 + lvl, pt.y - 8, pt.x + 5, pt.y - 2);
      ctx.lineTo(pt.x - 5, pt.y - 2);
      ctx.quadraticCurveTo(pt.x - 8 - lvl, pt.y - 8, pt.x, pt.y - 6 - fh);
      ctx.closePath();
      ctx.fillStyle = flameGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y - 5 - fh * 0.62);
      ctx.quadraticCurveTo(pt.x + 4, pt.y - 6, pt.x + 2.5, pt.y - 3);
      ctx.lineTo(pt.x - 2.5, pt.y - 3);
      ctx.quadraticCurveTo(pt.x - 4, pt.y - 6, pt.x, pt.y - 5 - fh * 0.62);
      ctx.closePath();
      ctx.fillStyle = lvl >= 3 ? '#E0F2FE' : '#FEF08A';
      ctx.fill();

      // Gentle rising smoke wisps above hearth
      if (!reducedMotion) {
        for (var smi = 0; smi < 3; smi++) {
          var phase = (t * 0.55 + smi * 0.33) % 1;
          var smX = pt.x + Math.sin(t * 2 + smi * 2.1) * (3 + phase * 6);
          var smY = pt.y - 16 - phase * (24 + lvl * 5);
          ctx.fillStyle = 'rgba(203,213,225,' + ((1 - phase) * 0.28).toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(smX, smY, 2.2 + phase * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      worldState.hitTargets.push({
        id: 'campfire',
        type: 'campfire',
        u: u,
        v: v,
        x: pt.x,
        y: pt.y - 10,
        rx: 18,
        ry: 18,
        hint: 'Tap hearth to stoke flame (Lvl ' + lvl + '/3)'
      });
    }

    function draw3DOreVein(id, u, v, tile, biome, t) {
      var hits = worldState.oreHits[id];
      var depleted = hits >= 3;
      var pt = proj(u, v, tile.topZ);
      var isHover = worldState.hoveredTarget && worldState.hoveredTarget.id === id;

      var crystal = depleted ? '#64748B' : (biome === 'nether' ? '#FBBF24' : (biome === 'end' ? '#D8B4FE' : '#38BDF8'));
      var crystalHi = depleted ? '#94A3B8' : (biome === 'nether' ? '#FEF08A' : (biome === 'end' ? '#F5D0FE' : '#E0F2FE'));
      var rockRim = isHover ? 'rgba(255,230,100,0.65)' : 'rgba(15,20,30,0.28)';

      // Soft shadow beneath boulder
      ctx.beginPath();
      ctx.ellipse(pt.x + 2, pt.y + 1, 14, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(8,12,20,0.22)';
      ctx.fill();

      // Rocky boulder base
      drawMiniIsoBox(pt.x, pt.y - 12, 13, 7.5, 11, '#71717A', '#52525B', '#3F3F46', rockRim);

      if (!depleted) {
        var glint = Math.sin(t * 4 + u) * 0.22 + 0.78;
        ctx.save();
        ctx.globalAlpha = glint;
        drawMiniIsoBox(pt.x - 4, pt.y - 20, 4.5, 2.5, 8, crystalHi, crystal, mixRgbStr(crystal, '#0F172A', 0.22), 'rgba(255,255,255,0.25)');
        drawMiniIsoBox(pt.x + 4, pt.y - 18, 4, 2.2, 6, crystalHi, crystal, mixRgbStr(crystal, '#0F172A', 0.22), 'rgba(255,255,255,0.25)');
        drawMiniIsoBox(pt.x, pt.y - 24, 3.8, 2.2, 7, '#FFFFFF', crystalHi, crystal, 'rgba(255,255,255,0.35)');
        ctx.restore();

        // Sparkle star above tallest spire
        if (!reducedMotion && Math.sin(t * 3.5 + u) > 0.35) {
          var spX = pt.x + 1, spY = pt.y - 27;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(spX - 3, spY); ctx.lineTo(spX + 3, spY);
          ctx.moveTo(spX, spY - 3); ctx.lineTo(spX, spY + 3);
          ctx.stroke();
        }

        if (hits > 0) {
          ctx.strokeStyle = 'rgba(10,14,22,0.55)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(pt.x - 4, pt.y - 11);
          ctx.lineTo(pt.x, pt.y - 7);
          if (hits >= 2) ctx.lineTo(pt.x + 5, pt.y - 10);
          ctx.stroke();
        }
      }

      worldState.hitTargets.push({
        id: id,
        type: 'ore',
        u: u,
        v: v,
        x: pt.x,
        y: pt.y - 14,
        rx: 18,
        ry: 18,
        hint: depleted ? 'Crystal vein harvested' : ('Mine crystal (' + (3 - hits) + ' hits left)')
      });
    }

    function draw3DBoat(t, biome, pal) {
      var waveRock = Math.sin(t * 6.5) * worldState.boatBobBoost * 3.2;
      var bob = reducedMotion ? 0 : (Math.sin(t * 2.5) * 1.6 + waveRock);
      var u = worldState.boatU;
      var pt = proj(u, 21.3, 1.55);
      var bx = pt.x;
      var by = pt.y + bob;
      var isHover = worldState.hoveredTarget && worldState.hoveredTarget.id === 'boat';

      // Water contact shadow & wake chevron
      ctx.beginPath();
      ctx.ellipse(bx, pt.y + 3.5, 14, 6.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(8,25,48,0.28)';
      ctx.fill();

      if (worldState.boatSurge > 0.05) {
        ctx.strokeStyle = 'rgba(255,255,255,' + (worldState.boatSurge * 0.72).toFixed(2) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx - 18 * worldState.boatDir, by - 2);
        ctx.lineTo(bx - 4 * worldState.boatDir, by + 3);
        ctx.lineTo(bx - 16 * worldState.boatDir, by + 8);
        ctx.stroke();
      }

      var hullTop = biome === 'end' ? '#6D28D9' : (biome === 'nether' ? '#991B1B' : '#92400E');
      var sailCol = biome === 'end' ? '#E9D5FF' : (biome === 'nether' ? '#FBBF24' : '#FEF3C7');
      drawMiniIsoBox(bx, by - 5, 13.5, 6.8, 5, hullTop, '#6D3510', '#452008', isHover ? 'rgba(255,230,100,0.65)' : 'rgba(12,16,24,0.28)');
      // Small wooden cargo crate tucked in stern
      drawMiniIsoBox(bx - 4, by - 9, 4.2, 2.2, 4, '#D97706', '#B45309', '#78350F', 'rgba(12,16,24,0.22)');

      // Mast & shaded canvas sail
      ctx.fillStyle = '#451A03';
      ctx.fillRect(bx - 1, by - 23, 2.4, 18);
      var sailGrad = ctx.createLinearGradient(bx + 1, by - 22, bx + 13, by - 10);
      sailGrad.addColorStop(0, mixRgbStr(sailCol, '#FFFFFF', 0.25));
      sailGrad.addColorStop(1, sailCol);
      ctx.beginPath();
      ctx.moveTo(bx + 1, by - 22);
      ctx.quadraticCurveTo(bx + 13, by - 16, bx + 12.5, by - 12);
      ctx.lineTo(bx + 1, by - 10);
      ctx.closePath();
      ctx.fillStyle = sailGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(12,16,24,0.24)';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      worldState.hitTargets.push({
        id: 'boat',
        type: 'boat',
        x: bx,
        y: by - 10,
        rx: 18,
        ry: 16,
        hint: 'Tap skiff to sail the rapids'
      });
    }

    function draw3DCapstoneChest(pt, t) {
      var hoverChest = worldState.hoveredTarget && worldState.hoveredTarget.id === 'capstone';
      var bob = (isCapstoneReady && !reducedMotion) ? Math.sin(t * 2.6) * 2.2 : 0;
      var cy = pt.y - 6 + bob - (hoverChest ? 3 : 0);

      // Golden plinth aura
      if (isCapstoneReady || hoverChest) {
        var cg = ctx.createRadialGradient(pt.x, pt.y + 1, 4, pt.x, pt.y + 1, 30);
        cg.addColorStop(0, 'rgba(255,230,0,0.34)');
        cg.addColorStop(1, 'rgba(255,230,0,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y + 1, 30, 15, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shadow
      ctx.beginPath();
      ctx.ellipse(pt.x + 2, pt.y + 3, 20, 9.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(8,12,20,0.30)';
      ctx.fill();

      var bodyA = isCapstoneReady ? '#B45309' : '#52525B';
      var bodyB = isCapstoneReady ? '#78350F' : '#3F3F46';
      var lidTop = isCapstoneReady ? '#F59E0B' : '#64748B';
      var gold = isCapstoneReady ? '#FACC15' : '#CBD5E1';
      var chestRim = hoverChest ? 'rgba(255,230,100,0.75)' : 'rgba(12,16,24,0.28)';

      // Chest lower body & beveled lid
      drawMiniIsoBox(pt.x, cy - 11, 16, 8.5, 11, bodyA, bodyA, bodyB, chestRim);
      drawMiniIsoBox(pt.x, cy - 18, 16.5, 8.8, 6.5, lidTop, bodyA, bodyB, chestRim);
      // Gold clasp front
      ctx.fillStyle = gold;
      ctx.fillRect(pt.x + 4, cy - 13, 4.5, 6);
      ctx.strokeStyle = 'rgba(12,16,24,0.35)';
      ctx.lineWidth = 0.7;
      ctx.strokeRect(pt.x + 4, cy - 13, 4.5, 6);

      // Hovering emerald reward crystal when ready
      if (isCapstoneReady) {
        var gemY = cy - 29 + (reducedMotion ? 0 : Math.sin(t * 3.4) * 2.5);
        drawMiniIsoBox(pt.x, gemY, 4.2, 2.3, 5, '#6EE7B7', '#10B981', '#059669', 'rgba(255,255,255,0.45)');
      }

      worldState.hitTargets.push({
        id: 'capstone',
        type: 'capstone',
        x: pt.x,
        y: cy - 10,
        rx: 24,
        ry: 20,
        hint: trackMeta.capstoneTitle + ' (Capstone)'
      });
    }

    function drawBiomeCritter(t, biome) {
      var speed = reducedMotion ? 0 : t * 1.15;
      var cu = 0.2 + Math.sin(speed) * 1.8;
      var cv = 14.5 + Math.sin(speed * 2) * 1.3;
      var hoverC = worldState.hoveredTarget && worldState.hoveredTarget.id === 'critter';
      var baseT = (worldState.terrain && worldState.terrain.tileMap[Math.round(cu) + ',' + Math.round(cv)]) || { topZ: 2.8 };
      var pt = proj(cu, cv, baseT.topZ);
      var bobY = reducedMotion ? 0 : Math.sin(t * 5.2) * 3.2;
      var exShift = worldState.critterExcitedT > 0 ? Math.sin(t * 24) * 2 : 0;
      var cx = pt.x + exShift;
      var cy = pt.y - 26 + bobY;

      // Ground shadow
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y + 1, 5.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10,14,22,0.16)';
      ctx.fill();

      var flutter = reducedMotion ? 0 : Math.sin(t * 28) * 2.4;
      if (biome === 'nether') {
        // Crimson Blaze Ember Wisp
        var ng = ctx.createRadialGradient(cx, cy, 1, cx, cy, 14);
        ng.addColorStop(0, 'rgba(254,240,138,0.45)');
        ng.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = ng;
        ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
        drawMiniIsoBox(cx, cy, 4.2, 2.2, 4.5, '#FEF08A', '#FB923C', '#DC2626', hoverC ? '#FFE600' : 'rgba(255,255,255,0.35)');
      } else if (biome === 'end') {
        // Ender Moth
        ctx.fillStyle = 'rgba(216,180,254,0.82)';
        ctx.beginPath();
        ctx.ellipse(cx - 5, cy - 2 + flutter * 0.4, 5, 2.8, -0.35, 0, Math.PI * 2);
        ctx.ellipse(cx + 5, cy - 2 - flutter * 0.4, 5, 2.8, 0.35, 0, Math.PI * 2);
        ctx.fill();
        drawMiniIsoBox(cx, cy, 3.2, 1.8, 3.8, '#E9D5FF', '#A855F7', '#581C87', hoverC ? '#FFE600' : 'rgba(255,255,255,0.3)');
      } else {
        // Overworld Voxel Honeybee
        ctx.fillStyle = 'rgba(240,249,255,0.86)';
        ctx.beginPath();
        ctx.ellipse(cx - 4.2, cy - 3.5 + flutter * 0.4, 4.5, 2.2, -0.3, 0, Math.PI * 2);
        ctx.ellipse(cx + 4.2, cy - 3.5 - flutter * 0.4, 4.5, 2.2, 0.3, 0, Math.PI * 2);
        ctx.fill();
        drawMiniIsoBox(cx, cy, 4.8, 2.5, 4.2, '#FACC15', '#EAB308', '#1E293B', hoverC ? '#FFFFFF' : 'rgba(15,20,28,0.28)');
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(cx - 1.5, cy - 0.5, 1.8, 3.8);
      }

      worldState.hitTargets.push({
        id: 'critter',
        type: 'critter',
        x: cx,
        y: cy,
        rx: 14,
        ry: 14,
        hint: biome === 'nether' ? 'Tap Blaze Wisp for Java tip!' : (biome === 'end' ? 'Tap Ender Moth for Java tip!' : 'Tap Honeybee for Java tip!')
      });
    }

    function drawBridgeDeckAndRails(uStart, uEnd, vBridge, pal, t) {
      var pL = proj(uStart - 0.6, vBridge, 2.75);
      var pR = proj(uEnd + 0.6, vBridge, 2.75);
      var lit = worldState.bridgeLanternsLit;
      var posts = [
        { u: uStart - 0.8, v: 18.8 },
        { u: uEnd + 0.8, v: 18.8 },
        { u: uStart - 0.8, v: 22.8 },
        { u: uEnd + 0.8, v: 22.8 }
      ];
      posts.forEach(function(po, pIdx) {
        var pp = proj(po.u, po.v, 2.65);
        // 3D Wooden fence post & lantern bracket
        drawMiniIsoBox(pp.x, pp.y - 14, 2.2, 1.2, 14, pal.bridgeTop, pal.bridgeRail, pal.bridgeDark, 'rgba(12,16,24,0.25)');
        var flk = lit ? (0.78 + 0.22 * Math.sin(t * 7 + po.u + pIdx)) : 0.25;
        if (lit) {
          var lg = ctx.createRadialGradient(pp.x, pp.y - 16, 1, pp.x, pp.y - 16, 20);
          lg.addColorStop(0, 'rgba(254,240,138,' + (0.42 * flk).toFixed(2) + ')');
          lg.addColorStop(1, 'rgba(250,204,21,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(pp.x, pp.y - 16, 20, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = lit ? ('rgba(254,240,138,' + flk + ')') : '#64748B';
        ctx.beginPath();
        ctx.arc(pp.x, pp.y - 16, 3.1, 0, Math.PI * 2);
        ctx.fill();

        worldState.hitTargets.push({
          id: 'lantern_' + pIdx,
          type: 'lantern',
          x: pp.x,
          y: pp.y - 14,
          rx: 11,
          ry: 14,
          hint: lit ? 'Tap bridge lantern to dim glow' : 'Tap bridge lantern to ignite'
        });
      });
      // Plank seams across deck
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 1.0;
      for (var pv = 18.5; pv <= 23.2; pv += 0.85) {
        var sL = proj(-1.2, pv, 2.62);
        var sR = proj(1.2, pv, 2.62);
        ctx.beginPath();
        ctx.moveTo(sL.x, sL.y);
        ctx.lineTo(sR.x, sR.y);
        ctx.stroke();
      }
      void pL; void pR;
    }

    // ── Main Frame Render Loop ────────────────────────────────────────────
    var lastTime = performance.now();
    var rafId = null;

    function renderFrame(now) {
      var dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      var t = now / 1000;

      var isDark = document.body.classList.contains('dark-theme');
      var pal = BIOME_PALETTES[trackMeta.biomeName][isDark ? 'night' : 'day'];

      // Physics updates
      ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'].forEach(function(k) {
        var sp = worldState.treeSprings[k];
        if (!sp) return;
        sp.vel += (-85 * sp.angle - 6.5 * sp.vel) * dt;
        sp.angle += sp.vel * dt;
      });
      if (worldState.companionHopY > 0 || worldState.companionHopVel !== 0) {
        worldState.companionHopVel -= 340 * dt;
        worldState.companionHopY += worldState.companionHopVel * dt;
        if (worldState.companionHopY <= 0) {
          worldState.companionHopY = 0;
          worldState.companionHopVel = 0;
        }
      }
      if (worldState.heroHopY > 0 || worldState.heroHopVel !== 0) {
        worldState.heroHopVel -= 380 * dt;
        worldState.heroHopY += worldState.heroHopVel * dt;
        if (worldState.heroHopY <= 0) {
          worldState.heroHopY = 0;
          worldState.heroHopVel = 0;
        }
      }
      if (worldState.boatSurge > 0.01) {
        worldState.boatU += worldState.boatDir * worldState.boatSurge * 3.8 * dt;
        worldState.boatSurge *= Math.pow(0.28, dt);
        if (worldState.boatU > 4.2) worldState.boatDir = -1;
        if (worldState.boatU < -5.2) worldState.boatDir = 1;
      } else {
        worldState.boatU = lerp(worldState.boatU, -4.0 + Math.sin(t * 0.45) * 0.85, dt * 1.5);
      }
      if (worldState.boatBobBoost > 0) worldState.boatBobBoost = Math.max(0, worldState.boatBobBoost - dt * 1.1);
      if (worldState.critterExcitedT > 0) worldState.critterExcitedT = Math.max(0, worldState.critterExcitedT - dt);

      // Trail walking locomotion along roadPts polyline
      if (worldState.roadArc && worldState.heroWalkDist >= 0) {
        var walkDelta = worldState.heroTargetDist - worldState.heroWalkDist;
        if (Math.abs(walkDelta) > 0.06 && !reducedMotion) {
          var walkSign = walkDelta > 0 ? 1 : -1;
          var step = Math.min(Math.abs(walkDelta), 5.4 * dt) * walkSign;
          var pA = sampleRoadAtDist(worldState.heroWalkDist);
          worldState.heroWalkDist += step;
          var pB = sampleRoadAtDist(worldState.heroWalkDist + walkSign * 0.08);
          var duMove = pB.u - pA.u;
          var dvMove = pB.v - pA.v;
          if (Math.hypot(duMove, dvMove) > 1e-4) {
            worldState.heroWalkYaw = Math.atan2(-(duMove - dvMove), (duMove + dvMove));
          }
          worldState.heroWalkBlend = Math.min(1, worldState.heroWalkBlend + dt * 6);
          worldState.heroWalkCycle += dt * 11.5;
          worldState.heroStepDustT += dt;
          if (worldState.heroStepDustT >= 0.24) {
            worldState.heroStepDustT = 0;
            var dPt = proj(pB.u, pB.v, pB.topZ);
            emitCanvasParticles(dPt.x, dPt.y + 1, ['#E5DCC5', '#FDE68A', pal.litGlow], 3, 14);
          }
        } else {
          if (reducedMotion && Math.abs(walkDelta) > 0.01) {
            worldState.heroWalkDist = worldState.heroTargetDist;
          }
          worldState.heroWalkBlend = Math.max(0, worldState.heroWalkBlend - dt * 5);
          if (Math.abs(walkDelta) <= 0.06) worldState.walkMarker = null;
        }
      }

      if (worldState.beaconPulseT > 0) worldState.beaconPulseT = Math.max(0, worldState.beaconPulseT - dt);
      if (worldState.hintSecretsTimer > 0) worldState.hintSecretsTimer = Math.max(0, worldState.hintSecretsTimer - dt);

      // Draw frame
      ctx.save();
      ctx.setTransform(worldState.dpr, 0, 0, worldState.dpr, 0, 0);
      ctx.clearRect(0, 0, worldState.width, worldState.height);

      // Subtle atmospheric sky wash behind floating island
      var skyGrad = ctx.createLinearGradient(0, 0, 0, worldState.height);
      skyGrad.addColorStop(0, pal.skyTop);
      skyGrad.addColorStop(1, pal.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, worldState.width, worldState.height);

      // Floating soft drifting cloud silhouettes with subtle pointer parallax
      var cloudShift = (reducedMotion ? 0 : Math.sin(t * 0.25) * 14) + worldState.mx * 7;
      var cloudParY = worldState.my * 4;
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.038)' : 'rgba(255,255,255,0.70)';
      [
        { x: worldState.width * 0.16 + cloudShift * 0.7, y: worldState.height * 0.28 + cloudParY, w: 96, h: 24 },
        { x: worldState.width * 0.84 - cloudShift * 0.9, y: worldState.height * 0.56 - cloudParY * 0.6, w: 112, h: 28 },
        { x: worldState.width * 0.22 + cloudShift * 0.5, y: worldState.height * 0.85 + cloudParY * 0.8, w: 120, h: 26 }
      ].forEach(function(cl) {
        ctx.beginPath();
        ctx.roundRect(cl.x - cl.w * 0.5, cl.y - cl.h * 0.5, cl.w, cl.h, cl.h * 0.5);
        ctx.fill();
      });

      worldState.hitTargets = [];
      var terrain = worldState.terrain;
      if (!terrain) { ctx.restore(); return; }

      var heroRoadPose = (worldState.roadArc && worldState.heroWalkDist >= 0)
        ? sampleRoadAtDist(worldState.heroWalkDist)
        : null;
      var heroNearHome = Math.abs(worldState.heroWalkDist - worldState.heroHomeDist) < 0.35;

      // Valid integer even-parity prop placements spanning North, Gorge & Southern Summit ((u + v) % 2 === 0)
      var propTrees = [
        { id: 't1', u: worldState.isCompact ? -4 : -6, v: 8,  variant: 'oak' },
        { id: 't4', u: worldState.isCompact ? 4 : 6,  v: 14, variant: 'blossom' },
        { id: 't3', u: worldState.isCompact ? -4 : -6, v: 24, variant: 'oak' },
        { id: 't2', u: worldState.isCompact ? 4 : 6,  v: 28, variant: 'pine' },
        { id: 't5', u: -3, v: 35, variant: 'blossom' },
        { id: 't6', u: 3,  v: 41, variant: 'pine' },
        { id: 't7', u: -3, v: 47, variant: 'oak' },
        { id: 't8', u: 3,  v: 49, variant: 'blossom' }
      ];
      var propBushes = [
        { id: 'b1', u: worldState.isCompact ? -4 : -5, v: worldState.isCompact ? 38 : 39 },
        { id: 'b2', u: 4, v: 38 },
        { id: 'b3', u: worldState.isCompact ? -3 : -4, v: worldState.isCompact ? 43 : 42 },
        { id: 'b4', u: worldState.isCompact ? 3 : 5,  v: 45 }
      ];
      var propPillars = [
        { id: 'pillar_L', u: -2, v: 48 },
        { id: 'pillar_R', u: 2,  v: 48 }
      ];
      var propSouthPet = { u: -2, v: 44 };
      var propCamp = { u: worldState.isCompact ? -2 : -4, v: worldState.isCompact ? 48 : 6 };
      var propOre1 = { id: 'ore1', u: worldState.isCompact ? 2 : 4, v: 24 };
      var propOre2 = { id: 'ore2', u: worldState.isCompact ? 3 : 4, v: worldState.isCompact ? 47 : 46 };
      var drawnMist = false;

      var drawnStations = {};
      var drawnHero = false;
      var drawnBoat = false;
      var drawnCritter = false;
      var drawnBridgeDetail = false;
      var drawnCapstone = false;

      // Strict Painter's Algorithm back-to-front pass (v ascending)
      for (var i = 0; i < terrain.tiles.length; i++) {
        var tile = terrain.tiles[i];

        if (tile.kind === 'water') {
          var wave = reducedMotion ? 0 : Math.sin(t * 2.8 + tile.u * 0.7 + tile.v * 0.5) * 0.06;
          drawIsoPrism(tile.u, tile.v, tile.botZ, tile.topZ + wave,
            tile.shadeSeed ? pal.waterTop : pal.waterDeep,
            pal.waterLeft, pal.waterRight, 'rgba(255,255,255,0.1)', null
          );
          // Animated shimmer streaks on river water
          if (!reducedMotion && ((tile.u + tile.v + Math.floor(t * 2)) % 4 === 0)) {
            var wp = proj(tile.u, tile.v, tile.topZ + wave + 0.03);
            ctx.fillStyle = pal.foam;
            ctx.globalAlpha = 0.25;
            ctx.fillRect(wp.x - 6, wp.y - 1, 12, 2);
            ctx.globalAlpha = 1;
          }
        } else if (tile.kind === 'waterfall') {
          var wDrop = reducedMotion ? 0 : Math.sin(t * 6 + tile.v) * 0.05;
          drawIsoPrism(tile.u, tile.v, 0.8, tile.topZ + wDrop,
            pal.waterTop, pal.waterDeep, pal.waterLeft, 'rgba(255,255,255,0.2)', null
          );
          // Cascading animated vertical foam ribbons down waterfall wall
          var fp = proj(tile.u, tile.v, tile.topZ);
          ctx.strokeStyle = pal.foam;
          ctx.lineWidth = 2.2;
          ctx.setLineDash([6, 8]);
          ctx.lineDashOffset = -(t * 42);
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.moveTo(fp.x - 4, fp.y);
          ctx.lineTo(fp.x - 4, fp.y + 18);
          ctx.moveTo(fp.x + 5, fp.y - 2);
          ctx.lineTo(fp.x + 5, fp.y + 16);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 1;
        } else if (tile.kind === 'bridge') {
          drawIsoPrism(tile.u, tile.v, tile.botZ, 1.4,
            pal.waterDeep, pal.waterLeft, pal.waterRight, null, null
          );
          drawIsoPrism(tile.u, tile.v, 2.28, tile.topZ,
            pal.bridgeTop, pal.bridgeRail, pal.bridgeDark, 'rgba(15,20,28,0.22)', null
          );
        } else if (tile.kind === 'road') {
          drawIsoPrism(tile.u, tile.v, tile.botZ, tile.topZ,
            tile.shadeSeed ? pal.roadA : pal.roadB,
            pal.roadLeft, pal.roadRight, pal.edge, null
          );
        } else {
          var isDeepCliff = (tile.topZ - tile.botZ) > 2.2;
          drawIsoPrism(tile.u, tile.v, tile.botZ, tile.topZ,
            tile.shadeSeed ? pal.topA : pal.topB,
            isDeepCliff ? pal.subLeft : pal.wallLeft,
            isDeepCliff ? pal.subRight : pal.wallRight,
            pal.edge, pal.topTrim
          );
          if (tile.hasFlower) {
            var flP = proj(tile.u, tile.v, tile.topZ);
            var flOff = (tile.u % 2 ? 4 : -4);
            var petalCol = trackMeta.biomeName === 'nether' ? '#FB923C' : (trackMeta.biomeName === 'end' ? '#C084FC' : '#FACC15');
            ctx.fillStyle = trackMeta.biomeName === 'nether' ? '#7F1D1D' : '#16A34A';
            ctx.fillRect(flP.x + flOff - 0.6, flP.y - 1.5, 1.4, 3);
            ctx.fillStyle = petalCol;
            ctx.beginPath();
            ctx.arc(flP.x + flOff, flP.y - 2, 2.1, 0, Math.PI * 2);
            ctx.arc(flP.x + flOff + 2.2, flP.y - 0.8, 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Entities in exact (u, v) depth order right after ground tile
        if (tile.u === propCamp.u && tile.v === propCamp.v) {
          draw3DCampfire(propCamp.u, propCamp.v, tile, pal, t);
        }
        for (var pti = 0; pti < propTrees.length; pti++) {
          var trp = propTrees[pti];
          if (tile.u === trp.u && tile.v === trp.v) {
            draw3DTree(trp.id, trp.u, trp.v, tile, pal, trackMeta.biomeName, t, trp.variant);
          }
        }
        for (var bsi = 0; bsi < propBushes.length; bsi++) {
          var bsp = propBushes[bsi];
          if (tile.u === bsp.u && tile.v === bsp.v) {
            draw3DBush(bsp.id, bsp.u, bsp.v, tile, pal, trackMeta.biomeName, t);
          }
        }
        if (tile.u === propSouthPet.u && tile.v === propSouthPet.v) {
          drawSouthCompanion(propSouthPet.u, propSouthPet.v, tile, trackMeta.biomeName, t);
        }
        for (var pli = 0; pli < propPillars.length; pli++) {
          var plp = propPillars[pli];
          if (tile.u === plp.u && tile.v === plp.v) {
            drawSummitPillar(plp.id, plp.u, plp.v, tile, trackMeta.biomeName, t);
          }
        }
        if (tile.u === propOre1.u && tile.v === propOre1.v) {
          draw3DOreVein('ore1', propOre1.u, propOre1.v, tile, trackMeta.biomeName, t);
        }
        if (tile.u === propOre2.u && tile.v === propOre2.v) {
          draw3DOreVein('ore2', propOre2.u, propOre2.v, tile, trackMeta.biomeName, t);
        }

        // Waterfall splash mist puff where cascade enters canyon pool
        if (!drawnMist && tile.v >= 19) {
          var mp = proj(worldState.isCompact ? -4 : -5, 19.2, 1.55);
          var mistPulse = reducedMotion ? 0.45 : (0.35 + 0.2 * Math.sin(t * 5));
          ctx.fillStyle = pal.foam;
          ctx.globalAlpha = mistPulse;
          ctx.beginPath();
          ctx.ellipse(mp.x, mp.y, 24, 9, 0, 0, Math.PI * 2);
          ctx.ellipse(mp.x + 12, mp.y - 3, 14, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          drawnMist = true;
        }

        if (!drawnCritter && tile.v >= 16) {
          drawBiomeCritter(t, trackMeta.biomeName);
          drawnCritter = true;
        }
        if (!drawnBoat && tile.v >= 22) {
          draw3DBoat(t, trackMeta.biomeName, pal);
          drawnBoat = true;
        }
        if (!drawnBridgeDetail && tile.v >= 23) {
          drawBridgeDeckAndRails(-1, 1, 20.5, pal, t);
          drawnBridgeDetail = true;
        }

        // Stations & Hero depth check
        for (var si = 0; si < 8; si++) {
          if (!drawnStations[si] && stationData[si]) {
            var sc = worldState.stationCoords[si];
            if (Math.round(sc.v) === tile.v && Math.abs(sc.u - tile.u) <= 1.2) {
              var sTile = terrain.tileMap[Math.round(sc.u) + ',' + Math.round(sc.v)] || tile;
              var sp = proj(sc.u, sc.v, sTile.topZ);
              draw3DPedestal(sp, stationData[si], t, pal);
              drawnStations[si] = true;
            }
          }
        }

        // Draw Champion at real walkable depth along road OR on active station pedestal
        if (!drawnHero && heroRoadPose && Math.round(heroRoadPose.v) === tile.v && Math.abs(heroRoadPose.u - tile.u) <= 1.2) {
          var hpDraw = proj(heroRoadPose.u, heroRoadPose.v, heroRoadPose.topZ);
          draw3DChampion(hpDraw, t, pal, activeStationIdx, {
            walkBlend: worldState.heroWalkBlend,
            walkCycle: worldState.heroWalkCycle,
            walkYaw: worldState.heroWalkYaw,
            onPedestal: heroNearHome
          });
          drawnHero = true;
        }

        // Capstone Chest at Summit
        if (!drawnCapstone && tile.v >= 48 && Math.abs(tile.u) <= 1) {
          var cp = proj(0, 48.5, tile.topZ);
          draw3DCapstoneChest(cp, t);
          drawnCapstone = true;
        }
      }

      // Safety fallback if fractional walk coordinates landed between parity columns
      if (!drawnHero && heroRoadPose) {
        var hpFallback = proj(heroRoadPose.u, heroRoadPose.v, heroRoadPose.topZ);
        draw3DChampion(hpFallback, t, pal, activeStationIdx, {
          walkBlend: worldState.heroWalkBlend,
          walkCycle: worldState.heroWalkCycle,
          walkYaw: worldState.heroWalkYaw,
          onPedestal: heroNearHome
        });
      }

      // Draw Illuminated Progress Spine over Road Pavers
      var activeLimit = clamp(worldState.hoveredStationIdx >= 0 ? worldState.hoveredStationIdx : activeStationIdx, 0, 8);
      if (terrain.roadPts && terrain.roadPts.length > 1) {
        ctx.save();
        ctx.beginPath();
        for (var rpi = 0; rpi <= Math.min(activeLimit + (activeLimit >= 3 ? 2 : 0), terrain.roadPts.length - 1); rpi++) {
          var rp = terrain.roadPts[rpi];
          var rt = terrain.tileMap[Math.round(rp.u) + ',' + Math.round(rp.v)] || { topZ: 2.65 };
          var screenR = proj(rp.u, rp.v, rt.topZ + 0.08);
          if (rpi === 0) ctx.moveTo(screenR.x, screenR.y);
          else ctx.lineTo(screenR.x, screenR.y);
        }
        ctx.strokeStyle = worldState.hoveredStationIdx >= 0 ? pal.hoverGlow : pal.litGlow;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.setLineDash([8, 8]);
        ctx.lineDashOffset = -(t * 28);
        ctx.globalAlpha = 0.72;
        ctx.stroke();
        ctx.restore();
      }

      // Road hover preview diamond & active walk destination ring
      if (worldState.hoveredRoadPt) {
        var hrp = proj(worldState.hoveredRoadPt.u, worldState.hoveredRoadPt.v, worldState.hoveredRoadPt.topZ + 0.05);
        ctx.beginPath();
        ctx.ellipse(hrp.x, hrp.y, 13, 6.5, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      if (worldState.walkMarker) {
        var wmk = worldState.walkMarker;
        var wmp = proj(wmk.u, wmk.v, wmk.topZ + 0.05);
        var pulseW = 10 + Math.sin(t * 9) * 3;
        ctx.beginPath();
        ctx.ellipse(wmp.x, wmp.y, pulseW, pulseW * 0.5, 0, 0, Math.PI * 2);
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // River & Terrain Interactive Tap Ripples
      for (var ri = worldState.ripples.length - 1; ri >= 0; ri--) {
        var rpObj = worldState.ripples[ri];
        rpObj.life += dt;
        if (rpObj.life >= rpObj.maxLife) {
          worldState.ripples.splice(ri, 1);
          continue;
        }
        var pFrac = rpObj.life / rpObj.maxLife;
        var rad = 6 + pFrac * 28;
        ctx.beginPath();
        ctx.ellipse(rpObj.x, rpObj.y, rad, rad * 0.52, 0, 0, Math.PI * 2);
        ctx.strokeStyle = rpObj.color;
        ctx.lineWidth = 2 * (1 - pFrac);
        ctx.globalAlpha = 1 - pFrac;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Rising Biome Atmospheric Fireflies / Embers / Stardust
      if (atmosphereOn && !reducedMotion) {
        for (var mi = 0; mi < worldState.motes.length; mi++) {
          var mt = worldState.motes[mi];
          var mxP = mt.x * worldState.width + Math.sin(t * 1.4 + mt.phase) * 14;
          var myP = ((mt.y - t * mt.speedY) % 1);
          if (myP < 0) myP += 1;
          var mAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.5 + mt.phase));
          ctx.fillStyle = pal.mote;
          ctx.globalAlpha = mAlpha;
          ctx.beginPath();
          ctx.arc(mxP, myP * worldState.height, mt.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Secret Relic Pulse Hints when Relics Pill is clicked
      if (worldState.hintSecretsTimer > 0) {
        var pulseA = 0.4 + 0.4 * Math.sin(t * 8);
        var collectedMap = loadCollectedRelics();
        worldState.hitTargets.forEach(function(ht) {
          var rKey = null;
          if (ht.id === 'campfire') rKey = trackMeta.biomeName + '_campfire';
          else if (ht.id === 'ore1') rKey = trackMeta.biomeName + '_ore_1';
          else if (ht.id === 'ore2') rKey = trackMeta.biomeName + '_ore_2';
          else if (ht.id === 'boat') rKey = trackMeta.biomeName + '_boat';
          else if (ht.id === 'critter') rKey = trackMeta.biomeName + '_critter';
          if (rKey && !collectedMap[rKey]) {
            ctx.beginPath();
            ctx.arc(ht.x, ht.y, 24 + Math.sin(t * 6) * 4, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(56,189,248,' + pulseA + ')';
            ctx.lineWidth = 2.4;
            ctx.stroke();
          }
        });
      }

      // Locate Champion Sonar Beacon
      if (worldState.beaconPulseT > 0 && worldState.stationCoords[activeStationIdx]) {
        var ac = worldState.stationCoords[activeStationIdx];
        var at = terrain.tileMap[Math.round(ac.u) + ',' + Math.round(ac.v)] || { topZ: 2.8 };
        var ap = proj(ac.u, ac.v, at.topZ);
        var bFrac = 1 - (worldState.beaconPulseT / 1.4);
        ctx.beginPath();
        ctx.ellipse(ap.x, ap.y, 20 + bFrac * 70, (20 + bFrac * 70) * 0.52, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,230,0,' + (1 - bFrac) + ')';
        ctx.lineWidth = 3 * (1 - bFrac);
        ctx.stroke();
      }

      // Dynamic Burst Particles with Gravity
      for (var pi = worldState.particles.length - 1; pi >= 0; pi--) {
        var ptc = worldState.particles[pi];
        ptc.life += dt;
        if (ptc.life >= ptc.maxLife) {
          worldState.particles.splice(pi, 1);
          continue;
        }
        ptc.vy += 180 * dt;
        ptc.x += ptc.vx * dt;
        ptc.y += ptc.vy * dt;
        var pOp = 1 - (ptc.life / ptc.maxLife);
        ctx.fillStyle = ptc.color;
        ctx.globalAlpha = pOp;
        ctx.fillRect(ptc.x - ptc.size * 0.5, ptc.y - ptc.size * 0.5, ptc.size, ptc.size);
        ctx.globalAlpha = 1;
      }

      ctx.restore();

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    }

    // ── Pointer Hit-Testing & Rich Interactivity on Canvas ────────────────
    function findHitTarget(cx, cy) {
      for (var i = worldState.hitTargets.length - 1; i >= 0; i--) {
        var ht = worldState.hitTargets[i];
        var dx = (cx - ht.x) / ht.rx;
        var dy = (cy - ht.y) / ht.ry;
        if (dx * dx + dy * dy <= 1.0) return ht;
      }
      return null;
    }

    var defaultHintText = 'Tap the stone road to walk hero • Click props or cards to explore';

    function onCanvasPointerMove(e) {
      var rect = canvas.getBoundingClientRect();
      var cx = e.clientX - rect.left;
      var cy = e.clientY - rect.top;
      worldState.pointerX = cx;
      worldState.pointerY = cy;

      if (!reducedMotion) {
        worldState.mx = clamp(((cx / rect.width) - 0.5) * 2, -1, 1);
        worldState.my = clamp(((cy / rect.height) - 0.5) * 2, -1, 1);
      }

      var prevHoverIdx = worldState.hoveredStationIdx;
      var hit = findHitTarget(cx, cy);
      worldState.hoveredTarget = hit;
      worldState.hoveredStationIdx = (hit && hit.type === 'station') ? hit.idx : -1;
      worldState.hoveredRoadPt = hit ? null : nearestRoadAtScreen(cx, cy);
      if (worldState.hoveredStationIdx !== prevHoverIdx) syncOverlayPositions();

      canvas.style.cursor = (hit || worldState.hoveredRoadPt) ? 'pointer' : 'default';

      if (hoverHint) {
        if (hit && hit.hint) {
          hoverHint.textContent = hit.hint;
          hoverHint.classList.add('is-active-hint');
        } else if (worldState.hoveredRoadPt) {
          hoverHint.textContent = 'Click stone trail to walk Champion here';
          hoverHint.classList.add('is-active-hint');
        } else {
          hoverHint.textContent = defaultHintText;
          hoverHint.classList.remove('is-active-hint');
        }
      }
      if (reducedMotion) requestAnimationFrame(renderFrame);
    }

    function onCanvasPointerLeave() {
      worldState.mx = 0;
      worldState.my = 0;
      var hadSt = worldState.hoveredStationIdx >= 0;
      worldState.hoveredTarget = null;
      worldState.hoveredStationIdx = -1;
      worldState.hoveredRoadPt = null;
      if (hadSt) syncOverlayPositions();
      canvas.style.cursor = 'default';
      if (hoverHint) {
        hoverHint.textContent = defaultHintText;
        hoverHint.classList.remove('is-active-hint');
      }
      if (reducedMotion) requestAnimationFrame(renderFrame);
    }

    function onCanvasClick(e) {
      var rect = canvas.getBoundingClientRect();
      var cx = e.clientX - rect.left;
      var cy = e.clientY - rect.top;
      var hit = findHitTarget(cx, cy);

      if (hit) {
        if (hit.type === 'station' && stationData[hit.idx]) {
          var st = stationData[hit.idx];
          openChapterNodeModal(st.mod, st.isDone, st.isUnlocked);
          return;
        }
        if (hit.type === 'capstone') {
          capstonePinEl && capstonePinEl.click();
          return;
        }
        if (hit.type === 'hero') {
          worldState.heroHopVel = 145;
          emitCanvasParticles(hit.x, hit.y, ['#FFE600', '#A855F7', '#10B981'], 12, 42);
          if (window.GameFX && window.GameFX.playXpPop) window.GameFX.playXpPop();
          var name = (player && player.name) ? String(player.name).slice(0, 18) : 'Hero';
          var quips = ['Let\'s code, ' + name + '!', 'Ready for Quest ' + (activeStationIdx + 1) + '!', 'Full JVM speed ahead!'];
          showMapCallout(hit.x, hit.y - 48, quips[Math.floor(Math.random() * quips.length)]);
          return;
        }
        if (hit.type === 'critter') {
          worldState.critterExcitedT = 1.2;
          worldState.critterFound = true;
          emitCanvasParticles(hit.x, hit.y, ['#FACC15', '#E9D5FF', '#34D399'], 12, 36);
          if (window.GameFX && window.GameFX.playMeowChirp) window.GameFX.playMeowChirp();
          saveCollectedRelic(trackMeta.biomeName + '_critter');
          refreshRelicCounter();
          showMapCallout(hit.x, hit.y - 18, trackMeta.lore.critter);
          return;
        }
        if (hit.type === 'lantern') {
          worldState.bridgeLanternsLit = !worldState.bridgeLanternsLit;
          emitCanvasParticles(hit.x, hit.y - 4, ['#FACC15', '#FEF08A', '#FB923C'], 8, 28);
          if (window.GameFX && window.GameFX.playClick) window.GameFX.playClick();
          showMapCallout(hit.x, hit.y - 20, worldState.bridgeLanternsLit ? trackMeta.lore.lantern : 'Bridge lanterns dimmed.');
          return;
        }
        if (hit.type === 'tree') {
          var sp = worldState.treeSprings[hit.id];
          if (sp) sp.vel = (Math.random() > 0.5 ? 1 : -1) * 4.5;
          var pCol = hit.variant === 'blossom'
            ? (trackMeta.biomeName === 'nether' ? ['#5EEAD4', '#14B8A6', '#FEF08A'] : (trackMeta.biomeName === 'end' ? ['#FEF08A', '#E9D5FF', '#C084FC'] : ['#FBCFE8', '#F472B6', '#FFFFFF']))
            : (trackMeta.biomeName === 'nether' ? ['#DC2626', '#F97316', '#FDE047'] : (trackMeta.biomeName === 'end' ? ['#A855F7', '#E9D5FF'] : ['#52B756', '#8AE48F', '#FFE600']));
          emitCanvasParticles(hit.x, hit.y - 12, pCol, 11, 36);
          if (window.GameFX && window.GameFX.playClick) window.GameFX.playClick();
          showMapCallout(hit.x, hit.y - 20, trackMeta.lore.tree);
          return;
        }
        if (hit.type === 'bush') {
          var bCol = trackMeta.biomeName === 'nether' ? ['#F97316', '#FEF08A'] : (trackMeta.biomeName === 'end' ? ['#C084FC', '#FEF08A'] : ['#F43F5E', '#4ADE80', '#FDE047']);
          emitCanvasParticles(hit.x, hit.y - 4, bCol, 8, 26);
          if (window.GameFX && window.GameFX.playClick) window.GameFX.playClick();
          showMapCallout(hit.x, hit.y - 16, 'Fresh biome berries! Every small commit grows your codebase.');
          return;
        }
        if (hit.type === 'pillar') {
          worldState.sanctuaryLit = !worldState.sanctuaryLit;
          emitCanvasParticles(hit.x, hit.y - 10, ['#FACC15', '#38BDF8', '#E9D5FF'], 12, 38);
          if (window.GameFX && window.GameFX.playXpPop) window.GameFX.playXpPop();
          showMapCallout(hit.x, hit.y - 22, worldState.sanctuaryLit
            ? 'Capstone Sanctuary beacons lit! Finish all chapters to claim the Vault.'
            : 'Sanctuary beacons dimmed.');
          return;
        }
        if (hit.type === 'companion') {
          worldState.companionHopVel = 128;
          emitCanvasParticles(hit.x, hit.y - 6, ['#FB923C', '#FEF08A', '#F472B6'], 10, 32);
          if (window.GameFX && window.GameFX.playMeowChirp) window.GameFX.playMeowChirp();
          showMapCallout(hit.x, hit.y - 20, trackMeta.biomeName === 'nether'
            ? 'Warm lava strides ahead! Keep exploring!'
            : (trackMeta.biomeName === 'end' ? 'Floating at cloud scale — almost at the Vault!' : 'Grove Fox cheers you on toward the Capstone!'));
          return;
        }
        if (hit.type === 'campfire') {
          worldState.campfireLevel = (worldState.campfireLevel % 3) + 1;
          emitCanvasParticles(hit.x, hit.y - 8, ['#F97316', '#FFE600', '#FFFFFF'], 11, 38);
          if (window.GameFX && window.GameFX.playXpPop) window.GameFX.playXpPop();
          saveCollectedRelic(trackMeta.biomeName + '_campfire');
          refreshRelicCounter();
          showMapCallout(hit.x, hit.y - 18, trackMeta.lore.campfire);
          return;
        }
        if (hit.type === 'ore') {
          var hCount = worldState.oreHits[hit.id];
          if (hCount < 3) {
            worldState.oreHits[hit.id] = hCount + 1;
            emitCanvasParticles(hit.x, hit.y - 6, ['#38BDF8', '#FFE600', '#FFFFFF'], 10, 42);
            if (window.GameFX && window.GameFX.playBlockBreak) window.GameFX.playBlockBreak();
            if (worldState.oreHits[hit.id] >= 3) {
              var keySuffix = hit.id === 'ore1' ? '_ore_1' : '_ore_2';
              saveCollectedRelic(trackMeta.biomeName + keySuffix);
              refreshRelicCounter();
              showMapCallout(hit.x, hit.y - 18, trackMeta.lore[hit.id]);
            } else {
              showMapCallout(hit.x, hit.y - 18, 'Mining... ' + (3 - worldState.oreHits[hit.id]) + ' more!');
            }
          } else {
            showMapCallout(hit.x, hit.y - 18, 'Crystal Relic already mined!');
          }
          return;
        }
        if (hit.type === 'boat') {
          worldState.boatSurge = 1.0;
          emitCanvasParticles(hit.x, hit.y, ['#38BDF8', '#FFFFFF', '#FFE600'], 10, 32);
          if (window.GameFX && window.GameFX.playMeowChirp) window.GameFX.playMeowChirp();
          saveCollectedRelic(trackMeta.biomeName + '_boat');
          refreshRelicCounter();
          showMapCallout(hit.x, hit.y - 18, trackMeta.lore.boat);
          return;
        }
      }

      // Click on open stone trail / bridge -> walk champion smoothly to clicked paver!
      var roadClick = nearestRoadAtScreen(cx, cy);
      if (roadClick) {
        worldState.heroTargetDist = roadClick.dist;
        worldState.walkMarker = { u: roadClick.u, v: roadClick.v, z: roadClick.topZ, t: 0 };
        emitCanvasParticles(roadClick.px, roadClick.py, ['#10B981', '#FFE600'], 7, 26);
        if (window.GameFX && window.GameFX.playClick) window.GameFX.playClick();
        worldState.ripples.push({ x: roadClick.px, y: roadClick.py, life: 0, maxLife: 0.55, color: '#10B981' });
        if (reducedMotion) requestAnimationFrame(renderFrame);
        return;
      }

      // Click open terrain or water -> isometric water/ground sonar ripple + gentle boat rock
      var approxV = (cy - worldState.oy) / worldState.th;
      var inWaterZone = approxV >= 17.5 && approxV <= 24.5;
      if (inWaterZone) worldState.boatBobBoost = 1.0;
      worldState.ripples.push({
        x: cx,
        y: cy,
        life: 0,
        maxLife: 0.75,
        color: inWaterZone ? '#7DD3FC' : '#FFE600'
      });
      if (reducedMotion) requestAnimationFrame(renderFrame);
    }

    canvas.addEventListener('pointermove', onCanvasPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onCanvasPointerLeave);
    canvas.addEventListener('click', onCanvasClick);

    // ── Header HUD Control Wiring ─────────────────────────────────────────
    var locateBtn = board.querySelector('#btn-locate-champion');
    if (locateBtn) {
      locateBtn.onclick = function() {
        worldState.heroTargetDist = worldState.heroHomeDist;
        worldState.walkMarker = null;
        var ac = worldState.stationCoords[activeStationIdx];
        if (ac) {
          var at = (worldState.terrain && worldState.terrain.tileMap[Math.round(ac.u) + ',' + Math.round(ac.v)]) || { topZ: 2.8 };
          var ap = proj(ac.u, ac.v, at.topZ);
          var rect = viewport.getBoundingClientRect();
          window.scrollTo({ top: Math.max(0, window.scrollY + rect.top + ap.y - window.innerHeight * 0.45), behavior: 'smooth' });
        }
        worldState.beaconPulseT = 1.4;
        if (reducedMotion) requestAnimationFrame(renderFrame);
      };
    }

    var atmosBtn = board.querySelector('#btn-diorama-atmos');
    if (atmosBtn) {
      atmosBtn.onclick = function() {
        atmosphereOn = !atmosphereOn;
        setAtmospherePref(atmosphereOn);
        atmosBtn.classList.toggle('is-on', atmosphereOn);
        showMapCallout(worldState.width - 110, 42, atmosphereOn ? 'Biome ambient glow ON' : 'Biome ambient glow OFF');
      };
    }

    var relicsBtn = board.querySelector('#btn-diorama-relics');
    if (relicsBtn) {
      relicsBtn.onclick = function() {
        worldState.hintSecretsTimer = 3.0;
        var cnt = countBiomeRelics();
        if (cnt >= relicKeys.length) {
          showMapCallout(worldState.width - 130, 42, 'All ' + relicKeys.length + ' Realm Relics discovered!');
        } else {
          showMapCallout(worldState.width - 130, 42, 'Find: Fire, Boat, 2 Ores & Winged Critter (' + cnt + '/' + relicKeys.length + ')');
        }
      };
    }

    createPinOverlay();
    computeLayoutGeometry();

    if (reducedMotion) {
      renderFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    var ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(function() {
        computeLayoutGeometry();
        if (reducedMotion) renderFrame(performance.now());
      });
      ro.observe(viewport);
    }

    window.relayoutAdventurePaths = function() {
      computeLayoutGeometry();
    };

    _activeCleanup = function() {
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      canvas.removeEventListener('pointermove', onCanvasPointerMove);
      canvas.removeEventListener('pointerleave', onCanvasPointerLeave);
      canvas.removeEventListener('click', onCanvasClick);
    };
  }
  window.renderAdventureTrail = renderAdventureTrail;

  // ── 7. Apple-Crafted Chapter Inspection Sheet Modal ───────────────────────
  function openChapterNodeModal(mod, isModDone, isModUnlocked) {
    var existing = document.getElementById('trail-node-popover-modal');
    if (existing) existing.remove();

    var modal = document.createElement('div');
    modal.id = 'trail-node-popover-modal';
    modal.className = 'trail-modal-backdrop';

    var player = (typeof getPlayerState === 'function') ? getPlayerState() : { completedLessons: [], completedChallenges: [], completedCoding: [] };
    var completedLessons = player.completedLessons || [];
    var completedChallenges = player.completedChallenges || [];
    var completedCoding = player.completedCoding || [];
    var lessons = mod.lessons || [];

    var nextLesson = null;
    var doneCount = 0;
    for (var i = 0; i < lessons.length; i++) {
      if (completedLessons.indexOf(lessons[i].id) !== -1) doneCount++;
      else if (!nextLesson) nextLesson = lessons[i];
    }
    if (!nextLesson && lessons.length) nextLesson = lessons[0];

    var totalItems = lessons.length + (mod.challenge ? 1 : 0) + (mod.codingTask ? 1 : 0);
    var doneItems = doneCount
      + (mod.challenge && completedChallenges.indexOf(mod.challenge.id) !== -1 ? 1 : 0)
      + (mod.codingTask && completedCoding.indexOf(mod.id) !== -1 ? 1 : 0);
    var pct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

    var card = document.createElement('div');
    card.className = 'trail-modal-card chapter-diorama-modal';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');

    var lessonItemsHtml = '';
    lessons.forEach(function(l, idx) {
      var done = completedLessons.indexOf(l.id) !== -1;
      var lUnlocked = isModUnlocked && (idx === 0 || completedLessons.indexOf(lessons[idx - 1].id) !== -1 || done);
      lessonItemsHtml += (
        '<div class="modal-lesson-row ' + (done ? 'lesson-done' : (!lUnlocked ? 'lesson-locked' : '')) + '">'
        + '  <div class="modal-lesson-idx">' + (done ? SVGS.check : (idx + 1)) + '</div>'
        + '  <div class="modal-lesson-info">'
        + '    <div class="modal-lesson-title">' + esc(l.title) + '</div>'
        + '    <div class="modal-lesson-xp">Interactive Lesson • +' + (l.xp || 30) + ' XP</div>'
        + '  </div>'
        + '  <button type="button" class="btn-xs modal-lesson-launch-btn" data-launch-type="lesson" data-lid="' + esc(l.id) + '" ' + (!lUnlocked ? 'disabled' : '') + '>'
        + (!lUnlocked ? 'Locked' : (done ? 'Review' : 'Play'))
        + '  </button>'
        + '</div>'
      );
    });

    var extrasUnlocked = isModUnlocked && doneCount >= lessons.length;
    if (mod.challenge) {
      var qDone = completedChallenges.indexOf(mod.challenge.id) !== -1;
      lessonItemsHtml += (
        '<div class="modal-lesson-row modal-extra-quiz ' + (qDone ? 'lesson-done' : (!extrasUnlocked ? 'lesson-locked' : '')) + '">'
        + '  <div class="modal-lesson-idx">' + (qDone ? SVGS.check : 'Q') + '</div>'
        + '  <div class="modal-lesson-info">'
        + '    <div class="modal-lesson-title">Quiz Challenge: ' + esc(mod.title) + '</div>'
        + '    <div class="modal-lesson-xp">Evaluation • +' + (mod.challenge.xp || 50) + ' XP</div>'
        + '  </div>'
        + '  <button type="button" class="btn-xs modal-lesson-launch-btn btn-quiz-pill" data-launch-type="quiz" ' + (!extrasUnlocked ? 'disabled' : '') + '>'
        + (!extrasUnlocked ? 'Locked' : (qDone ? 'Retake' : 'Start Quiz'))
        + '  </button>'
        + '</div>'
      );
    }

    if (mod.codingTask) {
      var cDone = completedCoding.indexOf(mod.id) !== -1;
      lessonItemsHtml += (
        '<div class="modal-lesson-row modal-extra-code ' + (cDone ? 'lesson-done' : (!extrasUnlocked ? 'lesson-locked' : '')) + '">'
        + '  <div class="modal-lesson-idx">' + (cDone ? SVGS.check : '&lt;&gt;') + '</div>'
        + '  <div class="modal-lesson-info">'
        + '    <div class="modal-lesson-title">' + esc(mod.codingTask.title || 'Coding Lab') + '</div>'
        + '    <div class="modal-lesson-xp">Live Java Workbench • +' + (mod.codingTask.xp || 75) + ' XP</div>'
        + '  </div>'
        + '  <button type="button" class="btn-xs modal-lesson-launch-btn btn-code-pill" data-launch-type="code" ' + (!extrasUnlocked ? 'disabled' : '') + '>'
        + (!extrasUnlocked ? 'Locked' : (cDone ? 'Solved' : 'Solve'))
        + '  </button>'
        + '</div>'
      );
    }

    card.innerHTML = (
      '<div class="trail-modal-header">'
      + '  <div class="trail-modal-badges">'
      + '    <span class="trail-modal-pill">' + esc((mod.code || 'CHAPTER').toUpperCase()) + '</span>'
      + '    <span class="trail-modal-status ' + (isModDone ? 'status-done' : (isModUnlocked ? 'status-active' : 'status-locked')) + '">'
      + (isModDone ? 'Completed' : (isModUnlocked ? 'Unlocked' : 'Locked'))
      + '    </span>'
      + '  </div>'
      + '  <button type="button" class="trail-modal-close" id="btn-close-trail-modal" aria-label="Close">' + SVGS.close + '</button>'
      + '</div>'
      + '<h2 class="trail-modal-title">' + esc(mod.title) + '</h2>'
      + '<p class="trail-modal-desc">' + esc(mod.subtitle || mod.desc || ('Master ' + mod.title + ' with OpenJDK execution.')) + '</p>'
      + '<div class="trail-modal-progress-wrap">'
      + '  <div class="trail-modal-prog-row"><span>Chapter Completion</span><strong>' + doneItems + ' / ' + totalItems + ' (' + pct + '%)</strong></div>'
      + '  <div class="trail-modal-prog-track"><div class="trail-modal-prog-fill" style="width:' + pct + '%"></div></div>'
      + '</div>'
      + '<div class="trail-modal-meta">'
      + '  <div class="trail-meta-chip">' + SVGS.coin + ' <span>' + (lessons.length * 30) + '+ XP</span></div>'
      + '  <div class="trail-meta-chip">' + SVGS.star + ' <span>' + esc(mod.biome || 'Overworld') + '</span></div>'
      + '</div>'
      + '<div class="modal-lesson-list">' + lessonItemsHtml + '</div>'
      + '<div class="trail-modal-actions">'
      + (isModUnlocked
          ? ('<button type="button" class="btn-primary trail-btn-action" id="btn-modal-start-quest">'
             + (isModDone ? 'Review Chapter Lessons' : ('Continue: ' + esc(nextLesson ? nextLesson.title : mod.title)))
             + '</button>')
          : '<button type="button" class="btn-secondary trail-btn-action" disabled>Complete earlier chapters to unlock</button>'
        )
      + '</div>'
    );

    modal.appendChild(card);
    document.body.appendChild(modal);

    function closeModal() {
      document.removeEventListener('keydown', onEsc);
      modal.remove();
    }
    function onEsc(e) {
      if (e.key === 'Escape') closeModal();
    }
    document.addEventListener('keydown', onEsc);

    var closeBtn = card.querySelector('#btn-close-trail-modal');
    if (closeBtn) closeBtn.onclick = closeModal;
    modal.onclick = function(e) { if (e.target === modal) closeModal(); };

    var startBtn = card.querySelector('#btn-modal-start-quest');
    if (startBtn && nextLesson) {
      startBtn.onclick = function() {
        closeModal();
        if (typeof window.startLesson === 'function') window.startLesson(mod.id, nextLesson.id);
      };
    }

    card.querySelectorAll('.modal-lesson-launch-btn').forEach(function(b) {
      b.onclick = function() {
        if (b.disabled) return;
        var launchType = b.getAttribute('data-launch-type');
        var lid = b.getAttribute('data-lid');
        closeModal();
        if (launchType === 'lesson' && typeof window.startLesson === 'function') {
          window.startLesson(mod.id, lid);
        } else if (launchType === 'quiz' && typeof window.startChallenge === 'function') {
          window.startChallenge(mod.id);
        } else if (launchType === 'code' && typeof window.startCodingChallenge === 'function') {
          window.startCodingChallenge(mod.id);
        }
      };
    });
  }
})();
