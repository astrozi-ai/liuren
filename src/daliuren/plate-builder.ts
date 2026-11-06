import { DI_ZHI, zhiIndex } from "../constants/earthly-branches";
import type { EarthBranch } from "../types";

/**
 * 月将加时起天盘。
 *
 * 将月将置于地盘时辰之位，其余地支依十二辰顺时针排满：
 * 天盘[i] 为地盘第 i 位（DI_ZHI[i]）上所临天盘地支。
 */
export function buildTianPan(yueJiangZhi: EarthBranch, shiZhi: EarthBranch): EarthBranch[] {
	const yueJiangIdx = zhiIndex(yueJiangZhi);
	const shiIdx = zhiIndex(shiZhi);
	return DI_ZHI.map((_, i) => DI_ZHI[(yueJiangIdx + i - shiIdx + 24) % 12] as EarthBranch);
}

/** 地盘子丑寅卯辰巳午未申酉戌亥，固定顺次 */
export function buildDiPan(): EarthBranch[] {
	return [...DI_ZHI];
}

/** 伏吟：天盘与地盘全同 */
export function isFuYin(tianPan: EarthBranch[]): boolean {
	return tianPan.every((zhi, i) => zhi === DI_ZHI[i]);
}

/** 返吟：天盘与地盘逐位对冲 */
export function isFanYin(tianPan: EarthBranch[]): boolean {
	return tianPan.every((zhi, i) => zhi === DI_ZHI[(i + 6) % 12]);
}
