import { SolarTerm, SolarTime } from "tyme4ts";
import { DI_ZHI } from "./constants/earthly-branches";
import { SHI_CHEN_RANGES } from "./constants/xiaoliuren";
import { YUE_JIANG, ZHONG_QI_TO_YUE_JIANG_INDEX } from "./constants/yue-jiang";
import type { EarthBranch, HeavenlyStem, LiuRenCalendarInfo, YueJiangDef } from "./types";

/**
 * 取给定时刻之前（含）最近的**中气**。
 *
 * 月将按中气换将，需精确到节气交节时刻，故比较儒略日数值。
 */
export function getCurrentZhongQi(solarTime: SolarTime): SolarTerm {
	const jd = solarTime.getJulianDay();
	const year = solarTime.getSolarDay().getYear();
	let best: SolarTerm | null = null;
	let bestDay = Number.NEGATIVE_INFINITY;
	for (const y of [year - 1, year, year + 1]) {
		for (let i = 0; i < 24; i++) {
			const term = SolarTerm.fromIndex(y, i);
			if (!term.isQi()) continue;
			const day = term.getJulianDay().getDay();
			if (day <= jd.getDay() && day > bestDay) {
				best = term;
				bestDay = day;
			}
		}
	}
	return best ?? SolarTerm.fromIndex(year, 0);
}

/** 中气 → 月将 */
export function getYueJiangByZhongQi(zhongQi: string): YueJiangDef {
	return YUE_JIANG[ZHONG_QI_TO_YUE_JIANG_INDEX[zhongQi] ?? 0] as YueJiangDef;
}

/** 农历月序（1-12）→ 月令地支：正月建寅，依此顺推（六壬月令查表，非历法换算） */
export function lunarMonthBranch(lunarMonth: number): EarthBranch {
	const m = (Math.abs(lunarMonth) - 1 + 12) % 12;
	return DI_ZHI[(m + 2) % 12] as EarthBranch;
}

/** 公历日期显示 yyyy-MM-dd */
export function solarDateString(info: LiuRenCalendarInfo): string {
	const { year, month, day } = info.solar;
	return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** 年份数字 → 中文数字（如 2026 → 二〇二六） */
function toChineseYear(year: number): string {
	return String(year)
		.split("")
		.map((c) => "〇一二三四五六七八九"[Number(c)] ?? "〇")
		.join("");
}

/**
 * 时支 → 该时辰的代表性整点（子取 0 点按早子时计，避免跨日换日柱）。
 *
 * 显式指定时支起课时，用代表性整点构造 SolarTime，让 tyme4ts 计算
 * 五鼠遁时柱与晚子时换日，本包不做任何手写干支换算。
 */
function representativeHour(hourBranch: EarthBranch): number {
	const range = SHI_CHEN_RANGES.find((r) => r.branch === hourBranch);
	if (!range) return 0;
	return range.start === 23 ? 0 : range.start;
}

/**
 * 六壬统一日历投影。
 *
 * 农历、干支、时辰、中气全部取自 tyme4ts：
 * - 日柱 = 农历日干支（23:00 不换日，与六壬起课惯例一致）
 * - 时柱 = tyme4ts 六十甲子时辰（晚子时自动换日干）
 * - 显式指定 hourBranch 时，用该时辰的代表性整点让 tyme4ts 起时柱（子按早子时计）
 * - 月将 = 最近一个中气所对应的将
 */
export function deriveLiuRenCalendar(input: {
	date: Date;
	hourBranch?: EarthBranch;
}): LiuRenCalendarInfo {
	const d = input.date;
	const solarTime = SolarTime.fromYmdHms(
		d.getFullYear(),
		d.getMonth() + 1,
		d.getDate(),
		d.getHours(),
		d.getMinutes(),
		d.getSeconds(),
	);
	const solarDay = solarTime.getSolarDay();
	const lunarDay = solarDay.getLunarDay();
	const lunarMonth = lunarDay.getLunarMonth();
	const lunarYear = lunarMonth.getLunarYear();

	const dayCycle = lunarDay.getSixtyCycle();
	const dayGan = dayCycle.getHeavenStem().getName() as HeavenlyStem;
	const dayZhi = dayCycle.getEarthBranch().getName() as EarthBranch;

	const hourCycle = solarTime.getSixtyCycleHour().getSixtyCycle();
	const hourBranch = input.hourBranch ?? (hourCycle.getEarthBranch().getName() as EarthBranch);
	const hourGanZhi = input.hourBranch
		? SolarTime.fromYmdHms(
				solarDay.getYear(),
				solarDay.getMonth(),
				solarDay.getDay(),
				representativeHour(input.hourBranch),
				0,
				0,
			)
				.getSixtyCycleHour()
				.getSixtyCycle()
				.getName()
		: hourCycle.getName();

	const zhongQi = getCurrentZhongQi(solarTime).getName();
	const yueJiang = getYueJiangByZhongQi(zhongQi);

	return {
		solar: {
			year: solarDay.getYear(),
			month: solarDay.getMonth(),
			day: solarDay.getDay(),
			hour: d.getHours(),
			minute: d.getMinutes(),
		},
		lunar: {
			year: lunarYear.getYear(),
			month: lunarMonth.getMonth(),
			day: lunarDay.getDay(),
			isLeapMonth: lunarMonth.isLeap(),
			display: `${toChineseYear(lunarYear.getYear())}年 ${lunarMonth.getName()} ${lunarDay.getName()}日`,
		},
		sexagenary: {
			year: lunarDay.getYearSixtyCycle().getName(),
			month: lunarDay.getMonthSixtyCycle().getName(),
			day: dayCycle.getName(),
			hour: hourGanZhi,
		},
		dayGan,
		dayZhi,
		hourBranch,
		zhongQi,
		yueJiang: { name: yueJiang.name, zhi: yueJiang.zhi },
	};
}
