import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Dices,
  RotateCcw,
  SkipForward,
  Share2,
  Check,
  Calendar,
  Infinity as InfinityIcon,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Lock,
  Trophy,
  Star,
} from 'lucide-react';
import type { Hero } from '../../types/game';
import type { Language } from '../../utils/i18n';
import { OVERWATCH_HEROES } from '../../games/overwatch/heroes';
import { OVERWATCH_HERO_KITS } from '../../games/overwatch/heroKits';
import { getRankDisplayName } from '../../games/overwatch/ranks';
import { getSubroleForHero, getSubroleDisplayName } from '../../games/overwatch/subroles';
import {
  DRAFT_SLOTS,
  type DraftSlotId,
  type DraftPerkOption,
  generateDraftPool,
  getSlotTraitForHero,
  getHitboxForHero,
  getEligibleMajorPerksForDraft,
  evaluateHeroDraft,
  getRoleLabel,
} from '../../core/heroDraftEngine';

interface HeroDraftGameProps {
  language?: Language;
  theme?: 'dark' | 'light';
}

export const HeroDraftGame: React.FC<HeroDraftGameProps> = ({
  language = 'es',
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';
  const isEn = language === 'en';

  const [mode, setMode] = useState<'daily' | 'infinite'>('daily');
  const [pool, setPool] = useState<Hero[]>(() => generateDraftPool('daily'));
  const [poolIndex, setPoolIndex] = useState<number>(0);
  const [picks, setPicks] = useState<Partial<Record<DraftSlotId, Hero>>>({});
  const [selectedPerk, setSelectedPerk] = useState<DraftPerkOption | null>(null);
  const [skipUsed, setSkipUsed] = useState<boolean>(false);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [spinDisplayHero, setSpinDisplayHero] = useState<Hero | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const spinTimerRef = useRef<number | null>(null);

  const filledCount = Object.keys(picks).length;
  const allSlotsFilled = filledCount === DRAFT_SLOTS.length;
  const isPerkPhase = allSlotsFilled && !selectedPerk;
  const isCompleted = allSlotsFilled && Boolean(selectedPerk);

  const currentHero = pool[poolIndex] || OVERWATCH_HEROES[0];
  const displayedHero = isSpinning && spinDisplayHero ? spinDisplayHero : currentHero;

  // Trigger short snappy roulette animation
  const triggerSpinAnimation = useCallback((targetHero: Hero) => {
    if (spinTimerRef.current) {
      window.clearInterval(spinTimerRef.current);
      spinTimerRef.current = null;
    }

    setIsSpinning(true);
    let ticks = 0;
    const totalTicks = 8;

    spinTimerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks >= totalTicks) {
        if (spinTimerRef.current) {
          window.clearInterval(spinTimerRef.current);
          spinTimerRef.current = null;
        }
        setSpinDisplayHero(targetHero);
        setIsSpinning(false);
      } else {
        const randHero = OVERWATCH_HEROES[Math.floor(Math.random() * OVERWATCH_HEROES.length)];
        setSpinDisplayHero(randHero);
      }
    }, 65);
  }, []);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) window.clearInterval(spinTimerRef.current);
    };
  }, []);

  const startNewGame = useCallback(
    (nextMode: 'daily' | 'infinite') => {
      const nextPool = generateDraftPool(nextMode);
      setMode(nextMode);
      setPool(nextPool);
      setPoolIndex(0);
      setPicks({});
      setSelectedPerk(null);
      setSkipUsed(false);
      setCopied(false);
      if (nextPool[0]) {
        triggerSpinAnimation(nextPool[0]);
      }
    },
    [triggerSpinAnimation]
  );

  const handleAssignSlot = (slotId: DraftSlotId) => {
    if (isSpinning || allSlotsFilled || picks[slotId]) return;

    const nextPicks: Partial<Record<DraftSlotId, Hero>> = {
      ...picks,
      [slotId]: currentHero,
    };
    setPicks(nextPicks);

    const nextFilled = Object.keys(nextPicks).length;
    if (nextFilled < DRAFT_SLOTS.length) {
      const nextIdx = poolIndex + 1;
      setPoolIndex(nextIdx);
      if (pool[nextIdx]) {
        triggerSpinAnimation(pool[nextIdx]);
      }
    }
  };

  const handleSkipHero = () => {
    if (skipUsed || isSpinning || allSlotsFilled) return;
    const nextIdx = poolIndex + 1;
    if (!pool[nextIdx]) return;
    setSkipUsed(true);
    setPoolIndex(nextIdx);
    triggerSpinAnimation(pool[nextIdx]);
  };

  const eligiblePerks = useMemo(() => {
    if (!allSlotsFilled) return [];
    return getEligibleMajorPerksForDraft(picks as Record<DraftSlotId, Hero>, language);
  }, [allSlotsFilled, picks, language]);

  const handleSelectMajorPerk = (perkOpt: DraftPerkOption) => {
    if (!allSlotsFilled) return;
    setSelectedPerk(perkOpt);
    const result = evaluateHeroDraft(picks as Record<DraftSlotId, Hero>, perkOpt, language);
    if (result.totalScore >= 75) {
      confetti({ particleCount: 120, spread: 85, origin: { y: 0.55 } });
    }
  };

  const evaluation = useMemo(() => {
    if (!isCompleted || !selectedPerk) return null;
    return evaluateHeroDraft(picks as Record<DraftSlotId, Hero>, selectedPerk, language);
  }, [isCompleted, picks, selectedPerk, language]);

  const handleCopyShare = async () => {
    if (!evaluation) return;
    try {
      await navigator.clipboard.writeText(evaluation.shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const displayedKit = OVERWATCH_HERO_KITS[displayedHero.id];
  const displayedSubrole = getSubroleForHero(displayedHero.id);
  const displayedHitbox = getHitboxForHero(displayedHero);
  const heroAccent = displayedKit?.accentColor || '#f97316';

  const totalSteps = DRAFT_SLOTS.length + 1; // 7 roulette slots + 1 Major Perk choice
  const completedSteps = filledCount + (selectedPerk ? 1 : 0);

  return (
    <div className="space-y-5">
      {/* HEADER BAR */}
      <div
        className={`border rounded-3xl p-4 sm:p-6 shadow-xl transition ${
          isDark ? 'bg-slate-900/85 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-fuchsia-500/15 border border-fuchsia-500/35 text-fuchsia-400 text-[11px] font-black uppercase tracking-wider mb-1.5">
              <Dices className="w-3.5 h-3.5" />
              <span>{isEn ? '7-SLOT ROULETTE + LEVEL 3 PERK' : 'RULETA DE 7 CASILLAS + PERK NIVEL 3'}</span>
            </div>
            <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {isEn ? 'Build Your Hero (OW2 Draft)' : 'Arma tu Héroe (Ruleta OW2)'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              {isEn
                ? 'Draft 7 hero traits (including Role/Subrole & Hitbox), then pick a real Major Perk from the kit you built!'
                : 'Arma 7 atributos (incluyendo Rol/Subrol y Hitbox) y al final elige una Perk Mayor real de las habilidades que sí seleccionaste.'}
            </p>
          </div>

          {/* Mode Toggle + Restart */}
          <div className="flex items-center gap-2 flex-wrap">
            <div
              className={`p-1 rounded-xl border flex items-center gap-1 text-xs font-bold ${
                isDark ? 'bg-slate-800/90 border-slate-700' : 'bg-slate-100 border-slate-300'
              }`}
            >
              <button
                type="button"
                onClick={() => startNewGame('daily')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                  mode === 'daily'
                    ? 'bg-fuchsia-600 text-white shadow'
                    : isDark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>{isEn ? 'Daily' : 'Diario'}</span>
              </button>
              <button
                type="button"
                onClick={() => startNewGame('infinite')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                  mode === 'infinite'
                    ? 'bg-fuchsia-600 text-white shadow'
                    : isDark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <InfinityIcon className="w-3.5 h-3.5" />
                <span>{isEn ? 'Infinite' : 'Infinito'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => startNewGame(mode)}
              className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white hover:border-slate-500'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Reset' : 'Reiniciar'}</span>
            </button>
          </div>
        </div>

        {/* Round Progress Bar */}
        <div className="mt-4 pt-3 border-t border-slate-700/30">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-bold text-slate-400">
              {isCompleted
                ? isEn
                  ? 'Hero Complete!'
                  : '¡Héroe Completado!'
                : isPerkPhase
                ? isEn
                  ? 'Final Phase: Choose Your Level-3 Major Perk!'
                  : 'Fase Final: ¡Elige tu Perk Mayor de Nivel 3!'
                : isEn
                ? `Round ${filledCount + 1} of ${DRAFT_SLOTS.length}`
                : `Ronda ${filledCount + 1} de ${DRAFT_SLOTS.length}`}
            </span>
            <span className="font-mono font-bold text-fuchsia-400">
              {completedSteps}/{totalSteps}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 via-purple-500 to-amber-400 transition-all duration-300"
              style={{ width: `${(completedSteps / totalSteps) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* PHASE 1: ACTIVE ROULETTE SPOTLIGHT */}
      {!allSlotsFilled && (
        <div
          style={{
            borderColor: `color-mix(in oklab, ${heroAccent} 55%, ${isDark ? '#1e293b' : '#cbd5e1'})`,
            backgroundImage: isDark
              ? `linear-gradient(125deg, color-mix(in oklab, ${heroAccent} 18%, #0f172a) 0%, #0f172a 70%)`
              : `linear-gradient(125deg, color-mix(in oklab, ${heroAccent} 14%, white) 0%, #ffffff 70%)`,
          }}
          className="border-2 rounded-3xl p-4 sm:p-6 shadow-2xl transition-all duration-300"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Spinning Hero Portrait */}
              <div
                style={{
                  borderColor: heroAccent,
                  boxShadow: `0 0 28px color-mix(in oklab, ${heroAccent} 35%, transparent)`,
                }}
                className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-3 flex-shrink-0 transition-transform duration-150 ${
                  isSpinning ? 'scale-95 blur-[1px]' : 'scale-100'
                }`}
              >
                <img
                  src={displayedHero.icon}
                  alt={displayedHero.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div>
                <span className="text-[10px] font-mono font-black uppercase tracking-widest text-fuchsia-400 block">
                  {isSpinning
                    ? isEn
                      ? 'SPINNING ROULETTE...'
                      : 'GIRANDO RULETA...'
                    : isEn
                    ? 'CURRENT ROLL · PICK A SLOT BELOW'
                    : 'HÉROE EN TURNO · ELIGE UNA CASILLA ABAJO'}
                </span>
                <h3 className={`text-2xl sm:text-3xl font-black uppercase tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {displayedHero.name}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold uppercase bg-orange-500/15 text-orange-400 border border-orange-500/30">
                    {getRoleLabel(displayedHero.role, language)}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-mono font-semibold border ${
                      isDark
                        ? 'bg-slate-800 text-slate-300 border-slate-700'
                        : 'bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    {getSubroleDisplayName(displayedSubrole, language)}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {displayedKit?.hitpoints?.total || 250} HP
                  </span>
                  <span className="px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                    📏 {isEn ? displayedHitbox.labelEn : displayedHitbox.labelEs}
                  </span>
                </div>
              </div>
            </div>

            {/* 1x Skip Button */}
            <button
              type="button"
              onClick={handleSkipHero}
              disabled={skipUsed || isSpinning}
              className={`px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 border transition ${
                skipUsed
                  ? 'opacity-45 cursor-not-allowed bg-slate-800/50 border-slate-700 text-slate-500'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-400 hover:bg-amber-500 hover:text-slate-950 shadow-lg cursor-pointer active:scale-95'
              }`}
            >
              <SkipForward className="w-4 h-4" />
              <span>
                {skipUsed
                  ? isEn
                    ? 'Skip Used (0/1)'
                    : 'Skip Usado (0/1)'
                  : isEn
                  ? 'Skip Hero (1/1)'
                  : 'Saltar Héroe (1/1)'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2: LEVEL 3 MAJOR PERK SELECTION (FROM DRAFTED KIT ONLY!) */}
      {isPerkPhase && (
        <div
          className={`border-2 border-amber-500/60 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 ${
            isDark
              ? 'bg-gradient-to-br from-amber-950/35 via-slate-900 to-slate-900'
              : 'bg-gradient-to-br from-amber-50 via-white to-orange-50/40'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-[10px] font-black uppercase tracking-wider mb-1.5">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{isEn ? 'LEVEL 3 UPGRADE · KIT-MATCHED PERKS' : 'SUBIDA A NIVEL 3 · PERKS DE TU PROPIO KIT'}</span>
              </div>
              <h3 className={`text-xl sm:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {isEn ? 'Choose Your Major Perk' : 'Elige tu Perk Mayor'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                {isEn
                  ? 'Every perk below belongs to a weapon, ability, or ultimate you actually drafted. Pick the strongest upgrade!'
                  : 'Todas estas perks pertenecen a héroes de los que SÍ elegiste su arma, habilidad o definitiva. ¡Elige la mejor mejora para tu kit!'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {eligiblePerks.map(opt => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectMajorPerk(opt)}
                className={`group text-left p-4 rounded-2xl border-2 transition-all duration-200 flex items-start gap-3.5 cursor-pointer hover:scale-[1.015] ${
                  isDark
                    ? 'bg-slate-900/90 border-slate-700 hover:border-amber-400 hover:bg-amber-950/25 shadow-lg'
                    : 'bg-white border-slate-200 hover:border-amber-500 hover:bg-amber-50/50 shadow-sm'
                }`}
              >
                <div className="w-14 h-14 rounded-xl bg-slate-950 border border-amber-500/40 p-1.5 flex items-center justify-center flex-shrink-0 shadow">
                  {opt.perk.icon ? (
                    <img
                      src={opt.perk.icon}
                      alt={opt.perk.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Star className="w-6 h-6 text-amber-400" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-black uppercase text-amber-400">
                      {isEn ? opt.sourceSlotLabelEn : opt.sourceSlotLabelEs} · {opt.hero.name}
                    </span>
                    {opt.isProPick && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-500 text-slate-950 shadow-sm">
                        ★ PRO PICK
                      </span>
                    )}
                  </div>
                  <h4
                    className={`text-sm sm:text-base font-black mt-0.5 group-hover:text-amber-400 transition ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {opt.perk.name}
                  </h4>
                  <p className={`text-xs mt-1 leading-snug ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    {opt.perk.description}
                  </p>
                  <div className="mt-2 text-[10px] font-mono text-slate-400">
                    {isEn ? 'Upgrades:' : 'Potencia tu:'}{' '}
                    <span className="text-orange-400 font-bold">{opt.sourceTraitName}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* PHASE 3: FINAL EVALUATION BANNER */}
      {isCompleted && evaluation && (
        <div
          style={{
            borderColor: evaluation.rank.accentColor,
            backgroundImage: isDark
              ? `linear-gradient(135deg, color-mix(in oklab, ${evaluation.rank.accentColor} 22%, #0f172a) 0%, #0f172a 65%)`
              : `linear-gradient(135deg, color-mix(in oklab, ${evaluation.rank.accentColor} 18%, white) 0%, #ffffff 70%)`,
          }}
          className="border-2 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5"
        >
          {/* Score & Official OW2 Rank Header */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-5 pb-5 border-b border-slate-700/30">
            <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-4">
              <div
                style={{
                  borderColor: evaluation.rank.accentColor,
                  boxShadow: `0 10px 30px color-mix(in oklab, ${evaluation.rank.accentColor} 35%, transparent)`,
                }}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-950/90 border-2 p-2.5 flex items-center justify-center flex-shrink-0"
              >
                <img
                  src={evaluation.rank.icon}
                  alt={getRankDisplayName(evaluation.rank, language)}
                  className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.7)]"
                />
              </div>
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                  <span
                    style={{ backgroundColor: evaluation.rank.accentColor }}
                    className="px-2.5 py-0.5 rounded-full text-slate-950 text-[10px] font-black uppercase tracking-wider shadow"
                  >
                    <Trophy className="w-3 h-3 inline mr-1 -mt-0.5" />
                    {getRankDisplayName(evaluation.rank, language)}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    Base: {evaluation.baseScore} · Perk: +{evaluation.perkBonus} ·{' '}
                    {isEn ? 'Synergy' : 'Sinergia'}:{' '}
                    {evaluation.synergyDelta >= 0 ? `+${evaluation.synergyDelta}` : evaluation.synergyDelta}
                  </span>
                </div>
                <h3 className={`text-2xl sm:text-3xl font-black tracking-tight mt-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  “{evaluation.archetypeTitle}”
                </h3>
                <p className={`text-xs sm:text-sm mt-0.5 max-w-xl ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {evaluation.archetypeSubtitle}
                </p>
              </div>
            </div>

            {/* Big Score Pill + Actions */}
            <div className="flex flex-col items-center gap-2.5 flex-shrink-0">
              <div
                className={`px-5 py-3 rounded-2xl border text-center ${
                  isDark ? 'bg-slate-950/70 border-slate-700' : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <span className="block text-[10px] font-mono uppercase font-bold tracking-wider text-slate-400">
                  {isEn ? 'FINAL RATING' : 'CALIFICACIÓN FINAL'}
                </span>
                <span
                  className={`text-4xl sm:text-5xl font-black font-mono leading-none ${
                    evaluation.totalScore >= 76
                      ? 'text-emerald-400'
                      : evaluation.totalScore >= 55
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {evaluation.totalScore}
                  <span className="text-lg text-slate-400">/100</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="px-3.5 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>
                    {copied
                      ? isEn
                        ? 'Copied!'
                        : '¡Copiado!'
                      : isEn
                      ? 'Share Build'
                      : 'Compartir'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => startNewGame('infinite')}
                  className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                >
                  <Dices className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Play Again' : 'Jugar Otra Vez'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Chosen Major Perk Highlight */}
          <div
            className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
              isDark ? 'bg-amber-950/25 border-amber-500/40' : 'bg-amber-50 border-amber-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-slate-950 border border-amber-500/40 p-1 flex items-center justify-center flex-shrink-0">
                {evaluation.selectedPerk.perk.icon ? (
                  <img
                    src={evaluation.selectedPerk.perk.icon}
                    alt={evaluation.selectedPerk.perk.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Star className="w-5 h-5 text-amber-400" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-black uppercase text-amber-400">
                    🌟 {isEn ? 'MAJOR PERK (LV. 3)' : 'PERK MAYOR (NV. 3)'} · {evaluation.selectedPerk.hero.name}
                  </span>
                  {evaluation.selectedPerk.isProPick && (
                    <span className="px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 text-[9px] font-black uppercase">
                      ★ PRO PICK
                    </span>
                  )}
                </div>
                <div className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {evaluation.selectedPerk.perk.name}
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  {evaluation.selectedPerk.perk.description}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-400 font-mono text-xs font-black flex-shrink-0">
              +{evaluation.perkBonus} pts
            </span>
          </div>

          {/* Synergies & Anti-Synergies Breakdown */}
          {evaluation.factors.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                <span>{isEn ? 'Synergies & Anti-Synergies Analysis' : 'Análisis de Sinergias y Anti-Sinergias'}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {evaluation.factors.map((factor, idx) => {
                  const isPositive = factor.points > 0;
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl border flex items-start justify-between gap-3 ${
                        isPositive
                          ? isDark
                            ? 'bg-emerald-950/35 border-emerald-500/35 text-emerald-200'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : isDark
                          ? 'bg-rose-950/35 border-rose-500/35 text-rose-200'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {isPositive ? (
                          <TrendingUp className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="text-xs font-black">{factor.title}</div>
                          <p className="text-[11px] opacity-85 leading-snug mt-0.5">{factor.description}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-lg text-xs font-mono font-black flex-shrink-0 ${
                          isPositive
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {isPositive ? `+${factor.points}` : factor.points}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 7-SLOT DRAFT BOARD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {DRAFT_SLOTS.map(slot => {
          const lockedHero = picks[slot.id];
          const isLocked = Boolean(lockedHero);
          const displayTrait = isLocked
            ? getSlotTraitForHero(lockedHero!, slot.id, language)
            : getSlotTraitForHero(displayedHero, slot.id, language);
          const slotScore = evaluation?.slotScores[slot.id];

          return (
            <button
              key={slot.id}
              type="button"
              disabled={isLocked || isSpinning || allSlotsFilled}
              onClick={() => handleAssignSlot(slot.id)}
              className={`group text-left rounded-2xl border-2 p-3.5 transition-all duration-200 flex flex-col justify-between gap-2.5 relative overflow-hidden ${
                isLocked
                  ? isDark
                    ? 'bg-slate-900/90 border-emerald-500/40 shadow-lg'
                    : 'bg-white border-emerald-400/60 shadow-sm'
                  : isSpinning
                  ? isDark
                    ? 'bg-slate-900/50 border-slate-800 opacity-60 cursor-wait'
                    : 'bg-slate-50 border-slate-200 opacity-60 cursor-wait'
                  : isDark
                  ? 'bg-slate-900/70 border-slate-700/80 hover:border-fuchsia-500 hover:bg-fuchsia-950/20 hover:scale-[1.015] cursor-pointer shadow-md'
                  : 'bg-white border-slate-300 hover:border-fuchsia-500 hover:bg-fuchsia-50/40 hover:scale-[1.015] cursor-pointer shadow-sm'
              }`}
            >
              {/* Slot Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-base">{slot.emoji}</span>
                  <span
                    className={`text-xs font-black uppercase tracking-wider ${
                      isLocked
                        ? 'text-emerald-400'
                        : isDark
                        ? 'text-slate-300 group-hover:text-fuchsia-300'
                        : 'text-slate-700 group-hover:text-fuchsia-600'
                    }`}
                  >
                    {isEn ? slot.labelEn : slot.labelEs}
                  </span>
                </div>

                {isLocked ? (
                  slotScore !== undefined ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {slotScore}/10
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      <Lock className="w-2.5 h-2.5" />
                      {lockedHero!.name}
                    </span>
                  )
                ) : (
                  <span className="text-[10px] font-bold uppercase text-fuchsia-400 opacity-80 group-hover:opacity-100">
                    {isEn ? '+ Pick Here' : '+ Elegir'}
                  </span>
                )}
              </div>

              {/* Trait Preview or Locked Trait */}
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-xl overflow-hidden border flex-shrink-0 flex items-center justify-center p-1 ${
                    isLocked
                      ? 'bg-slate-950 border-emerald-500/40'
                      : 'bg-slate-950/70 border-slate-700 group-hover:border-fuchsia-500/50'
                  }`}
                >
                  {displayTrait.icon ? (
                    <img
                      src={displayTrait.icon}
                      alt={displayTrait.title}
                      className={`w-full h-full ${
                        slot.id === 'role-subrole' || slot.id === 'health' || slot.id === 'hitbox'
                          ? 'object-cover object-top rounded-lg'
                          : 'object-contain'
                      }`}
                    />
                  ) : (
                    <span className="text-lg">{slot.emoji}</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm font-black leading-tight truncate ${
                      isLocked
                        ? isDark
                          ? 'text-white'
                          : 'text-slate-900'
                        : isDark
                        ? 'text-slate-200 group-hover:text-white'
                        : 'text-slate-800'
                    }`}
                  >
                    {displayTrait.title}
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-snug mt-0.5">
                    {displayTrait.subtitle}
                  </p>
                </div>
              </div>

              {/* Locked Hero Footer Attribution */}
              {isLocked && lockedHero && (
                <div className="pt-2 border-t border-slate-700/30 flex items-center justify-between text-[10px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <img
                      src={lockedHero.icon}
                      alt={lockedHero.name}
                      className="w-4 h-4 rounded-full object-cover object-top border border-slate-600"
                    />
                    <span className="font-bold text-slate-300">{lockedHero.name}</span>
                  </div>
                  <span className="font-mono uppercase text-[9px] text-slate-500">
                    {getRoleLabel(lockedHero.role, language)} · {lockedHero.style}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
