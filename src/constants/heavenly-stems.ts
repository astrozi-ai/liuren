import type { EarthBranch, HeavenlyStem, WuXing, YinYang } from "../types";

/** 十天干序表 */
export const TIAN_GAN: readonly HeavenlyStem[] = [
	"甲",
	"乙",
	"丙",
	"丁",
	"戊",
	"己",
	"庚",
	"辛",
	"壬",
	"癸",
];

/** 天干五行 */
export const GAN_WU_XING: Record<HeavenlyStem, WuXing> = {
	甲: "木",
	乙: "木",
	丙: "火",
	丁: "火",
	戊: "土",
	己: "土",
	庚: "金",
	辛: "金",
	壬: "水",
	癸: "水",
};

/** 天干阴阳 */
export const GAN_YIN_YANG: Record<HeavenlyStem, YinYang> = {
	甲: "阳",
	乙: "阴",
	丙: "阳",
	丁: "阴",
	戊: "阳",
	己: "阴",
	庚: "阳",
	辛: "阴",
	壬: "阳",
	癸: "阴",
};

/**
 * 天干寄宫
 *
 * 口诀：甲课寅兮乙课辰，丙戊课巳不需论，丁己课未庚申上，
 * 辛戌壬亥是其真，癸课原来丑宫坐，分明不用四正神。
 */
export const GAN_JI_GONG: Record<HeavenlyStem, EarthBranch> = {
	甲: "寅",
	乙: "辰",
	丙: "巳",
	丁: "未",
	戊: "巳",
	己: "未",
	庚: "申",
	辛: "戌",
	壬: "亥",
	癸: "丑",
};

/** 天干五合化气：甲己合化土、乙庚合化金、丙辛合化水、丁壬合化木、戊癸合化火 */
export const GAN_WU_HE: Record<HeavenlyStem, { he: HeavenlyStem; huaQi: WuXing }> = {
	甲: { he: "己", huaQi: "土" },
	己: { he: "甲", huaQi: "土" },
	乙: { he: "庚", huaQi: "金" },
	庚: { he: "乙", huaQi: "金" },
	丙: { he: "辛", huaQi: "水" },
	辛: { he: "丙", huaQi: "水" },
	丁: { he: "壬", huaQi: "木" },
	壬: { he: "丁", huaQi: "木" },
	戊: { he: "癸", huaQi: "火" },
	癸: { he: "戊", huaQi: "火" },
};
