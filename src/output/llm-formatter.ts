import { getSanChuanDetail, getTianJiangLinWeiDetail } from "../analysis/plate-insight";
import { TIAN_JIANG } from "../constants/tian-jiang";
import type { DaLiuRenResult, XiaoLiuRenResult } from "../types";

/** 格式化天地盘：地盘位、所临天盘地支与天将 */
function formatTianDiPan(result: DaLiuRenResult): string[] {
	return result.diPan.map((di, i) => {
		const tian = result.tianPan[i];
		const jiang = result.tianJiangArr[i];
		const mark = tian === di ? "（伏）" : "";
		return `${di}位：天盘${tian}${mark}，临${jiang}`;
	});
}

/** 格式化一课 */
function formatKe(index: number, ke: DaLiuRenResult["siKe"][number]): string {
	return `第${index + 1}课（${ke.label}）：上神${ke.shang} / 下神${ke.xia}，${ke.direction}`;
}

/** 格式化德煞 */
function formatDeSha(result: DaLiuRenResult): string[] {
	const d = result.deSha;
	const lines = [`旬空：${d.kongWang.join("、")}`];
	for (const kw of d.kongWangDetail) {
		lines.push(`空亡${kw.zhi}：${kw.reason}`);
	}
	lines.push(
		`天德${d.tianDe || "—"}、月德${d.yueDe || "—"}、日德${d.riDe || "—"}`,
		`驿马${d.yiMa || "—"}、桃花${d.taoHua || "—"}、华盖${d.huaGai || "—"}、劫煞${d.jieSha || "—"}、灾煞${d.zaiSha || "—"}`,
		`天乙贵人（${result.guiDirection}）：${d.tianYiGuiRen || "—"}`,
	);
	if (d.ganWuHe.he) {
		lines.push(`日干五合：${result.dayGan}合${d.ganWuHe.he}化${d.ganWuHe.huaQi}`);
	}
	return lines;
}

/**
 * 大六壬排盘 → LLM 友好文本。
 *
 * 覆盖四柱、天地盘、贵人天将、四课、三传、课体、德煞，
 * 供断课分析直接消费。
 */
export function formatDaLiuRenForLLM(result: DaLiuRenResult): string {
	const lines: string[] = [];

	lines.push(`【课式】${result.solarDate} ${result.lunarDate} ${result.hourBranch}时`);
	lines.push(
		`四柱：${result.siZhu.year}年 ${result.siZhu.month}月 ${result.siZhu.day}日 ${result.siZhu.hour}时，日课${result.dayGanZhi}日`,
	);
	lines.push(
		`月将：${result.yueJiang.name}（${result.yueJiang.zhi}），中气${result.zhongQi}，贵人${result.guiDirection}`,
	);

	lines.push("", "—— 天地盘 ——");
	lines.push(...formatTianDiPan(result));

	lines.push("", "—— 四课 ——");
	lines.push(...result.siKe.map((ke, i) => formatKe(i, ke)));
	if (result.siKeBuQuan.isBuQuan) {
		lines.push(`四课不全：${result.siKeBuQuan.reason}`);
	}

	lines.push("", "—— 三传 ——");
	const detail = getSanChuanDetail(
		result.sanChuan,
		result.tianJiangArr,
		result.tianPan,
		result.dayGan,
	);
	for (const [name, d] of [
		["初传", detail.chu],
		["中传", detail.zhong],
		["末传", detail.mo],
	] as const) {
		lines.push(
			`${name}${d.zhi}（${d.wuxing}）：临${d.tianJiang || "—"}，${d.changSheng || "长生无考"}，类神${d.leiShen}`,
		);
	}
	lines.push(`宗门：${result.sanChuan.men}。${result.sanChuan.desc}`);

	lines.push("", "—— 课体 ——");
	lines.push(`${result.keTi.name}（${result.keTi.level}）：${result.keTi.summary}`);
	lines.push(result.keTi.detail);
	if (result.keTi.subGeju.length > 0) {
		lines.push(`附加格局：${result.keTi.subGeju.join("、")}`);
	}

	lines.push("", "—— 德煞 ——");
	lines.push(...formatDeSha(result));

	lines.push("", "—— 天将临位 ——");
	for (const lw of getTianJiangLinWeiDetail(result.tianPan, result.tianJiangArr)) {
		lines.push(
			`${lw.position}位：${lw.tianJiang}临${lw.tianPanZhi}（${lw.relation || "无显著关系"}）`,
		);
	}

	lines.push("", "—— 十二天将释义 ——");
	lines.push(TIAN_JIANG.map((tj) => `${tj.name}（${tj.nature}）：${tj.desc}`).join("；"));

	return lines.join("\n");
}

/**
 * 小六壬排盘 → LLM 友好文本。
 */
export function formatXiaoLiuRenForLLM(result: XiaoLiuRenResult): string {
	const { steps, gua } = result;
	const lines: string[] = [];

	lines.push(`【小六壬】${result.solarDate} ${result.lunarDate} ${result.shichen}`);
	lines.push(
		`推算：月数落${steps.step1.gua.name} → 日数落${steps.step2.gua.name} → 时辰数落${steps.step3.gua.name}`,
	);
	lines.push(`落宫：${gua.name}（${gua.luck}，${gua.trigram}卦，属${gua.element}）。${gua.desc}`);

	return lines.join("\n");
}
