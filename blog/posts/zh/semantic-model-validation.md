---
title: "语义模型校验：数仓和模型说的是同一件事吗？"
description: "语义模型校验不只需要有效的 YAML。了解 DOSI 的 fact probe 如何用数仓检验键、关联和 NULL，再决定是否信任一个答案。"
lastmod: 2026-12-28
heroImageAlt: "三联重复键记录通向一个紫色对勾，象征用数仓事实验证语义模型。"
---

# 语义模型校验：数仓和模型说的是同一件事吗？

一份语义模型可以解析无误、每个指标都能编译通过，却仍然对它底下的表判断错误。传统校验检查的是文档内部是否自洽：名称能解析，关系指向真实存在的数据集，表达式能按目标方言编译。它无法知道 `customer_id` 在 `customers` 中是否唯一，也无法知道 `orders.store_id = 9` 这个值是否存在于 `stores`。这些是关于数据的声明，只有数仓能回答。

官方 [DOSI 文档](https://dosi.datus.ai/facts/)中的商店示例让这个缺口变得具体。文档里的模型描述了一张 `customers` 表，每个客户保留三个月末快照，却把 `customer_id` 称为主键。收入查询得到 296,740。把同一个指标按 `customers.tier` 分组，两个分组的合计变成 890,220。什么都没有报错；是一次关联把行数乘了三倍。本教程将走一遍相关命令：用 `dosi fact probe` 检验这类声明、记录判定结果，再把这些结果变成一道可以在 CI 中运行的关卡。

## 要点速览

- **语义模型校验**检查一份[语义模型](/blog/what-is-semantic-model/)关于粒度、键、关联和可空性的声明是否与数据一致，而不只是检查它的 YAML 是否有效。
- 一张表每个客户保留了三个月度快照，模型却可以在它上面声明 `primary_key: [customer_id]`。校验照样通过，查询照样能跑，而每笔订单都被算了三次。
- `dosi fact probe` 把唯一性、NOT NULL 和外键检查发给数仓，并把判定结果连同反例写入 facts 文件。之后 `dosi validate --facts` 只读取这个文件。
- 在文档的商店示例中，296,740 的收入按 `customers.tier` 分组后变成 706,200 + 184,020 = 890,220。facts 文件记录了被否定的键、为 NULL 的 `store_id`，以及找不到对应门店的 `store_id = 9`。
- `--apply` 会修复那些答案明确的键和声明。它从不改写会扇出的关系；选哪种关联是业务决策。
- 该功能目前是实验性的，在 2026 年 12 月发布的 DOSI 0.2.3 中引入。一条判定结果只描述一个快照、一个连接，以及该连接能读到的行。

**语义模型校验**是在检查模型结构是否有效之外，进一步检验语义模型对数据所做的事实声明：键是否唯一、关联列是否有值、每个外键是否都能找到对应行。

## 1. 为什么通过校验的模型会算出错误的数字

文档中的示例是一个由三张表组成的 DuckDB 商店。`stores` 在 SQL 中声明了主键。`customers` 每个客户每个月末快照一行——200 个客户、三个日期，共 600 行。`orders` 有 5,000 行，每行都带着它所属月份的快照。模型为 `customers` 声明了 `primary_key: [customer_id]`，声明了基于 `customer_id` 的 `orders_customer` 关系和基于 `store_id` 的 `orders_store` 关系，并把 `revenue` 定义为 `SUM(orders.amount)`。

只运行 `dosi validate` 无法对其中任何一条提出异议，因为它只是拿模型和它自己比对。它确实会注意到 `orders_store`——偏偏是那条没有问题、实际成立的关系——因为模型没有给 `stores` 声明键，DOSI 无法确认多对一的那一侧。而真正会扇出的 `orders_customer`，它却一字未提。缺少数仓证据时，告警反而指向了错误的关系。

| 模型中的声明 | 文档所述表的实际内容 | 查询会发生什么 |
| --- | --- | --- |
| `customers.primary_key = [customer_id]` | 每个客户三行，每个月末快照一行 | 允许重复；这个键并不是键 |
| `orders_customer` 按 `customer_id` 关联 | 目标侧每个 `customer_id` 有三行 | 每笔订单匹配三条客户行 |
| `stores` 没有声明键 | 数据库把 `store_id` 强制为主键 | 校验反而对一条成立的关系发出告警 |

看算术结果最容易理解这种损害。在文档的数据上，`revenue` 返回 296,740。按 `customers.tier` 分组，basic 得到 706,200，gold 得到 184,020，合计 890,220——恰好是总数的三倍。每笔订单都关联到三条客户快照。每个值看起来都合理，每条查询也都能通过类型检查；错的是粒度。`customers` 不是每个客户一行，而是每个客户每月一行。一个把 `customer_id` 记作键的[语义层](/blog/what-is-semantic-layer/)，等于在声称一种这张表并不具备的粒度。

这就是结构校验和事实校验必须分成两步的原因。结构能发现断掉的引用、重名和无法编译的表达式；这些检查必要且成本低。而唯一性、可空性和引用覆盖，只能通过查询数据来确认，因为 YAML 里没有关于行的信息。把两种检查分开，也能告诉你该修什么：无效的文档需要编辑，而被否定的键需要一场讨论——到底是表错了，还是声明错了。

## 2. 什么算一条事实，又是什么让它成为必需

DOSI 把这些断言称为 facts（事实）。一条事实是对一张表的一项声明：某组列唯一，某一列从不为 NULL，某组列的每个值都能在另一张表中找到对应行，或者一个对象的两个版本在时间上从不重叠。这套记号给声明命名，好让一项检查只写一次，人和工具都能读懂。

| 事实记号 | 声明 | 商店示例 |
| --- | --- | --- |
| `unique(table, col, …)` | 没有两行共享同一组列值 | `unique(customers, customer_id, snapshot_date)` |
| `not_null(table.col)` | 该列没有 NULL | `not_null(orders.store_id)` |
| `fk(table.(col, …) -> other.(col, …))` | 每个值都能到达对侧的一行 | `fk(orders.(store_id) -> stores.(store_id))` |
| `validity(table, col, …, [start, end))` | 任一时刻每个键只有一个有效版本 | 商店示例未使用 |

探测会把必需的事实和可选的事实区分开来。如果一条事实错了会让查询出错，它就是必需的：比如一个键，或一段关系的目标侧。可选事实则是那些答案错了也只是让一些行归入 NULL 分组的事实——比如可为空的关联列、找不到对应行的关联值、本可以声明 `not_null` 的字段。这一区分会出现在校验摘要里，必需事实会单独计数。被否定的必需事实会让命令失败，可选的问题则只打印为提示。

有三条命令与事实打交道。`dosi fact probe` 就模型声明的每条事实询问数仓，并把回答写入 facts 文件。`dosi validate --facts` 对照这个文件检查模型，不连接数仓。`dosi validate --facts --apply` 在事实足以定论的地方修改模型。模型一侧的声明都是常规写法：`primary_key`、`unique_keys` 条目、多对一关系，以及文档称为 D-FACTS 的 `not_null` 和 `no_orphans` 声明。facts 文件则存储数仓对这些声明的回答。

## 3. 第 1 步：连接之前，先读清模型的声明

扫描表之前，先列出模型声称了什么。`--dry-run` 会按顺序打印每一条事实、需要它的模型元素，以及探测将发送的语句。它不会连接任何东西。在商店模型上，文档显示了十六条事实，其中包括 `unique(customers, customer_id)`——它同时被 `"customers" primary_key` 和关系 `"orders_customer"` 要求——以及可选的 `not_null(stores.store_id)`。

```bash
dosi --model dosi/model.yaml fact probe --dry-run
```

dry run 是发现建模错误成本最低的地方。如果 `unique(customers, customer_id)` 之所以必需，是因为主键和关系都依赖它，那这就是在触碰数仓之前就该质疑的那一行。输出末尾会给出类似 `16 demand(s): 16 to probe, 0 constraint recheck(s), 0 kept. Nothing was sent (--dry-run).` 的计数。命令还会解释一条事实为什么是必需的或可选的，这样不用手工翻 YAML，也能区分粒度错误和可空关联告警。

在 dry-run 的输出里，一条唯一性事实会先列出数仓的约束，再列出一条带 `LIMIT 100` 的抽样语句，最后是一条覆盖整张表的精确聚合。在语句真正运行前先看到它们，有助于应对表很昂贵、连接只读，或者数据负责人想知道哪条查询会读取他们数据的情况。

## 4. 第 2 步：探测数仓，读懂证据

对着 DuckDB 文件运行探测。它会为每条事实写一条判定结果，带上来源和级别，存进 `dosi/facts.yaml`。下面的节选对应文档中的那次运行。

```bash
dosi --model dosi/model.yaml fact probe --db shop.duckdb --facts dosi/facts.yaml
```

```text
customers 600 rows · token from count: an in-place UPDATE goes unseen
✗ unique(customers, customer_id) — refuted (probed, sample)
    customer_id = 1 has 3 rows; holds on (customer_id, snapshot_date)
✓ unique(customers, customer_id, snapshot_date) — holds (probed, exact)
    candidate beside unique(customers, customer_id)
✗ not_null(orders.store_id) — refuted (probed, exact)   store_id = NULL
✗ fk(orders.(store_id) -> stores.(store_id)) — refuted (probed, exact)   store_id = 9
✓ unique(stores, store_id) — holds (enforced, constraint)
```

每条判定结果后面的括号是证据标签，它比前面的对勾更重要。`(enforced, constraint)` 表示数据库强制执行这条规则，DOSI 直接采信，没有向数据发送任何东西。`(probed, exact)` 表示有一条语句覆盖了整张表。`(probed, sample)` 表示在 100 个抽样键中发现了反例。这个顺序是刻意安排的：先看元数据，再看能反驳但永远不能证明的抽样，最后才是精确语句。只有强制约束或精确探测才能得出 `holds`。任何近似结果都不能证明一条事实。

| 标签 | 含义 |
| --- | --- |
| `(enforced, constraint)` | 数仓强制执行的约束。没有向数据发送查询。 |
| `(probed, sample)` | 在 100 个抽样键中发现反例。能否定，不能证明。 |
| `(probed, exact)` | 覆盖整张表的语句。可以确立 `holds`。 |
| `(probed, over_budget)` | 表超出了 `--max-rows`；抽样没有否定它，因此判定结果为未知。 |

被否定的事实会带一个反例，任何人一次查询就能核对：`customer_id = 1 has 3 rows`，或者 `store_id = 9`。判定结果下面那一行会点名谁需要这条事实——模型里的键、一条关系，或者数仓作出的一条声明。有了这条审计线索，你才能区分「数字对不上」和「这笔订单关联到三条客户快照，因为声明的键在每个月度客户副本里都不能唯一标识一行」。

探测还会尝试被否定的键周围的其他键。当 `unique(customers, customer_id)` 失败时，它会测试比原键多一列的键——数仓声明的键、表的时间维度、指向该表的关系所用的列——最多三个候选。这里 `(customer_id, snapshot_date)` 成立，探测把它记为一个候选，并检查 `orders` 是否能完整地按它关联：复合的 `fk(orders.(customer_id, snapshot_date) -> customers.(customer_id, snapshot_date))` 也成立。这些只是候选，不是悄悄改掉的模型。它们在任何人动手改模型之前，展示证据支持什么。

每张表的表头会报告行数和一个变更令牌。在 DuckDB 里，令牌来自行数，所以表头会提醒原地 UPDATE 不会被发现；PostgreSQL 在 `pg_stat_user_tables` 中统计插入、更新和删除，因此能发现被重新编号的键。facts 文件为每条事实记录判定结果和首次得出该结果的日期（`since`），另外还在 `dosi/build/facts.state.yaml` 下维护一份不应该提交的缓存。没有这份缓存，重跑时会重新探测所有内容，并得出相同的判定结果。

只要探测跑完了，命令就以 0 退出，被否定的事实也不例外：被否定的事实是关于数据的发现，不是命令的失败。它还会拒绝写入一份在另一个连接上探测出的 facts 文件，这样两个数仓的事实永远不会混在一起。`validate --facts` 才是关卡。探测没能定论的事实会标记为 `unknown`，并附带原因——有行数上限时的 `over_budget`、仅元数据模式下的 `not_probed`，或者 `probe_failed`。这些记录看得见、数得清；它们不会被悄悄归入 `holds`。

## 5. 第 3 步：对照 facts 文件校验模型

带 `--facts` 的校验读取这个文件，从不连接数仓。这种分离正是关键：一个只改模型的 pull request，可以对照已提交的 facts 文件运行检查，而不需要数仓凭据。在商店示例中，探测后的第一次校验报告了五项发现，并因为那一条被否定的必需事实和扇出而失败。

```bash
dosi --model dosi/model.yaml validate --facts dosi/facts.yaml
```

```text
✗ key_refuted: "customers" primary_key: customers is not unique on (customer_id): customer_id = 1 has 3 rows; unique on (customer_id, snapshot_date) holds
✗ relationship_fans_out: relationship "orders_customer": customers is not unique on (customer_id): customer_id = 1 has 3 rows
· join_column_null: relationship "orders_store": orders.store_id has NULLs; grouped by a field of the other side, those rows fall in a NULL group
· fk_unmatched: relationship "orders_store": some orders rows reach no stores row: store_id = 9
· key_missing: stores is unique on (store_id) (enforced, information_schema.table_constraints); dataset "stores" does not declare it
✗ facts (dosi/facts.yaml): 5 required — 4 hold, 1 refuted, 0 not checked
```

这些标记带有严重程度。`key_refuted`、`relationship_fans_out`、`key_not_null_refuted`、`not_null_refuted`、`no_orphans_refuted`、`table_missing` 和 `column_missing` 是错误，会让命令失败。提示则不会导致失败：`join_column_null`、`fk_unmatched`、`key_missing`、`relationship_missing`、`not_null_missing`、`no_orphans_missing` 和 `datatype_missing`。提示表示模型是对的，只是数据会让查询产生这样的结果。为 NULL 的 `store_id` 和缺失的 9 号门店，除非关系被修改或查询加上筛选，否则就会以 NULL 分组的形式出现在答案里。

摘要统计的是必需事实，所以示例显示 `5 required — 4 hold, 1 refuted, 0 not checked`。文件里没有对应事实的键或关系，会打印为未检查，而不会被默认为成立。不带 `--facts` 时，校验的行为和以前一样。facts 文件是纯 YAML，值得和模型一起提交：它只保存当前判定结果，每条事实一行，适用时还带上反例和候选键，`since` 记录当前判定结果首次得出的日期。`dosi fact show --facts dosi/facts.yaml` 不靠模型、不连数据库就能逐表读取它；`--verdict refuted`、`--kind unique,not_null,fk` 和 `--format json` 可以缩小查看范围。

## 6. 第 4 步：只应用答案明确的修复

`--apply` 只改变事实能决定的内容，别的一概不动。它可以替换或删除被数据否定的键，补上数仓声明的键，删除被数据否定的 `not_null` 或 `no_orphans` 声明，补上数仓强制执行或有人确认过的同类声明，还可以为原样读取某列的字段补上该列的数据类型。文档中的示例改动了两个键。

```bash
dosi --model dosi/model.yaml validate --facts dosi/facts.yaml --apply
```

```text
✓ changed "customers": primary_key [customer_id] → [customer_id, snapshot_date]: customers is not unique on it, and this is the only key that holds (key_refuted)
✓ changed "stores": primary_key ← [store_id]: the warehouse declares it (enforced) (key_missing)
! not changed (relationship_fans_out): relationship "orders_customer" fans out; which fix is right depends on what it means
```

`--apply` 从不改动关系。扇出有两种站得住脚的修法，哪一种正确是对业务的判断。你可以让每笔订单关联到它自己那个快照的客户行，这样层级就是客户当月的层级：

```yaml
- name: orders_customer
  from: orders
  to: customers
  from_columns: [customer_id, snapshot_date]
  to_columns: [customer_id, snapshot_date]
```

或者，你可以只读客户的一个快照——今天的快照——并给数据集一个只保留每个 `customer_id` 一行的数据源。第一种就是 `--apply` 打印出来供你粘贴的 YAML；第二种则改变了模型所回答的问题。`--apply` 会在报告扇出时同时给出这两种选项，并把关系原样留下。

apply 周围的护栏是保守的。修订后的模型会先对照同一份 facts 校验，然后才会写入任何内容；如果某项改动会引入模型原本没有的错误，就什么都不写。只有被改动的键所在的行会变，注释、顺序和引号原样保留。第二次运行会报告 `note: nothing to change`，`--out <file>` 可以把修订写到别处。它只接受一个模型文件，不接受目录或本体；如果某项改动无法放入文本——比如一个用 flow mapping 写成的数据集——它就什么都不写并报错。

键改完之后，文件还没有检查新键的那一列：`not_null(customers.snapshot_date)` 会显示为尚未记录。重跑探测，再重跑校验。等复合关系就位、探测也重新检查了它的两条事实之后，商店示例的最终校验显示 `7 required — 7 hold, 0 refuted, 0 not checked`，分组收入变为 basic 235,400 加 gold 61,340——合计 296,740，即最初的总数。关于为 NULL 的 `store_id` 和缺失的 9 号门店的两条提示仍然保留，因为它们描述的是数据。此时模型的声明是正确的，也包括它的局限。

还有一个陷阱值得一提。如果之后某次加载把 42 号订单写了两次，`unique(orders, order_id)` 就会被否定，校验失败，但模型是对的，数据错了。此时 `--apply` 会删掉这个键，或把它换成一个更大的键。文档明确说，这种地方不要 apply。删掉重复行，重新探测，判定结果就会回到 `holds`，并带上 `was refuted` 标记。facts 文件是证据，是否据它修改模型是建模决策，不是自动修复循环。

## 7. 探测检查不了什么，什么时候该换别的工具

一条事实针对的是表的列，所以有些声明是探测够不着的。数据源本身是一条查询的数据集，没有表可探测。定义在计算字段上的键无法检查；起止时间由下一行计算出来的有效期同样无法检查。表或列已经不存在时，会记为 `table_missing` 或 `column_missing`，作为错误报告，并连同原因列为未解决。这些情况需要另一种测试，而不是把探测做大。

探测使用的是连接自己的凭据。一条事实如果只在某个连接能读到的行上检查过，就说明不了它读不到的行，所以请使用能读取模型所用表全部行的连接。受限的连接只会看到更多 `unknown` 和 `probe_failed`，绝不会看到错误的 `holds`。每个连接保留一份 facts 文件：文件记录了探测所用连接和方言，换一个连接探测时会拒绝写入。

判定结果是针对它运行时所处快照的陈述。今天的数据不能证明明天的数据仍然成立。当表的数据变了、但探测没能重跑时——因为表超出了 `--max-rows`，或者某条语句超时——该条目会保留上一次的判定结果并标记 `stale_since`；`validate --facts` 会把 `fact_stale` 报告为警告。对于探测够不着的不变量，可以手工写一条已确认的条目。没有 `source` 的条目按成立处理，探测不会动它，除非这条事实在命令行上被点名；如果探测不同意，它会报告冲突，但保留条目等人更正。把负责人和原因写进 `notes`。能阻断发布的 dbt `not_null` 或 `relationships` 测试算作一次确认；只发出警告的不算。

这些都不能取代你已有的控制手段。数仓约束是比探测更强的证据：每个读取者都可以依赖它，DOSI 也会直接采信强制约束，无须扫描。一个已经用 <a href="https://docs.getdbt.com/docs/build/data-tests" rel="nofollow noopener">not_null、unique 和 relationships 测试</a>在合并前把关的 dbt 项目，其实在构建阶段就问着同样的粒度问题；而且 dbt 测试覆盖的不只是键——还有允许值、新鲜度和自定义表达式。如果这些关卡已经存在，并且语义模型读取的是同一批表，探测的边际价值就很小，模型可以信任那些被测过的键。探测真正物有所值是在这些情况下：模型声明了现有测试没有覆盖的内容，模型跨到了 dbt 项目之外的表，或者你希望把证据记录在模型旁边，供评审者和 Agent 查看。它检查的是模型的结构性声明，而不是 `revenue` 是否就是财务所指的那个指标；它也不能替代[业务规则校验](/blog/validate-business-rules-ai-agents/)，或管道所需的数据值测试和新鲜度测试。

截至 2026 年 12 月，该功能仍是实验性的：facts 文件格式和 JSON 输出可能会增加字段。据 Datus [发布说明](https://dosi.datus.ai/release-notes/)，它随 2026-12-10 发布的 DOSI 0.2.3 引入；[CLI 参考](https://dosi.datus.ai/cli/)列出了 `fact probe`、`fact show` 和 `validate --facts` 的全部选项。

## 8. 把 facts 文件放进 CI

这个双命令循环足够小，适合放进 CI：在数据所在的地方探测，用已提交的判定结果把关，并在文件变化时提交它。

```bash
dosi --model dosi/model.yaml fact probe --connection prod --facts dosi/facts.yaml
dosi --model dosi/model.yaml validate --facts dosi/facts.yaml
```

按计划或者在每次加载之后探测，使用能读取模型所用表的连接。只有当探测跑不起来时它才以非零状态退出——比如连接失败，或者 facts 文件属于另一个连接。当一条必需事实被否定时，校验以非零状态退出。facts 文件变化时就提交它：它的 diff 是对数据变化的一份简短记录。只改模型的 pull request 不需要数仓，因为校验读取的是已提交的文件。文件里没有对应事实的键或关系会被列为未检查，所以这道关卡绝不会把缺失当成证据。

有两个选项能让这个循环在大规模下依然诚实。`--no-scan` 只读元数据——约束、变更令牌和统计信息——不向数据发送任何东西，并记录元数据能确定的内容；其余一切都标为 `unknown`，原因是 `not_probed`。在扫描之前先运行它，`validate --facts --apply` 就能采纳数仓强制执行的键、NOT NULL 列和数据类型。`--max-rows` 给精确工作设了上限：超过界限的表只做抽样检查，抽样能否定就是否定，抽样没有否定则是 `unknown (over_budget)`。默认没有上限；不加这个选项，每张表都会精确探测。`--format json` 让每条命令都输出机器可读的报告——CLI 参考列出了它的顶层键——CI 任务或编码 Agent 应该解析这个，而不是人类可读的输出。

失败时的应对要分清。当校验失败是因为数据违反了一条事实，不要动 `--apply`。在文档的示例中，多出来的一次加载把 42 号订单写了两次：表从 5,000 行长到 5,001 行，`unique(orders, order_id)` 被否定并附带反例。模型是对的，数据是错的；apply 会删掉或替换这个键。删掉重复行，重新探测，判定结果会回到 `holds`，并带上 `was refuted` 标记。让人来改定义，让探测来报告行里说了什么。

这项检查只是更长的[语义层需求](/blog/semantic-layer-requirements/)清单中的一项，facts 文件也很自然地适合放在[数据契约](/blog/what-is-data-contract/)旁边。两者都不取代责任归属：这些命令回答的是数仓是否同意你写下的声明，并把证据留给下一位评审者。如果你要搭建这个循环，从一张小的维度表、一个声明的键和一段关系开始，先读 dry run 的输出，再运行探测。

## 结论

语义模型校验有两半，而团队往往只跑容易的那一半。YAML 解析器能告诉你模型格式正确，却不会告诉你 `customer_id` 重复了三次、有 40 笔订单找不到门店，或者 `store_id = 9` 什么也匹配不到。`dosi fact probe` 填补了这个缺口：它向数仓提问，并把回答连同确切的反例和证据级别保存在一个你可以审阅、可以提交的文件里。

商店示例是一个小小的警示故事，结局还算圆满。facts 文件识别出三快照粒度之后，`--apply` 能修好键、补上数仓的键，但关系的关联方式必须由人来选择。做出选择之后，分组收入回到 296,740，关于找不到门店的两条提示仍然可见，而不是被掩盖。这才是正确的结果。模型是一组声明；校验应当告诉你，数仓目前同意其中哪些声明，哪些还需要人来做决定。

## 常见问题

### 什么是语义模型校验？

语义模型校验是检查语义模型的定义和结构性声明是否成立的过程。结构校验覆盖 YAML、名称、引用和指标表达式。事实校验（例如 `dosi validate --facts`）则对照记录下来的数仓证据，检查关于数据的声明——键是否唯一、键列是否非 NULL、外键能否解析、关系是否不会扇出。两者都需要：能加载的模型，不等于能给出正确数字的模型。

### 通过校验的语义模型能保证查询结果正确吗？

不能。一个符合模式的模型仍然可能声明一种表并不具备的粒度。在 DOSI 文档的商店示例中，`customers` 每个客户有三个月的快照，却把 `customer_id` 声明为主键。模型通过校验，查询正常运行，而按 `customers.tier` 分组的收入变成 890,220，而不是 296,740。正确性还取决于指标定义、筛选条件和业务问题，这些是结构校验无法判断的。

### `dosi validate` 与 `dosi validate --facts` 有什么区别？

普通的 `dosi validate` 拿模型和它自己比对：结构、名称、引用和表达式编译。加上 `--facts` 后，它还会把模型的键、关联基数和可空性声明与 facts 文件中的判定结果相比。这项检查只读文件，从不连接数仓，因此可以在没有凭据的 pull request 上运行。`--apply` 还会把事实已经定论的修复写回去；它只接受一个模型文件，并把包括关系扇出在内的有歧义的情况留给人处理。

### `(probed, sample)`、`(probed, exact)` 与 `(enforced, constraint)` 分别是什么意思？

它们说明判定结果是怎么得来的。`(enforced, constraint)` 是数仓强制执行的规则，直接采信，没有向数据发送任何东西。`(probed, sample)` 表示在 100 个抽样键中找到了反例，这能否定一条事实，但不能证明它。`(probed, exact)` 表示有一条语句覆盖了整张表，可以确立一条事实成立。抽样没有找到反例并不等于证明，这就是为什么 `holds` 只能来自强制约束或精确探测。

### `dosi fact probe` 能修复会扇出的关系吗？

不能。`--apply` 会改动键、`not_null` 和 `no_orphans` 声明以及某些数据类型，但从不改动关系。对于商店的 `orders_customer`，文档给出了两个都有效的替代方案：用 `customer_id` 和 `snapshot_date` 关联，读取订单所属月份的层级；或者给 `customers` 一个每个客户只保留一行的数据源，这样层级就是今天的。哪一种才回答业务问题，需要由人决定。

### `dosi fact probe` 能取代 dbt 测试或数仓约束吗？

不能，它们抓住的是问题的不同层面。数仓强制执行的约束是更强的证据，DOSI 直接把它当作前提。会拦住合并的 dbt `not_null`、`unique` 和 `relationships` 测试在构建时检查键和关联，而且还覆盖允许值、新鲜度和自定义规则。当语义模型的声明是现有测试没有覆盖的，或者证据需要记录在模型旁边时，探测才有用。截至 2026 年 12 月它仍是实验性的，并且描述的是一个快照，而不是未来的数据。

## 相关文章

- [什么是语义模型？定义、组成与示例](/blog/what-is-semantic-model/)——本教程默认你了解的定义。
- [什么是语义层？定义、架构与示例](/blog/what-is-semantic-layer/)——模型定义如何变成共享的指标和关联。
- [语义层需要满足哪些要求：如何构建与验证](/blog/semantic-layer-requirements/)——关于定义、架构和校验的更完整清单。
- [AI Agent 如何在行动前校验业务规则](/blog/validate-business-rules-ai-agents/)——测试围绕数据的规则。
- [什么是数据契约？从定义、表结构校验到实际示例](/blog/what-is-data-contract/)——facts 文件可以支撑的生产方与消费方之间的约定。
