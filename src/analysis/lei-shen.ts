import { DI_ZHI, ZHI_WU_XING } from "../constants/earthly-branches";
import { GAN_JI_GONG, GAN_WU_XING } from "../constants/heavenly-stems";
import { LEI_SHEN_DEFS } from "../constants/lei-shen";
import { wuxingRelation } from "../constants/wuxing";
import type { Chuan, EarthBranch, HeavenlyStem, LeiShenDef } from "../types";

/**
 * 类神取法。
 *
 * 以日干五行对照十二地支五行生克分类：日干寄宫为自身，
 * 生我者父母、比和者兄弟、我克者妻财、我生者子孙、克我者官鬼。
 */
export function getLeiShen(dayGan: HeavenlyStem): LeiShenDef[] {
	const ganWx = GAN_WU_XING[dayGan];
	const result: LeiShenDef[] = [];

	for (const ls of LEI_SHEN_DEFS) {
		const matchedZhi: EarthBranch[] = [];
		for (const zhi of DI_ZHI) {
			const rel = wuxingRelation(ganWx, ZHI_WU_XING[zhi]);
			if (ls.category === "生我" && rel === "被生") matchedZhi.push(zhi);
			if (ls.category === "比" && rel === "比") matchedZhi.push(zhi);
			if (ls.category === "我克" && rel === "克") matchedZhi.push(zhi);
			if (ls.category === "我生" && rel === "生") matchedZhi.push(zhi);
			if (ls.category === "克我" && rel === "被克") matchedZhi.push(zhi);
		}
		result.push({ ...ls, zhiList: matchedZhi });
	}

	const self = result.find((ls) => ls.name === "日干类");
	if (self) self.zhiList = [GAN_JI_GONG[dayGan]];
	return result;
}

/** 三传地支的类神归类 */
export function findLeiShenInSanChuan(
	sanChuan: Chuan,
	dayGan: HeavenlyStem,
): { chu: string; zhong: string; mo: string } {
	const leiShen = getLeiShen(dayGan);

	const classify = (zhi: EarthBranch): string => {
		for (const ls of leiShen) {
			if (ls.zhiList.includes(zhi)) return ls.name;
		}
		return "无";
	};

	return {
		chu: classify(sanChuan.chu),
		zhong: classify(sanChuan.zhong),
		mo: classify(sanChuan.mo),
	};
}
