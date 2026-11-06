import type { EarthBranch, HeavenlyStem, WuXing } from "../types";
import { GAN_WU_XING } from "./heavenly-stems";

/** 十二长生诀：五行 → 十二宫 → 地支（木长生亥、火土长生寅、金长生巳、水长生申） */
export const CHANG_SHENG: Record<WuXing, Record<string, EarthBranch>> = {
	木: {
		长生: "亥",
		沐浴: "子",
		冠带: "丑",
		临官: "寅",
		帝旺: "卯",
		衰: "辰",
		病: "巳",
		死: "午",
		墓: "未",
		绝: "申",
		胎: "酉",
		养: "戌",
	},
	火: {
		长生: "寅",
		沐浴: "卯",
		冠带: "辰",
		临官: "巳",
		帝旺: "午",
		衰: "未",
		病: "申",
		死: "酉",
		墓: "戌",
		绝: "亥",
		胎: "子",
		养: "丑",
	},
	土: {
		长生: "寅",
		沐浴: "卯",
		冠带: "辰",
		临官: "巳",
		帝旺: "午",
		衰: "未",
		病: "申",
		死: "酉",
		墓: "戌",
		绝: "亥",
		胎: "子",
		养: "丑",
	},
	金: {
		长生: "巳",
		沐浴: "午",
		冠带: "未",
		临官: "申",
		帝旺: "酉",
		衰: "戌",
		病: "亥",
		死: "子",
		墓: "丑",
		绝: "寅",
		胎: "卯",
		养: "辰",
	},
	水: {
		长生: "申",
		沐浴: "酉",
		冠带: "戌",
		临官: "亥",
		帝旺: "子",
		衰: "丑",
		病: "寅",
		死: "卯",
		墓: "辰",
		绝: "巳",
		胎: "午",
		养: "未",
	},
};

/** 取天干对应五行在地支上的长生宫位 */
export function getChangShengStage(gan: HeavenlyStem, zhi: EarthBranch): string | null {
	const stages = CHANG_SHENG[GAN_WU_XING[gan]];
	for (const [stage, branch] of Object.entries(stages)) {
		if (branch === zhi) return stage;
	}
	return null;
}
