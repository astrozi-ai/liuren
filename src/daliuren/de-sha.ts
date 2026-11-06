import { SixtyCycle } from "tyme4ts";
import { lunarMonthBranch } from "../calendar";
import { ZHI_AN_HE, ZHI_CHONG, ZHI_LIU_HE } from "../constants/branch-relations";
import {
	HUA_GAI,
	JIE_SHA,
	RI_DE,
	TAO_HUA,
	TIAN_DE,
	YANG_GUI,
	YI_MA,
	YIN_GUI,
	YUE_DE,
	ZAI_SHA,
} from "../constants/de-sha";
import { ZHI_WU_XING, zhiIndex } from "../constants/earthly-branches";
import { GAN_WU_HE } from "../constants/heavenly-stems";
import { wuxingRelation } from "../constants/wuxing";
import type { DeShaInfo, EarthBranch, HeavenlyStem, KongWangDetail, WuXing } from "../types";
import { isDaytime } from "./tian-jiang";

/**
 * 日旬空亡。
 *
 * 直接取 tyme4ts 六十甲子的空亡两支：
 * 甲子旬中戌亥空，甲戌旬中申酉空，甲申旬中午未空，
 * 甲午旬中辰巳空，甲辰旬中寅卯空，甲寅旬中子丑空。
 */
export function getXunKong(dayGan: HeavenlyStem, dayZhi: EarthBranch): [EarthBranch, EarthBranch] {
	const extra = SixtyCycle.fromName(`${dayGan}${dayZhi}`).getExtraEarthBranches();
	return [extra[0]?.getName() as EarthBranch, extra[1]?.getName() as EarthBranch];
}

/**
 * 真空 / 假空判定。
 *
 * 真空（死空）：空亡支无冲、无合、非日干禄神、非日支驿马，且月令休囚。
 * 假空（活空）：被冲、被合（六合或暗合）或为日干禄神、日支驿马，
 * 或得月令生助，虽空而有气。
 */
export function getKongWangDetail(
	dayGan: HeavenlyStem,
	dayZhi: EarthBranch,
	tianPan: EarthBranch[],
	lunarMonth: number,
): KongWangDetail[] {
	const kwList = getXunKong(dayGan, dayZhi);
	const luZhi = RI_DE[dayGan];
	const maZhi = YI_MA[dayZhi];

	const monthZhi = lunarMonthBranch(lunarMonth);
	const monthWx = ZHI_WU_XING[monthZhi];

	return kwList.map((zhi) => {
		const zhiWx = ZHI_WU_XING[zhi];
		const reasons: string[] = [];

		const chongZhi = ZHI_CHONG[zhi];
		if (tianPan[zhiIndex(chongZhi)] !== chongZhi) {
			reasons.push(`被${chongZhi}冲`);
		}

		const liuHe = ZHI_LIU_HE[zhi]?.he;
		if (liuHe && tianPan[zhiIndex(liuHe)] === liuHe) {
			reasons.push(`与${liuHe}合`);
		}

		const anHe = ZHI_AN_HE[zhi];
		if (anHe && tianPan[zhiIndex(anHe)] === anHe) {
			reasons.push(`与${anHe}暗合`);
		}

		if (zhi === luZhi) reasons.push("为日干禄神");
		if (zhi === maZhi) reasons.push("为日支驿马");

		const monthRel = wuxingRelation(monthWx, zhiWx);
		if (monthRel === "生" || monthRel === "比") {
			reasons.push(`月令${monthZhi}（${monthWx}）${monthRel}${zhiWx}，有气`);
		}

		const isZhenKong = reasons.length === 0;

		return {
			zhi,
			isZhenKong,
			reason: isZhenKong ? "真空（月令休囚，无冲无合非禄马）" : `假空（${reasons.join("，")}）`,
		};
	});
}

/**
 * 天干五合化气条件判断。
 *
 * 五合化气需月令生助化神（月令五行生或比合化五行）。
 */
export function canHuaQi(gan1: HeavenlyStem, gan2: HeavenlyStem, lunarMonth: number): boolean {
	const heInfo = GAN_WU_HE[gan1];
	if (!heInfo || heInfo.he !== gan2) return false;

	const huaQiWx = heInfo.huaQi as WuXing;
	const monthWx = ZHI_WU_XING[lunarMonthBranch(lunarMonth)];
	const rel = wuxingRelation(monthWx, huaQiWx);
	return rel === "生" || rel === "比";
}

/** 德煞总览：旬空、天月日德、驿马、桃花、华盖、劫煞、灾煞、天乙贵人、日干五合 */
export function getDeShaInfo(
	dayGan: HeavenlyStem,
	dayZhi: EarthBranch,
	hourBranch: EarthBranch,
	lunarMonth: number,
	tianPan: EarthBranch[],
): DeShaInfo {
	const month = Math.abs(lunarMonth);

	return {
		kongWang: getXunKong(dayGan, dayZhi),
		kongWangDetail: getKongWangDetail(dayGan, dayZhi, tianPan, lunarMonth),
		tianDe: TIAN_DE[month] ?? "",
		yueDe: YUE_DE[month] ?? "",
		riDe: RI_DE[dayGan],
		yiMa: YI_MA[dayZhi],
		taoHua: TAO_HUA[dayZhi],
		huaGai: HUA_GAI[dayZhi],
		jieSha: JIE_SHA[dayZhi],
		zaiSha: ZAI_SHA[dayZhi],
		tianYiGuiRen: isDaytime(hourBranch) ? YANG_GUI[dayGan] : YIN_GUI[dayGan],
		ganWuHe: GAN_WU_HE[dayGan],
		lunarMonth,
	};
}
