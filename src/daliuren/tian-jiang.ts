import { YANG_GUI, YIN_GUI } from "../constants/de-sha";
import { TIAN_JIANG } from "../constants/tian-jiang";
import type { EarthBranch, HeavenlyStem, TianJiangName } from "../types";

/** 昼占时支：卯辰巳午未申酉；其余（戌亥子丑寅）为夜占 */
const DAY_BRANCHES: ReadonlySet<string> = new Set(["卯", "辰", "巳", "午", "未", "申", "酉"]);

export function isDaytime(hourBranch: EarthBranch): boolean {
	return DAY_BRANCHES.has(hourBranch);
}

/** 贵人定局：昼占用阳贵，夜占用阴贵 */
export function getGuiRenZhi(dayGan: HeavenlyStem, hourBranch: EarthBranch): EarthBranch {
	return isDaytime(hourBranch) ? YANG_GUI[dayGan] : YIN_GUI[dayGan];
}

/** 贵人顺行位：贵人临地盘亥子丑寅卯辰（位次 0-4、11）顺行，其余逆行 */
const SHUN_POSITIONS: ReadonlySet<number> = new Set([0, 1, 2, 3, 4, 11]);

export function getGuiRenDirection(guiPosOnEarth: number): "顺" | "逆" {
	return SHUN_POSITIONS.has(guiPosOnEarth) ? "顺" : "逆";
}

/**
 * 十二天将排布。
 *
 * 贵人起于地盘 guiPosOnEarth 位，按十二天将固定次序顺排或逆排，
 * 返回 tianJiangArr[i] = 临地盘第 i 位的天将名。
 */
export function arrangeTianJiang(guiPosOnEarth: number): TianJiangName[] {
	const result: TianJiangName[] = new Array(TIAN_JIANG.length);
	if (getGuiRenDirection(guiPosOnEarth) === "顺") {
		for (let i = 0; i < TIAN_JIANG.length; i++) {
			result[(guiPosOnEarth + i) % 12] = TIAN_JIANG[i]?.name as TianJiangName;
		}
	} else {
		for (let i = 0; i < TIAN_JIANG.length; i++) {
			result[(guiPosOnEarth - i + 24) % 12] = TIAN_JIANG[i]?.name as TianJiangName;
		}
	}
	return result;
}

/** 按贵人所临地盘位次得到天将排布与顺逆（排盘常用组合） */
export function resolveTianJiang(
	guiZhi: EarthBranch,
	tianPan: EarthBranch[],
): { tianJiangArr: TianJiangName[]; guiDirection: "顺" | "逆"; guiPosOnEarth: number } {
	const guiPosOnEarth = tianPan.indexOf(guiZhi);
	return {
		guiPosOnEarth,
		guiDirection: getGuiRenDirection(guiPosOnEarth),
		tianJiangArr: arrangeTianJiang(guiPosOnEarth),
	};
}
