import { deriveLiuRenCalendar, solarDateString } from "../calendar";
import {
	SHI_CHEN_RANGES,
	shiChenDisplayName,
	shiChenSequenceNumber,
	XIAO_LIU_REN_GUA_LIST,
} from "../constants/xiaoliuren";
import type {
	EarthBranch,
	LiuRenCalendarInfo,
	XiaoLiuRenForecastDay,
	XiaoLiuRenForecastItem,
	XiaoLiuRenGuaDef,
	XiaoLiuRenResult,
	XiaoLiuRenStep,
} from "../types";

/** 卦表长度（九宫） */
const GUA_COUNT = XIAO_LIU_REN_GUA_LIST.length;

/**
 * 三步落宫：以农历月数起宫，顺数日数得第二宫，再顺数时辰数得第三宫。
 *
 * 闰月按同序月计数（取绝对值），避免负数序号落空。
 */
function countSteps(
	lunarMonth: number,
	lunarDay: number,
	shiChenSeq: number,
): [number, number, number] {
	const month = Math.abs(lunarMonth);
	const step1 = (month - 1) % GUA_COUNT;
	const step2 = (step1 + lunarDay - 1) % GUA_COUNT;
	const step3 = (step2 + shiChenSeq - 1) % GUA_COUNT;
	return [step1, step2, step3];
}

/** 按月、日、时辰三步计数取最终落宫序号（0-8） */
export function getXiaoLiuRenIndex(
	lunarMonth: number,
	lunarDay: number,
	shiChenSeq: number,
): number {
	return countSteps(lunarMonth, lunarDay, shiChenSeq)[2];
}

function guaAt(index: number): XiaoLiuRenGuaDef {
	return XIAO_LIU_REN_GUA_LIST[index] as XiaoLiuRenGuaDef;
}

function buildStep(index: number): XiaoLiuRenStep {
	return { index, gua: guaAt(index) };
}

/**
 * 小六壬排盘。
 *
 * 以农历月、日、时辰三步数九宫，取最终落宫卦象，
 * 并给出三个中间落宫以呈现完整推算过程。
 */
export function calculateXiaoLiuRen(input: {
	date: Date;
	hourBranch?: EarthBranch;
}): XiaoLiuRenResult {
	const calendar: LiuRenCalendarInfo = deriveLiuRenCalendar(input);
	const shiChenSeq = shiChenSequenceNumber(calendar.hourBranch);
	const [step1Index, step2Index, step3Index] = countSteps(
		calendar.lunar.month,
		calendar.lunar.day,
		shiChenSeq,
	);

	return {
		solarDate: solarDateString(calendar),
		lunarDate: calendar.lunar.display,
		shichen: shiChenDisplayName(calendar.hourBranch),
		gua: guaAt(step3Index),
		steps: {
			step1: buildStep(step1Index),
			step2: buildStep(step2Index),
			step3: buildStep(step3Index),
		},
		calendar,
	};
}

/**
 * 未来数日逐时辰卦象速查。
 *
 * 以 from 起始（含当日），逐日逐时辰推算落宫卦象。
 */
export function getXiaoLiuRenForecast(from: Date, days = 3): XiaoLiuRenForecastDay[] {
	const results: XiaoLiuRenForecastDay[] = [];

	for (let offset = 0; offset < days; offset++) {
		const date = new Date(from);
		date.setDate(date.getDate() + offset);
		const calendar = deriveLiuRenCalendar({ date });

		const times: XiaoLiuRenForecastItem[] = SHI_CHEN_RANGES.map((range) => {
			const index = getXiaoLiuRenIndex(
				calendar.lunar.month,
				calendar.lunar.day,
				shiChenSequenceNumber(range.branch),
			);
			const time =
				range.start === 23
					? "23:00-01:00"
					: `${String(range.start).padStart(2, "0")}:00-${String(range.end).padStart(2, "0")}:00`;
			return {
				time,
				shichenName: `${range.branch}时`,
				gua: guaAt(index),
			};
		});

		results.push({
			date: solarDateString(calendar),
			lunarDate: calendar.lunar.display,
			times,
		});
	}

	return results;
}
