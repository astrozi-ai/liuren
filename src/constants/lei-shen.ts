/**
 * 类神定义表
 *
 * 类神按日干五行取：日干寄宫为自身，生我者父母、比和者兄弟、
 * 我克者妻财、我生者子孙、克我者官鬼。
 */
export const LEI_SHEN_DEFS: readonly { name: string; category: string; desc: string }[] = [
	{ name: "日干类", category: "日", desc: "日干本身为类神，代表求测者自身" },
	{ name: "日支类", category: "日", desc: "日支为类神，代表对方或事体" },
	{ name: "父母类", category: "生我", desc: "生我者为父母，主长辈、文书、庇护" },
	{ name: "兄弟类", category: "比", desc: "比和者为兄弟，主同辈、竞争、合作" },
	{ name: "妻财类", category: "我克", desc: "我克者为妻财，主财利、欲望、下属" },
	{ name: "子孙类", category: "我生", desc: "我生者为子孙，主晚辈、解忧、福德" },
	{ name: "官鬼类", category: "克我", desc: "克我者为官鬼，主官讼、疾病、灾祸" },
];
