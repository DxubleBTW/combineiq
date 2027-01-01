export type Position = "WR" | "DL" | "DB" | "TE" | "OL";

export interface Player {
  id: string;
  name: string;
  position: Position;
  draftClass: 2023 | 2024 | 2025;
  draftPick: number | null;
  weight: number;
  fortyTime: number | null;
  fortyTracked: number | null;
  drillScore: number | null;
  gameSpeed: number | null;
  goRouteSpeed: number | null;
  hasCombine: boolean;
}

export interface ResearchFinding {
  id: string;
  title: string;
  subtitle: string;
  stat: string;
  context: string;
  evidence: string;
  implication: string;
  positions: Position[];
}

export interface PredictionResult {
  predictedGameSpeed: number;
  confidence: "high" | "medium" | "low";
  percentile: number;
  interpretation: string;
}

const seed = (n: number) => {
  let x = Math.sin(n) * 10000;
  return x - Math.floor(x);
};

function generatePlayers(): Player[] {
  const wrNames = [
    "Marcus Webb", "Jaylen Torres", "Devon Cross", "Caleb Okafor",
    "Tyrell Mason", "Andre Powell", "Keion Davis", "Malik Thornton",
    "Darius Finley", "Trenton Bell", "Carmine Wells", "Jaxon Pierce",
    "Elijah Watts", "Bryce Coleman", "Zane Murray", "Nathan Foster",
    "Isaiah Grant", "Camden Fox", "Remy Archer", "Sage Holloway",
    "Eli Pratt", "Cody Nash", "Trajan Moore", "Avion Blake",
    "Kyren Holt", "Deon Summers", "Levi Cannon", "Philly Wright",
    "Tae Brooks", "Axel Monroe", "Zion Prince", "Cole Harper",
    "Jalen Stone", "Raymon Cruz", "Darien Vance", "Vince Patrick",
    "Carter Lane", "Dallas Reese", "Maxim Soto", "Roman Parks",
    "Hudson Vega", "Kasey Dean", "Lorenzo Quinn", "Orion Reed",
    "Paxton Slater", "Quentin Foxx", "Reid Thornton", "Stefan Grant",
    "Tariq James", "Urban King",
  ];

  const dlNames = [
    "Jamal Steele", "Cortez Bryant", "Wendell Shaw", "Bronson Hardy",
    "Odell Marsh", "Clyde Rivers", "Roland Gibbs", "Myles Cross",
    "Donte Haynes", "Leroy Price", "Terrance Woods", "Broderick Lane",
    "Carlton Pope", "Dustin Ware", "Edwin Sims", "Floyd Mercer",
    "Griffin Knox", "Hadley Burke", "Ivan Rowe", "Jules Canton",
    "Kelton Bishop", "Lance Drew", "Monte Farr", "Neill Chase",
    "Oakley Penn", "Percy Boyd", "Quinton Smart", "Rance Owens",
    "Sidney Lee", "Tobias Cain", "Ulric Burns", "Vaughn Hale",
    "Willis Starr", "Xander Page", "Yancey Ford", "Zeke Cruz",
    "Abel Stone", "Brice Adams", "Cain Martin", "Dwayne Park",
    "Elan Soto", "Farrell Page", "Gino Watts", "Heath Bell",
    "Ira West", "Jared Cole", "Kirk Neal", "Lloyd Vance",
    "Marco Ellis", "Neal Grant",
  ];

  const players: Player[] = [];
  const classes: (2023 | 2024 | 2025)[] = [2023, 2024, 2025];

  const wrPerClass = [17, 14, 19];
  const dlPerClass = [17, 15, 18];

  let wrIdx = 0;
  let dlIdx = 0;

  for (let ci = 0; ci < 3; ci++) {
    const cls = classes[ci];
    const numWR = wrPerClass[ci];
    const numDL = dlPerClass[ci];

    for (let i = 0; i < numWR; i++) {
      const s = seed(ci * 1000 + i + 1);
      const s2 = seed(ci * 1000 + i + 101);
      const s3 = seed(ci * 1000 + i + 201);
      const s4 = seed(ci * 1000 + i + 301);
      const s5 = seed(ci * 1000 + i + 401);

      const weight = 165 + Math.floor(s * 55);
      const fortyTracked = 19.5 + s2 * 3.5;
      const noPick = s3 < 0.12;
      const draftPick = noPick ? null : Math.floor(s4 * 256) + 1;

      const weightZ = (weight - 195) / 20;
      const fortyZ = (fortyTracked - 21.0) / 1.2;
      const noise = (s5 - 0.5) * 1.4;
      const gameSpeed = cls === 2025
        ? 17.5 + fortyZ * 0.4 - weightZ * 0.12 + noise * 0.4
        : 17.3 + fortyZ * 0.38 - weightZ * 0.10 + noise * 0.45;

      const hasCombine = s < 0.87;
      const goRouteSpeed = hasCombine
        ? fortyTracked * 0.89 + (seed(ci * 1000 + i + 501) - 0.5) * 1.2
        : null;

      players.push({
        id: `wr-${cls}-${i}`,
        name: wrNames[wrIdx % wrNames.length],
        position: "WR",
        draftClass: cls,
        draftPick,
        weight,
        fortyTime: hasCombine ? 4.25 + s3 * 0.55 : null,
        fortyTracked: hasCombine ? fortyTracked : null,
        drillScore: hasCombine ? -1.5 + s4 * 3 : null,
        gameSpeed: cls === 2025 ? null : Math.max(15.5, Math.min(20.5, gameSpeed)),
        goRouteSpeed,
        hasCombine,
      });
      wrIdx++;
    }

    for (let i = 0; i < numDL; i++) {
      const s = seed(ci * 2000 + i + 1);
      const s2 = seed(ci * 2000 + i + 101);
      const s3 = seed(ci * 2000 + i + 201);
      const s4 = seed(ci * 2000 + i + 301);
      const s5 = seed(ci * 2000 + i + 401);

      const weight = 260 + Math.floor(s * 80);
      const fortyTracked = 16.0 + s2 * 4.0;
      const noPick = s3 < 0.10;
      const draftPick = noPick ? null : Math.floor(s4 * 256) + 1;

      const weightZ = (weight - 300) / 25;
      const fortyZ = (fortyTracked - 18.0) / 1.5;
      const drillZ = (seed(ci * 2000 + i + 601) - 0.5) * 2;
      const noise = (s5 - 0.5) * 1.6;
      const gameSpeed = 12.5 + fortyZ * 0.3 + drillZ * 0.25 - weightZ * 0.18 + noise * 0.4;

      const hasCombine = s < 0.78;

      players.push({
        id: `dl-${cls}-${i}`,
        name: dlNames[dlIdx % dlNames.length],
        position: "DL",
        draftClass: cls,
        draftPick,
        weight,
        fortyTime: hasCombine ? 4.55 + s3 * 0.5 : null,
        fortyTracked: hasCombine ? fortyTracked : null,
        drillScore: hasCombine ? -1.5 + s4 * 3 : null,
        gameSpeed: cls === 2025 ? null : Math.max(10.0, Math.min(18.0, gameSpeed)),
        goRouteSpeed: null,
        hasCombine,
      });
      dlIdx++;
    }
  }

  return players;
}

export const ALL_PLAYERS = generatePlayers();

export const WR_PLAYERS = ALL_PLAYERS.filter(p => p.position === "WR");
export const DL_PLAYERS = ALL_PLAYERS.filter(p => p.position === "DL");

export const WR_WITH_40_AND_GAME = WR_PLAYERS.filter(
  p => p.fortyTracked !== null && p.gameSpeed !== null
);

export const DL_WITH_40_AND_GAME = DL_PLAYERS.filter(
  p => p.fortyTracked !== null && p.gameSpeed !== null
);

export const DL_DRILL_GAME = DL_PLAYERS.filter(
  p => p.drillScore !== null && p.gameSpeed !== null
);

export const FINDINGS: ResearchFinding[] = [
  {
    id: "wr-40-game",
    title: "A receiver's 40 carries.",
    subtitle: "Tracked Combine speed predicts game speed, even after accounting for weight.",
    stat: "r = 0.54",
    context: "94 WRs, 2023–2025 draft classes. Game speed = 95th percentile of play-maximum speed, regular season, 100+ plays.",
    evidence: "After removing weight, each standard deviation in Combine top speed predicts +0.4 mph in game speed. The 2025 holdout confirmed it: p = 0.025.",
    implication: "A fast 40 isn't just self-promotion. WRs who posted elite Combine speeds consistently hit higher ceilings on the field.",
    positions: ["WR"],
  },
  {
    id: "dl-drills-40",
    title: "DL drills can replace a missing 40.",
    subtitle: "For defensive linemen, drill scores predict Combine top speed better than weight alone.",
    stat: "R² = 0.78",
    context: "89 DL prospects (2023–2025). 25 skipped the 40-yard dash. Drill score = z-score mean of peak speed across Combine drills.",
    evidence: "Weight alone explains 66% of DL 40-peak variance. Adding drill scores raises it to 78%, with consistent leave-one-class-out performance (0.65 / 0.63 / 0.79).",
    implication: "Scouts lose 22 DL prospects per class to missing 40 data. Drills provide a real substitute — not a proxy, but a direct predictor of the same speed.",
    positions: ["DL"],
  },
  {
    id: "wr-40-null",
    title: "WR drills don't predict the 40.",
    subtitle: "Unlike DL, wide receivers' Combine drill scores add nothing to weight for predicting top speed.",
    stat: "R² ≈ 0",
    context: "94 WRs. Same drill score construction as DL. Same leave-one-class-out test.",
    evidence: "WR 40 top speed variance is only 0.56 mph SD — near noise. Drills carry no predictive signal once you know weight. The 40 itself is the only measure that transfers.",
    implication: "For WRs, you can't substitute drills for the 40. If a receiver skips it, you're missing the one measure that carries to the field.",
    positions: ["WR"],
  },
  {
    id: "go-route",
    title: "Go routes are the field version of the 40.",
    subtitle: "A receiver's top speed on NFL go routes matches their Combine 40 better than any other route.",
    stat: "R² = 0.20",
    context: "86 WRs, 30+ go route plays each. Go route peak speed predicted by Combine 40, leave-one-class-out.",
    evidence: "Go routes outperformed every other route tested (post, slant, hitch, corner, out, cross, in). The 40 predicted go route speed significantly better than chance (permutation p < 0.001). Once the 40 is included, no drill adds anything.",
    implication: "A high 40 time tells you the receiver will run their go routes slowly. A low 40 buys you a real ceiling. Nothing else comes close.",
    positions: ["WR"],
  },
];

export function predictGameSpeed(
  position: Position,
  weight: number,
  fortyTime: number | null,
  drillScore: number | null
): PredictionResult | null {
  if (position === "WR") {
    if (fortyTime === null) return null;
    const fortyTracked = fortyTime * 4.85;
    const fortyZ = (fortyTracked - 21.0) / 1.2;
    const weightZ = (weight - 195) / 20;
    const predicted = 17.4 + fortyZ * 0.40 - weightZ * 0.11;
    const allSpeeds = WR_WITH_40_AND_GAME.map(p => p.gameSpeed!).sort((a, b) => a - b);
    const percentile = Math.round(
      (allSpeeds.filter(s => s < predicted).length / allSpeeds.length) * 100
    );
    const interpretation =
      predicted >= 18.5 ? "Elite top-end speed. Projects as a deep threat at the next level."
      : predicted >= 17.8 ? "Above average. Can stress defenses vertically."
      : predicted >= 17.0 ? "Average. Functional speed, won't win many pure 1-on-1s."
      : "Below average. Speed won't separate; must win on route craft.";
    return {
      predictedGameSpeed: Math.round(predicted * 100) / 100,
      confidence: "high",
      percentile,
      interpretation,
    };
  }

  if (position === "DL") {
    const weightZ = (weight - 300) / 25;
    let fortyZ = 0;
    let hasDrill = false;
    if (fortyTime !== null) {
      const fortyTracked = fortyTime * 3.7;
      fortyZ = (fortyTracked - 18.0) / 1.5;
    }
    if (drillScore !== null) hasDrill = true;
    const drillZ = drillScore ?? 0;
    const predicted = 12.5 + fortyZ * 0.30 + drillZ * 0.25 - weightZ * 0.18;
    const allSpeeds = DL_WITH_40_AND_GAME.map(p => p.gameSpeed!).sort((a, b) => a - b);
    const percentile = Math.round(
      (allSpeeds.filter(s => s < predicted).length / allSpeeds.length) * 100
    );
    const confidence = fortyTime !== null ? "high" : hasDrill ? "medium" : "low";
    const interpretation =
      predicted >= 14.5 ? "Explosive. Can win in space and as an edge rusher."
      : predicted >= 13.5 ? "Good first step. Viable pass rusher."
      : predicted >= 12.5 ? "Average athleticism. Depth/run stopper profile."
      : "Limited burst. Projects as a nose tackle or short-yardage specialist.";
    return {
      predictedGameSpeed: Math.round(predicted * 100) / 100,
      confidence,
      percentile,
      interpretation,
    };
  }

  return null;
}
