import { ZHI_CHONG, ZHI_XING } from "../constants/branch-relations";
import {
	SAN_HE_GROUPS,
	ZHI_SAN_HE,
	ZHI_TYPE,
	ZHI_WU_XING,
	zhiIndex,
} from "../constants/earthly-branches";
import { GAN_WU_XING, GAN_YIN_YANG } from "../constants/heavenly-stems";
import { wuxingRelation } from "../constants/wuxing";
import { hasKe } from "../daliuren/si-ke";
import type { Chuan, HeavenlyStem, Ke, KeTi, SanChuanMen } from "../types";

/** 三传附加格局：递生递克、交冲见刑、连茹间传、铸印斫轮、三合局格、进退茹等 */
export function analyzeSanChuanGeju(sanChuan: Chuan, dayGan: HeavenlyStem): string[] {
	const geju: string[] = [];
	const { chu, zhong, mo } = sanChuan;
	const chuWx = ZHI_WU_XING[chu];
	const zhongWx = ZHI_WU_XING[zhong];
	const moWx = ZHI_WU_XING[mo];
	const ganWx = GAN_WU_XING[dayGan];

	if (wuxingRelation(chuWx, zhongWx) === "生" && wuxingRelation(zhongWx, moWx) === "生") {
		geju.push("三传递生");
	}
	if (wuxingRelation(chuWx, zhongWx) === "克" && wuxingRelation(zhongWx, moWx) === "克") {
		geju.push("三传递克");
	}
	if (wuxingRelation(moWx, chuWx) === "生") {
		geju.push("始败终成");
	}
	if (wuxingRelation(chuWx, ganWx) === "克") {
		geju.push("初克日");
	}
	if (wuxingRelation(chuWx, ganWx) === "生") {
		geju.push("初生日");
	}
	if (wuxingRelation(moWx, ganWx) === "生") {
		geju.push("末生日");
	}
	if (wuxingRelation(moWx, ganWx) === "克") {
		geju.push("末克日");
	}

	if (ZHI_CHONG[chu] === mo || ZHI_CHONG[mo] === chu) {
		geju.push("初末交冲");
	}
	if (ZHI_CHONG[chu] === zhong || ZHI_CHONG[zhong] === chu) {
		geju.push("初中交冲");
	}

	if (ZHI_XING[chu] === zhong || ZHI_XING[zhong] === mo) {
		geju.push("三传见刑");
	}

	if (chuWx === zhongWx && zhongWx === moWx) {
		geju.push("三传同气");
	}
	if (
		(chuWx === zhongWx || zhongWx === moWx || chuWx === moWx) &&
		!(chuWx === zhongWx && zhongWx === moWx)
	) {
		geju.push("三传半合");
	}

	if (ZHI_SAN_HE[chu]?.includes(zhong) && ZHI_SAN_HE[zhong]?.includes(mo)) {
		geju.push("三传合局");
	}

	if (chu === zhong || zhong === mo) {
		geju.push("传中空亡");
	}

	const chuIdx = zhiIndex(chu);
	const zhongIdx = zhiIndex(zhong);
	const moIdx = zhiIndex(mo);

	if (zhongIdx === (chuIdx + 1) % 12 && moIdx === (chuIdx + 2) % 12) {
		geju.push("顺连茹");
	}
	if (zhongIdx === (chuIdx - 1 + 12) % 12 && moIdx === (chuIdx - 2 + 12) % 12) {
		geju.push("逆连茹");
	}

	if (zhongIdx === (chuIdx + 2) % 12 && moIdx === (chuIdx + 4) % 12) {
		geju.push("顺间传");
	}
	if (zhongIdx === (chuIdx - 2 + 12) % 12 && moIdx === (chuIdx - 4 + 12) % 12) {
		geju.push("逆间传");
	}

	// 铸印：初传巳中传戌（火炼金成印）；斫轮：初传卯中传申（木逢金斫成轮）
	if ((chu === "巳" && zhong === "戌") || (chu === "戌" && zhong === "巳")) {
		geju.push("铸印");
	}
	if ((chu === "卯" && zhong === "申") || (chu === "申" && zhong === "卯")) {
		geju.push("斫轮");
	}

	// 三传为一组三合局三支：润下、炎上、从革、曲直格
	if (new Set([chu, zhong, mo]).size === 3) {
		const sanChuanSet = new Set([chu, zhong, mo]);
		const groupNames: Record<string, string> = { 水: "润下", 火: "炎上", 金: "从革", 木: "曲直" };
		for (const group of SAN_HE_GROUPS) {
			if (group.every((z) => sanChuanSet.has(z as never))) {
				const groupWx = ZHI_WU_XING[group[0] as keyof typeof ZHI_WU_XING];
				const name = groupNames[groupWx];
				if (name) geju.push(`${name}格`);
			}
		}
	}

	if (
		chuIdx > zhongIdx &&
		zhongIdx > moIdx &&
		!geju.includes("逆连茹") &&
		!geju.includes("逆间传")
	) {
		geju.push("退茹");
	}
	if (
		chuIdx < zhongIdx &&
		zhongIdx < moIdx &&
		!geju.includes("顺连茹") &&
		!geju.includes("顺间传")
	) {
		geju.push("进茹");
	}

	return geju;
}

/**
 * 课体判定：以宗门、四课克贼方向与日干阴阳断课体名与吉凶。
 */
export function judgeKeTi(
	sanChuan: Chuan,
	siKe: readonly Ke[],
	dayGan: HeavenlyStem,
	men: SanChuanMen,
): KeTi {
	const chuWx = ZHI_WU_XING[sanChuan.chu];
	const zhongWx = ZHI_WU_XING[sanChuan.zhong];
	const moWx = ZHI_WU_XING[sanChuan.mo];
	const ganWx = GAN_WU_XING[dayGan];

	const subGeju = analyzeSanChuanGeju(sanChuan, dayGan);

	if (men === "贼克") {
		const isZei = siKe.some((ke) => ke.direction === "下贼上" && ke.shang === sanChuan.chu);
		if (isZei) {
			return {
				name: "重审",
				level: "小凶",
				summary: "下贼上，事从内起，须反复审视方可",
				detail:
					"重审课，如臣子复审君命，事有反复。下贼上为逆，须谨慎行事，历经曲折方得成功。宜守不宜进。",
				subGeju,
			};
		}
		return {
			name: "元首",
			level: "吉",
			summary: "上克下，尊伐卑，事顺利",
			detail: "元首课，上克下为顺，如君令臣、尊制卑。凡事顺遂，谋为有成。为九宗门第一吉课。",
			subGeju,
		};
	}

	if (men === "比用") {
		const isZei = siKe.some((ke) => ke.direction === "下贼上" && ke.shang === sanChuan.chu);
		if (isZei) {
			return {
				name: "知一（重审）",
				level: "小凶",
				summary: "比用取下贼上，事有两端取其一，从逆",
				detail: "知一课，多克之中取与日干比和者为用。此课取下贼上，事有反复，须择善而从。",
				subGeju,
			};
		}
		return {
			name: "知一",
			level: "平",
			summary: "比者亲也，事有两端取其一",
			detail: "知一课，多克之中取与日干比和者为用。事有二途，须择善而从。",
			subGeju,
		};
	}

	if (men === "涉害") {
		const xiaType = siKe
			.filter((ke) => hasKe(ke) && ke.shang === sanChuan.chu)
			.map((ke) => ZHI_TYPE[ke.xia])[0];
		const type = xiaType ?? ZHI_TYPE[sanChuan.chu];
		if (type === "孟") {
			return {
				name: "见机",
				level: "小吉",
				summary: "涉害取孟位，见机行事",
				detail: "见机课，涉害深浅相同取孟位为用。孟为长生之地，事须及早见机而作，先发制人。",
				subGeju,
			};
		}
		if (type === "仲") {
			return {
				name: "察微",
				level: "平",
				summary: "涉害取仲位，须察微知著",
				detail: "察微课，涉害深浅相同取仲位为用。仲为帝旺之地，事须明察秋毫，审慎而行。",
				subGeju,
			};
		}
		return {
			name: "缠绵",
			level: "小凶",
			summary: "涉害取季位，事多缠绵",
			detail: "缠绵课，涉害深浅相同取季位为用。季为墓库之地，事多拖延纠缠。",
			subGeju,
		};
	}

	if (men === "蒿矢") {
		return {
			name: "蒿矢",
			level: "小凶",
			summary: "上神克日如蒿矢，力弱虚惊",
			detail: "蒿矢课，上神遥克日干，力弱如蒿草为矢。主虚惊不实，虽凶亦浅。",
			subGeju,
		};
	}

	if (men === "弹射") {
		return {
			name: "弹射",
			level: "小凶",
			summary: "日克上神如弹射，主动出击",
			detail: "弹射课，日干遥克上神，如弹丸射远。主主动行事但力有不逮。",
			subGeju,
		};
	}

	if (men === "昴星") {
		return {
			name: "昴星",
			level: "凶",
			summary: "四方无克，昴星为用，事多惊恐",
			detail: "昴星课，四课无克又无遥克，取酉为用。主惊恐虚惊，进退两难。",
			subGeju,
		};
	}

	if (men === "别责") {
		return {
			name: "别责",
			level: "凶",
			summary: "四课不全，另寻出路",
			detail: "别责课，四课不备，取合干寄宫上神为用。主事有欠缺，须另辟蹊径。",
			subGeju,
		};
	}

	if (men === "八专") {
		return {
			name: "八专",
			level: "凶",
			summary: "干支同位，阴阳不分",
			detail: "八专课，日干寄宫与日支同位，阴阳不分。主事多牵连不分，或暧昧不明。",
			subGeju,
		};
	}

	if (men === "伏吟") {
		const hasKeZei = siKe.some((ke) => hasKe(ke));
		if (hasKeZei) {
			return {
				name: "伏吟有克",
				level: "平",
				summary: "伏吟有克，事虽停滞而有端绪",
				detail: "伏吟课天盘地盘相同，主事停滞不前。但有克贼可取，尚有转机。",
				subGeju,
			};
		}
		if (GAN_YIN_YANG[dayGan] === "阳") {
			return {
				name: "自任",
				level: "凶",
				summary: "伏吟阳日无克，过刚自任",
				detail: "自任课，伏吟阳日无克，取日干寄宫为用。过刚易折，须防自大招祸。",
				subGeju,
			};
		}
		return {
			name: "自信",
			level: "小凶",
			summary: "伏吟阴日无克，包裹难行",
			detail: "自信课，伏吟阴日无克，取日支为用。事情停滞，宜静不宜动。",
			subGeju,
		};
	}

	if (men === "返吟") {
		const hasKeZei = siKe.some((ke) => hasKe(ke));
		if (hasKeZei) {
			return {
				name: "返吟有克",
				level: "平",
				summary: "返吟有克，事反复而有端绪",
				detail: "返吟课天盘地盘对冲，主事反复来去。有克可取，尚可把握。",
				subGeju,
			};
		}
		return {
			name: "无依",
			level: "凶",
			summary: "返吟无克，事无所依",
			detail: "无依课，返吟无克，取驿马为用。事情反复无常，来去不定。",
			subGeju,
		};
	}

	if (wuxingRelation(chuWx, zhongWx) === "生" && wuxingRelation(zhongWx, moWx) === "生") {
		return {
			name: "三传递生",
			level: "大吉",
			summary: "初生中、中生末，递相生助",
			detail: "三传递生，主扶助相生，有贵人接引，事事顺遂。",
			subGeju,
		};
	}

	if (wuxingRelation(chuWx, zhongWx) === "克" && wuxingRelation(zhongWx, moWx) === "克") {
		return {
			name: "三传递克",
			level: "大凶",
			summary: "初克中、中克末，递相克害",
			detail: "三传递克，主层层克制，事事受阻，须防连累。",
			subGeju,
		};
	}

	if (wuxingRelation(moWx, chuWx) === "生") {
		return {
			name: "始败终成",
			level: "小吉",
			summary: "先难后易，终有转机",
			detail: "末传生初传，事情起初困难，终得成就。",
			subGeju,
		};
	}

	if (wuxingRelation(chuWx, ganWx) === "克") {
		return {
			name: "初克日",
			level: "小凶",
			summary: "初传克日，事有阻滞",
			detail: "初传克日干，事情开端不利，须防阻碍。",
			subGeju,
		};
	}

	if (wuxingRelation(chuWx, ganWx) === "生") {
		return {
			name: "初生日",
			level: "吉",
			summary: "初传生助日干，事有扶助",
			detail: "初传生助日干，事情开端有人帮扶，较为顺利。",
			subGeju,
		};
	}

	return {
		name: men || "一般",
		level: "平",
		summary: "吉凶参半，需细审",
		detail: "课体一般，需综合三传四课天将判断。",
		subGeju,
	};
}
