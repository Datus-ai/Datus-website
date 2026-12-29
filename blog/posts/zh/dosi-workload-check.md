---
title: "DOSI workload check：语义模型能复现已有 SQL 吗？"
description: "用 DOSI workload check 测试语义模型能否复现已有 SQL。了解四种判定、生成的 YAML，以及如何用数据核对答案。"
lastmod: 2026-12-28
heroImageAlt: "两张查询结果卡片在一个紫色对勾后对齐，象征 DOSI workload check 用语义模型匹配现有 SQL。"
---

# DOSI workload check：语义模型能复现已有 SQL 吗？

每一次语义层迁移，都始于一批已经能正常运行的 SQL。一张大盘按地区汇总销售额，一份财务报告筛选出周末数据，一张排行榜按收入给品类排序。语义模型在评审时看起来无懈可击，却仍可能与其中某条查询对不上；问题通常出在连接、粒度、NULL 规则或窗口上，这些定义在纸面上看似等价，落到数据上却不然。要证明模型能复现每一条结果，这和编写模型本身是两件不同的工作。

**DOSI workload check** 就是为这项工作打造的命令。它逐条读取你已有的 SQL，报告语义模型能否完成同样的计算、需要补上怎样的模型 YAML 才能回答，或者这条语句为何超出它能读取的范围。本教程以一个小型零售模型为例走一遍这个命令：从最简单的分组求和，到排名和对 NULL 敏感的筛选，并演示如何拿实际数据行验证结果。

## 内容摘要

- **DOSI workload check** 是一个实验性的 DOSI CLI 命令，它读取已有 SQL，并报告你的语义模型能否复现同样的结果，同时给出等价的 `dosi query` 或 `dosi select`。
- 每条语句会得到四种判定之一：`answerable`、`needs_metric`、`needs_model` 或 `unsupported`。中间两种会附带缺失的指标、字段、关系或数据集所对应的模型 YAML。
- 它不是文本比对。DOSI 会把语句和模型归一化为同一种指标代数，并在编译答案、回读生成的 SQL 之后，比较两者究竟计算了什么。
- 不加 `--execute` 时，检查是结构性的；加上 `--execute` 后，它会在一个连接上运行原始语句和生成的查询，比较两者的行，并在结果不一致时以退出码 1 结束。
- 该命令仍是实验性的，也有实实在在的限制。它还不能读取 `UNION`、扇出连接、所有子查询形态和所有窗口形式，因此 `unsupported` 通常意味着「尚未支持读取」，而不是「模型无法表达」。

## 1. DOSI workload check 实际比较的是什么

[语义层](/blog/what-is-semantic-layer/)会把声明好的数据集、关系和指标表达式变成 SQL。这让模型更易复用，却也为迁移带来一个新问题：当某个指标取代手写查询时，它返回的行是否相同？一个模型可以内部自洽、通过校验，却仍然与它要替换的报表对不上。workload check 就是对一批特定 SQL 的一致性测试。

输入是一个模型和一个或多个 SQL 文件。对于每条语句，命令会给出四种判定中适用的一种：

| 判定 | 含义 | 输出内容 |
| --- | --- | --- |
| `answerable` | 聚合是模型中的一个指标，且分组、筛选、排序和限制都符合一次查询的形态 | 等价的 `dosi query` 或 `dosi select` |
| `needs_metric` | 表、列和连接都已经建模，但该聚合还不是模型中的指标 | 以模型 YAML 表示的指标，以及添加该指标后使用它的查询 |
| `needs_model` | 存在尚未声明的列、分组表达式、连接或表 | 以模型 YAML 表示的字段、关系或数据集 |
| `unsupported` | 该语句超出了 DOSI 目前能够读取的范围 | 一个原因代码和一段说明 |

前三种判定针对的是你的模型和你的 SQL，最后一行针对的是读取器。这个区别很重要：以 `unsupported` 结束的语句并不能说明模型有错，以 `needs_model` 结束的语句同样不算模型失败。它列出的只是迁移还需要的补充项。

同样有必要说清楚这个命令不是什么。它不是文本比较，不是 SQL linter，也不是相似度评分。DOSI 会把语句和模型的指标表达式统一到同一种形式，放进指标代数中比较它们计算的内容。用 `ON`、`USING`、逗号加 `WHERE` 写出的连接，以及派生表、CTE、`IN (SELECT …)` 或相关的 `EXISTS`，都算同一种关系。无论指标是写成单个表达式，还是写成对其他指标的派生，都能被找到。`STRFTIME(d, '%Y-%m')` 和 `DATE_TRUNC('month', d)` 都是同一种月粒度。不带聚合的 `GROUP BY` 返回去重后的键，会落到带 `distinct` 的 `dosi select`。

这种比较刻意保持严格。只有当 DOSI 编译出答案，并按照原语句的写法回读它生成的 SQL 后，查询才会被报告；如果回读得到的是别的东西，这条语句就不会被当作 `answerable` 给出。引擎自身的测试还会检查两条不变量：把建议的补充项加入模型后再次运行检查，应得到 `answerable`；该查询在声明的等价关系下应返回原语句的行。这比「两个 SQL 字符串看起来相似」是更强的结论，但比「模型在所有方面都正确」又是更窄的结论。

## 2. 运行之前：模型、SQL 语料与方言

命令需要三项输入：一个模型、一批 SQL，以及这些 SQL 所用的方言。模型的传入方式与其他 DOSI 命令相同，使用 `--model`。SQL 可以是文件或目录；对于目录，命令会搜索其中的 `.sql` 文件；包含多条语句的脚本会逐条检查。在输出中，`script.sql` 的第二条语句会显示为 `script.sql#2`。`INSERT … SELECT`、`CREATE TABLE … AS` 和 `CREATE VIEW … AS` 会被当作它们所写出的查询来读取。

这里的方言指 SQL 自身的方言，而不是你打算迁移到的方言。`--dialect` 指定你输入的是哪种 SQL。它的默认值依次取 `--connection` 的方言、默认的 `true` 连接的方言，最后才是 `duckdb`。如果这批 SQL 来自一个数仓，而 shell 的默认连接指向另一个数仓，就要显式设置它。文档还指出了一条硬性边界：如果当前 DOSI 构建不支持为某个方言写出 SQL，那么每条语句都会是 `unsupported`，详情为 `not_implemented`。

命令只会对 DOSI 能够解析其语法形式的方言回读生成的 SQL。对 DuckDB、PostgreSQL、Redshift、GaussDB、Hologres 和 SQL Server 的回读覆盖面较广，其中 SQL Server 上有少数窗口形式例外。MySQL、TiDB、Doris、StarRocks、Trino、ClickHouse、Hive 和 Oracle 尚不能读取所有这些形式，因此这些方言上会有更大比例的语句返回 `unsupported`。这是当前读取器的属性，与你的建模选择无关。

一次最小运行如下：

```bash
dosi --model model.yaml workload check queries/ --dialect duckdb
```

该命令不需要额外开关：它运行在 DOSI 的默认规划器上。它在 DOSI 0.2.2 中作为实验性功能首次登场；[0.2.3 发布说明](https://dosi.datus.ai/release-notes/) 记录了对默认规划器的切换和回读范围的扩大。如果你想要脚本可处理的 `{summary, additions, statements}`，而不是面向人的报告，可以使用 `--format json`。[`dosi workload check` 的 CLI 参考](https://dosi.datus.ai/cli/#dosi-workload-check) 是选项和输出字段的权威列表。

## 3. 第 1 步：对分组查询运行检查

假设有一个小型零售模型：`sales` 对 `order_items.amount` 求和，`stores.region` 是一个字段，并且已经声明了从 `order_items` 到 `stores` 的关系。下面的查询要按门店地区汇总销售额：

```sql
-- queries/sales_by_region.sql
SELECT s.region, SUM(oi.amount) AS sales
FROM order_items oi
JOIN stores s ON s.store_id = oi.store_id
GROUP BY s.region;
```

用上面的命令运行检查。这类形态的结果如下：

```
answerable queries/sales_by_region.sql
dosi query --metrics sales --group-by stores.region --where 'stores.store_id IS NOT NULL'

1 statement: 1 answerable, 0 needs_metric, 0 needs_model, 0 unsupported
```

判定本身有用，但下面那一行才是真正的答案。`dosi query` 才是通过模型复现这条语句的命令。这里模型已有 `sales` 指标，按 `stores.region` 分组就对应了原语句的分组。`--where` 子句不是装饰。内连接会丢弃没有匹配门店的订单项，而仅声明关系不会，所以 DOSI 加上 `stores.store_id IS NOT NULL` 来声明相同的行集。第 8 节会说明，当数仓保证该键时，事实文件如何去掉这个条件。

如果语句没有聚合，检查就会转向明细查询路径。`SELECT DISTINCT region` 或不带聚合的 `GROUP BY` 可以通过 `dosi select` 返回去重后的键，报告会打印那条查询。两条路径对迁移都有用：聚合回答一个 KPI，明细查询则为列表或大盘表格提供数据。检查之所以有两种输出形式，是因为语义层有两种回答方式。

注意打印出的命令中 `--where` 和 `--group-by` 的写法。它们是等价性的一部分，而不是尽力而为的建议。把查询搬到测试或下游工具中时，要复制整条命令，包括那个空值保护条件。

## 4. 第 2 步：把 needs_metric 判定变成指标

现在换一个问题。一份报告想按地区统计周末销售额，周末标记来自 `dates` 表。SQL 先只保留周末行再求和，然后把空的和变成零：

```sql
-- queries/weekend_sales.sql
SELECT s.region,
       SUM(CASE WHEN d.is_weekend = 1 THEN oi.amount ELSE 0 END) AS weekend_sales
FROM order_items oi
JOIN stores s ON s.store_id = oi.store_id
JOIN dates d ON d.date_key = oi.order_date
GROUP BY s.region;
```

相关的表、列和关系都已经在模型中，但没有指标表达这个带筛选的求和。检查会报告 `needs_metric`，指出要添加的指标名并打印它的 YAML：

```
needs_metric queries/weekend_sales.sql
add metric weekend_sales, over sales

additions to the model
# metric weekend_sales, used by 1 statement(s)
- name: weekend_sales
  expression:
    sql: COALESCE(SUM(CASE WHEN dates.is_weekend = 1 THEN order_items.amount END), 0)
```

正是这一点让这个命令不只是一张评分表。`needs_metric` 表示模型有原始素材但还没有这个聚合；`needs_model` 表示缺少更基础的东西，例如查询用来分组的列、用来连接的某个关系，或整个数据集。后一种情况会打印要添加的字段、关系或数据集条目。在 JSON 输出中，每个补充项都带有 `kind`、`name`、`yaml`，以及可选的 `dataset`、`based_on` 和 `used_by` 字段。顶层的 `additions` 列表让每个补充项只出现一次，并列出所有需要它的语句，因此多条查询使用的同一个指标不会重复出现。

把补充项复制进模型后，再次运行检查。文档说引擎的测试会验证第二次检查能达到 `answerable`。这个例子还说明了「相同」与「在 NULL 的口径上达成一致后相同」之间的区别。这里，原始语句因为有 `ELSE 0`，对没有周末销售额的地区返回 0；而对行做筛选的指标可能返回 `NULL`。报告会把这种情况标记为 `null_zero` 等价，意思是把 NULL 和 0 视为同一种值后，两者相等。这是一种合法的匹配，但不是最强的那一类；在改变某个大盘的行为之前，你应该清楚自己接受的是哪一种。

在提交之前，值得先读一读生成的表达式。它是模型 YAML，而不是黑盒修补：你可以重命名指标、审查 SQL，并决定 `COALESCE(..., 0)` 是否就是团队想要表达「没有销售额」的方式。workload check 会提出让语句等价的补充项；命名和认证仍然属于评审决定的范畴。

## 5. 第 3 步：覆盖窗口与跨期对比逻辑

真正决定一次迁移是否可行的，通常不是简单求和，而是排名、累计值、跨期对比，以及某个明细层级上的平均值。`category_rank.sql` 示例展示了这种模式：按品类分组、对金额求和，并在同一条语句里给这些分组排序。

```sql
-- queries/category_rank.sql
SELECT p.category,
       SUM(oi.amount) AS sales,
       RANK() OVER (ORDER BY SUM(oi.amount) DESC) AS sales_rank
FROM order_items oi
JOIN products p ON p.product_id = oi.product_id
GROUP BY p.category;
```

结果又是 `needs_metric`，这一次针对的是一个窗口指标：

```
needs_metric queries/category_rank.sql
add metric sales_rank, over sales
dosi query --metrics sales,sales_rank --group-by products.category --where 'products.product_id IS NOT NULL'

additions to the model
# metric sales_rank, used by 1 statement(s)
- name: sales_rank
  nonportable_extensions:
  - vendor_name: DATUS
    data:
      v: '1.12'
      window:
        rank:
          function: rank
          order:
            by: value
            direction: desc
            nulls: last
          base: sales
```

补充项不是查询的复制品。它是一个基于 `sales` 声明窗口的 `sales_rank` 指标；生成器把「按销售额降序给各品类分组排名，NULL 排在最后」翻译成了模型自己的词汇。该指标进入模型后，等价查询会按品类同时请求 `sales` 和 `sales_rank`，并带上复现内连接的保护条件。这个窗口扩展被标记为不可移植的 DATUS 扩展，并带有版本号（`v: '1.12'`），因此补充项使用的是模型的扩展格式，而不是一条专门定制的指标表达式。

DOSI 0.2.2 引入了这项检查，0.2.3 扩大了可回读的形态范围。根据 0.2.3 的发布说明，该版本能把窗口、跨期连接、固定字段、格式化日期和参数值回读成产生它们的指标查询。在选择试点时，这份清单很重要。对聚合后的行做窗口、排名、累计或滚动帧、`FIRST_VALUE` 或 `CORR`，都可以读成查询分组之上的窗口指标。把聚合结果与相隔一个周期的自身连接，就是一个偏移窗口；两者之间的差值、变化或比率，就是该偏移的计算。按键把聚合子查询连接回它的行，就是模型中的固定字段。这些正是最常让手写 SQL 无法干净地映射到指标的形态，因此相比 0.2.2 的公告，对它们的支持是一项有意义的变化。

支持仍然取决于具体形式。模型的窗口声明没有覆盖的窗口形态，或位于当前行之后的帧，会返回 `window_function`，而不是生成一个指标。判定会跟随缺口而定：模型缺少指标是 `needs_metric`，缺少字段、关系或数据集是 `needs_model`，读取器不覆盖的窗口是 `unsupported`。自 0.2.3 起，Python 调用方可以通过 `Engine.check_sql` 运行同样的检查，因此下面的工作流可以无需经过 CLI 就进入脚本或测试套件。

## 6. 第 4 步：读懂等价关系和背后的证明

`answerable` 是必要的，但仅凭它还不足以知道你究竟接受了什么。JSON 输出中的每条语句都带有一份包含两部分的等价报告。`keys` 字段说明分组如何对齐：`same`；`empty_groups`（查询有而原语句没有的分组，且这些分组中的每个值都是 NULL 或 0）；或 `subset`（原语句的分组是查询分组的一部分）。`values` 字段说明度量如何比较：`same`，或 `null_zero`——仅当把 NULL 和 0 视为同一种值后才相等，例如 `SUM(CASE … ELSE 0 END)` 与一个带筛选的指标相比时。

这个区别，决定了一次迁移是可以在悄无声息中完成，还是会改变某个大盘。`null_zero` 匹配不是舍入误差，也不是隐藏的附加说明；它明确表示一侧可能显示 `NULL`，而另一侧显示 0。DOSI 也会提示除法问题：当某个分组的分母为 0 时，一侧可能读出 `NULL`，另一侧可能是 `NaN` 或除法错误；`detail` 字段会说明何时可能出现这种情况。`subset` 或 `empty_groups` 键表示分组集合以某一种具体且已描述的方式不同。在你告诉报表负责人查询已被替换之前，先读一读这些字段。

这份报告也便于被检查。`proof` 列出 DOSI 用到的重写规则和所用的事实，以及各自的来源，因此一个出人意料的保护条件可以追溯到某条连接规则，而不是不知从何而来。`needs_facts` 列出能简化查询的事实，每条都配有一个 `probe_sql`，它会在该事实不成立时恰好返回一行，使用的是你 `--dialect` 对应的 SQL。这是在提供证据，而不是隐含假设。[语义契约](https://dosi.datus.ai/semantics/) 解释了这些重写所依据的代数。

所承诺的等价性，绝不会强于回读比较所声称的程度。如果生成的 SQL 回读后得到不同的分组、丢弃了部分分组的连接，或带有 limit，那么 keys 就不是 `same`；如果原语句返回 NULL 的地方它读出 0，values 就是 `null_zero`。如果回读产生了其他聚合、行或列，这条语句根本不会被当作查询报告；它的判定是 `unsupported`，并带有 `not_confirmed` 和一段描述差异的详情。正因如此，输出才可以被当作测试结果，而不是一条线索。

## 7. 第 5 步：用 --execute 核对行

以上所有内容都是结构性的。DOSI 比较代数和回读结果，不需要数仓凭据。如果你想比较实际结果，就加上 `--execute`。它会在连接上运行每条语句及其生成的查询，并比较两者的行。`--connection` 和 `--db` 选择在哪里执行，含义与 `dosi query` 中相同。当一对结果不一致时，退出码为 1；这让检查在语料稳定之后可以用作 CI 门禁。

```bash
dosi --model model.yaml workload check queries/ --dialect duckdb \
  --db warehouse.duckdb --execute
```

对每条语句，执行结果是 `rows_equal`、`rows_differ`、`error` 或 `not_run`。行不一致是一项发现：结构声明说两者计算的是同一件事，因此不一致会把你引向数据、方言边界、浮点数或排序假设，或者一个 bug。`error` 也是一项发现，但属于另一种：生成的查询运行失败，而原语句可能已经成功。`not_run` 只表示该语句没有执行，可能是因为语句不受支持，也可能是因为没有可用的连接。

不要让一次全绿的 `--execute` 取代你头脑中的结构检查。行相等只是关于某个数仓某一个快照的证据；结构上的 `same` 则是关于这段计算跨数据是否成立的声明，且受上面那些等价字段约束。最强的工作流会同时使用两者：先用结构检查看模型是否表达了正确的东西，再用执行确认数仓也同意。命令把两者分开报告，让你能分辨自己问的是哪个问题。

## 8. 第 6 步：补充模型无法声明的事实

模型可以声明 `primary_key`、唯一键和多对一关系，但数仓知道的一些事情没有天然的安放之处：某列从不为 NULL、某个外键已被强制、一个键决定另一个字段、日期表就是一份日历，或某张表每个月都有行。这些是数据事实，可选的 `--facts <file>` 参数接收一个记录这些事实的文件。这也是 `dosi fact` 读取的同一种文件。workload check 会使用其中成立的条目（包括键），并忽略其余条目。

事实会改变等价查询需要表达的内容。外键已被强制且键列是 NOT NULL 时，内连接不需要额外条件；当键可为空时，条件收窄为「键存在」。前面输出中的保护条件 `stores.store_id IS NOT NULL` 之所以存在，是因为在没有事实时，内连接会丢弃未匹配的行，而仅声明关系不会。因此，事实文件可以去掉模型自身无法证明的条件，让生成的查询更简单，同时不改变它计算的内容。文档还说明：`not_null` 能让平均值或分组计数被读成指标比率；`determines` 能让被另一个字段决定的分组键从粒度中去掉；`calendar` 用于指明日期维度；`dense` 则让 `LAG` 和 `LEAD` 变成上一个和下一个周期。没有 `dense` 时，需要它的语句会被拒绝，并附带一个检查该声明是否成立的 probe。

一种典型流程是先询问数仓，再把它的回答传给检查：

```bash
dosi --model model.yaml fact probe --connection prod --facts dosi/facts.yaml
dosi --model model.yaml workload check queries/ --dialect postgres \
  --facts dosi/facts.yaml
```

事实不是让不受支持的语句通过的手段。它们告诉读取器数据保证了什么，并不会教它一种新的 SQL 形态。如果一条语句因为某种窗口形式或 `UNION` 而成为 `unsupported`，事实文件不会改变这一点。只有在确实缺少关于键或空值的保证时，才使用事实。[事实文档](https://dosi.datus.ai/facts/) 介绍了文件格式和 `dosi fact probe` 工作流。

## 9. 检查尚不能读取的内容

实验性这个标签不是套话。命令的 JSON 可能会增加字段，它的覆盖范围是一份清单，而不是理解所有 SQL 的承诺。文档对读取器目前不覆盖什么，描述得异常具体。对不属于指标或固定字段的值做聚合，是 `aggregate_over_aggregate`。子查询若按它们的键或相隔一个周期之外的任何条件进行连接，以及把表连接到已经参与连接的子查询，都属于 `join_of_aggregates`。模型的窗口声明没有覆盖的窗口，是 `window_function`。`UNION` 是 `set_operation`；可能使行数成倍增加的连接是 `fanout_join`；`NOT IN`、`NOT EXISTS` 以及针对没有已知键的行的测试是 `subquery_test`；标量子查询和去重则各有自己的代码。

第二类被拒绝的原因是：回答它会返回其他行，尽管原语句可能是合法的 SQL。这包括：在主表的行上计算连接表某列的聚合（`aggregate_off_main`）；在整数会截断的方言上做两个聚合之间的除法（`integer_division`）；SQL Server 自带的、未做类型转换的整数 `AVG`（`not_in_model_language`）；以及查询结构中没有地方容纳的子句，例如 `QUALIFY`、`OFFSET`，和 `* EXCLUDE`、`* REPLACE` 或 `* RENAME`（`unread_clause`）。`not_confirmed` 就是前面描述的回读失败。

把这些代码当作方向，而不是对你建模的评判。`UNION` 不是 DOSI 能通过单个指标表达的计算，因此分别检查每个分支再合并结果，是诚实的退路；如果这个 union 表达的内容模型确实无法声明，正确的做法就是先把这条查询留在迁移门禁之外。扇出连接是在提示你去修正模型中关系的粒度，而不是把查询藏起来。标量子查询通常有等价的连接或窗口写法，但这个改写要由你来做。首次运行之前，值得先浏览 CLI 参考中的完整原因列表，因为它会告诉你哪些查询有可能得到判定。

方言覆盖范围也值得同样读一读。DOSI 能为许多数仓写出 SQL，但「写出 SQL」比「回读生成的 SQL」范围更广。在 MySQL、TiDB、Doris、StarRocks、Trino、ClickHouse、Hive 和 Oracle 上，可回读的形式更少，因此会有更多语句返回 `unsupported`。如果你的语料是带有不常见窗口帧的 T-SQL，其中少数形式同样被排除在外。请按 SQL 实际使用的方言运行检查，并在对模型下结论之前，先数一数 `unsupported` 的行数。

## 10. workload check 在迁移中的位置

使用这个命令最自然的方式，是把它当作一份会自动运行的迁移清单。先收集真正重要的 SQL：有负责人的大盘查询、按计划运行的财务报告、团队仍在信任的导出。把它们放进一个语料目录，运行检查，并对四种判定分类处理。以可评审的小步增量加入生成的指标和字段，每次添加后重跑检查，并对连接能够给出答案的语句打开 `--execute`。随着时间推移，`unsupported` 集合应该会因为读取器改进而缩小，`needs_*` 集合应该会因为模型增长而缩小，`answerable` 集合则成为迁移保留了语义的证据。

相比一份语义层需求清单，这是一项范围更窄的工作。[语义层需求：一个真实运行的数据示例](/blog/semantic-layer-requirements/) 讨论的是一个模型在能服务任何人之前需要具备什么；workload check 则假定这个基础已经存在，并检验它的一个属性：与一份指定语料的等价性。它也不同于 [Datus 如何把 AI 生成的 SQL 变成可信数据](/blog/sql-was-never-the-hard-part/)，后者讨论的是生成、审查和对账新 SQL 的 Agent 工作流。workload check 从另一端出发：SQL 已经存在，并被当作参照，模型则要证明自己能够复现它。

确实有理由不去用它。如果你的团队没有遗留 SQL 语料，或者指标定义已经放在 dbt 模型里、查询也来自 dbt Semantic Layer，那么可能没有什么值得比较的东西。[DOSI 与 MetricFlow 的对比](/blog/dosi-vs-metricflow/) 描述了那条以 dbt 为中心的路径；在那种配置下，dbt 测试和针对既有语义层的对账是更自然的门禁。workload check 回答的是关于组织已经信任的 SQL 的一个窄问题，而不是「是否值得构建语义层」这种宽泛问题。DOSI 是 Datus 技术栈中的引擎，这项检查可以从它的 CLI 使用，并且自 0.2.3 起，也可以在 Python 中通过 `Engine.check_sql` 使用。

最后，等价并不等于批准。一条通过的语句说明模型复现了那段计算；它并不说明该计算是正确的业务规则，不说明指标有负责人，也不说明下游 Agent 应该被允许据此采取行动。[AI Agent 如何在行动之前验证业务规则](/blog/validate-business-rules-ai-agents/) 讨论的是后面这个问题。workload check 属于更早的阶段：在技术评审中判断模型的含义能否在你报表已经在跑的 SQL 面前站得住。

## 结论

DOSI workload check 把语义模型迁移从见仁见智的问题，变成了一系列可以检验的陈述。它读取你已有的 SQL，将其与模型归一化，给出有编译后的查询和回读作为依据的判定，并附上补上缺口所需的模型 YAML。用它从真实的查询语料中逐步长出模型，不要只看判定，还要读等价字段，并在值得比较数据行时加上 `--execute`。这个命令仍是实验性的，它的读取器也有缺口；在这些缺口之内，它精确地回答了一个评审和清单无法替你回答的问题。

## 常见问题

### 什么是 DOSI workload check？

DOSI workload check 是一个实验性的 DOSI CLI 命令：它读取已有 SQL，测试语义模型能否复现其结果。对每条语句，它返回 `answerable`、`needs_metric`、`needs_model` 或 `unsupported`。`answerable` 的语句会附带等价的 `dosi query` 或 `dosi select`；两种 `needs_` 判定则附带要添加的模型 YAML。它比较的是计算而不是文本，并且在报告之前会先编译建议的查询。

### 通过 workload check 能证明我的语义模型正确吗？

不能。它只证明在报告的等价关系下，被检查的语句与模型查询等价，这比「正确」是更窄的结论。它不能证明模型完整、某个指标是正确的业务定义，或有负责人批准了它。`--execute` 会在一个连接和一个快照上增加行比较。通过检查只是迁移的证据，不是认证。

### needs_metric 和 needs_model 分别是什么意思？

`needs_metric` 表示表、列和连接都已在模型中，但查询计算的聚合还不是一个指标；输出会给出要添加的指标 YAML。`needs_model` 表示缺少更基础的东西，例如一个声明的列、分组表达式、连接或表。在这两种情况下，加入建议的 YAML 并再次运行检查，应该会得到 `answerable` 判定。

### 使用 DOSI workload check 必须加 --execute 吗？

不需要。不加 `--execute` 时，检查是结构性的：它通过指标代数比较语句和模型，然后编译答案并回读写出的 SQL。`--execute` 还会在连接上运行每条语句及其生成的查询，比较行，并在结果不一致时以退出码 1 结束。用结构结果判断模型是否计算了正确的东西，用执行结果确认数仓在当前数据上也同意。

### --facts 有什么用？

`--facts` 提供一个事实文件，描述语义模型无法声明的数据保证，例如主键、非空列、已被强制的外键、日历表，或连续不断的周期序列。workload check 会使用其中成立的条目来简化等价查询和证明。它也是 `dosi fact probe` 写出的同一种文件。事实不会让不受支持的 SQL 形态变得可读。

### DOSI workload check 不支持哪些 SQL？

当前读取器不覆盖 `UNION`（`set_operation`）、扇出连接、标量子查询、以键或相隔一个周期之外的连接条件关联的子查询、某些在聚合结果之上再做聚合的情况，以及模型无法声明的窗口形式。有些结构会被拒绝，因为查询会返回其他行，其中也包括截断的整数除法。支持程度还取决于该方言的回读能力。`unsupported` 表示语句超出了读取器今天覆盖的范围，并不意味着模型永远无法表达它。

## 相关文章

- [什么是语义层？定义、架构与示例](/blog/what-is-semantic-layer/) ——本教程假定的模型、指标与查询词汇。
- [语义层需求：一个真实运行的数据示例](/blog/semantic-layer-requirements/) ——在 workload check 之前要做的需求清单。
- [Datus 如何把 AI 生成的 SQL 变成可信数据](/blog/sql-was-never-the-hard-part/) ——生成、审查和对账新 SQL 的 Agent 工作流。
- [DOSI 与 MetricFlow：OSI 原生与 dbt 为中心的运行时](/blog/dosi-vs-metricflow/) ——为什么以 dbt 为中心的配置可能需要不同的验证门禁。
- [AI Agent 如何在行动之前验证业务规则](/blog/validate-business-rules-ai-agents/) ——技术等价之后接踵而来的治理问题。
