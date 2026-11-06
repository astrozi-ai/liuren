import type { EarthBranch } from "../types";

/** 地支六冲 */
export const ZHI_CHONG: Record<EarthBranch, EarthBranch> = {
	子: "午",
	丑: "未",
	寅: "申",
	卯: "酉",
	辰: "戌",
	巳: "亥",
	午: "子",
	未: "丑",
	申: "寅",
	酉: "卯",
	戌: "辰",
	亥: "巳",
};

/** 地支三刑 */
export const ZHI_XING: Partial<Record<EarthBranch, EarthBranch>> = {
	子: "卯",
	卯: "子",
	寅: "巳",
	巳: "申",
	申: "寅",
	丑: "戌",
	戌: "未",
	未: "丑",
	辰: "辰",
	午: "午",
	酉: "酉",
	亥: "亥",
};

/** 自刑四支 */
export const ZHI_ZI_XING: ReadonlySet<EarthBranch> = new Set(["辰", "午", "酉", "亥"]);

/**
 * 地支六合
 *
 * 口诀：子丑合土、寅亥合木、卯戌合火、辰酉合金、巳申合水、午未合太阳太阴。
 */
export const ZHI_LIU_HE: Record<EarthBranch, { he: EarthBranch; wuxing: string }> = {
	子: { he: "丑", wuxing: "土" },
	丑: { he: "子", wuxing: "土" },
	寅: { he: "亥", wuxing: "木" },
	亥: { he: "寅", wuxing: "木" },
	卯: { he: "戌", wuxing: "火" },
	戌: { he: "卯", wuxing: "火" },
	辰: { he: "酉", wuxing: "金" },
	酉: { he: "辰", wuxing: "金" },
	巳: { he: "申", wuxing: "水" },
	申: { he: "巳", wuxing: "水" },
	午: { he: "未", wuxing: "火" },
	未: { he: "午", wuxing: "火" },
};

/** 地支六害：子未害、丑午害、寅巳害、卯辰害、申亥害、酉戌害 */
export const ZHI_LIU_HAI: Record<EarthBranch, EarthBranch> = {
	子: "未",
	未: "子",
	丑: "午",
	午: "丑",
	寅: "巳",
	巳: "寅",
	卯: "辰",
	辰: "卯",
	申: "亥",
	亥: "申",
	酉: "戌",
	戌: "酉",
};

/** 地支相破：子酉破、丑辰破、寅亥破、卯午破、巳申破、未戌破 */
export const ZHI_PO: Record<EarthBranch, EarthBranch> = {
	子: "酉",
	酉: "子",
	丑: "辰",
	辰: "丑",
	寅: "亥",
	亥: "寅",
	卯: "午",
	午: "卯",
	巳: "申",
	申: "巳",
	未: "戌",
	戌: "未",
};

/** 地支暗合：寅丑暗合（寅中甲与丑中己合）、亥午暗合（亥中壬与午中丁合） */
export const ZHI_AN_HE: Partial<Record<EarthBranch, EarthBranch>> = {
	寅: "丑",
	丑: "寅",
	亥: "午",
	午: "亥",
};
