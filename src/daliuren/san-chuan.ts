import { ZHI_CHONG, ZHI_XING, ZHI_ZI_XING } from "../constants/branch-relations";
import { YI_MA } from "../constants/de-sha";
import {
	DI_ZHI,
	ZHI_TYPE,
	ZHI_WU_XING,
	ZHI_YIN_YANG,
	zhiIndex,
} from "../constants/earthly-branches";
import { GAN_JI_GONG, GAN_WU_HE, GAN_WU_XING, GAN_YIN_YANG } from "../constants/heavenly-stems";
import { wuxingRelation } from "../constants/wuxing";
import type { Chuan, ChuanDraft, EarthBranch, HeavenlyStem, Ke } from "../types";
import { isFanYin, isFuYin } from "./plate-builder";
import { hasKe } from "./si-ke";

/** 取刑位：自刑取冲，无刑取本位 */
function xingOrChong(zhi: EarthBranch): EarthBranch {
	if (ZHI_ZI_XING.has(zhi)) return ZHI_CHONG[zhi];
	return ZHI_XING[zhi] ?? zhi;
}

/** 六冲 */
function chong(zhi: EarthBranch): EarthBranch {
	return ZHI_CHONG[zhi];
}

// ---- 第一门：贼克法 -------------------------------------------------------

/** 四课仅一处克贼：下贼上为重审课，上克下为元首课 */
function zeiKe(siKe: readonly Ke[]): ChuanDraft | null {
	const zeiList = siKe.filter((ke) => ke.direction === "下贼上");
	if (zeiList.length === 1) {
		const ke = zeiList[0] as Ke;
		return {
			chu: ke.shang,
			zhong: "",
			mo: "",
			men: "贼克",
			desc: `四课中第${siKe.indexOf(ke) + 1}课下贼上，取上神${ke.shang}为初传（重审课）`,
		};
	}
	const keList = siKe.filter((ke) => ke.direction === "上克下");
	if (keList.length === 1) {
		const ke = keList[0] as Ke;
		return {
			chu: ke.shang,
			zhong: "",
			mo: "",
			men: "贼克",
			desc: `四课中第${siKe.indexOf(ke) + 1}课上克下，取上神${ke.shang}为初传（元首课）`,
		};
	}
	return null;
}

// ---- 第二门：比用法 -------------------------------------------------------

/** 多处克贼：取与日干同阴阳之上神为初传（知一课）；贼上优先 */
function biYong(siKe: readonly Ke[], dayGan: HeavenlyStem): ChuanDraft | null {
	const ganYy = GAN_YIN_YANG[dayGan];

	const zeiList = siKe.filter((ke) => ke.direction === "下贼上");
	const keList = siKe.filter((ke) => ke.direction === "上克下");

	if (zeiList.length > 1) {
		const matched = zeiList.filter((ke) => ZHI_YIN_YANG[ke.shang] === ganYy);
		if (matched.length === 1) {
			const ke = matched[0] as Ke;
			return {
				chu: ke.shang,
				zhong: "",
				mo: "",
				men: "比用",
				desc: `多课下贼上，取与日干同阴阳（${ganYy}）的上神${ke.shang}为初传（知一课）`,
			};
		}
		if (matched.length > 1) return null;
		const opposite = zeiList.filter((ke) => ZHI_YIN_YANG[ke.shang] !== ganYy);
		if (opposite.length === 1) {
			const ke = opposite[0] as Ke;
			return {
				chu: ke.shang,
				zhong: "",
				mo: "",
				men: "比用",
				desc: `多课下贼上无同阴阳者，取异阴阳上神${ke.shang}为初传（知一课）`,
			};
		}
		return null;
	}

	if (zeiList.length === 1) {
		const ke = zeiList[0] as Ke;
		return {
			chu: ke.shang,
			zhong: "",
			mo: "",
			men: "比用",
			desc: `下贼上优先，取上神${ke.shang}为初传（重审课）`,
		};
	}

	if (keList.length > 1) {
		const matched = keList.filter((ke) => ZHI_YIN_YANG[ke.shang] === ganYy);
		if (matched.length === 1) {
			const ke = matched[0] as Ke;
			return {
				chu: ke.shang,
				zhong: "",
				mo: "",
				men: "比用",
				desc: `多课上克下，取与日干同阴阳（${ganYy}）的上神${ke.shang}为初传（知一课）`,
			};
		}
		if (matched.length > 1) return null;
		const opposite = keList.filter((ke) => ZHI_YIN_YANG[ke.shang] !== ganYy);
		if (opposite.length === 1) {
			const ke = opposite[0] as Ke;
			return {
				chu: ke.shang,
				zhong: "",
				mo: "",
				men: "比用",
				desc: `多课上克下无同阴阳者，取异阴阳上神${ke.shang}为初传（知一课）`,
			};
		}
	}

	return null;
}

// ---- 第三门：涉害法 -------------------------------------------------------

/** 涉害深浅：上神自地盘本位顺行至下神位，途中上神五行所克之数 */
function calcSheHaiDepth(shang: EarthBranch, xia: EarthBranch): number {
	const shangWx = ZHI_WU_XING[shang];
	const shangIdx = zhiIndex(shang);
	const xiaIdx = zhiIndex(xia);
	let depth = 0;
	for (let i = 1; i <= 12; i++) {
		const idx = (shangIdx + i) % 12;
		if (idx === xiaIdx) break;
		const posWx = ZHI_WU_XING[DI_ZHI[idx] as EarthBranch];
		if (wuxingRelation(shangWx, posWx) === "克") {
			depth++;
		}
	}
	return depth;
}

/** 比用不能决：较涉害深浅，深者优先；同深取孟仲季（孟 > 仲 > 季） */
function sheHai(siKe: readonly Ke[], dayGan: HeavenlyStem): ChuanDraft | null {
	const ganYy = GAN_YIN_YANG[dayGan];

	const allKeZei = siKe.filter((ke) => hasKe(ke));
	if (allKeZei.length <= 1) return null;

	let candidates = allKeZei.filter((ke) => ZHI_YIN_YANG[ke.shang] === ganYy);
	if (candidates.length === 0) candidates = allKeZei;
	if (candidates.length === 1) {
		const ke = candidates[0] as Ke;
		return {
			chu: ke.shang,
			zhong: "",
			mo: "",
			men: "涉害",
			desc: `涉害法，唯一候选${ke.shang}为初传`,
		};
	}

	const withDepth = candidates.map((ke) => ({
		ke,
		depth: calcSheHaiDepth(ke.shang, ke.xia),
		type: ZHI_TYPE[ke.xia],
	}));

	withDepth.sort((a, b) => b.depth - a.depth);

	const maxDepth = withDepth[0]?.depth ?? 0;
	const sameDepth = withDepth.filter((c) => c.depth === maxDepth);

	if (sameDepth.length === 1) {
		const c = sameDepth[0] as { ke: Ke; depth: number };
		return {
			chu: c.ke.shang,
			zhong: "",
			mo: "",
			men: "涉害",
			desc: `涉害法，取涉害最深（${c.depth}重）的${c.ke.shang}为初传（涉害课）`,
		};
	}

	const priority: Record<string, number> = { 孟: 3, 仲: 2, 季: 1 };
	sameDepth.sort((a, b) => (priority[b.type] ?? 0) - (priority[a.type] ?? 0));

	const topType = sameDepth[0]?.type;
	const sameType = sameDepth.filter((c) => c.type === topType);

	if (sameType.length === 1) {
		const c = sameType[0] as { ke: Ke; type: string };
		const typeName = c.type === "孟" ? "见机" : c.type === "仲" ? "察微" : "缠绵";
		return {
			chu: c.ke.shang,
			zhong: "",
			mo: "",
			men: "涉害",
			desc: `涉害深度相同，取${c.type}位${typeName}，${c.ke.shang}为初传（${typeName}课）`,
		};
	}

	const c = sameType[0] as { ke: Ke };
	return {
		chu: c.ke.shang,
		zhong: "",
		mo: "",
		men: "涉害",
		desc: `涉害法，取${c.ke.shang}为初传（涉害课）`,
	};
}

// ---- 第四门：遥克法 -------------------------------------------------------

/** 四课无克贼：蒿矢（上神遥克日干）优先，弹射（日干遥克上神）次之 */
function yaoKe(siKe: readonly Ke[], dayGan: HeavenlyStem): ChuanDraft | null {
	const ganWx = GAN_WU_XING[dayGan];
	const ganYy = GAN_YIN_YANG[dayGan];

	const haoShiList = siKe.filter((ke) => wuxingRelation(ZHI_WU_XING[ke.shang], ganWx) === "克");

	if (haoShiList.length === 1) {
		const ke = haoShiList[0] as Ke;
		return {
			chu: ke.shang,
			zhong: "",
			mo: "",
			men: "蒿矢",
			desc: `四课上神${ke.shang}（${ZHI_WU_XING[ke.shang]}）克日干${dayGan}（${ganWx}），蒿矢法取为初传`,
		};
	}

	if (haoShiList.length > 1) {
		const matched = haoShiList.filter((ke) => ZHI_YIN_YANG[ke.shang] === ganYy);
		const candidate = (matched.length === 1 ? matched[0] : haoShiList[0]) as Ke;
		return {
			chu: candidate.shang,
			zhong: "",
			mo: "",
			men: "蒿矢",
			desc: `多课上神克日干，取与日干同阴阳（${ganYy}）的上神${candidate.shang}（${ZHI_WU_XING[candidate.shang]}）克日干${dayGan}（${ganWx}），蒿矢法取为初传`,
		};
	}

	const tanSheList = siKe.filter((ke) => wuxingRelation(ganWx, ZHI_WU_XING[ke.shang]) === "克");

	if (tanSheList.length === 1) {
		const ke = tanSheList[0] as Ke;
		return {
			chu: ke.shang,
			zhong: "",
			mo: "",
			men: "弹射",
			desc: `日干${dayGan}（${ganWx}）克上神${ke.shang}（${ZHI_WU_XING[ke.shang]}），弹射法取为初传`,
		};
	}

	if (tanSheList.length > 1) {
		const matched = tanSheList.filter((ke) => ZHI_YIN_YANG[ke.shang] === ganYy);
		const candidate = (matched.length === 1 ? matched[0] : tanSheList[0]) as Ke;
		return {
			chu: candidate.shang,
			zhong: "",
			mo: "",
			men: "弹射",
			desc: `日干克多课上神，取与日干同阴阳（${ganYy}）的上神${candidate.shang}（${ZHI_WU_XING[candidate.shang]}），弹射法取为初传`,
		};
	}

	return null;
}

// ---- 第五门：昴星法 -------------------------------------------------------

/** 四课全备、无克又无遥克：阳日虎视（酉上神为初传），阴日蛇虎（地盘酉为初传） */
function maoXing(dayGan: HeavenlyStem, tianPan: EarthBranch[]): Chuan | null {
	const ganYy = GAN_YIN_YANG[dayGan];
	const youTian = tianPan[zhiIndex("酉")] as EarthBranch;

	if (ganYy === "阳") {
		const zhong = tianPan[zhiIndex(youTian)] as EarthBranch;
		return {
			chu: youTian,
			zhong,
			mo: "酉",
			men: "昴星",
			desc: `阳日昴星法（虎视），取酉上天盘${youTian}为初传，${zhong}为中传，地盘酉为末传`,
		};
	}
	return {
		chu: "酉",
		zhong: youTian,
		mo: youTian,
		men: "昴星",
		desc: `阴日昴星法（蛇虎），取地盘酉为初传，酉上天盘${youTian}为中传、末传`,
	};
}

// ---- 第六门：别责法 -------------------------------------------------------

/** 四课不全：取日干所合之干的寄宫上神为初传，递取上神为中末传 */
function bieZe(dayGan: HeavenlyStem, buQuanReason: string, tianPan: EarthBranch[]): Chuan | null {
	if (!buQuanReason) return null;

	const heGan = GAN_WU_HE[dayGan]?.he;
	if (!heGan) return null;
	const heJiGong = GAN_JI_GONG[heGan];
	const chu = tianPan[zhiIndex(heJiGong)] as EarthBranch;
	const zhong = tianPan[zhiIndex(chu)] as EarthBranch;
	const mo = tianPan[zhiIndex(zhong)] as EarthBranch;
	return {
		chu,
		zhong,
		mo,
		men: "别责",
		desc: `别责法，${buQuanReason}，日干${dayGan}合${heGan}，取${heGan}寄宫${heJiGong}上天盘${chu}为初传，${zhong}为中传，${mo}为末传`,
	};
}

// ---- 第七门：八专法 -------------------------------------------------------

/** 干支同位（日干寄宫 = 日支）：阳日从干上神顺数三位，阴日从四课上神逆数三位，中末俱用干上神 */
function baZhuan(siKe: readonly Ke[], dayGan: HeavenlyStem, dayZhi: EarthBranch): Chuan | null {
	const ganJiGong = GAN_JI_GONG[dayGan];
	if (ganJiGong !== dayZhi) return null;

	const ganYy = GAN_YIN_YANG[dayGan];
	const ganShangShen = (siKe[0] as Ke).shang;

	let chu: EarthBranch;
	if (ganYy === "阳") {
		chu = DI_ZHI[(zhiIndex((siKe[0] as Ke).shang) + 2) % 12] as EarthBranch;
	} else {
		chu = DI_ZHI[(zhiIndex((siKe[3] as Ke).shang) - 2 + 12) % 12] as EarthBranch;
	}

	return {
		chu,
		zhong: ganShangShen,
		mo: ganShangShen,
		men: "八专",
		desc: `八专法，干支同位（${dayGan}寄${ganJiGong}=${dayZhi}），${ganYy === "阳" ? "刚" : "柔"}日从${ganYy === "阳" ? "第一课上神" : "第四课上神"}${ganYy === "阳" ? "顺" : "逆"}数3位取${chu}为初传，中末俱用干上神${ganShangShen}`,
	};
}

// ---- 伏吟、返吟 -----------------------------------------------------------

/** 伏吟取传：有克取克课上神递刑；阳日取日干寄宫（自任课），阴日取日支（自信课） */
function fuYinChuan(siKe: readonly Ke[], dayGan: HeavenlyStem, dayZhi: EarthBranch): Chuan {
	const ganYy = GAN_YIN_YANG[dayGan];

	const keKe = siKe.filter((ke) => hasKe(ke));
	if (keKe.length > 0) {
		const first = keKe[0] as Ke;
		const chu = first.shang;
		const zhong = xingOrChong(chu);
		const mo = xingOrChong(zhong);
		return {
			chu,
			zhong,
			mo,
			men: "伏吟",
			desc: `伏吟有克，取${first.direction}的上神${chu}为初传，中传取刑${zhong}，末传取刑${mo}`,
		};
	}

	if (ganYy === "阳") {
		const chu = GAN_JI_GONG[dayGan];
		const zhong = xingOrChong(chu);
		const mo = xingOrChong(zhong);
		return {
			chu,
			zhong,
			mo,
			men: "伏吟",
			desc: `伏吟阳日无克，取日干寄宫${chu}为初传（自任课），中传取刑${zhong}，末传取刑${mo}`,
		};
	}

	const chu = dayZhi;
	const zhong = xingOrChong(chu);
	const mo = xingOrChong(zhong);
	return {
		chu,
		zhong,
		mo,
		men: "伏吟",
		desc: `伏吟阴日无克，取日支${chu}为初传（自信课），中传取刑${zhong}，末传取刑${mo}`,
	};
}

/** 返吟取传：有克取克课上神递取上神；无克取日支驿马递冲 */
function fanYinChuan(
	siKe: readonly Ke[],
	_dayGan: HeavenlyStem,
	dayZhi: EarthBranch,
	tianPan: EarthBranch[],
): Chuan {
	const keKe = siKe.filter((ke) => hasKe(ke));
	if (keKe.length > 0) {
		const first = keKe[0] as Ke;
		const chu = first.shang;
		const zhong = tianPan[zhiIndex(chu)] as EarthBranch;
		const mo = tianPan[zhiIndex(zhong)] as EarthBranch;
		return {
			chu,
			zhong,
			mo,
			men: "返吟",
			desc: `返吟有克，取${first.direction}的上神${chu}为初传，中传${zhong}，末传${mo}`,
		};
	}

	const chu = YI_MA[dayZhi];
	const zhong = chong(chu);
	const mo = chong(zhong);
	return {
		chu,
		zhong,
		mo,
		men: "返吟",
		desc: `返吟无克，取日支${dayZhi}驿马${chu}为初传，中传取冲${zhong}，末传取冲${mo}`,
	};
}

/** 填充中末传：初传之上神为中传，中传之上神为末传 */
function fillZhongMo(chuan: ChuanDraft, tianPan: EarthBranch[]): Chuan {
	const zhong = chuan.zhong || (tianPan[zhiIndex(chuan.chu)] as EarthBranch);
	const mo = chuan.mo || (tianPan[zhiIndex(zhong)] as EarthBranch);
	return { ...chuan, zhong, mo };
}

/**
 * 三传九宗门取传。
 *
 * 伏吟、返吟优先；其次贼克（一克）、比用（多克取同阴阳）、
 * 涉害（比用不决较深浅）、遥克（无克贼）、八专（干支同位）、
 * 别责（四课不全）、昴星（四课全备无克无遥克）。
 */
export function calculateSanChuan(
	siKe: readonly Ke[],
	dayGan: HeavenlyStem,
	dayZhi: EarthBranch,
	tianPan: EarthBranch[],
	siKeBuQuanReason = "",
): Chuan {
	if (isFuYin(tianPan)) return fuYinChuan(siKe, dayGan, dayZhi);
	if (isFanYin(tianPan)) {
		return fanYinChuan(siKe, dayGan, dayZhi, tianPan);
	}

	const keZeiCount = siKe.filter((ke) => hasKe(ke)).length;

	if (keZeiCount === 1) {
		const result = zeiKe(siKe);
		if (result) return fillZhongMo(result, tianPan);
	}

	if (keZeiCount > 1) {
		const result = biYong(siKe, dayGan);
		if (result) return fillZhongMo(result, tianPan);

		const result2 = sheHai(siKe, dayGan);
		if (result2) return fillZhongMo(result2, tianPan);
	}

	const ykResult = yaoKe(siKe, dayGan);
	if (ykResult) return fillZhongMo(ykResult, tianPan);

	const bzhResult = baZhuan(siKe, dayGan, dayZhi);
	if (bzhResult) return bzhResult;

	const bzResult = bieZe(dayGan, siKeBuQuanReason, tianPan);
	if (bzResult) return bzResult;

	const mxResult = maoXing(dayGan, tianPan);
	if (mxResult) return mxResult;

	return fillZhongMo(
		{
			chu: (siKe[0] as Ke).shang,
			zhong: "",
			mo: "",
			men: "重审",
			desc: `取日干上神${(siKe[0] as Ke).shang}为初传`,
		},
		tianPan,
	);
}
