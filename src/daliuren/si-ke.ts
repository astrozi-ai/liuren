import { ZHI_WU_XING, zhiIndex } from "../constants/earthly-branches";
import { GAN_JI_GONG } from "../constants/heavenly-stems";
import { wuxingRelation } from "../constants/wuxing";
import type { EarthBranch, HeavenlyStem, Ke, KeDirection, KeGuanxi } from "../types";

/** 上下神生克关系：上克下、下贼上、上生下、下生上、比和 */
function calcKeRelation(
	shang: EarthBranch,
	xia: EarthBranch,
): { guanxi: KeGuanxi; direction: KeDirection } {
	const rel = wuxingRelation(ZHI_WU_XING[shang], ZHI_WU_XING[xia]);
	if (rel === "克") return { guanxi: "克", direction: "上克下" };
	if (rel === "被克") return { guanxi: "克", direction: "下贼上" };
	if (rel === "生") return { guanxi: "生", direction: "上生下" };
	if (rel === "被生") return { guanxi: "生", direction: "下生上" };
	return { guanxi: "比", direction: "比和" };
}

/**
 * 四课。
 *
 * 第一课：日干寄宫上神；第二课：第一课上神之上神；
 * 第三课：日支上神；第四课：第三课上神之上神。
 */
export function calculateSiKe(
	dayGan: HeavenlyStem,
	dayZhi: EarthBranch,
	tianPan: EarthBranch[],
): [Ke, Ke, Ke, Ke] {
	const ganJiGong = GAN_JI_GONG[dayGan];

	const ke1Shang = tianPan[zhiIndex(ganJiGong)] as EarthBranch;
	const ke2Shang = tianPan[zhiIndex(ke1Shang)] as EarthBranch;
	const ke3Shang = tianPan[zhiIndex(dayZhi)] as EarthBranch;
	const ke4Shang = tianPan[zhiIndex(ke3Shang)] as EarthBranch;

	return [
		{ shang: ke1Shang, xia: ganJiGong, label: "日干阳神", ...calcKeRelation(ke1Shang, ganJiGong) },
		{ shang: ke2Shang, xia: ke1Shang, label: "日干阴神", ...calcKeRelation(ke2Shang, ke1Shang) },
		{ shang: ke3Shang, xia: dayZhi, label: "日支阳神", ...calcKeRelation(ke3Shang, dayZhi) },
		{ shang: ke4Shang, xia: ke3Shang, label: "日支阴神", ...calcKeRelation(ke4Shang, ke3Shang) },
	];
}

/** 课有克：上克下或下贼上 */
export function hasKe(ke: Ke): boolean {
	return ke.direction === "上克下" || ke.direction === "下贼上";
}

/**
 * 四课不全判定。
 *
 * 第一课上神 = 日支，则第二课与第三课重复；
 * 第三课上神 = 日干寄宫，则第四课与第一课重复。
 */
export function checkSiKeBuQuan(
	siKe: readonly Ke[],
	dayGan: HeavenlyStem,
	dayZhi: EarthBranch,
): { isBuQuan: boolean; reason: string } {
	const ganJiGong = GAN_JI_GONG[dayGan];

	if (siKe[0]?.shang === dayZhi) {
		return {
			isBuQuan: true,
			reason: `第一课上神${siKe[0]?.shang}=日支${dayZhi}，第二课与第三课重复`,
		};
	}

	if (siKe[2]?.shang === ganJiGong) {
		return {
			isBuQuan: true,
			reason: `第三课上神${siKe[2]?.shang}=日干寄宫${ganJiGong}，第四课与第一课重复`,
		};
	}

	return { isBuQuan: false, reason: "" };
}
