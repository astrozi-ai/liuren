# liuren-core 模块契约

六壬（大六壬 / 小六壬）排盘核心算法库，独立开源仓库。

## 命令

- `bun install`
- `bun run test` — vitest 全量用例（跑在 Bun 运行时上）
- `bun run typecheck` — tsc --noEmit
- `bun run lint` / `bun run lint:fix` — biome
- `bun run check` — lint、typecheck、test 一起跑，与 CI 相同

## 边界

- 本包只做排盘计算：纯函数、无副作用、不读时钟、不做 I/O、无全局状态。
- **tyme4ts 是唯一的历法与干支权威**：农历、日柱、时柱、时支、中气、旬空、藏干一律取自 tyme4ts，禁止在本包内手写历法换算或干支推算。
- 六壬领域表（寄宫、月将、天将、德煞、十二长生、类神、九宫卦表、地支关系）是本包自有数据，放 `src/constants/`。
- `src/analysis/` 只依赖 constants 与类型，可被 `src/daliuren/` 消费，不反向依赖排盘编排。
- 结果中的解释文字（课体释义、天将释义）是算法输出的一部分，随金样测试固定；改动即改版本。

## 排盘约定

- 年柱按立春换年；日柱按农历日（23:00 不换日）；时柱由 tyme4ts 六十甲子时辰起算，晚子时自动换日干。
- 显式 `hourBranch` 覆盖课体时支；时柱按该时辰代表性整点由 tyme4ts 起算，子按早子时计。
- 月将按最近一个中气换将；小六壬九宫序列含病符、桃花、天德，闰月按同序月计数。

## 模块图

```
src/
  calendar.ts      日历投影（tyme4ts）
  cang-gan.ts      藏干（tyme4ts 投影）
  constants/       六壬领域表
  xiaoliuren/      小六壬落宫
  daliuren/        天地盘、天将、四课、九宗门三传、德煞、编排
  analysis/        课体、类神、临位解读
  output/          LLM 文本投影
  types.ts         领域类型
  version.ts       版本注册
__tests__/         vitest 用例 + golden 夹具
```

## 行为金样

`__tests__/fixtures/golden.json` 固定全部算法输出：18 个大六壬案例（九宗门全覆盖，含伏吟、返吟、显式时支）、5 个小六壬案例、3 天逐时辰速查。改动算法必须先解释金样差异并同步更新夹具与 `version.ts`。
