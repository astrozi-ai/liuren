import type { WuXing } from "../types";

/** 五行生链：木→火→土→金→水→木 */
export const WU_XING_SHENG: Record<WuXing, WuXing> = {
	木: "火",
	火: "土",
	土: "金",
	金: "水",
	水: "木",
};

/** 五行克链：木→土→水→火→金→木 */
export const WU_XING_KE: Record<WuXing, WuXing> = {
	木: "土",
	土: "水",
	水: "火",
	火: "金",
	金: "木",
};

export type WuXingRelation = "比" | "生" | "被生" | "克" | "被克" | "";

/**
 * 五行生克关系
 *
 * wx1 对 wx2：同我为比、我生为生、我克为克、生我为被生、克我为被克。
 */
export function wuxingRelation(wx1: WuXing | "", wx2: WuXing | ""): WuXingRelation {
	if (!wx1 || !wx2) return "";
	if (wx1 === wx2) return "比";
	if (WU_XING_SHENG[wx1] === wx2) return "生";
	if (WU_XING_KE[wx1] === wx2) return "克";
	if (WU_XING_SHENG[wx2] === wx1) return "被生";
	if (WU_XING_KE[wx2] === wx1) return "被克";
	return "";
}
