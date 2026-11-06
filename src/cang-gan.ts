import { EarthBranch as TymeEarthBranch } from "tyme4ts";
import type { EarthBranch, HeavenlyStem } from "./types";

/**
 * 地支藏干（本气 / 中气 / 余气）。
 *
 * 干支标准数据直接取自 tyme4ts，本包不自建藏干表：
 * 子藏癸，丑藏己癸辛，寅藏甲丙戊，卯藏乙，辰藏戊乙癸，巳藏丙庚戊，
 * 午藏丁己，未藏己丁乙，申藏庚壬戊，酉藏辛，戌藏戊辛丁，亥藏壬甲。
 */
export function getCangGan(zhi: EarthBranch): HeavenlyStem[] {
	return TymeEarthBranch.fromName(zhi)
		.getHideHeavenStems()
		.map((s) => s.getName() as HeavenlyStem);
}

/** 藏干本气（第一个藏干） */
export function getBenQi(zhi: EarthBranch): HeavenlyStem | "" {
	return getCangGan(zhi)[0] ?? "";
}

/** 藏干中气（第二个藏干，四正无中气返回空） */
export function getCangGanZhongQi(zhi: EarthBranch): HeavenlyStem | "" {
	return getCangGan(zhi)[1] ?? "";
}

/** 藏干余气（第三个藏干，不足返回空） */
export function getYuQi(zhi: EarthBranch): HeavenlyStem | "" {
	return getCangGan(zhi)[2] ?? "";
}
