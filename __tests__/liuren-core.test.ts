import { describe, expect, it } from "vitest";
import {
	arrangeTianJiang,
	calculateDaLiuRen,
	calculateXiaoLiuRen,
	canHuaQi,
	deriveLiuRenCalendar,
	formatDaLiuRenForLLM,
	formatXiaoLiuRenForLLM,
	getBenQi,
	getCangGanZhongQi,
	getGuiRenDirection,
	getGuiRenZhi,
	getLeiShen,
	getVersionInfo,
	getXiaoLiuRenForecast,
	getXiaoLiuRenIndex,
	getXingNian,
	getXunKong,
	getYueJiangByZhongQi,
	getYuQi,
	LIUREN_CORE_VERSION,
	lunarMonthBranch,
	TIAN_JIANG,
	YUE_JIANG,
} from "../src/index";
import type { DaLiuRenResult, EarthBranch } from "../src/types";
import golden from "./fixtures/golden.json";

const slimDa = (r: DaLiuRenResult) => ({
	solarDate: r.solarDate,
	dayGanZhi: r.dayGanZhi,
	shiZhi: r.hourBranch,
	yueJiang: r.yueJiang,
	tianPan: r.tianPan.join(""),
	siKe: r.siKe.map((k) => `${k.shang}/${k.xia}(${k.direction})`),
	sanChuan: `${r.sanChuan.chu}${r.sanChuan.zhong}${r.sanChuan.mo}`,
	men: r.sanChuan.men,
	tianJiang: r.tianJiangArr.join(""),
	guiDirection: r.guiDirection,
	keTi: `${r.keTi.name}·${r.keTi.level}`,
	geju: r.keTi.subGeju,
	kongWang: r.deSha.kongWang.join(""),
	kongDetail: r.deSha.kongWangDetail.map((k) => `${k.zhi}${k.isZhenKong ? "真空" : "假空"}`),
	siKeBuQuan: r.siKeBuQuan.isBuQuan,
	siZhu: `${r.siZhu.year} ${r.siZhu.month} ${r.siZhu.day} ${r.siZhu.hour}`,
});

describe("大六壬金样", () => {
	it.each(golden.daliuren)("$label", (c) => {
		const date = new Date(c.y, c.m - 1, c.d, c.h, 30, 0);
		const result = calculateDaLiuRen({
			date,
			hourBranch: (c.hourBranch ?? undefined) as EarthBranch | undefined,
		});
		expect(slimDa(result)).toEqual(c.expect);
	});

	it("覆盖九宗门与主要课体", () => {
		const gates = new Set(golden.daliuren.map((c) => c.expect.men));
		for (const gate of ["贼克", "比用", "涉害", "蒿矢", "昴星", "别责", "八专", "伏吟", "返吟"]) {
			expect(gates.has(gate)).toBe(true);
		}
	});

	it("2024-02-05 年柱按立春换年并留有差异说明", () => {
		const c = golden.daliuren.find((x) => x.label.startsWith("2024-02-05"));
		expect(c?.note).toBeTruthy();
		expect(c?.expect.siZhu.startsWith("甲辰")).toBe(true);
	});
});

describe("日历投影", () => {
	it("时支取自 tyme4ts（晚子归当日之后一小时段）", () => {
		expect(deriveLiuRenCalendar({ date: new Date(2026, 1, 20, 23, 30, 0) }).hourBranch).toBe("子");
		expect(deriveLiuRenCalendar({ date: new Date(2026, 1, 20, 0, 30, 0) }).hourBranch).toBe("子");
		expect(deriveLiuRenCalendar({ date: new Date(2026, 1, 20, 9, 0, 0) }).hourBranch).toBe("巳");
	});

	it("显式时支覆盖课体与四柱，时柱由 tyme4ts 起算", () => {
		const info = deriveLiuRenCalendar({ date: new Date(1990, 5, 15, 14, 30, 0), hourBranch: "亥" });
		expect(info.hourBranch).toBe("亥");
		expect(info.sexagenary.day).toBe("辛亥");
		expect(info.sexagenary.hour).toBe("己亥"); // 丙辛从戊起：辛日子时起戊子，亥时己亥
	});

	it("月令查表：正月建寅，闰月取同序", () => {
		expect(lunarMonthBranch(1)).toBe("寅");
		expect(lunarMonthBranch(6)).toBe("未");
		expect(lunarMonthBranch(11)).toBe("子");
		expect(lunarMonthBranch(12)).toBe("丑");
		expect(lunarMonthBranch(-6)).toBe("未");
	});

	it("中气换月将", () => {
		expect(getYueJiangByZhongQi("雨水")).toMatchObject({ name: "登明", zhi: "亥" });
		expect(getYueJiangByZhongQi("夏至")).toMatchObject({ name: "小吉", zhi: "未" });
		expect(getYueJiangByZhongQi("冬至")).toMatchObject({ name: "大吉", zhi: "丑" });
		expect(getYueJiangByZhongQi("大寒")).toMatchObject({ name: "神后", zhi: "子" });
	});

	it("2026 雨水交节前后月将切换", () => {
		const before = deriveLiuRenCalendar({ date: new Date(2026, 1, 18, 8, 0, 0) });
		const after = deriveLiuRenCalendar({ date: new Date(2026, 1, 19, 8, 0, 0) });
		expect(before.zhongQi).toBe("大寒");
		expect(before.yueJiang.zhi).toBe("子");
		expect(after.zhongQi).toBe("雨水");
		expect(after.yueJiang.zhi).toBe("亥");
	});
});

describe("小六壬", () => {
	it.each(golden.xiaoliuren)("$label", (c) => {
		const date = new Date(c.y, c.m - 1, c.d, c.h, 30, 0);
		const result = calculateXiaoLiuRen({ date });
		expect(result.gua.name).toBe(c.expect.gua.name);
		expect(result.gua.luck).toBe(c.expect.gua.luck);
		expect(result.gua.trigram).toBe(c.expect.gua.trigram);
		expect(result.gua.element).toBe(c.expect.gua.element);
		expect(result.steps.step1.gua.name).toBe(c.expect.steps[0]);
		expect(result.steps.step2.gua.name).toBe(c.expect.steps[1]);
		expect(result.steps.step3.gua.name).toBe(c.expect.steps[2]);
	});

	it("逐时辰速查与金样一致", () => {
		const forecast = getXiaoLiuRenForecast(new Date(2026, 1, 20), 3);
		expect(
			forecast.map((day) => ({
				date: day.date,
				times: day.times.map((t) => ({ time: t.time, name: t.shichenName, gua: t.gua.name })),
			})),
		).toEqual(golden.forecast);
	});

	it("闰月按同序月计数", () => {
		const leap = calculateXiaoLiuRen({ date: new Date(2025, 6, 26, 10, 30, 0) });
		expect(leap.calendar.lunar.isLeapMonth).toBe(true);
		expect(leap.calendar.lunar.month).toBe(6);
		expect(leap.calendar.lunar.day).toBe(2);
		expect(leap.steps.step1.gua.name).toBe("空亡");
		expect(leap.steps.step2.gua.name).toBe("病符");
		expect(leap.steps.step3.gua.name).toBe("速喜");
	});

	it("落宫索引起于大安、依次数宫", () => {
		expect(getXiaoLiuRenIndex(1, 1, 1)).toBe(0);
		expect(getXiaoLiuRenIndex(2, 1, 1)).toBe(1);
		expect(getXiaoLiuRenIndex(9, 9, 9)).toBe(6);
	});
});

describe("大六壬单元规则", () => {
	it("贵人定局昼阳夜阴", () => {
		expect(getGuiRenZhi("甲", "卯")).toBe("丑");
		expect(getGuiRenZhi("甲", "子")).toBe("未");
		expect(getGuiRenZhi("辛", "午")).toBe("午");
		expect(getGuiRenZhi("辛", "戌")).toBe("寅");
	});

	it("贵人顺逆：临亥子丑寅卯辰顺行", () => {
		expect(getGuiRenDirection(0)).toBe("顺");
		expect(getGuiRenDirection(4)).toBe("顺");
		expect(getGuiRenDirection(11)).toBe("顺");
		expect(getGuiRenDirection(6)).toBe("逆");
		expect(arrangeTianJiang(0)[0]).toBe("贵人");
		expect(arrangeTianJiang(0)[1]).toBe("腾蛇");
		expect(getGuiRenDirection(6)).toBe("逆");
		expect(arrangeTianJiang(6)[6]).toBe("贵人");
		expect(arrangeTianJiang(6)[5]).toBe("腾蛇");
		expect(arrangeTianJiang(6)[11]).toBe("白虎");
	});

	it("日旬空亡（tyme4ts 六十甲子）", () => {
		expect(getXunKong("甲", "子")).toEqual(["戌", "亥"]);
		expect(getXunKong("乙", "丑")).toEqual(["戌", "亥"]);
		expect(getXunKong("甲", "戌")).toEqual(["申", "酉"]);
		expect(getXunKong("庚", "申")).toEqual(["子", "丑"]);
	});

	it("地支藏干取自 tyme4ts", () => {
		expect(getBenQi("寅")).toBe("甲");
		expect(getCangGanZhongQi("寅")).toBe("丙");
		expect(getYuQi("寅")).toBe("戊");
		expect(getBenQi("子")).toBe("癸");
		expect(getCangGanZhongQi("子")).toBe("");
	});

	it("天干五合化气需月令生助", () => {
		expect(canHuaQi("甲", "庚", 1)).toBe(false);
		expect(canHuaQi("甲", "己", 3)).toBe(true);
		expect(canHuaQi("甲", "己", 1)).toBe(false);
		expect(canHuaQi("丙", "辛", 7)).toBe(true); // 申月金生水，丙辛化水有助
		expect(canHuaQi("丙", "辛", 4)).toBe(false); // 巳月火不生水
	});

	it("类神按日干五行取", () => {
		const leiShen = getLeiShen("甲");
		const byName = Object.fromEntries(leiShen.map((ls) => [ls.name, ls.zhiList]));
		expect(byName["日干类"]).toEqual(["寅"]);
		expect(byName["父母类"]).toEqual(["子", "亥"]);
		expect(byName["兄弟类"]).toEqual(["寅", "卯"]);
		expect(byName["妻财类"]).toEqual(["丑", "辰", "未", "戌"]);
		expect(byName["子孙类"]).toEqual(["巳", "午"]);
		expect(byName["官鬼类"]).toEqual(["申", "酉"]);
	});

	it("年命行年男顺女逆", () => {
		expect(getXingNian("子", 1, "男")).toEqual({ nianMing: "子", xingNian: "丑" });
		expect(getXingNian("子", 1, "女")).toEqual({ nianMing: "子", xingNian: "亥" });
	});

	it("常量表完整性", () => {
		expect(TIAN_JIANG).toHaveLength(12);
		expect(YUE_JIANG).toHaveLength(12);
		expect(new Set(YUE_JIANG.map((yj) => yj.zhi)).size).toBe(12);
	});
});

describe("输出投影与版本", () => {
	it("LLM 文本包含课式各层", () => {
		const result = calculateDaLiuRen({ date: new Date(2026, 1, 20, 15, 30, 0) });
		const text = formatDaLiuRenForLLM(result);
		for (const section of ["【课式】", "天地盘", "四课", "三传", "课体", "德煞", "天将临位"]) {
			expect(text).toContain(section);
		}
	});

	it("小六壬 LLM 文本包含落宫", () => {
		const result = calculateXiaoLiuRen({ date: new Date(2026, 1, 20, 15, 30, 0) });
		const text = formatXiaoLiuRenForLLM(result);
		expect(text).toContain("【小六壬】");
		expect(text).toContain("速喜");
	});

	it("版本注册", () => {
		expect(getVersionInfo().package).toBe(LIUREN_CORE_VERSION);
		expect(getVersionInfo().algorithms.sanChuan).toBe("1.0.0");
	});
});
