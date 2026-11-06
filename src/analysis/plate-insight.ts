import { ZHI_CHONG } from "../constants/branch-relations";
import { getChangShengStage } from "../constants/chang-sheng";
import { DI_ZHI, ZHI_SAN_HE, ZHI_WU_XING } from "../constants/earthly-branches";
import { TIAN_JIANG } from "../constants/tian-jiang";
import { wuxingRelation } from "../constants/wuxing";
import type {
	Chuan,
	EarthBranch,
	Gender,
	HeavenlyStem,
	SanChuanDetail,
	TianJiangLinWei,
	TianJiangName,
} from "../types";
import { findLeiShenInSanChuan } from "./lei-shen";

/**
 * 十二天将临位详解。
 *
 * 逐位给出临位天将、天盘地支与地盘的关系（伏吟、返吟、三合、生克）及释义。
 */
export function getTianJiangLinWeiDetail(
	tianPan: EarthBranch[],
	tianJiangArr: TianJiangName[],
): TianJiangLinWei[] {
	const result: TianJiangLinWei[] = [];

	for (let i = 0; i < 12; i++) {
		const diZhi = DI_ZHI[i] as EarthBranch;
		const tianPanZhi = tianPan[i] as EarthBranch;
		const tianJiang = tianJiangArr[i] as TianJiangName;
		const tjInfo = TIAN_JIANG.find((tj) => tj.name === tianJiang);
		const diWx = ZHI_WU_XING[diZhi];
		const tianWx = ZHI_WU_XING[tianPanZhi];

		let relation = "";
		if (tianPanZhi === diZhi) {
			relation = "伏吟";
		} else if (ZHI_CHONG[tianPanZhi] === diZhi) {
			relation = "返吟";
		} else if (ZHI_SAN_HE[diZhi]?.includes(tianPanZhi)) {
			relation = "三合";
		} else {
			relation = wuxingRelation(tianWx, diWx) || "";
		}

		let desc = "";
		if (tjInfo) {
			desc = `${tianJiang}临${diZhi}，${tjInfo.desc}`;
			if (tianJiang === "贵人") {
				desc += `。贵人临${diZhi}，主有贵人相助`;
			} else if (tianJiang === "白虎") {
				desc += `。白虎临${diZhi}，主血光凶险`;
			} else if (tianJiang === "青龙") {
				desc += `。青龙临${diZhi}，主喜庆财利`;
			}
		}

		result.push({
			position: diZhi,
			tianJiang,
			tianPanZhi,
			diPanZhi: diZhi,
			relation,
			desc,
		});
	}

	return result;
}

/** 三传所临天将 */
export function getSanChuanTianJiang(
	sanChuan: Chuan,
	tianJiangArr: TianJiangName[],
	tianPan: EarthBranch[],
): { chu: string; zhong: string; mo: string } {
	return {
		chu: tianJiangArr[tianPan.indexOf(sanChuan.chu)] ?? "—",
		zhong: tianJiangArr[tianPan.indexOf(sanChuan.zhong)] ?? "—",
		mo: tianJiangArr[tianPan.indexOf(sanChuan.mo)] ?? "—",
	};
}

/** 三传五行 */
export function getSanChuanWuXing(sanChuan: Chuan): { chu: string; zhong: string; mo: string } {
	return {
		chu: ZHI_WU_XING[sanChuan.chu],
		zhong: ZHI_WU_XING[sanChuan.zhong],
		mo: ZHI_WU_XING[sanChuan.mo],
	};
}

/** 三传综合解读：地支、五行、天将、长生宫位、类神 */
export function getSanChuanDetail(
	sanChuan: Chuan,
	tianJiangArr: TianJiangName[],
	tianPan: EarthBranch[],
	dayGan: HeavenlyStem,
): SanChuanDetail {
	const leiShenMap = findLeiShenInSanChuan(sanChuan, dayGan);

	const buildDetail = (zhi: EarthBranch, lsName: string) => ({
		zhi,
		wuxing: ZHI_WU_XING[zhi],
		tianJiang: (tianJiangArr[tianPan.indexOf(zhi)] ?? "") as TianJiangName | "",
		changSheng: getChangShengStage(dayGan, zhi) ?? "",
		leiShen: lsName,
	});

	return {
		chu: buildDetail(sanChuan.chu, leiShenMap.chu),
		zhong: buildDetail(sanChuan.zhong, leiShenMap.zhong),
		mo: buildDetail(sanChuan.mo, leiShenMap.mo),
	};
}

/**
 * 年命与行年。
 *
 * 年命为出生年地支；行年自年命起，男顺女逆数至虚岁年龄。
 */
export function getXingNian(
	birthYearZhi: EarthBranch,
	age: number,
	gender: Gender,
): { nianMing: EarthBranch; xingNian: EarthBranch } {
	const birthIdx = DI_ZHI.indexOf(birthYearZhi);
	let xingNianIdx: number;
	if (gender === "男") {
		xingNianIdx = (birthIdx + age) % 12;
	} else {
		xingNianIdx = (birthIdx - age + 12 * 100) % 12;
	}
	return {
		nianMing: birthYearZhi,
		xingNian: DI_ZHI[xingNianIdx] as EarthBranch,
	};
}
