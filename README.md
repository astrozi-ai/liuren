# @astrozi/liuren-core

> 六壬核心计算模块 - LiuRen Core Calculation Module

统一的大六壬 / 小六壬排盘核心算法库。与 `bazi-core`、`liuyao-core` 同构：纯计算、无副作用、不读时钟，历法与干支一律取自 tyme4ts。

## 核心功能

- **大六壬排盘** - 月将加时起天盘、四课、九宗门三传（贼克、比用、涉害、蒿矢、弹射、昴星、别责、八专、伏吟、返吟）、贵人定局与十二天将、课体格局、德煞空亡、类神、天将临位
- **小六壬排盘** - 月日时三步九宫落宫，给出三个中间落宫与最终卦象，支持逐时辰速查
- **统一日历投影** - 农历、四柱、时支、中气、月将一次推导，23:00 晚子时与闰月均有明确约定
- **LLM 友好输出** - 排盘结果到结构化文本的投影，供断课分析直接消费

## 快速开始

```typescript
import { calculateDaLiuRen, calculateXiaoLiuRen } from '@astrozi/liuren-core';

// 大六壬排盘
const chart = calculateDaLiuRen({ date: new Date() });
console.log(chart.yueJiang);      // 月将（按中气换将）
console.log(chart.tianPan);       // 天盘十二支
console.log(chart.siKe);          // 四课
console.log(chart.sanChuan);      // 三传与宗门
console.log(chart.tianJiangArr);  // 十二天将
console.log(chart.keTi);          // 课体与附加格局
console.log(chart.deSha);         // 德煞与空亡（真空/假空）

// 手工指定时支起课
const chart2 = calculateDaLiuRen({ date: new Date(), hourBranch: '亥' });

// 小六壬排盘
const xlr = calculateXiaoLiuRen({ date: new Date(), hourBranch: '午' });
console.log(xlr.gua);             // 落宫卦象
console.log(xlr.steps);           // 月、日、时三步落宫

// 未来数日逐时辰卦象速查
import { getXiaoLiuRenForecast } from '@astrozi/liuren-core';
const forecast = getXiaoLiuRenForecast(new Date(), 3);
```

## 子路径导出

| 入口 | 内容 |
| -- | -- |
| `.` | 全量公共 API |
| `./types` | 领域类型（天干地支以汉字字面量为类型） |
| `./calendar` | 六壬日历投影（tyme4ts 唯一日历源） |
| `./daliuren` | 大六壬排盘 |
| `./xiaoliuren` | 小六壬排盘 |
| `./analysis` | 课体、类神、临位解读 |
| `./output` | LLM 友好格式化 |
| `./version` | 版本注册（排盘结果对版本敏感） |

## 历法与排盘约定

- **日历权威**：农历、干支、时辰、中气全部取自 tyme4ts；本包不自建历法换算。日柱按农历日（23:00 不换日），时柱由 tyme4ts 六十甲子时辰起算（晚子时自动换日干）。
- **年柱**：按立春换年（四柱标准）。
- **月将**：最近一个中气换将；显式指定 `hourBranch` 时，时柱按该时辰代表性整点由 tyme4ts 起算（子按早子时计）。
- **小六壬**：九宫序列为大安、留连、速喜、赤口、小吉、空亡、病符、桃花、天德；闰月按同序月计数。
- **纯函数**：所有入口只依赖显式输入，不读时钟、不做 I/O、无全局状态。

## 验证

`__tests__/fixtures/golden.json` 固定算法行为：18 个大六壬案例（覆盖九宗门全部，含伏吟、返吟、显式时支起课）、5 个小六壬案例、3 天逐时辰速查，以及单元规则（贵人定局、旬空、藏干、五合化气、类神、行年）。

```bash
bun install
bun run check     # lint、typecheck、test，与 CI 相同
```

## License

[Apache-2.0](LICENSE) © AstroZi.
