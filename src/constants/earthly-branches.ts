import type { EarthBranch, WuXing, YinYang, ZhiType } from "../types";

/** 十二地支序表（索引即地盘位次：子=0 … 亥=11） */
export const DI_ZHI: readonly EarthBranch[] = [
	"子",
	"丑",
	"寅",
	"卯",
	"辰",
	"巳",
	"午",
	"未",
	"申",
	"酉",
	"戌",
	"亥",
];

/** 地支五行 */
export const ZHI_WU_XING: Record<EarthBranch, WuXing> = {
	子: "水",
	丑: "土",
	寅: "木",
	卯: "木",
	辰: "土",
	巳: "火",
	午: "火",
	未: "土",
	申: "金",
	酉: "金",
	戌: "土",
	亥: "水",
};

/** 地支阴阳 */
export const ZHI_YIN_YANG: Record<EarthBranch, YinYang> = {
	子: "阳",
	丑: "阴",
	寅: "阳",
	卯: "阴",
	辰: "阳",
	巳: "阴",
	午: "阳",
	未: "阴",
	申: "阳",
	酉: "阴",
	戌: "阳",
	亥: "阴",
};

/** 孟仲季：孟 = 寅申巳亥（四长生），仲 = 子午卯酉（四正），季 = 辰戌丑未（四墓库） */
export const ZHI_TYPE: Record<EarthBranch, ZhiType> = {
	寅: "孟",
	申: "孟",
	巳: "孟",
	亥: "孟",
	子: "仲",
	午: "仲",
	卯: "仲",
	酉: "仲",
	辰: "季",
	戌: "季",
	丑: "季",
	未: "季",
};

export const ZHI_SAN_HE: Record<EarthBranch, string> = {
	子: "申辰",
	申: "子辰",
	辰: "申子",
	寅: "午戌",
	午: "寅戌",
	戌: "寅午",
	巳: "酉丑",
	酉: "巳丑",
	丑: "巳酉",
	亥: "卯未",
	卯: "亥未",
	未: "亥卯",
};

/** 四组三合局整体 */
export const SAN_HE_GROUPS: readonly string[][] = [
	["申", "子", "辰"],
	["寅", "午", "戌"],
	["巳", "酉", "丑"],
	["亥", "卯", "未"],
];

/** 地支藏干（本气、中气、余气依次排列） */
/** 地支序号（子=0 … 亥=11），未知返回 -1 */
export function zhiIndex(zhi: string): number {
	return DI_ZHI.indexOf(zhi as EarthBranch);
}

/** 从地支 from 顺数到地支 to 的步数（0-11） */
export function zhiDistance(from: string, to: string): number {
	return (zhiIndex(to) - zhiIndex(from) + 12) % 12;
}
