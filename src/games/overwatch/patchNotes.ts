import type { Role } from '../../types/game';

export type PatchType = 'mid-season' | 'season-launch' | 'hotfix' | 'balance';

export type ChangeImpact = 'buff' | 'nerf' | 'adjustment' | 'rework';

export interface AbilityChangeItem {
  abilityName: string;
  abilityIcon?: string;
  impact: ChangeImpact;
  summary: string;
  previousValue?: string;
  newValue?: string;
  details?: string;
}

export interface HeroPatchChange {
  heroId: string;
  heroName: string;
  role: Role;
  subrole: string;
  overallImpact: ChangeImpact;
  developerNotes?: string;
  abilities: AbilityChangeItem[];
}

export interface GeneralSystemChange {
  title: string;
  category: 'Sistema' | 'Pasivas de Rol' | 'Modos de Juego' | 'Mapas' | 'UI / Calidad de Vida';
  description: string;
}

export interface PatchNote {
  id: string;
  version: string;
  date: string; // ISO format or display format
  displayDate: string;
  title: string;
  patchType: PatchType;
  badgeLabel: string;
  summary: string;
  developerIntro?: string;
  affectedHeroIds: string[];
  systemChanges?: GeneralSystemChange[];
  heroChanges: HeroPatchChange[];
}

export const OVERWATCH_PATCHES: PatchNote[] = [
  // ==========================================
  // PARCHE 1: HOTFIX DE DICIEMBRE 2026 (TEMPORADA 6)
  // ==========================================
  {
    id: 'patch-2026-12-18',
    version: '2.16.1',
    date: '2026-12-18',
    displayDate: '18 de Diciembre de 2026',
    title: 'Hotfix de Diciembre: Reversión de Matanza en Junker Queen, Ajustes 6v6 y Correcciones de Hudson',
    patchType: 'hotfix',
    badgeLabel: 'Hotfix S6',
    summary:
      'Ajustes de emergencia tras el lanzamiento de Temporada 6. Junker Queen revierte el enfriamiento de Matanza a 9s, se recortan los pisos mínimos de daño explosivo en Anran, Junkrat, Venture e Illari, se ajusta la durabilidad de tanques en 6v6 (D.Va, Reinhardt, D.Mon, Wrecking Ball) y se corrigen exploits de mitigación e impulso con Gancho de impulso en Hudson.',
    developerIntro:
      'Tras observar la primera semana de la Temporada 6 y la cola competitiva 6v6, estamos ajustando valores atípicos de supervivencia y daño mínimo, además de resolver errores críticos de física y mitigación en nuestro nuevo héroe Hudson.',
    affectedHeroIds: ['hudson', 'junker-queen', 'dva', 'reinhardt', 'dmon', 'wrecking-ball', 'orisa', 'anran', 'junkrat', 'venture', 'illari', 'sojourn'],
    systemChanges: [
      {
        title: 'Correcciones de Hudson y Sojourn (Evento Festivo)',
        category: 'Sistema',
        description:
          'Se corrigió un error que otorgaba mitigación de daño desproporcionada con Paraguas blindado y un exploit de física que lanzaba a Hudson distancias anormales con Gancho de impulso. También se corrigió el clipping del disparo cargado del Cañón de riel de Sojourn.',
      },
      {
        title: 'Rebalanceo de 6v6 Competitivo',
        category: 'Modos de Juego',
        description:
          'Reducción de curación en combate fijada en 10% (frente al 30% anterior) y daño de golpe cuerpo a cuerpo ajustado a 30 sin repulsión para equilibrar el ritmo de peleas 6v6.',
      },
    ],
    heroChanges: [
      {
        heroId: 'junker-queen',
        heroName: 'Junker Queen',
        role: 'tank',
        subrole: 'Baluarte',
        overallImpact: 'nerf',
        developerNotes:
          'Tras los buffs de noviembre y la reducción global de repulsiones, Junker Queen estaba dominando demasiado las peleas en espacios cerrados.',
        abilities: [
          {
            abilityName: 'Matanza (Carnage)',
            impact: 'nerf',
            summary: 'Tiempo de reutilización revertido en 5v5 y 6v6.',
            previousValue: '7 segundos',
            newValue: '9 segundos',
            details: 'Reduce la frecuencia de combos de hacha continuos en el frente.',
          },
        ],
      },
      {
        heroId: 'hudson',
        heroName: 'Hudson',
        role: 'damage',
        subrole: 'Especialista',
        overallImpact: 'adjustment',
        developerNotes:
          'Corregimos problemas técnicos de lanzamiento en Paraguas blindado, Refriega y Gancho de impulso para estabilizar su rendimiento competitivo.',
        abilities: [
          {
            abilityName: 'Paraguas blindado / Gancho de impulso',
            impact: 'adjustment',
            summary: 'Corrección de métricas de mitigación y física de impulso extremo.',
            previousValue: 'Mitigación anómala y super-impulsos en bordes',
            newValue: 'Comportamiento estándar y colisiones de Refriega corregidas',
          },
        ],
      },
      {
        heroId: 'orisa',
        heroName: 'Orisa',
        role: 'tank',
        subrole: 'Baluarte',
        overallImpact: 'nerf',
        developerNotes:
          'Seguimos reduciendo el desplazamiento excesivo en habilidades defensivas de tanques.',
        abilities: [
          {
            abilityName: 'Giro de jabalina (5v5)',
            impact: 'nerf',
            summary: 'Repulsión inicial al contacto reducida.',
            previousValue: '18',
            newValue: '12',
          },
        ],
      },
      {
        heroId: 'dva',
        heroName: 'D.Va',
        role: 'tank',
        subrole: 'Iniciador',
        overallImpact: 'nerf',
        developerNotes:
          'En 6v6, D.Va estaba absorbiendo demasiado daño y castigando en exceso a objetivos de 200 HP.',
        abilities: [
          {
            abilityName: 'Salud del Meka y Cañones de fusión (6v6)',
            impact: 'nerf',
            summary: 'Salud base del Meka y daño por perdigón reducidos en 6v6.',
            previousValue: '350 HP base (600 total) · 2.0 daño/perdigón',
            newValue: '325 HP base (575 total) · 1.8 daño/perdigón',
          },
        ],
      },
      {
        heroId: 'wrecking-ball',
        heroName: 'Wrecking Ball',
        role: 'tank',
        subrole: 'Iniciador',
        overallImpact: 'adjustment',
        developerNotes:
          'Ajuste de ventana defensiva y daño de rodado en 6v6 compensado con menor enfriamiento en Martinete.',
        abilities: [
          {
            abilityName: 'Escudo adaptable / Martinete / Bola de fuego (6v6)',
            impact: 'adjustment',
            summary: 'Escudo adaptable dura menos y Bola de fuego hace menos daño, pero Martinete vuelve más rápido.',
            previousValue: 'Escudo 7s · Martinete 10s · Bola de fuego 60 daño',
            newValue: 'Escudo 6s · Martinete 8s · Bola de fuego 50 daño',
          },
        ],
      },
      {
        heroId: 'illari',
        heroName: 'Illari',
        role: 'support',
        subrole: 'Superviviente',
        overallImpact: 'nerf',
        abilities: [
          {
            abilityName: 'Rifle solar',
            impact: 'nerf',
            summary: 'Daño mínimo del disparo principal reducido.',
            previousValue: '25 de daño mínimo',
            newValue: '15 de daño mínimo',
          },
        ],
      },
      {
        heroId: 'junkrat',
        heroName: 'Junkrat',
        role: 'damage',
        subrole: 'Especialista',
        overallImpact: 'nerf',
        abilities: [
          {
            abilityName: 'Mina de conmoción',
            impact: 'nerf',
            summary: 'Daño mínimo por explosión reducido tras los cambios de vida.',
            previousValue: '55 de daño mínimo',
            newValue: '50 de daño mínimo',
          },
        ],
      },
      {
        heroId: 'venture',
        heroName: 'Venture',
        role: 'damage',
        subrole: 'Flanqueador',
        overallImpact: 'nerf',
        abilities: [
          {
            abilityName: 'Excavar (Burrow)',
            impact: 'nerf',
            summary: 'Daño mínimo al emerger ajustado.',
            previousValue: '55 de daño mínimo',
            newValue: '50 de daño mínimo',
          },
        ],
      },
    ],
  },

  // ==========================================
  // PARCHE 2: LANZAMIENTO TEMPORADA 6: CHASING SHADOWS (8 DIC 2026)
  // ==========================================
  {
    id: 'patch-2026-12-08',
    version: '2.16.0',
    date: '2026-12-08',
    displayDate: '8 de Diciembre de 2026',
    title: 'Temporada 6: Chasing Shadows — Nuevo Héroe Hudson, Rework de Blizzard World y Reducción de Knockbacks',
    patchType: 'season-launch',
    badgeLabel: 'Temporada 6',
    summary:
      'Llega Hudson, nuevo héroe de Daño (subrol Especialista), un detective privado ómnico de Nueva York con gancho, paraguas irrompible y cortina de humo. Además se lanza el rework competitivo de Blizzard World, la cola 6v6 con balance independiente y una limpieza global de micro-repulsiones en 39 héroes.',
    developerIntro:
      'Bienvenidos a Temporada 6: Chasing Shadows. Nuestro objetivo principal de balance es reducir el exceso de desplazamiento involuntario y micro-knockbacks en todo el elenco, devolver protagonismo al posicionamiento y presentar a Hudson junto con la remodelación integral de Blizzard World.',
    affectedHeroIds: ['hudson', 'dva', 'dmon', 'doomfist', 'hazard', 'mauga', 'reinhardt', 'sigma', 'orisa', 'freja', 'venture'],
    systemChanges: [
      {
        title: 'Nuevo Héroe de Daño: Hudson (Subrol Especialista)',
        category: 'Sistema',
        description:
          'Detective privado ómnico de 250 HP con Interrogadora (ráfaga de 4 disparos), Paraguas blindado (barrera irrompible + repulsión), Gancho de impulso, Refriega (ralentización), pasiva Vigilancia y definitiva Cortina de humo.',
      },
      {
        title: 'Eliminación Global de Micro-Repulsiones y Knockback en Cuerpo a Cuerpo',
        category: 'Sistema',
        description:
          'El golpe cuerpo a cuerpo rápido ya no aplica repulsión. Además, se eliminaron micro-empujes en habilidades que no tienen identidad de desplazamiento como el Martillo de Reinhardt y las Hiperesferas de Sigma.',
      },
      {
        title: 'Rework Competitivo de Blizzard World',
        category: 'Mapas',
        description:
          'Rediseño integral en los puntos A, B y C, incluyendo una nueva estructura de barco pirata en el Punto A para mejorar las rutas de ataque y reducir cuellos de botella opresivos.',
      },
      {
        title: 'Balance Independiente para 6v6 Competitivo (4 Semanas)',
        category: 'Modos de Juego',
        description:
          'Se introduce una rama de balance separada de 5v5 para la mini-temporada 6v6, ajustando la salud base de la mayoría de DPS y Soportes a 200 HP.',
      },
    ],
    heroChanges: [
      {
        heroId: 'hudson',
        heroName: 'Hudson',
        role: 'damage',
        subrole: 'Especialista',
        overallImpact: 'rework',
        developerNotes:
          'Hudson combina la agilidad vertical de un flanqueador con herramientas defensivas tácticas para disputar ángulos y cegar al equipo rival.',
        abilities: [
          {
            abilityName: 'Kit Completo + Perks (Temporada 6)',
            impact: 'buff',
            summary: 'Disponible desde el día 1 en todos los modos con 250 HP y pasiva Especialista (+50% velocidad de recarga tras baja).',
            newValue: 'Interrogadora · Paraguas blindado · Gancho de impulso · Refriega · Cortina de humo',
          },
        ],
      },
      {
        heroId: 'mauga',
        heroName: 'Mauga',
        role: 'tank',
        subrole: 'Bruiser',
        overallImpact: 'adjustment',
        developerNotes:
          'Reequilibramos la proporción entre armadura y salud base de Mauga manteniendo su total de vida para que el meta de poke tenga mayor respuesta.',
        abilities: [
          {
            abilityName: 'Distribución de Salud y Armadura',
            impact: 'adjustment',
            summary: 'Armadura reducida en 25 y trasladada a salud base.',
            previousValue: '425 HP + 150 Armadura',
            newValue: '450 HP + 125 Armadura',
          },
        ],
      },
      {
        heroId: 'dva',
        heroName: 'D.Va',
        role: 'tank',
        subrole: 'Iniciador',
        overallImpact: 'adjustment',
        abilities: [
          {
            abilityName: 'Impulsores mejorados (Perk Menor)',
            impact: 'nerf',
            summary: 'Duración adicional de propulsores ligeramente reducida.',
            previousValue: '+0.5 segundos',
            newValue: '+0.4 segundos',
          },
          {
            abilityName: 'Repetidor de fusión portátil',
            impact: 'buff',
            summary: 'Dispersión máxima reducida y recuperación mucho más rápida.',
            previousValue: '1.75° dispersión · 1.0s recuperación',
            newValue: '1.6° dispersión · 0.4s recuperación',
          },
        ],
      },
      {
        heroId: 'dmon',
        heroName: 'D.Mon',
        role: 'tank',
        subrole: 'Bruiser',
        overallImpact: 'buff',
        abilities: [
          {
            abilityName: 'Golpe ascendente (Surging Strike)',
            impact: 'buff',
            summary: 'Tiempo de reutilización reducido para mayor fluidez en el frente.',
            previousValue: '6 segundos',
            newValue: '5 segundos',
          },
        ],
      },
      {
        heroId: 'doomfist',
        heroName: 'Doomfist',
        role: 'tank',
        subrole: 'Iniciador',
        overallImpact: 'nerf',
        abilities: [
          {
            abilityName: 'Cañón de mano',
            impact: 'nerf',
            summary: 'Tiempo de recarga por proyectil incrementado.',
            previousValue: '0.4 segundos',
            newValue: '0.5 segundos',
          },
        ],
      },
      {
        heroId: 'hazard',
        heroName: 'Hazard',
        role: 'tank',
        subrole: 'Iniciador',
        overallImpact: 'nerf',
        abilities: [
          {
            abilityName: 'Espina ósea (Bonespur)',
            impact: 'nerf',
            summary: 'Daño por perdigón ligeramente reducido.',
            previousValue: '7.5 por perdigón',
            newValue: '7.0 por perdigón',
          },
        ],
      },
      {
        heroId: 'reinhardt',
        heroName: 'Reinhardt',
        role: 'tank',
        subrole: 'Baluarte',
        overallImpact: 'adjustment',
        abilities: [
          {
            abilityName: 'Martillo a reacción',
            impact: 'adjustment',
            summary: 'Se elimina la micro-repulsión pasiva de los golpes de martillo para estabilizar la puntería de ambos equipos.',
          },
        ],
      },
      {
        heroId: 'sigma',
        heroName: 'Sigma',
        role: 'tank',
        subrole: 'Baluarte',
        overallImpact: 'adjustment',
        abilities: [
          {
            abilityName: 'Hiperesferas',
            impact: 'adjustment',
            summary: 'Se elimina la micro-repulsión en la implosión directa de las esferas.',
          },
        ],
      },
    ],
  },

  // ==========================================
  // PARCHE 3: ACTUALIZACIÓN DE NOVIEMBRE 2026
  // ==========================================
  {
    id: 'patch-2026-11-18',
    version: '2.15.0',
    date: '2026-11-18',
    displayDate: '18 de Noviembre de 2026',
    title: 'Parche de Noviembre: Ajuste de Garra de Wrecking Ball y Detección de Sabotaje',
    patchType: 'balance',
    badgeLabel: 'Balance Nov',
    summary:
      'Actualización intermedia previa a la Temporada 6. Mejora a la velocidad de retracción de Wrecking Ball, ajustes de poderes en modo Estadio y despliegue del nuevo sistema automatizado de detección de sabotaje en partidas competitivas.',
    affectedHeroIds: ['wrecking-ball'],
    systemChanges: [
      {
        title: 'Detección Avanzada de Sabotaje en Partida',
        category: 'UI / Calidad de Vida',
        description:
          'Nuevas herramientas de análisis automático para detectar y sancionar comportamiento disruptivo o abandono pasivo en partidas clasificatorias.',
      },
    ],
    heroChanges: [
      {
        heroId: 'wrecking-ball',
        heroName: 'Wrecking Ball',
        role: 'tank',
        subrole: 'Iniciador',
        overallImpact: 'buff',
        abilities: [
          {
            abilityName: 'Garra gancho (Retracción)',
            impact: 'buff',
            summary: 'Límite de velocidad base durante la retracción del gancho aumentado en +15%.',
            previousValue: 'Velocidad base 100%',
            newValue: 'Velocidad base 115%',
          },
        ],
      },
    ],
  },

  // ==========================================
  // PARCHE 4: MID-SEASON NOVIEMBRE 2026
  // ==========================================
  {
    id: 'patch-2026-11-03',
    version: '2.14.2',
    date: '2026-11-03',
    displayDate: '3 de Noviembre de 2026',
    title: 'Ajustes de Mitad de Temporada: Resiliencia Brawl, Ajuste a Deflect y Potenciación de Illari y Junker Queen',
    patchType: 'mid-season',
    badgeLabel: 'Mid-Season 14',
    summary:
      'Gran impacto en el meta de tanques y duelistas. Junker Queen y Mauga reciben mayor resistencia y capacidad ofensiva continua, Reaper gana durabilidad para peleas en choke points, Illari ve acelerada su recarga solar y pilón curativo, mientras que Deflect de Genji se reduce a 1.5s y la Granada Biótica de Ana reduce su daño a 60.',
    developerIntro:
      'En esta actualización de mitad de temporada nos enfocamos en darle mayor viabilidad a tanques que estaban sufriendo frente al poke sostenido (como Junker Queen y Mauga). Al mismo tiempo, reducimos las ventanas defensivas más opresivas en duelos de flanqueo para acelerar el ritmo de juego y premiar el castigo a errores de posicionamiento.',
    affectedHeroIds: ['junker-queen', 'mauga', 'reaper', 'illari', 'genji', 'ana', 'doctrine', 'jetpack-cat'],
    systemChanges: [
      {
        title: 'Optimización de Cooldowns en Pasivas de Soporte Superviviente',
        category: 'Pasivas de Rol',
        description:
          'Se ajustó la sensibilidad del temporizador de la pasiva Superviviente para asegurar que las habilidades de movilidad canceladas anticipadamente activen la regeneración de salud con un retraso máximo de 0.25 segundos.',
      },
      {
        title: 'Normalización de Detección en la Pasiva Flanqueador (Carroñero)',
        category: 'Pasivas de Rol',
        description:
          'La curación incrementada (+75 HP en botiquines pequeños y 300 HP en grandes) ahora se aplica en el mismo frame de recogida sin desfase de red.',
      },
    ],
    heroChanges: [
      {
        heroId: 'junker-queen',
        heroName: 'Junker Queen',
        role: 'tank',
        subrole: 'Baluarte',
        overallImpact: 'buff',
        developerNotes:
          'Junker Queen necesitaba mayor colchón de vida para aguantar las fases de aproximación antes de conectar su combo de hacha y sangrado en espacios cerrados.',
        abilities: [
          {
            abilityName: 'Salud Base (Role Queue)',
            impact: 'buff',
            summary: 'Salud base aumentada en +50 puntos.',
            previousValue: '375 HP (450 total en 5v5)',
            newValue: '425 HP (500 total en 5v5 / 6v6)',
            details: 'Aumenta drásticamente su supervivencia frente al fuego concentrado al entrar a distancia corta.',
          },
          {
            abilityName: 'Matanza (Carnage)',
            impact: 'buff',
            summary: 'Tiempo de reutilización base reducido.',
            previousValue: '9 segundos',
            newValue: '7 segundos',
            details: 'Permite encadenar tajos con mayor frecuencia, especialmente al combinarse con su perk de reducción de enfriamiento por impacto.',
          },
        ],
      },
      {
        heroId: 'mauga',
        heroName: 'Mauga',
        role: 'tank',
        subrole: 'Bruiser',
        overallImpact: 'buff',
        developerNotes:
          'Mauga dependía excesivamente del pocket healing durante el fuego cruzado inicial. Aumentamos su armadura base para amortiguar proyectiles de dispersión.',
        abilities: [
          {
            abilityName: 'Armadura Base',
            impact: 'buff',
            summary: 'Armadura base incrementada para mayor mitigación de daño.',
            previousValue: '125 de armadura',
            newValue: '150 de armadura',
            details: 'Reduce el daño recibido de escopetas, ametralladoras y ataques rápidos sostenidos.',
          },
        ],
      },
      {
        heroId: 'reaper',
        heroName: 'Reaper',
        role: 'damage',
        subrole: 'Flanqueador',
        overallImpact: 'buff',
        developerNotes:
          'El aumento de daño general en temporadas recientes redujo la capacidad de Reaper de mantenerse en el punto de contacto contra tanques enemigos.',
        abilities: [
          {
            abilityName: 'Salud Base',
            impact: 'buff',
            summary: 'Salud total incrementada.',
            previousValue: '300 HP',
            newValue: '325 HP (+25 HP)',
            details: 'Mayor aguante para castigar a tanques en espacios reducidos y salir ileso con Forma Espectral.',
          },
        ],
      },
      {
        heroId: 'illari',
        heroName: 'Illari',
        role: 'support',
        subrole: 'Superviviente',
        overallImpact: 'buff',
        developerNotes:
          'Illari no lograba competir contra otros apoyos de daño hitscan debido al retraso en la recarga de energía de su rifle solar.',
        abilities: [
          {
            abilityName: 'Rifle Solar (Fuego Principal)',
            impact: 'buff',
            summary: 'Tiempo de recarga de carga solar acelerado.',
            previousValue: '1.0s para recarga al 100%',
            newValue: '0.85s para recarga al 100%',
            details: 'Permite disparar tiros completamente cargados de 75 de daño con una cadencia más fluida y letal.',
          },
          {
            abilityName: 'Pilón de Curación',
            impact: 'buff',
            summary: 'Salud del pilón y tasa de sanación optimizadas.',
            previousValue: '100 HP + 25 Escudos',
            newValue: '100 HP + 50 Escudos',
            details: 'Mayor resistencia contra flanqueadores que intenten destruir el pilón desde ángulos ciegos.',
          },
        ],
      },
      {
        heroId: 'genji',
        heroName: 'Genji',
        role: 'damage',
        subrole: 'Flanqueador',
        overallImpact: 'nerf',
        developerNotes:
          'Una duración de 2.0 segundos en Deflect le otorgaba a Genji un tiempo de estancamiento excesivo para esperar refuerzos o resetear Dash.',
        abilities: [
          {
            abilityName: 'Desvío (Deflect)',
            impact: 'nerf',
            summary: 'Duración máxima de canalización reducida.',
            previousValue: '2.0 segundos',
            newValue: '1.5 segundos',
            details: 'Los rivales ahora tienen una ventana más estrecha y predecible para castigar a Genji una vez finalizado el desvío.',
          },
        ],
      },
      {
        heroId: 'ana',
        heroName: 'Ana',
        role: 'support',
        subrole: 'Táctico',
        overallImpact: 'nerf',
        developerNotes:
          'El potencial de solo-kill sorpresa de Ana con el combo de dardo sedante + disparo + granada biótica de 90 de daño resultaba demasiado punitivo.',
        abilities: [
          {
            abilityName: 'Granada Biótica',
            impact: 'nerf',
            summary: 'Daño de impacto directo reducido (la sanación y efecto anti-heal se mantienen iguales).',
            previousValue: '90 de daño',
            newValue: '60 de daño',
            details: 'Mantiene intacta su utilidad estratégica de denegación de curación enemiga, pero reduce su daño de estallido solitario.',
          },
        ],
      },
      {
        heroId: 'doctrine',
        heroName: 'Doctrine',
        role: 'support',
        subrole: 'Superviviente',
        overallImpact: 'nerf',
        developerNotes:
          'La dominancia de Doctrine en rangos altos se debía a su ciclo ininterrumpido de infusión y reposicionamiento etéreo.',
        abilities: [
          {
            abilityName: 'Impulso Sombrío (Shrouded Momentum)',
            impact: 'nerf',
            summary: 'Tiempo de reutilización aumentado.',
            previousValue: '7 segundos',
            newValue: '8.5 segundos',
            details: 'Aumenta el tiempo en que Doctrine es vulnerable antes de volver a escapar.',
          },
          {
            abilityName: 'Infusión Etérea',
            impact: 'nerf',
            summary: 'Eficacia de sobrecuración disminuida ligeramente.',
            previousValue: '50 HP de sobreescudo temporal',
            newValue: '35 HP de sobreescudo temporal',
            details: 'Evita que los flanqueadores aliados reciban excesivo soporte preventivo antes de iniciar el combate.',
          },
        ],
      },
      {
        heroId: 'jetpack-cat',
        heroName: 'Jetpack Cat',
        role: 'support',
        subrole: 'Táctico',
        overallImpact: 'nerf',
        developerNotes:
          'Jetpack Cat contaba con un perfil de hitbox aéreo reducido que, combinado con 225 HP, la hacía casi inmune al poke de francotiradores.',
        abilities: [
          {
            abilityName: 'Salud Base',
            impact: 'nerf',
            summary: 'Salud total reducida a la categoría de héroe ágil de 200 HP.',
            previousValue: '225 HP',
            newValue: '200 HP',
            details: 'Ahora es vulnerable a dos disparos de precisión de hitscans y a impactos directos de proyectiles pesados.',
          },
        ],
      },
    ],
  },

  // ==========================================
  // PARCHE 2: LANZAMIENTO TEMPORADA 14 (OCT 2026)
  // ==========================================
  {
    id: 'patch-2026-10-15',
    version: '2.14.0',
    date: '2026-10-15',
    displayDate: '15 de Octubre de 2026',
    title: 'Lanzamiento de Temporada 14: Renovación de Pasivas de Subrol y Escalamiento de Armaduras',
    patchType: 'season-launch',
    badgeLabel: 'Season 14 Launch',
    summary:
      'Llegada de la Temporada 14 con la integración total del sistema de Pasivas Especiales de Subrol (Iniciador, Bruiser, Baluarte, Flanqueador, Especialista, Reconocimiento, Tirador, Táctico, Médico y Superviviente). Ajustes a la mitigación de armadura contra daño por tick.',
    developerIntro:
      '¡Bienvenidos a la Temporada 14! Con esta actualización formalizamos las pasivas de subrol que otorgan identidad táctica tangible a cada categoría de héroe sin necesidad de uniformizar a todo el rol general.',
    affectedHeroIds: ['hazard', 'dmon', 'freja', 'sombra', 'shion', 'venture', 'cassidy'],
    systemChanges: [
      {
        title: 'Mecánica de Subroles Activa Oficial',
        category: 'Pasivas de Rol',
        description:
          'Todos los héroes se clasifican formalmente en uno de los 10 subroles oficiales, recibiendo su pasiva correspondiente activa desde el inicio de la partida.',
      },
      {
        title: 'Mitigación de Armadura Estandarizada',
        category: 'Sistema',
        description:
          'La armadura reduce ahora 5 de daño por impacto (hasta un máximo del 50% de daño por disparo), otorgando mayor protección frente a daño continuo y armas automáticas.',
      },
    ],
    heroChanges: [
      {
        heroId: 'hazard',
        heroName: 'Hazard',
        role: 'tank',
        subrole: 'Iniciador',
        overallImpact: 'buff',
        abilities: [
          {
            abilityName: 'Muro Dentado',
            impact: 'buff',
            summary: 'Tiempo de despliegue acelerado de 0.8s a 0.5s.',
            previousValue: '0.8 segundos',
            newValue: '0.5 segundos',
          },
        ],
      },
      {
        heroId: 'freja',
        heroName: 'Freja',
        role: 'damage',
        subrole: 'Reconocimiento',
        overallImpact: 'buff',
        abilities: [
          {
            abilityName: 'Pasiva: Rastreo de Presas',
            impact: 'buff',
            summary: 'La duración del revelado a través de paredes aumentó de 3s a 5s.',
            previousValue: '3 segundos',
            newValue: '5 segundos',
          },
        ],
      },
      {
        heroId: 'cassidy',
        heroName: 'Cassidy',
        role: 'damage',
        subrole: 'Tirador',
        overallImpact: 'adjustment',
        abilities: [
          {
            abilityName: 'Pacificador',
            impact: 'adjustment',
            summary: 'Caída de daño a distancia ajustada de 25-35m a 30-40m.',
            previousValue: '25m - 35m',
            newValue: '30m - 40m',
          },
        ],
      },
    ],
  },

  // ==========================================
  // PARCHE 3: MID-SEASON TEMPORADA 13 (SEP 2026)
  // ==========================================
  {
    id: 'patch-2026-09-17',
    version: '2.13.2',
    date: '2026-09-17',
    displayDate: '17 de Septiembre de 2026',
    title: 'Ajustes de Mitad de Temporada 13: Calibración de Tanques Dive y Soportes de Asistencia Rápida',
    patchType: 'mid-season',
    badgeLabel: 'Mid-Season 13',
    summary:
      'Ajustes al Cañón Tesla de Winston en armaduras, aumento de la velocidad de vuelo de D.Va, retoques de sanación a Lifeweaver y estabilización de daño de proyectil de Hanzo y Mei.',
    developerIntro:
      'Observamos que las composiciones Dive estaban dominando en mapas con verticalidad extrema, mientras que en mapas llanos los apoyos tradicionales sufrían por falta de peel.',
    affectedHeroIds: ['winston', 'dva', 'lifeweaver', 'hanzo', 'mei'],
    heroChanges: [
      {
        heroId: 'winston',
        heroName: 'Winston',
        role: 'tank',
        subrole: 'Iniciador',
        overallImpact: 'adjustment',
        abilities: [
          {
            abilityName: 'Cañón Tesla',
            impact: 'adjustment',
            summary: 'El daño continuo ahora ignora el 20% de la mitigación plana de armadura.',
            previousValue: 'Mitigación de armadura estándar',
            newValue: 'Mitigación reducida en un 20%',
          },
        ],
      },
      {
        heroId: 'lifeweaver',
        heroName: 'Lifeweaver',
        role: 'support',
        subrole: 'Médico',
        overallImpact: 'buff',
        abilities: [
          {
            abilityName: 'Floración Sanadora',
            impact: 'buff',
            summary: 'Tiempo de recarga de sanación máxima reducido de 1.15s a 1.0s.',
            previousValue: '1.15 segundos',
            newValue: '1.0 segundos',
          },
        ],
      },
    ],
  },

  // ==========================================
  // PARCHE 4: LANZAMIENTO TEMPORADA 13 (AGO 2026)
  // ==========================================
  {
    id: 'patch-2026-08-20',
    version: '2.13.0',
    date: '2026-08-20',
    displayDate: '20 de Agosto de 2026',
    title: 'Lanzamiento de Temporada 13: Implementación de la Pasiva Carroñero para Flanqueadores',
    patchType: 'season-launch',
    badgeLabel: 'Season 13 Launch',
    summary:
      'Introducción de la pasiva Carroñero para Tracer, Genji, Reaper, Venture y Shion, permitiendo a los flanqueadores obtener +75 HP extra en botiquines pequeños. Rework de tiempo de reaparición cooperativo.',
    developerIntro:
      'Queríamos resolver la fricción entre flanqueadores y apoyos de línea trasera: ahora los héroes de flanqueo tienen la autonomía necesaria para mantenerse en el mapa usando los recursos del entorno.',
    affectedHeroIds: ['tracer', 'genji', 'reaper', 'venture', 'shion', 'anran', 'vendetta'],
    systemChanges: [
      {
        title: 'Pasiva Carroñero de Flanqueadores Activa',
        category: 'Pasivas de Rol',
        description:
          'Los héroes del subrol Flanqueador ahora restauran 125 HP de los botiquines pequeños (anteriormente 75 HP) y hasta 300 HP de los grandes.',
      },
    ],
    heroChanges: [
      {
        heroId: 'tracer',
        heroName: 'Tracer',
        role: 'damage',
        subrole: 'Flanqueador',
        overallImpact: 'adjustment',
        abilities: [
          {
            abilityName: 'Pistolas de Pulsos',
            impact: 'adjustment',
            summary: 'Dispersión ajustada en distancias medias para premiar el acercamiento a quemarropa.',
            previousValue: 'Dispersión 1.25',
            newValue: 'Dispersión 1.15',
          },
        ],
      },
    ],
  },

  // ==========================================
  // PARCHE 5: BALANCE COMPETITIVO VERANO (JUL 2026)
  // ==========================================
  {
    id: 'patch-2026-07-10',
    version: '2.12.3',
    date: '2026-07-10',
    displayDate: '10 de Julio de 2026',
    title: 'Actualización de Balance Competitivo: Resistencia a Controles y Afinación de Defensivas',
    patchType: 'balance',
    badgeLabel: 'Balance Patch',
    summary:
      'Ajuste en la resistencia al derribo y empujes para tanques Baluarte (Reinhardt, Sigma, Ramattra). Reducción de la duración del campo de inmortalidad de Baptiste.',
    developerIntro:
      'Ajustes destinados a mejorar la claridad de los duelos de frontline en torneos oficiales y reducir la frustración por habilidades que bloquean muertes instantáneas.',
    affectedHeroIds: ['reinhardt', 'sigma', 'ramattra', 'baptiste', 'kiriko'],
    heroChanges: [
      {
        heroId: 'baptiste',
        heroName: 'Baptiste',
        role: 'support',
        subrole: 'Táctico',
        overallImpact: 'nerf',
        abilities: [
          {
            abilityName: 'Campo de Inmortalidad',
            impact: 'nerf',
            summary: 'Duración reducida de 5.0s a 4.0s; enfriamiento mantenido en 25s.',
            previousValue: '5.0 segundos',
            newValue: '4.0 segundos',
          },
        ],
      },
      {
        heroId: 'reinhardt',
        heroName: 'Reinhardt',
        role: 'tank',
        subrole: 'Baluarte',
        overallImpact: 'buff',
        abilities: [
          {
            abilityName: 'Campo de Barrera',
            impact: 'buff',
            summary: 'Salud del escudo aumentada de 1400 a 1500 HP.',
            previousValue: '1400 HP',
            newValue: '1500 HP',
          },
        ],
      },
    ],
  },
];

/**
 * Obtiene todos los parches ordenados del más reciente al más antiguo
 */
export function getAllPatches(): PatchNote[] {
  return OVERWATCH_PATCHES.slice().sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

/**
 * Filtra los parches que afectaron a un héroe en específico
 */
export function getPatchesForHero(heroId: string): PatchNote[] {
  const targetId = heroId.toLowerCase();
  return getAllPatches().filter(p => p.affectedHeroIds.includes(targetId));
}
