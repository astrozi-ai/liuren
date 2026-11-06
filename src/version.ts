/**
 * @astrozi/liuren-core 版本注册
 *
 * 排盘结果对版本敏感：前端与后端必须使用一致版本以保证结果可复现。
 */

/** 包版本（SemVer：主版本号变更代表结果变化） */
export const LIUREN_CORE_VERSION = "1.0.0";

/** 各算法版本 */
export const ALGORITHM_VERSIONS = {
	/** 小六壬九宫落宫 */
	xiaoLiuRen: "1.0.0",
	/** 月将加时起天盘 */
	tianPan: "1.0.0",
	/** 四课 */
	siKe: "1.0.0",
	/** 九宗门三传 */
	sanChuan: "1.0.0",
	/** 贵人定局与十二天将 */
	tianJiang: "1.0.0",
	/** 课体与格局判定 */
	keTi: "1.0.0",
	/** 德煞与空亡 */
	deSha: "1.0.0",
} as const;

/** 汇总版本信息 */
export function getVersionInfo() {
	return {
		package: LIUREN_CORE_VERSION,
		algorithms: ALGORITHM_VERSIONS,
	};
}

/** 校验指定算法版本是否一致 */
export function checkAlgorithmVersion(
	algorithmName: keyof typeof ALGORITHM_VERSIONS,
	expectedVersion: string,
): boolean {
	return ALGORITHM_VERSIONS[algorithmName] === expectedVersion;
}
