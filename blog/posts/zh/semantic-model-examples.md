---
title: "语义模型示例：一个可以直接运行的 Apache Ossie 模型"
description: "用一组零售订单学习如何定义收入、按客户地区拆分收入并计算平均订单金额。下载经过验证的 Apache Ossie YAML 模型，亲自核对结果。"
lastmod: 2026-10-30
heroImageAlt: "订单和客户数据进入同一个 Apache Ossie 模型，算出已完成订单收入、各地区收入和平均订单金额，三项结果均已核对。"
---

# 语义模型示例：一个可以直接运行的 Apache Ossie 模型

## 要点速览

- 语义模型为业务指标、字段和关联关系命名，让人们可以用源表回答业务问题。
- 本例用一小组订单回答三个问题：已完成订单贡献了多少收入？各客户地区分别贡献了多少？平均每笔订单金额是多少？
- 模型和示例数据均可下载，文中结果已用 Dosi 0.1.11 核对。

## 示例数据和要回答的问题

**学习语义模型，最直观的方法是带着一个业务问题，从原始记录找到指标定义，再亲手核对答案。** 下面用一个小型零售模型把这个过程走三遍，看看 YAML 文件里的每一部分究竟起什么作用。

想了解标准、模型结构及兼容范围，可以先读 [Apache Ossie 指南](/apache-ossie/)。如果还不熟悉建模概念，可以先看[什么是语义模型](/blog/what-is-semantic-model/)。本文从定义往下走，介绍实际数据、可运行的示例，以及建模时需要做的取舍。下载完整的 [Apache Ossie 模型](/examples/semantic-model-examples/model.yaml)和[示例 SQL](/examples/semantic-model-examples/seed.sql)，就可以跟着操作。

![订单和客户数据进入同一个 Apache Ossie 模型，算出已核对的已完成订单收入、各地区收入和平均订单金额。](/images/semantic-model-examples/resource-cover-zh.svg)

示例数据库有两张表。`orders` 逐笔记录订单的客户、日期、状态和金额，`customers` 记录每位客户所在的地区。每笔订单只对应一位客户。这个粒度很重要：为订单关联客户地区时，同一笔金额不会重复计入。

六笔订单中，四笔已完成，两笔已取消。业务负责人约定，**已完成订单收入**只计入已完成的订单。按原始记录相加，结果是 120 + 30 + 80 + 100 = 330。已取消的两笔金额分别为 60 和 40，均不计入。特意选这么小的数据集，是为了让每个人都能直接核对答案。

| 业务问题 | 预期答案 | 模型需要知道什么 |
| --- | --- | --- |
| 已完成订单贡献了多少收入？ | 330 | 哪种状态计入收入，对哪个金额字段求和 |
| 各客户地区分别贡献了多少收入？ | East 为 250，West 为 80 | 如何把 `orders.customer_id` 与 `customers.customer_id` 关联起来 |
| 平均每笔订单金额是多少？ | 82.5 | 已完成订单收入 ÷ 四笔已完成订单 |

330 是测试用的预期值，并不代表真实公司的 KPI。如果图表或 Agent 把已取消订单也算了进去，得到 430，一眼就能发现错误。换成几千行数据，规模虽然更大，错误的口径反而更难察觉。

<a href="https://github.com/apache/ossie/blob/main/core-spec/spec.md">Apache Ossie 核心规范</a>分别定义数据集、关系、字段和指标。Dosi 读取 Ossie 模型，把请求编译成适用于目标数据库的查询。下面从最简单的指标入手，依次用到这些组成部分。

打开 YAML 之前，先根据原始记录写下预期答案，这样才有独立的核对依据。如果一开始就接受语义引擎返回的结果，很容易把能运行的查询当成业务上正确的答案。本文的预期值是根据可下载的初始化脚本中的六条插入语句算出来的，没有使用待测模型的输出。

还要分清**数据事实**和**业务选择**。每行订单都有金额和状态，这是数据事实。已取消订单不计入已完成订单收入，这是业务选择。把口径写进模型，便于日后审查和修改。要验证这条规则是否应用到了正确的记录，仍要回到源表逐行核对。

## 示例一：把业务规则写进指标

源表有 `amount` 和 `status` 两列，单看任何一列都无法知道业务上怎样认定收入。直接计算 `SUM(orders.amount)` 会把已取消订单算进去，得到 430。在模型里，可以为约定好的口径命名，把状态条件写进表达式：

```yaml
metrics:
  - name: completed_revenue
    description: Order amount from completed orders only
    expression:
      dialects:
        - dialect: ANSI_SQL
          expression: "SUM(CASE WHEN orders.status = 'completed' THEN orders.amount ELSE 0 END)"
```

这段代码节选自[完整模型](/examples/semantic-model-examples/model.yaml)，不能单独作为模型文件运行。指标定义在语义模型层级，`orders.amount` 和 `orders.status` 引用的是 `orders` 数据集中声明的字段。取消订单的处理方式写清楚后，看板和 Agent 都可以请求同一个指标，无须各自猜测 SQL 该怎么写。

收入确认仍需要人来定。有些企业在发票款项到账时确认收入，有些还要扣除另一张表里记录的退款。建模者无法从列名推断出正确口径。规则应由指标负责人确认，源数据也要足以支持这条规则。

指标取名为 `completed_revenue`，比笼统的 `revenue` 更能说明它统计的是哪些订单。描述再用日常语言讲清规则。对于浏览指标的 Agent 或分析师，两者都很重要：即使公式足够精确，人也不应靠反推 SQL 才知道取消订单算不算。如果公司以后采用新的收入确认规则，可以先单列一个指标，再由负责人决定是否替换原指标。

表达式里的 `ELSE 0` 让只有已取消订单的分组返回零。示例里，3 月有一笔已取消订单，所以按月查询时会看到 3 月收入为 0。如果 3 月**一行订单记录都没有**，查询结果里就不会出现 3 月。要把缺失月份补出来，需要引入连续日期表，或明确采用其他补齐方案。这两种情况含义不同。

## 示例二：按地区和月份拆分收入

要按地区查询收入，除了指标，还要定义地区字段，以及每笔订单如何关联到客户。在可下载的模型里，`customers` 有主键和 `region` 字段。关联方向从“多”的一端（`orders`）指向“一”的一端（`customers`）：

```yaml
relationships:
  - name: orders_to_customers
    from: orders
    to: customers
    from_columns: [customer_id]
    to_columns: [customer_id]
```

这段声明为查询引擎指定了关联路径。请求按 `customers.region` 对 `completed_revenue` 分组时，Dosi 会生成从 `orders` 关联到 `customers` 的查询，再按地区汇总。示例中 East 的收入为 120 + 30 + 100 = 250，West 为 80。West 那笔已取消的订单不影响合计。

生成的 SQL 清楚展示了这些定义如何生效。Dosi 读取指定的指标和维度，选取 `customers.region`，通过 `customer_id` 关联两张表。业务应用无须为每个问题手写关联条件。遇到意外结果时，可以先不加 `--execute`，看看编译出的 SQL，确认引擎选了哪条路径。

```sql
SELECT customers.region AS region,
       SUM(CASE WHEN orders.status = 'completed'
                THEN orders.amount ELSE 0 END) AS completed_revenue
FROM main.orders AS orders
LEFT JOIN main.customers AS customers
  ON orders.customer_id = customers.customer_id
GROUP BY customers.region
```

以上就是用示例模型按地区查询实际编译出的 SQL 结构。`LEFT JOIN` 会保留在 `customers` 中找不到对应客户的订单，其地区为空。如果生产报表要求每笔订单都有明确地区，出现空值分组就应排查数据质量，不能悄悄删掉这些订单。

结果正确的前提是 `customers` 中的键确实唯一。在模型里声明 `primary_key: [customer_id]`，并不能修复数据库里重复的客户记录。如果同一客户在维表中出现两次，关联后收入就可能翻倍。应在源表检查唯一性，再把各组之和与未分组的总额核对。本例中两者都应为 330。

同一模型还将 `orders.order_date` 标记为时间维度：

```yaml
- name: order_date
  expression:
    dialects:
      - dialect: ANSI_SQL
        expression: order_date
  dimension:
    is_time: true
```

现在可以请求 `orders.order_date:month`。Dosi 返回 1 月 150、2 月 180、3 月 0。时间标记告诉引擎可以按月汇总，**并不**决定用下单日、完成日、付款日还是收入确认日。本例为演示方便选用 `order_date`。实际发布月度收入图表前，应先与财务确认日期口径。

两个例子都用了 `completed_revenue`，但分组方式不同：地区来自另一张表，月份则来自订单本身的时间字段。因此语义模型既需要关系，也需要维度。只有公式，引擎不知道去哪里找客户地区；只有表关联，也无法判定哪些状态的订单计入收入。

## 示例三：在查询所需的粒度上计算比值

要算平均订单金额，应将当前分组的已完成订单总收入除以该组已完成订单数。直接对图表上各月的平均值再求平均，通常得不到正确结果。对整个示例数据集，答案是 330 ÷ 4 = 82.5。

模型明确定义了分母和除法规则：

```yaml
metrics:
  - name: completed_orders
    description: Number of completed orders
    expression:
      dialects:
        - dialect: ANSI_SQL
          expression: "COUNT(CASE WHEN orders.status = 'completed' THEN orders.order_id END)"
  - name: average_order_value
    description: Completed revenue divided by completed order count
    expression:
      dialects:
        - dialect: ANSI_SQL
          expression: "SUM(CASE WHEN orders.status = 'completed' THEN orders.amount ELSE 0 END) / NULLIF(COUNT(CASE WHEN orders.status = 'completed' THEN orders.order_id END), 0)"
```

`NULLIF(..., 0)` 防止分母为零。组内没有已完成订单时，平均订单金额无定义，不能把它报成一个有业务含义的零。如果报表要用其他方式展示，应在使用指标的界面说明，不能悄悄改变数学定义。

为什么要在查询时计算比值？1 月两笔已完成订单合计 150，平均 75；2 月也是两笔，合计 180，平均 90。两个月订单数相等，所以这两个均值的简单平均恰好也是 82.5。一旦订单数不同，这样算就错了。语义模型让引擎按请求的分组粒度计算比值，避免看板对预先算好的比例再次聚合。

可以试着在 1 月加一笔金额为 30 的已完成订单。此时 1 月三笔合计 180，平均 60。2 月仍是两笔合计 180，平均 90。两个均值的简单平均为 75，而整个期间的正确均值是 360 ÷ 5 = 72。示例里差距虽小，却揭示了算法本身的问题：分子和分母必须对应查询所需的粒度。把模型接入看板或应用时，值得保留这个回归用例。

表达式重复写了收入和订单数的计算逻辑，没有引用另外两个指标的名称。这是本例采用的核心模型表达方式的局限。审查时要把相关定义放在一起。如果业务负责人调整了计入指标的订单状态，应在同一次修改中更新三个表达式和测试预期值。模型文件便于审查这些变更，但不会自动同步它们。

## 亲自运行完整模型

将 [model.yaml](/examples/semantic-model-examples/model.yaml) 和 [seed.sql](/examples/semantic-model-examples/seed.sql) 下载到同一目录。初始化脚本会在本地 DuckDB 数据库中创建两张表。安装 Dosi CLI 和 DuckDB CLI 后，运行：

```bash
duckdb retail.duckdb < seed.sql
dosi validate --model model.yaml
dosi query --model model.yaml \
  --metrics completed_revenue,completed_orders,average_order_value \
  --execute --db retail.duckdb
```

预期返回一行，依次为 `330`、`4` 和 `82.5`。执行前的校验会检查模型结构、引用和指标表达式。至于业务上如何认定“已完成”，仍需另行确认。有关检查项和查询参数，请参阅 <a href="https://dosi.datus.ai/cli/">Dosi CLI 参考文档</a>。

接下来分别按地区和月份查询：

```bash
dosi query --model model.yaml --metrics completed_revenue \
  --group-by customers.region --execute --db retail.duckdb

dosi query --model model.yaml --metrics completed_revenue \
  --group-by orders.order_date:month --execute --db retail.duckdb
```

第一条命令返回 East 为 250、West 为 80。第二条返回 1 月 150、2 月 180、3 月 0。省略 `--execute` 就可以在运行前查看 Dosi 生成的 SQL。想用 Dosi 自带的数据走一遍更详细的入门流程，可以参考<a href="https://dosi.datus.ai/tutorials/first-metric-query/">官方指标查询教程</a>。

这些数值都用 Dosi 0.1.11 实际核对过，并非根据指标标签推测。试着改一行初始数据，或修改判定订单已完成的条件，再运行这三个查询，就能很快看出模型是否仍在回答原来的业务问题。

**校验、编译和执行分别回答三个问题。** 校验检查模型结构是否可用，例如名称是否唯一、关系引用的字段是否存在、指标表达式能否编译。编译展示引擎准备发给数据库的 SQL。执行用真实记录检验这段 SQL。至于财务是否认可收入口径，这三步都无法判断。最后一道检查需要已知的正确答案，也需要有人对定义负责。

一次审查可以很简短，但要具体：把初始数据纳入版本控制，运行 `dosi validate`，执行三个查询，再将输出与上述预期值对照。用例应包括只有已取消订单的月份，以及找不到对应客户的分组。这样修改模型时，审查者就能判断预期值的变化是否合理。即使数据集很大，也应保留几个类似的小型代表性用例，不要只核对生产环境的一个总数。

## 如何把示例用到自己的数据上，避开常见错误

首先，将物理数据源换成自己的表或视图。示例里的 `main.orders` 和 `main.customers` 指向本地 DuckDB 数据库。换用其他数据库时，源表名称和方言配置可能不同。即使物理表名难懂，面向业务的名称也应清楚易懂。

其次，确认每个数据源的**粒度**。本例一行是一笔订单。如果你的表一行是一条订单明细，`COUNT(orders.order_id)` 可能算出明细数，`SUM(amount)` 也可能把同一笔订单的总额加好几次。应根据每行实际代表的内容，选择去重计数、建设订单粒度的数据集市，或改写指标表达式。

第三，检查关联关系的基数。这里每个 `customer_id` 只有一条客户记录，因此每笔订单只对应一个地区。如果改为关联客户历史表，同一客户可能有多条记录，按地区拆分收入前，应先根据时间选出当时有效的那条记录。关联语法正确，仍可能答错业务问题。

第四，明确应用怎样控制访问、怎样解释结果。示例定义了计算方法，没有规定谁能看哪些客户，也不能保证自然语言问题一定会选中正确的指标。有名称的指标给 Agent 提供了更可靠的起点，但应用仍要把用户的说法对应到指标，执行权限控制，并随答案展示筛选条件和日期。[语义层在 Agent 循环中的作用](/blog/semantic-layer-in-the-agent-loop/)详细解释了这部分分工。

发布模型前，还要确认用户究竟可以按哪些字段分组。主键可能是关联所必需的，却未必适合作看板的坐标轴。原始金额字段可能只是供指标汇总，单独作为维度并没有意义。Dosi 能推断部分字段的角色，但建模者仍应审查对外提供的维度清单；如果推断结果不符合实际需要，就应显式标注。这样既能缩小 Agent 的选择范围，也让分析人员更容易看懂可选项。

最后，**按实际使用的引擎版本确定模型格式**。截至 2026 年 10 月，本例安装的 Dosi 0.1.11 支持下载文件所用的 `semantic_model:` 列表格式。<a href="https://github.com/apache/ossie/blob/main/core-spec/spec.md">Apache Ossie 当前的开发版规范</a>描述了更新的扁平结构，每份文档只放一个模型。Dosi CLI 文档明确提醒，上游 `main` 分支和这个引擎版本使用的文档结构尚不一致。即使版本文字相同，也不能假定把文件粘贴到其他校验器就能通用。请用实际运行的版本校验，等运行时支持新格式后再迁移外层结构。

## 小结

好的语义模型示例除了展示 YAML 语法，还会说明业务规则，把规则对应到粒度明确的数据，并给出可以独立核对的预期答案。本例只定义一次已完成订单收入，就能算总额、按地区和月份拆分，还能用于计算比值。真正落地时，要让这些选择适合自己的数据，并明确由谁对最终数字负责。

## 常见问题

### 有没有简单的语义模型示例？

零售模型可以映射 `orders` 表和 `customers` 表，把已完成订单收入定义为所有已完成订单的金额之和，再将每笔订单关联到客户所在地区。这样，“已完成订单贡献了多少收入”和“各地区分别贡献了多少”就可以共用一个指标定义。

### 每张图表都需要单独定义指标吗？

不需要。指标记录约定的算法，图表决定怎样展示。只要模型定义了相应字段和关系，同一项已完成订单收入就可以按月或客户地区分组。平均订单金额等新的业务算法，则需要单独定义并经过审查。

### 为什么示例里既有数据集又有指标？

数据集说明字段来自哪里、表之间如何关联。指标说明如何利用这些字段计算业务结果。例如，`orders.amount` 只是一列金额，已完成订单收入还多了一条排除已取消订单的规则。

### 所有 Apache Ossie 工具都能使用这个文件吗？

要先看版本和文档结构。下载文件已通过 Dosi 0.1.11 校验，该版本读取的是 `semantic_model:` 列表。尚未发布的 Apache Ossie 0.2 开发版规范采用扁平文档结构。可移植的标准方便交换语义，但具体运行时仍须支持相同的版本和功能。

### 模型通过校验，业务答案就一定正确吗？

不一定。校验能发现结构和表达式错误，却无法判断收入是否应扣除退款、财务采用哪一种日期，也不能证明源数据里的客户键唯一。要用已知案例核对结果，请负责人确认定义，并在数据或规则变更后重新检查。

如果报表里已经有现成的算法，可以参考[如何将现有 SQL 转成可复用的业务指标](/blog/sql-to-business-metrics/)。

## 相关文章

- [Apache Ossie 转换器：从 YAML 到 dbt、Cube 等格式](/blog/apache-ossie-converters/)——导出格式、转换实例和目标端校验

- [什么是语义模型？](/blog/what-is-semantic-model/)——理解这些示例背后的概念
- [实体－属性－值（EAV）建模](/blog/what-is-entity-attribute-value-model/)——定义实体指标前，如何整理灵活存储的属性记录
- [什么是语义层？](/blog/what-is-semantic-layer/)——模型如何支撑更广泛的业务词汇体系
- [什么是对话式 BI？](/blog/what-is-conversational-bi/)——一种可以使用共享定义的交互方式
- [语义层在 Agent 循环中的作用](/blog/semantic-layer-in-the-agent-loop/)——Agent 如何使用经过治理的定义

想看真实的个人数据案例，可以阅读[语义层需要满足哪些要求：如何构建与验证](/blog/semantic-layer-requirements/)，了解指标契约、数据源映射和独立计算核验。
