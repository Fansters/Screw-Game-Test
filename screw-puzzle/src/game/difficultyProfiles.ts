/** Authoring targets, not invisible gameplay locks. Existing worlds retain
 * their historical generation inputs; Jungle Temple first uses this profile. */
export const EASY_PROFILE = Object.freeze({
    screwBudget: [120, 150] as const,
    openingExposure: [.30, .40] as const,
    typicalCoverDepth: [1, 2] as const,
    openingMatches: [3, 5] as const,
    plannedTrayPeak: 1,
    colors: ["red", "blue", "yellow", "purple", "pink", "cyan"] as const,
});

/** Autumn is the first world authored against the measured Medium targets. */
export const MEDIUM_PROFILE = Object.freeze({
 screwBudget: [165, 189] as const, openingExposure: [.20, .30] as const,
 typicalCoverDepth: [2, 4] as const, openingMatches: [1, 2] as const, plannedTrayPeak: 2,
});

/** Sakura Sanctuary first adopts this measured Hard authoring profile. */
export const HARD_PROFILE = Object.freeze({
 screwBudget: [198, 240] as const, openingExposure: [.10, .18] as const,
 typicalCoverDepth: [4, 6] as const, openingMatches: [1, 2] as const, plannedTrayPeak: 3,
});

/** Night landmarks: fewer openings and deeper physical reveals, same game rules. */
export const RAGE_PROFILE=Object.freeze({screwBudget:[140,160] as const,openingExposure:[.06,.10] as const,typicalCoverDepth:[5,8] as const,openingMatches:[1,2] as const,plannedTrayPeak:4});
