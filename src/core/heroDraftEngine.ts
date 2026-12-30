import type { Hero, HeroPerkItem, RankInfo, RankTier } from '../types/game';
import type { Language } from '../utils/i18n';
import { OVERWATCH_HEROES } from '../games/overwatch/heroes';
import { OVERWATCH_HERO_KITS } from '../games/overwatch/heroKits';
import { getEnrichedHeroPerks } from '../games/overwatch/heroPerksMeta';
import { getRankInfo } from '../games/overwatch/ranks';
import {
  getSubroleForHero,
  getSubroleDisplayName,
  getSubrolePassiveName,
  getSubrolePassiveSummary,
} from '../games/overwatch/subroles';

export type DraftSlotId =
  | 'role-subrole'
  | 'health'
  | 'hitbox'
  | 'weapon'
  | 'ability1'
  | 'ability2'
  | 'ultimate';

export interface DraftSlotMeta {
  id: DraftSlotId;
  labelEs: string;
  labelEn: string;
  shortEs: string;
  shortEn: string;
  hintEs: string;
  hintEn: string;
  emoji: string;
}

export const DRAFT_SLOTS: DraftSlotMeta[] = [
  {
    id: 'role-subrole',
    labelEs: 'Rol y Subrol',
    labelEn: 'Role & Subrole',
    shortEs: 'Identidad',
    shortEn: 'Identity',
    hintEs: 'Define tu rol, subrol y pasiva oficial',
    hintEn: 'Defines your role, subrole & official passive',
    emoji: '🎭',
  },
  {
    id: 'health',
    labelEs: 'Salud / Cuerpo',
    labelEn: 'Health / Body',
    shortEs: 'Vida + Armadura',
    shortEn: 'HP + Armor',
    hintEs: 'Tu barra total de vida, armadura y escudo',
    hintEn: 'Your total HP, armor & shields pool',
    emoji: '❤️',
  },
  {
    id: 'hitbox',
    labelEs: 'Tamaño / Hitbox',
    labelEn: 'Body Size / Hitbox',
    shortEs: 'Hitbox',
    shortEn: 'Hitbox',
    hintEs: 'Qué tan difícil (o fácil) es acertarte disparos',
    hintEn: 'How hard (or easy) you are to hit',
    emoji: '📏',
  },
  {
    id: 'weapon',
    labelEs: 'Arma Principal',
    labelEn: 'Primary Weapon',
    shortEs: 'Arma',
    shortEn: 'Weapon',
    hintEs: 'Tu fuente principal de daño o presión',
    hintEn: 'Your main source of damage or pressure',
    emoji: '🔫',
  },
  {
    id: 'ability1',
    labelEs: 'Habilidad 1',
    labelEn: 'Ability 1',
    shortEs: 'Hab. 1',
    shortEn: 'Abil. 1',
    hintEs: 'Primera herramienta táctica o de movilidad',
    hintEn: 'First tactical or mobility tool',
    emoji: '⚡',
  },
  {
    id: 'ability2',
    labelEs: 'Habilidad 2',
    labelEn: 'Ability 2',
    shortEs: 'Hab. 2',
    shortEn: 'Abil. 2',
    hintEs: 'Segunda herramienta defensiva o de control',
    hintEn: 'Second defensive or control tool',
    emoji: '🛡️',
  },
  {
    id: 'ultimate',
    labelEs: 'Definitiva',
    labelEn: 'Ultimate',
    shortEs: 'Ultimate',
    shortEn: 'Ultimate',
    hintEs: 'Tu carta más fuerte para ganar teamfights',
    hintEn: 'Your game-changing teamfight ability',
    emoji: '💥',
  },
];

export type HitboxSize = 'tiny' | 'compact' | 'standard' | 'large' | 'colossal';

export interface HitboxInfo {
  size: HitboxSize;
  labelEs: string;
  labelEn: string;
  descEs: string;
  descEn: string;
  score: number; // 2 to 10 (smaller = harder to hit = higher score)
}

export interface DraftSlotTrait {
  slotId: DraftSlotId;
  hero: Hero;
  title: string;
  subtitle: string;
  icon?: string;
  numericValue?: number;
  accentColor?: string;
}

export interface DraftPerkOption {
  id: string;
  hero: Hero;
  sourceSlotId: 'weapon' | 'ability1' | 'ability2' | 'ultimate';
  sourceSlotLabelEs: string;
  sourceSlotLabelEn: string;
  sourceTraitName: string;
  perk: HeroPerkItem;
  isProPick: boolean;
}

export interface SynergyFactor {
  type: 'synergy' | 'anti-synergy' | 'bonus';
  points: number;
  title: string;
  description: string;
}

export interface DraftEvaluation {
  totalScore: number; // 0 to 100
  baseScore: number;
  synergyDelta: number;
  perkBonus: number;
  rank: RankInfo;
  archetypeTitle: string;
  archetypeSubtitle: string;
  slotScores: Record<DraftSlotId, number>;
  selectedPerk: DraftPerkOption;
  factors: SynergyFactor[];
  shareText: string;
}

// Seeded PRNG (Mulberry32) for consistent Daily Draft mode
function createSeededRandom(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getDateSeed(): number {
  const today = new Date();
  const str = `recall-hero-draft-v2-${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Generates a non-repeating sequence of heroes (length 12 to cover 7 slots + skip + buffer)
 */
export function generateDraftPool(mode: 'daily' | 'infinite'): Hero[] {
  const eligible = OVERWATCH_HEROES.filter(h => Boolean(OVERWATCH_HERO_KITS[h.id]));
  const copy = [...eligible];
  const rng = mode === 'daily' ? createSeededRandom(getDateSeed()) : Math.random;

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 12);
}

export function getRoleLabel(role: Hero['role'], lang: Language): string {
  if (role === 'tank') return lang === 'en' ? 'Tank' : 'Tanque';
  if (role === 'damage') return 'DPS';
  return lang === 'en' ? 'Support' : 'Apoyo';
}

// Accurate Overwatch 2 Hitbox classification
const TINY_HITBOX = new Set(['tracer', 'kiriko', 'juno', 'jetpack-cat', 'sombra', 'mercy', 'widowmaker', 'anran']);
const COMPACT_HITBOX = new Set([
  'ana', 'ashe', 'echo', 'freja', 'genji', 'illari', 'lucio', 'moira', 'pharah',
  'shion', 'sierra', 'sojourn', 'symmetra', 'vendetta', 'venture', 'wuyang', 'mizuki', 'doctrine',
]);
const LARGE_HITBOX = new Set([
  'bastion', 'torbjorn', 'reaper', 'mei', 'lifeweaver', 'junker-queen', 'zarya', 'doomfist', 'ramattra', 'dmon',
]);
const COLOSSAL_HITBOX = new Set([
  'reinhardt', 'roadhog', 'mauga', 'winston', 'dva', 'orisa', 'sigma', 'wrecking-ball', 'hazard', 'domina',
]);

export function getHitboxForHero(hero: Hero): HitboxInfo {
  if (TINY_HITBOX.has(hero.id)) {
    return {
      size: 'tiny',
      labelEs: 'Hitbox Diminuta',
      labelEn: 'Tiny Hitbox',
      descEs: 'Súper estrecha y escurridiza; dificilísima de golpear en duelos.',
      descEn: 'Ultra-slim and elusive; extremely hard to hit in duels.',
      score: 10,
    };
  }
  if (COMPACT_HITBOX.has(hero.id)) {
    return {
      size: 'compact',
      labelEs: 'Hitbox Compacta',
      labelEn: 'Compact Hitbox',
      descEs: 'Perfil ágil y delgado que esquiva fuego concentrado con facilidad.',
      descEn: 'Agile slim profile that evades spam fire effectively.',
      score: 8,
    };
  }
  if (COLOSSAL_HITBOX.has(hero.id) || hero.role === 'tank') {
    if (LARGE_HITBOX.has(hero.id)) {
      return {
        size: 'large',
        labelEs: 'Hitbox Grande',
        labelEn: 'Large Hitbox',
        descEs: 'Voluminosa y fácil de rastrear a media distancia.',
        descEn: 'Bulky frame that is easy to track at mid range.',
        score: 4,
      };
    }
    return {
      size: 'colossal',
      labelEs: 'Hitbox Colosal',
      labelEn: 'Colossal Hitbox',
      descEs: 'Tamaño de tanque pesado: imán absoluto de disparos y escopetas.',
      descEn: 'Heavy tank silhouette: absolute magnet for shots and pellets.',
      score: 2,
    };
  }
  if (LARGE_HITBOX.has(hero.id)) {
    return {
      size: 'large',
      labelEs: 'Hitbox Grande',
      labelEn: 'Large Hitbox',
      descEs: 'Más ancha que el promedio, vulnerable a daño de dispersión.',
      descEn: 'Wider than average, vulnerable to spread damage.',
      score: 4,
    };
  }
  return {
    size: 'standard',
    labelEs: 'Hitbox Estándar',
    labelEn: 'Standard Hitbox',
    descEs: 'Proporciones equilibradas de héroe humanoide estándar.',
    descEn: 'Balanced standard humanoid hero proportions.',
    score: 6,
  };
}

/**
 * Extracts the exact trait a hero provides for a given slot
 */
export function getSlotTraitForHero(
  hero: Hero,
  slotId: DraftSlotId,
  lang: Language = 'es'
): DraftSlotTrait {
  const kit = OVERWATCH_HERO_KITS[hero.id];
  const subrole = getSubroleForHero(hero.id);
  const accentColor = kit?.accentColor || subrole.accentColor;

  switch (slotId) {
    case 'role-subrole': {
      const roleStr = getRoleLabel(hero.role, lang);
      const subStr = getSubroleDisplayName(subrole, lang);
      return {
        slotId,
        hero,
        title: `${roleStr} · ${subStr}`,
        subtitle: `${getSubrolePassiveName(subrole, lang)}: ${getSubrolePassiveSummary(subrole, lang)}`,
        icon: hero.icon,
        accentColor: subrole.accentColor,
      };
    }

    case 'health': {
      const hp = kit?.hitpoints || { health: 250, armor: 0, shields: 0, total: 250 };
      const parts: string[] = [];
      if (hp.health > 0) parts.push(`${hp.health} HP`);
      if (hp.armor > 0) parts.push(`${hp.armor} ${lang === 'en' ? 'Armor' : 'Armadura'}`);
      if (hp.shields > 0) parts.push(`${hp.shields} ${lang === 'en' ? 'Shields' : 'Escudo'}`);
      return {
        slotId,
        hero,
        title: `${hp.total} HP`,
        subtitle: parts.join(' + '),
        icon: hero.icon,
        numericValue: hp.total,
        accentColor,
      };
    }

    case 'hitbox': {
      const hb = getHitboxForHero(hero);
      return {
        slotId,
        hero,
        title: lang === 'en' ? hb.labelEn : hb.labelEs,
        subtitle: lang === 'en' ? hb.descEn : hb.descEs,
        icon: hero.icon,
        numericValue: hb.score,
        accentColor,
      };
    }

    case 'weapon': {
      const weapon = kit?.weapons?.[0];
      return {
        slotId,
        hero,
        title: weapon?.name || (lang === 'en' ? 'Primary Weapon' : 'Arma Principal'),
        subtitle: weapon?.description || hero.description,
        icon: weapon?.icon || hero.icon,
        accentColor,
      };
    }

    case 'ability1': {
      const ab = kit?.abilities?.[0] || kit?.passives?.[0];
      return {
        slotId,
        hero,
        title: ab?.name || (lang === 'en' ? 'Tactical Ability' : 'Habilidad Táctica'),
        subtitle: ab?.description || hero.description,
        icon: ab?.icon || hero.icon,
        accentColor,
      };
    }

    case 'ability2': {
      const ab = kit?.abilities?.[1] || kit?.abilities?.[0] || kit?.passives?.[0];
      return {
        slotId,
        hero,
        title: ab?.name || (lang === 'en' ? 'Secondary Ability' : 'Habilidad Secundaria'),
        subtitle: ab?.description || hero.description,
        icon: ab?.icon || hero.icon,
        accentColor,
      };
    }

    case 'ultimate': {
      const ult = kit?.ultimate?.[0];
      return {
        slotId,
        hero,
        title: ult?.name || 'Ultimate',
        subtitle: ult?.description || hero.description,
        icon: ult?.icon || hero.icon,
        accentColor,
      };
    }
  }
}

/**
 * Generates contextual Major Perk choices ONLY from the heroes whose
 * Weapon, Ability 1, Ability 2, or Ultimate the player actually drafted!
 * Prefers perks whose description explicitly matches the drafted ability/weapon/ult.
 */
export function getEligibleMajorPerksForDraft(
  picks: Record<DraftSlotId, Hero>,
  lang: Language = 'es'
): DraftPerkOption[] {
  const sources: Array<{
    slotId: 'weapon' | 'ability1' | 'ability2' | 'ultimate';
    labelEs: string;
    labelEn: string;
  }> = [
    { slotId: 'weapon', labelEs: 'Arma Principal', labelEn: 'Primary Weapon' },
    { slotId: 'ability1', labelEs: 'Habilidad 1', labelEn: 'Ability 1' },
    { slotId: 'ability2', labelEs: 'Habilidad 2', labelEn: 'Ability 2' },
    { slotId: 'ultimate', labelEs: 'Definitiva', labelEn: 'Ultimate' },
  ];

  const options: DraftPerkOption[] = [];

  for (const src of sources) {
    const hero = picks[src.slotId];
    const kit = OVERWATCH_HERO_KITS[hero.id];
    if (!kit) continue;

    const enriched = getEnrichedHeroPerks(hero.id, kit.perks);
    const majorPool = enriched.major.length > 0 ? enriched.major : enriched.minor;
    if (majorPool.length === 0) continue;

    const trait = getSlotTraitForHero(hero, src.slotId, lang);
    const traitKeyword = trait.title.toLowerCase().split(' ')[0];

    // Prefer a Major Perk that explicitly references the drafted ability/weapon/ult, otherwise prefer proPick, else first major perk
    const matchedPerk =
      majorPool.find(p => traitKeyword.length >= 4 && p.description.toLowerCase().includes(traitKeyword)) ||
      majorPool.find(p => p.proPick) ||
      majorPool[0];

    options.push({
      id: `${src.slotId}-${hero.id}-${matchedPerk.name}`,
      hero,
      sourceSlotId: src.slotId,
      sourceSlotLabelEs: src.labelEs,
      sourceSlotLabelEn: src.labelEn,
      sourceTraitName: trait.title,
      perk: matchedPerk,
      isProPick: Boolean(matchedPerk.proPick),
    });
  }

  return options;
}

// Curated tactical sets for smarter synergy evaluation
const PURE_HEAL_UTILITY_SUPPORTS = new Set(['mercy', 'lifeweaver', 'moira', 'lucio', 'zenyatta', 'brigitte', 'wuyang']);
const ELITE_SUPPORT_KITS = new Set(['kiriko', 'ana', 'juno', 'baptiste', 'lucio', 'illari']);
const HIGH_MOBILITY_HEROES = new Set([
  'tracer', 'genji', 'winston', 'dva', 'doomfist', 'wrecking-ball', 'hazard',
  'hudson', 'sombra', 'kiriko', 'lucio', 'juno', 'pharah', 'echo', 'freja',
  'sojourn', 'venture', 'vendetta', 'shion', 'anran', 'jetpack-cat',
]);
const ELITE_ULTIMATE_HEROES = new Set([
  'kiriko', 'ana', 'zarya', 'juno', 'mauga', 'genji', 'sojourn', 'lucio',
  'sigma', 'ramattra', 'reinhardt', 'zenyatta', 'hudson', 'dva', 'baptiste', 'sombra',
]);
const MELEE_OR_NO_RELOAD_WEAPONS = new Set(['reinhardt', 'brigitte', 'hanzo', 'dva', 'moira', 'sigma', 'ramattra']);

function tierToBasePoints(tier?: Hero['tier']): number {
  switch (tier) {
    case 'S': return 10;
    case 'A': return 8.8;
    case 'B': return 7.4;
    case 'C': return 6.0;
    case 'D': return 5.0;
    default: return 7.5;
  }
}

function scoreToRankTier(score: number): RankTier {
  if (score >= 95) return 'top500';
  if (score >= 90) return 'champion';
  if (score >= 83) return 'grandmaster';
  if (score >= 76) return 'master';
  if (score >= 68) return 'diamond';
  if (score >= 58) return 'platinum';
  if (score >= 48) return 'gold';
  if (score >= 36) return 'silver';
  return 'bronze';
}

/**
 * Evaluates a completed 7-slot Hero Draft + chosen Level-3 Major Perk
 */
export function evaluateHeroDraft(
  picks: Record<DraftSlotId, Hero>,
  selectedPerk: DraftPerkOption,
  lang: Language = 'es'
): DraftEvaluation {
  const isEn = lang === 'en';
  const roleHero = picks['role-subrole'];
  const healthHero = picks.health;
  const hitboxHero = picks.hitbox;
  const weaponHero = picks.weapon;
  const ab1Hero = picks.ability1;
  const ab2Hero = picks.ability2;
  const ultHero = picks.ultimate;

  const chosenRole = roleHero.role;
  const chosenSubrole = getSubroleForHero(roleHero.id);
  const hpData = OVERWATCH_HERO_KITS[healthHero.id]?.hitpoints || { health: 250, armor: 0, shields: 0, total: 250 };
  const totalHp = hpData.total;
  const effectiveHp = hpData.health + hpData.armor * 1.2 + hpData.shields * 1.05;
  const hitboxInfo = getHitboxForHero(hitboxHero);

  // 1. Base Slot Scores (each ~2-10 pts, total ~70 pts max)
  const roleSubroleScore = Math.min(10, Math.round(tierToBasePoints(roleHero.tier)));
  const healthScore = Math.max(2, Math.min(10, Math.round(((effectiveHp - 140) / 540) * 8 + 2)));
  const hitboxScore = hitboxInfo.score;
  const weaponScore = Math.min(
    10,
    Math.round(tierToBasePoints(weaponHero.tier) + (weaponHero.role === 'damage' ? 0.8 : 0))
  );
  const ab1Score = Math.min(
    10,
    Math.round(tierToBasePoints(ab1Hero.tier) + (HIGH_MOBILITY_HEROES.has(ab1Hero.id) ? 0.6 : 0))
  );
  const ab2Score = Math.min(
    10,
    Math.round(tierToBasePoints(ab2Hero.tier) + (ELITE_SUPPORT_KITS.has(ab2Hero.id) || ab2Hero.role === 'tank' ? 0.6 : 0))
  );
  const ultScore = Math.min(
    10,
    Math.round(tierToBasePoints(ultHero.tier) + (ELITE_ULTIMATE_HEROES.has(ultHero.id) ? 1.2 : 0))
  );

  const slotScores: Record<DraftSlotId, number> = {
    'role-subrole': roleSubroleScore,
    health: healthScore,
    hitbox: hitboxScore,
    weapon: weaponScore,
    ability1: ab1Score,
    ability2: ab2Score,
    ultimate: ultScore,
  };

  const baseScore = Object.values(slotScores).reduce((sum, v) => sum + v, 0);

  // Perk Bonus (2 to 6 pts depending on Pro Pick + kit synergy)
  const perkBonus = selectedPerk.isProPick ? 5 : 3;

  // 2. Synergies & Anti-Synergies (Role + Subrole + Hitbox + Perk driven!)
  const factors: SynergyFactor[] = [];

  // A. Hitbox vs Health Pool (HILARIOUS & BROKEN COMBOS!)
  if ((hitboxInfo.size === 'tiny' || hitboxInfo.size === 'compact') && totalHp >= 475) {
    factors.push({
      type: 'synergy',
      points: 11,
      title: isEn ? 'Illegal Ant-Man Tank' : 'Tanque Hormiga Ilegal',
      description: isEn
        ? `${totalHp} HP from ${healthHero.name} packed inside ${hitboxHero.name}'s ${hitboxInfo.labelEn.toLowerCase()}! Literally impossible to kill.`
        : `¡${totalHp} HP de ${healthHero.name} metidos en la ${hitboxInfo.labelEs.toLowerCase()} de ${hitboxHero.name}! Imposible de bajar.`,
    });
  } else if (hitboxInfo.size === 'colossal' && totalHp <= 250) {
    factors.push({
      type: 'anti-synergy',
      points: -11,
      title: isEn ? 'Giant Piñata' : 'Piñata Colosal',
      description: isEn
        ? `You have ${hitboxHero.name}'s colossal hitbox with only ${totalHp} HP from ${healthHero.name}. You get deleted in 0.5 seconds!`
        : `Tienes la hitbox colosal de ${hitboxHero.name} pero solo ${totalHp} HP de ${healthHero.name}. ¡Te borran en medio segundo!`,
    });
  } else if (hitboxInfo.size === 'tiny' && (HIGH_MOBILITY_HEROES.has(ab1Hero.id) || HIGH_MOBILITY_HEROES.has(ab2Hero.id))) {
    factors.push({
      type: 'synergy',
      points: 7,
      title: isEn ? 'Untouchable Mosquito' : 'Mosquito Intocable',
      description: isEn
        ? `${hitboxHero.name}'s tiny hitbox paired with dive mobility will tilt the entire enemy lobby.`
        : `La hitbox diminuta de ${hitboxHero.name} combinada con movilidad extrema va a desesperar al equipo rival.`,
    });
  }

  // B. Role vs Health Pool
  if (chosenRole === 'tank' && totalHp <= 250) {
    factors.push({
      type: 'anti-synergy',
      points: -11,
      title: isEn ? 'Paper Tank' : 'Tanque de Papel',
      description: isEn
        ? `You drafted a Tank identity (${getSubroleDisplayName(chosenSubrole, 'en')}) with only ${totalHp} HP from ${healthHero.name}.`
        : `Elegiste identidad de Tanque (${chosenSubrole.name}) pero con solo ${totalHp} HP de ${healthHero.name}.`,
    });
  } else if (chosenRole === 'tank' && totalHp >= 525) {
    factors.push({
      type: 'synergy',
      points: 7,
      title: isEn ? 'Unbreakable Juggernaut' : 'Coloso Imparable',
      description: isEn
        ? `Your Tank identity paired with ${healthHero.name}'s ${totalHp} HP creates a true frontline raid boss.`
        : `Tu rol de Tanque combinado con los ${totalHp} HP de ${healthHero.name} crea un auténtico jefe final en el punto.`,
    });
  }

  // C. Major Perk Synergy / Anti-synergy with Role
  if (chosenRole === 'damage' && PURE_HEAL_UTILITY_SUPPORTS.has(selectedPerk.hero.id)) {
    factors.push({
      type: 'anti-synergy',
      points: -6,
      title: isEn ? 'Band-Aid DPS Perk' : 'Perk de Curación en un DPS',
      description: isEn
        ? `Upgrading ${selectedPerk.hero.name}'s support piece on a DPS feels weird—your team wants eliminations, not bandages.`
        : `Mejorar la pieza de apoyo de ${selectedPerk.hero.name} siendo DPS no pega mucho: tu equipo pide bajas, no venditas.`,
    });
  } else if (selectedPerk.isProPick) {
    factors.push({
      type: 'bonus',
      points: 5,
      title: isEn ? `OWCS Pro Perk: ${selectedPerk.perk.name}` : `Perk Pro OWCS: ${selectedPerk.perk.name}`,
      description: isEn
        ? `Smart Level-3 upgrade directly boosting your ${selectedPerk.sourceTraitName} (${selectedPerk.hero.name}).`
        : `Mejora clave de Nivel 3 que potencia directamente tu ${selectedPerk.sourceTraitName} (${selectedPerk.hero.name}).`,
    });
  }

  // D. DPS with pure healing Ultimate
  if (chosenRole === 'damage' && PURE_HEAL_UTILITY_SUPPORTS.has(ultHero.id)) {
    factors.push({
      type: 'anti-synergy',
      points: -6,
      title: isEn ? 'Pacifist DPS Ultimate' : 'Definitiva Pacifista en DPS',
      description: isEn
        ? `${ultHero.name}'s support ultimate on a Damage hero leaves you lacking real kill-securing burst.`
        : `La definitiva de apoyo de ${ultHero.name} en un DPS te deja sin remate explosivo para cerrar peleas.`,
    });
  }

  // E. Support without healing/utility vs True Support Kit
  const supportPieces = [weaponHero, ab1Hero, ab2Hero, ultHero].filter(h => h.role === 'support').length;
  if (chosenRole === 'support' && supportPieces === 0) {
    factors.push({
      type: 'anti-synergy',
      points: -9,
      title: isEn ? 'Clandestine "DPS Support"' : 'El Clásico "Soporte DPS"',
      description: isEn
        ? `You picked Support (${getSubroleDisplayName(chosenSubrole, 'en')}) with zero support weapons, abilities, or ultimates. Your Tank is spamming "I need healing!"`
        : `Elegiste Apoyo (${chosenSubrole.name}) sin ningún arma, habilidad ni definitiva de soporte. Tu tanque ya está spameando "¡Necesito sanación!"`,
    });
  } else if (chosenRole === 'support' && supportPieces >= 2) {
    factors.push({
      type: 'synergy',
      points: 8,
      title: isEn ? 'OWCS-Grade Support Kit' : 'Kit de Soporte Nivel OWCS',
      description: isEn
        ? `Your Support subrole (${getSubroleDisplayName(chosenSubrole, 'en')}) pairs seamlessly with ${supportPieces} genuine support tools.`
        : `Tu subrol de Apoyo (${chosenSubrole.name}) encaja de maravilla con ${supportPieces} herramientas reales de soporte.`,
    });
  }

  // F. Subrole-specific synergies
  if (chosenSubrole.id === 'tirador') {
    if (weaponHero.range === 'Largo' || weaponHero.range === 'Medio') {
      factors.push({
        type: 'synergy',
        points: 8,
        title: isEn ? 'Deadly Sharpshooter' : 'Tirador Letal',
        description: isEn
          ? `${weaponHero.name}'s precision weapon triggers your Sharpshooter passive constantly to reset escapes.`
          : `El arma de precisión de ${weaponHero.name} activa sin parar tu pasiva de Tirador para reducir enfriamientos de escape.`,
      });
    } else if (MELEE_OR_NO_RELOAD_WEAPONS.has(weaponHero.id) || weaponHero.range === 'Melee') {
      factors.push({
        type: 'anti-synergy',
        points: -8,
        title: isEn ? 'Sharpshooter Without Crits?' : '¿Tirador sin Disparos Críticos?',
        description: isEn
          ? `Your Sharpshooter passive rewards headshots, which is wasted with ${weaponHero.name}'s weapon.`
          : `Tu pasiva de Tirador premia disparos críticos a la cabeza, algo desperdiciado con el arma de ${weaponHero.name}.`,
      });
    }
  }

  if (chosenSubrole.id === 'especialista' && MELEE_OR_NO_RELOAD_WEAPONS.has(weaponHero.id)) {
    factors.push({
      type: 'anti-synergy',
      points: -7,
      title: isEn ? 'Fast Reload on No-Reload Weapon' : 'Recarga Rápida sin Cargador',
      description: isEn
        ? `Specialist boosts reload speed by +50%, but ${weaponHero.name}'s weapon doesn't even reload!`
        : `La pasiva Especialista acelera +50% la recarga, ¡pero el arma de ${weaponHero.name} ni siquiera recarga!`,
    });
  }

  // G. Weapon vs Health combinations
  if (weaponHero.range === 'Largo' && totalHp >= 450) {
    factors.push({
      type: 'synergy',
      points: 7,
      title: isEn ? 'Armored Sniper' : 'Francotirador Blindado',
      description: isEn
        ? `Long-range lethal pressure from ${weaponHero.name} backed by ${totalHp} HP—completely impossible to duel!`
        : `Presión letal a larga distancia con ${weaponHero.name} respaldada por ${totalHp} HP: imposible ganarte un duelo.`,
    });
  } else if (weaponHero.range === 'Melee' && totalHp <= 225) {
    factors.push({
      type: 'anti-synergy',
      points: -9,
      title: isEn ? 'Suicidal Glass Melee' : 'Cañón de Cristal Suicida',
      description: isEn
        ? `Running into melee range with ${weaponHero.name}'s weapon while having only ${totalHp} HP is a one-way ticket to spawn.`
        : `Entrar cuerpo a cuerpo con el arma de ${weaponHero.name} teniendo solo ${totalHp} HP es boleto directo al respawn.`,
    });
  }

  // H. Style Coherence Bonus
  const styleCounts: Record<string, number> = { dive: 0, brawl: 0, poke: 0 };
  Object.values(picks).forEach(h => {
    styleCounts[h.style] = (styleCounts[h.style] || 0) + 1;
  });
  const dominantStyleEntry = Object.entries(styleCounts).sort((a, b) => b[1] - a[1])[0];
  if (dominantStyleEntry && dominantStyleEntry[1] >= 4) {
    const styleName = dominantStyleEntry[0].toUpperCase();
    factors.push({
      type: 'bonus',
      points: 6,
      title: isEn ? `Pure ${styleName} Identity` : `Coherencia Total ${styleName}`,
      description: isEn
        ? `${dominantStyleEntry[1]} out of 7 pieces share a ${styleName} playstyle—your entire kit flows together!`
        : `${dominantStyleEntry[1]} de tus 7 piezas comparten estilo ${styleName}: todo tu kit fluye a la perfección.`,
    });
  }

  const synergyDelta = factors.reduce((sum, f) => sum + f.points, 0);
  const totalScore = Math.max(15, Math.min(100, Math.round(baseScore + perkBonus + synergyDelta + 4)));
  const rank = getRankInfo(scoreToRankTier(totalScore));

  // 3. Archetype Title & Subtitle
  let archetypeTitle = isEn ? 'Tactical Hybrid' : 'Híbrido Táctico';
  let archetypeSubtitle = isEn
    ? 'A balanced custom hero ready for competitive ladder.'
    : 'Un héroe equilibrado listo para escalar en competitivo.';

  if (totalScore >= 92) {
    archetypeTitle = isEn ? 'Broken Patch-Note Legend' : 'Leyenda Rota de Parche';
    archetypeSubtitle = isEn
      ? 'Blizzard would hotfix-nerf this creation within 24 hours.'
      : 'Blizzard tendría que lanzar un hotfix en 24 horas para nerfear esta creación.';
  } else if (hitboxInfo.size === 'colossal' && totalHp <= 250) {
    archetypeTitle = isEn ? 'The Colossal Piñata' : 'La Piñata Colosal';
    archetypeSubtitle = isEn
      ? 'Impossible to miss, melts on sight. Free ultimate charge for the enemy team!'
      : 'Imposible fallarte un tiro y te derrites al instante. ¡Carga de ulti gratis para el rival!';
  } else if ((hitboxInfo.size === 'tiny' || hitboxInfo.size === 'compact') && totalHp >= 475) {
    archetypeTitle = isEn ? 'The Ant-Man Tank' : 'El Tanque Hormiga';
    archetypeSubtitle = isEn
      ? 'Tiny hitbox + massive tank health pool. Certified nightmare fuel.'
      : 'Hitbox diminuta + barra de vida de tanque. Pesadilla certificada.';
  } else if (chosenRole === 'tank' && totalHp <= 250) {
    archetypeTitle = isEn ? 'The Origami Tank' : 'El Tanque de Origami';
    archetypeSubtitle = isEn
      ? 'Huge heart, tiny health bar. Needs two pocket healers to survive.'
      : 'Corazón de tanque, barra de vida diminuta. Necesita dos soportes pegados.';
  } else if (chosenRole === 'support' && supportPieces === 0) {
    archetypeTitle = isEn ? 'Undercover DPS Support' : 'Soporte DPS Clandestino';
    archetypeSubtitle = isEn
      ? 'Top eliminations in the lobby, zero healing done.'
      : 'Top eliminaciones de la partida, cero de sanación.';
  } else if (totalScore >= 80) {
    archetypeTitle = isEn ? 'OWCS Meta Monster' : 'Monstruo Meta de OWCS';
    archetypeSubtitle = isEn
      ? 'Incredible synergy and high-ceiling tools in every slot.'
      : 'Sinergia brutal y herramientas de altísimo impacto en cada casilla.';
  } else if (totalScore >= 65) {
    archetypeTitle = isEn ? 'Ladder Climber' : 'Especialista de Ranked';
    archetypeSubtitle = isEn
      ? 'A very playable hero with clear strengths and smart combos.'
      : 'Un héroe muy jugable con fortalezas claras y combos sólidos.';
  } else if (totalScore < 50) {
    archetypeTitle = isEn ? 'Moira’s Failed Experiment' : 'Experimento Fallido de Moira';
    archetypeSubtitle = isEn
      ? 'Chaotic, hilarious, and probably reported by your teammates.'
      : 'Caótico, divertido y probablemente reportado por tu propio equipo.';
  }

  // 4. Shareable Emoji Text
  const todayStr = new Date().toISOString().slice(0, 10);
  const rankName = isEn ? rank.englishName : rank.name;
  const lines = [
    `🎰 RecallGG — ${isEn ? 'Build Your Hero' : 'Arma tu Héroe'} (${todayStr})`,
    `🏆 ${totalScore}/100 · ${rankName.toUpperCase()} — "${archetypeTitle}"`,
    ...DRAFT_SLOTS.map(slot => {
      const h = picks[slot.id];
      const trait = getSlotTraitForHero(h, slot.id, lang);
      return `${slot.emoji} ${isEn ? slot.shortEn : slot.shortEs}: ${trait.title} (${h.name})`;
    }),
    `🌟 ${isEn ? 'Major Perk' : 'Perk Mayor'}: ${selectedPerk.perk.name} (${selectedPerk.hero.name})`,
  ];

  return {
    totalScore,
    baseScore,
    synergyDelta,
    perkBonus,
    rank,
    archetypeTitle,
    archetypeSubtitle,
    slotScores,
    selectedPerk,
    factors,
    shareText: lines.join('\n'),
  };
}
