import type { XiaoLiuRenGuaDef } from "../types";

/**
 * 小六壬九宫卦表
 *
 * 月、日、时三步依序在九宫中数落宫，取最终落宫卦象。
 * 前六宫为大安、留连、速喜、赤口、小吉、空亡，后三宫为病符、桃花、天德。
 */
export const XIAO_LIU_REN_GUA_LIST: readonly XiaoLiuRenGuaDef[] = [
	{ name: "大安", luck: "大吉", desc: "大吉，诸事顺利", trigram: "震", element: "木" },
	{ name: "留连", luck: "小凶", desc: "小凶，事情拖延", trigram: "巽", element: "木" },
	{ name: "速喜", luck: "中吉", desc: "中吉，快速成功", trigram: "离", element: "火" },
	{ name: "赤口", luck: "大凶", desc: "大凶，口舌是非", trigram: "兑", element: "金" },
	{ name: "小吉", luck: "小吉", desc: "小吉，平稳顺利", trigram: "坎", element: "水" },
	{ name: "空亡", luck: "大凶", desc: "大凶，诸事不顺", trigram: "中", element: "土" },
	{ name: "病符", luck: "小凶", desc: "小凶，健康不佳", trigram: "坤", element: "土" },
	{ name: "桃花", luck: "中吉", desc: "中吉，感情运势", trigram: "艮", element: "土" },
	{ name: "天德", luck: "大吉", desc: "大吉，贵人相助", trigram: "乾", element: "金" },
];

/** 时辰序表：子=1 … 亥=12 */
export const SHI_CHEN_SEQUENCE: readonly string[] = [
	"子",
	"丑",
	"寅",
	"卯",
	"辰",
	"巳",
	"午",
	"未",
	"申",
	"酉",
	"戌",
	"亥",
];

/** 时辰钟点区间（start 为起始整点，子时 23 起跨日） */
export const SHI_CHEN_RANGES: readonly { branch: string; start: number; end: number }[] = [
	{ branch: "子", start: 23, end: 1 },
	{ branch: "丑", start: 1, end: 3 },
	{ branch: "寅", start: 3, end: 5 },
	{ branch: "卯", start: 5, end: 7 },
	{ branch: "辰", start: 7, end: 9 },
	{ branch: "巳", start: 9, end: 11 },
	{ branch: "午", start: 11, end: 13 },
	{ branch: "未", start: 13, end: 15 },
	{ branch: "申", start: 15, end: 17 },
	{ branch: "酉", start: 17, end: 19 },
	{ branch: "戌", start: 19, end: 21 },
	{ branch: "亥", start: 21, end: 23 },
];

/** 时支 → 序数（子=1 … 亥=12），未知返回 1 */
export function shiChenSequenceNumber(branch: string): number {
	const idx = SHI_CHEN_SEQUENCE.indexOf(branch);
	return idx === -1 ? 1 : idx + 1;
}

/** 时支显示名 */
export function shiChenDisplayName(branch: string): string {
	return `${branch}时`;
}
