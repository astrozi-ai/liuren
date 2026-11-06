import type { YueJiangDef } from "../types";

/**
 * 十二月将（按中气换将）
 *
 * 口诀：雨水后亥（登明）、春分戌（河魁）、谷雨酉（从魁）、小满申（传送）、
 * 夏至未（小吉）、大暑午（胜光）、处暑巳（太乙）、秋分辰（天罡）、
 * 霜降卯（太冲）、小雪寅（功曹）、冬至丑（大吉）、大寒子（神后）。
 */
export const YUE_JIANG: readonly YueJiangDef[] = [
	{ name: "登明", zhi: "亥", jieQi: "雨水" },
	{ name: "河魁", zhi: "戌", jieQi: "春分" },
	{ name: "从魁", zhi: "酉", jieQi: "谷雨" },
	{ name: "传送", zhi: "申", jieQi: "小满" },
	{ name: "小吉", zhi: "未", jieQi: "夏至" },
	{ name: "胜光", zhi: "午", jieQi: "大暑" },
	{ name: "太乙", zhi: "巳", jieQi: "处暑" },
	{ name: "天罡", zhi: "辰", jieQi: "秋分" },
	{ name: "太冲", zhi: "卯", jieQi: "霜降" },
	{ name: "功曹", zhi: "寅", jieQi: "小雪" },
	{ name: "大吉", zhi: "丑", jieQi: "冬至" },
	{ name: "神后", zhi: "子", jieQi: "大寒" },
];

/** 中气 → 月将序（同组节与气同将：雨水/惊蛰 → 亥将，依此类推） */
export const ZHONG_QI_TO_YUE_JIANG_INDEX: Record<string, number> = {
	雨水: 0,
	惊蛰: 0,
	春分: 1,
	清明: 1,
	谷雨: 2,
	立夏: 2,
	小满: 3,
	芒种: 3,
	夏至: 4,
	小暑: 4,
	大暑: 5,
	立秋: 5,
	处暑: 6,
	白露: 6,
	秋分: 7,
	寒露: 7,
	霜降: 8,
	立冬: 8,
	小雪: 9,
	大雪: 9,
	冬至: 10,
	小寒: 10,
	大寒: 11,
	立春: 11,
};
