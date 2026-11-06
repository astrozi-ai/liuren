import type { TianJiangDef } from "../types";

/** 十二天将（依贵人起顺逆排布的固定次序） */
export const TIAN_JIANG: readonly TianJiangDef[] = [
	{ name: "贵人", alias: "天乙", nature: "吉", desc: "主官禄、贵人相助", category: "贵神" },
	{ name: "腾蛇", alias: "腾蛇", nature: "凶", desc: "主惊恐、怪异、虚惊", category: "凶神" },
	{ name: "朱雀", alias: "朱雀", nature: "凶", desc: "主口舌、文书、是非", category: "凶神" },
	{ name: "六合", alias: "六合", nature: "吉", desc: "主和合、婚姻、交易", category: "吉神" },
	{ name: "勾陈", alias: "勾陈", nature: "凶", desc: "主田土、牢狱、迟滞", category: "凶神" },
	{ name: "青龙", alias: "青龙", nature: "吉", desc: "主财喜、婚姻、升迁", category: "吉神" },
	{ name: "天空", alias: "天空", nature: "凶", desc: "主欺诈、虚空、不实", category: "凶神" },
	{ name: "白虎", alias: "白虎", nature: "凶", desc: "主血光、疾病、道路", category: "凶神" },
	{ name: "太常", alias: "太常", nature: "吉", desc: "主衣食、官职、安稳", category: "吉神" },
	{ name: "玄武", alias: "玄武", nature: "凶", desc: "主盗贼、暗昧、私情", category: "凶神" },
	{ name: "太阴", alias: "太阴", nature: "吉", desc: "主阴私、暗昧、女人", category: "吉神" },
	{ name: "天后", alias: "天后", nature: "吉", desc: "主婚姻、阴柔、后宫", category: "吉神" },
];
