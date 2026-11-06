/**
 * @astrozi/liuren-core 类型定义
 *
 * 领域词汇：天干地支以汉字字面量为类型，保证排盘输入输出零歧义。
 */

// ============================================================================
// 基础干支
// ============================================================================

export type HeavenlyStem = "甲" | "乙" | "丙" | "丁" | "戊" | "己" | "庚" | "辛" | "壬" | "癸";

export type EarthBranch =
	| "子"
	| "丑"
	| "寅"
	| "卯"
	| "辰"
	| "巳"
	| "午"
	| "未"
	| "申"
	| "酉"
	| "戌"
	| "亥";

export type WuXing = "木" | "火" | "土" | "金" | "水";

export type YinYang = "阴" | "阳";

/** 孟仲季：寅申巳亥为孟，子午卯酉为仲，辰戌丑未为季 */
export type ZhiType = "孟" | "仲" | "季";

export type Gender = "男" | "女";

// ============================================================================
// 十二天将
// ============================================================================

export type TianJiangName =
	| "贵人"
	| "腾蛇"
	| "朱雀"
	| "六合"
	| "勾陈"
	| "青龙"
	| "天空"
	| "白虎"
	| "太常"
	| "玄武"
	| "太阴"
	| "天后";

export interface TianJiangDef {
	name: TianJiangName;
	alias: string;
	nature: "吉" | "凶";
	desc: string;
	category: string;
}

// ============================================================================
// 十二月将
// ============================================================================

export interface YueJiangDef {
	name: string;
	zhi: EarthBranch;
	/** 换将中气 */
	jieQi: string;
}

// ============================================================================
// 日历投影
// ============================================================================

export interface LiuRenCalendarInfo {
	solar: {
		year: number;
		month: number;
		day: number;
		hour: number;
		minute: number;
	};
	lunar: {
		year: number;
		/** 农历月序 1-12（闰月同序，是否闰月看 isLeapMonth） */
		month: number;
		day: number;
		isLeapMonth: boolean;
		/** 中文显示，如「丙午年正月初四」 */
		display: string;
	};
	sexagenary: {
		year: string;
		month: string;
		day: string;
		hour: string;
	};
	dayGan: HeavenlyStem;
	dayZhi: EarthBranch;
	/** 时支（允许显式覆盖时钟时辰） */
	hourBranch: EarthBranch;
	/** 当前有效中气 */
	zhongQi: string;
	/** 月将（按中气换将） */
	yueJiang: { name: string; zhi: EarthBranch };
}

export interface LiuRenDateInput {
	/** 公历时刻（本地时区） */
	date: Date;
	/** 覆盖时支（手工起课指定时辰）；缺省按时钟时间取 */
	hourBranch?: EarthBranch;
}

// ============================================================================
// 四课
// ============================================================================

export type KeGuanxi = "克" | "生" | "比";
export type KeDirection = "上克下" | "下贼上" | "上生下" | "下生上" | "比和";

export interface Ke {
	/** 上神（天盘） */
	shang: EarthBranch;
	/** 下神（地盘） */
	xia: EarthBranch;
	label: string;
	guanxi: KeGuanxi;
	direction: KeDirection;
}

// ============================================================================
// 三传（九宗门）
// ============================================================================

export type SanChuanMen =
	| "贼克"
	| "比用"
	| "涉害"
	| "蒿矢"
	| "弹射"
	| "昴星"
	| "别责"
	| "八专"
	| "伏吟"
	| "返吟"
	| "重审";

export interface Chuan {
	/** 初传 */
	chu: EarthBranch;
	/** 中传 */
	zhong: EarthBranch;
	/** 末传 */
	mo: EarthBranch;
	/** 宗门名 */
	men: SanChuanMen;
	/** 取传说明 */
	desc: string;
}

/** 取传中间态：宗门内先定初传，中末传由 fillZhongMo 填充 */
export interface ChuanDraft {
	chu: EarthBranch;
	zhong: EarthBranch | "";
	mo: EarthBranch | "";
	men: SanChuanMen;
	desc: string;
}

export interface SiKeBuQuan {
	isBuQuan: boolean;
	reason: string;
}

// ============================================================================
// 课体格局
// ============================================================================

export type LuckLevel = "大吉" | "吉" | "中吉" | "小吉" | "平" | "小凶" | "凶" | "大凶";

export interface KeTi {
	name: string;
	level: LuckLevel;
	summary: string;
	detail: string;
	/** 附加格局（连茹、间传、铸印、斫轮、三合局等） */
	subGeju: string[];
}

// ============================================================================
// 德煞
// ============================================================================

export interface KongWangDetail {
	zhi: EarthBranch;
	/** true = 真空（死空），false = 假空（活空） */
	isZhenKong: boolean;
	reason: string;
}

export interface DeShaInfo {
	/** 日旬空亡两支 */
	kongWang: [EarthBranch, EarthBranch];
	kongWangDetail: KongWangDetail[];
	tianDe: string;
	yueDe: string;
	riDe: string;
	yiMa: EarthBranch | "";
	taoHua: EarthBranch | "";
	huaGai: EarthBranch | "";
	jieSha: EarthBranch | "";
	zaiSha: EarthBranch | "";
	tianYiGuiRen: EarthBranch | "";
	ganWuHe: { he: HeavenlyStem | ""; huaQi: WuXing | "" };
	lunarMonth: number;
}

// ============================================================================
// 四柱
// ============================================================================

export interface SiZhu {
	year: string;
	month: string;
	day: string;
	hour: string;
}

// ============================================================================
// 大六壬排盘结果
// ============================================================================

export interface DaLiuRenResult {
	solarDate: string;
	lunarDate: string;
	dayGan: HeavenlyStem;
	dayZhi: EarthBranch;
	dayGanZhi: string;
	hourBranch: EarthBranch;
	yueJiang: { name: string; zhi: EarthBranch };
	zhongQi: string;
	/** 地盘：索引 0-11 依次为子丑寅…亥 */
	diPan: EarthBranch[];
	/** 天盘：tianPan[i] 为地盘第 i 位上的天盘地支 */
	tianPan: EarthBranch[];
	siKe: [Ke, Ke, Ke, Ke];
	sanChuan: Chuan;
	/** 十二天将，按地盘位次排列（tianJiangArr[i] 临地盘第 i 位） */
	tianJiangArr: TianJiangName[];
	/** 贵人顺逆 */
	guiDirection: "顺" | "逆";
	/** 贵人所临地支 */
	guiZhi: EarthBranch;
	keTi: KeTi;
	siZhu: SiZhu;
	deSha: DeShaInfo;
	siKeBuQuan: SiKeBuQuan;
	calendar: LiuRenCalendarInfo;
}

// ============================================================================
// 天将临位
// ============================================================================

export interface TianJiangLinWei {
	position: EarthBranch;
	tianJiang: TianJiangName;
	tianPanZhi: EarthBranch;
	diPanZhi: EarthBranch;
	relation: string;
	desc: string;
}

// ============================================================================
// 类神
// ============================================================================

export interface LeiShenDef {
	name: string;
	/** 日 / 生我 / 比 / 我克 / 我生 / 克我 */
	category: string;
	desc: string;
	/** 命中的地支 */
	zhiList: EarthBranch[];
}

// ============================================================================
// 三传综合解读
// ============================================================================

export interface ChuanDetail {
	zhi: EarthBranch;
	wuxing: WuXing;
	tianJiang: TianJiangName | "";
	changSheng: string;
	leiShen: string;
}

export interface SanChuanDetail {
	chu: ChuanDetail;
	zhong: ChuanDetail;
	mo: ChuanDetail;
}

// ============================================================================
// 小六壬
// ============================================================================

export interface XiaoLiuRenGuaDef {
	name: string;
	/** 吉凶等级 */
	luck: LuckLevel;
	desc: string;
	/** 卦象 */
	trigram: string;
	element: WuXing;
}

export interface XiaoLiuRenStep {
	/** 卦序索引（0-8） */
	index: number;
	gua: XiaoLiuRenGuaDef;
}

export interface XiaoLiuRenResult {
	solarDate: string;
	lunarDate: string;
	shichen: string;
	/** 落宫卦象 */
	gua: XiaoLiuRenGuaDef;
	/** 三个落宫：月、日、时 */
	steps: {
		step1: XiaoLiuRenStep;
		step2: XiaoLiuRenStep;
		step3: XiaoLiuRenStep;
	};
	calendar: LiuRenCalendarInfo;
}

export interface XiaoLiuRenForecastItem {
	/** 时段文字，如「23:00-01:00」 */
	time: string;
	shichenName: string;
	gua: XiaoLiuRenGuaDef;
}

export interface XiaoLiuRenForecastDay {
	date: string;
	lunarDate: string;
	times: XiaoLiuRenForecastItem[];
}
