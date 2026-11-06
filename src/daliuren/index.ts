import { judgeKeTi } from "../analysis/ke-ti";
import { deriveLiuRenCalendar, solarDateString } from "../calendar";
import type { DaLiuRenResult, EarthBranch, SiZhu } from "../types";
import { getDeShaInfo } from "./de-sha";
import { buildDiPan, buildTianPan } from "./plate-builder";
import { calculateSanChuan } from "./san-chuan";
import { calculateSiKe, checkSiKeBuQuan } from "./si-ke";
import { getGuiRenZhi, resolveTianJiang } from "./tian-jiang";

export * from "./de-sha";
export * from "./plate-builder";
export * from "./san-chuan";
export * from "./si-ke";
export * from "./tian-jiang";

/**
 * 大六壬排盘。
 *
 * 流程：日历投影（日干支、时支、中气、月将）→ 月将加时起天盘
 * → 四课 → 九宗门三传 → 贵人定局排十二天将 → 课体判定
 * → 四柱、德煞、四课不全判定，汇成完整课式。
 */
export function calculateDaLiuRen(input: { date: Date; hourBranch?: EarthBranch }): DaLiuRenResult {
	const calendar = deriveLiuRenCalendar(input);
	const { dayGan, dayZhi, hourBranch, yueJiang, zhongQi } = calendar;

	const diPan = buildDiPan();
	const tianPan = buildTianPan(yueJiang.zhi, hourBranch);

	const siKe = calculateSiKe(dayGan, dayZhi, tianPan);
	const siKeBuQuan = checkSiKeBuQuan(siKe, dayGan, dayZhi);
	const sanChuan = calculateSanChuan(siKe, dayGan, dayZhi, tianPan, siKeBuQuan.reason);

	const guiZhi = getGuiRenZhi(dayGan, hourBranch);
	const { tianJiangArr, guiDirection } = resolveTianJiang(guiZhi, tianPan);

	const keTi = judgeKeTi(sanChuan, siKe, dayGan, sanChuan.men);

	const siZhu: SiZhu = {
		year: calendar.sexagenary.year,
		month: calendar.sexagenary.month,
		day: calendar.sexagenary.day,
		hour: calendar.sexagenary.hour,
	};

	const deSha = getDeShaInfo(dayGan, dayZhi, hourBranch, calendar.lunar.month, tianPan);

	return {
		solarDate: solarDateString(calendar),
		lunarDate: calendar.lunar.display,
		dayGan,
		dayZhi,
		dayGanZhi: `${dayGan}${dayZhi}`,
		hourBranch,
		yueJiang,
		zhongQi,
		diPan,
		tianPan,
		siKe,
		sanChuan,
		tianJiangArr,
		guiDirection,
		guiZhi,
		keTi,
		siZhu,
		deSha,
		siKeBuQuan,
		calendar,
	};
}
