# 抽象之道

### 2.1 接口正交组合——把大接口拆成最小的正交片段

接口的分解方式应该反映领域中的正交维度。不是"接口隔离原则"的教科书照搬，而是更深层的哲学：**一个接口一个方法是最理想的**。

**Go io 包：Reader/Writer/Closer/Seeker**

io.Reader 只要一个 Read 方法，io.Writer 只要一个 Write。复合接口通过组合：`ReadWriter = Reader + Writer`，`ReadWriteCloser = Reader + Writer + Closer`。一个只读资源只需实现 Reader，不需要 Write 和 Close 的空实现。sort.Interface 只要 Len/Less/Swap 三个方法，定义了完全的排序语义。

**Netty：Future/Promise 读写分离 + Inbound/Outbound 方向分离**

Future 是只读的（查询结果、添加监听器），Promise 是可写的（设置成功/失败）。编译器防止消费者意外写入结果。Inbound 方法以 `channel` 开头（"发生了某事件"），Outbound 方法以动词开头（"执行某操作"）——命名约定本身就区分了方向。

**DuckDB：Source/Operator/Sink 三接口算子**

每个物理算子拆分为三个正交接口：Source 产出数据、Operator 变换数据、Sink 消费数据。Pipeline 灵活组合。与 Go 的 Reader/Writer/Closer 正交组合思想同源——把一个大接口拆成最小正交片段。

**underscore：iteratee 归一化**

`baseIteratee` 把四种形态统一为函数接口：null → identity，函数 → 绑定 context，对象 → 属性匹配器，字符串 → 属性提取器。这让 `_.map(users, 'name')` 和 `_.find(users, {age: 25})` 使用同一套底层机制。`group()` 工厂生成 groupBy/indexBy/countBy/partition 四个 API。

**核心判断**：先找到领域的正交维度。如果两个角色（生产者/消费者、入站/出站）有不同的操作集，拆成两个接口让编译器帮你检查。用组合而非继承构建复合接口。工厂函数消灭重复——当多个函数结构相同只有方向/阈值不同，用工厂参数化差异。

---

### 2.2 万物皆 X——用一种原语统一所有概念

当一个系统能把所有概念统一为一种原语时，抽象层次达到最高。但前提是这种原语足够灵活。

**Lua：万物皆 table**

数组、字典、对象、模块、命名空间都是 table。metatable 机制让 table 可以模拟面向对象（`__index` 继承）、运算符重载（`__add`）、弱引用（`__mode`）。Neovim 选择 Lua 不是偶然——Lua 的"小核心 + 元机制"与 Neovim 的"小核心 + RPC 扩展"完美共鸣。

**Git：万物皆对象**

blob（文件内容）、tree（目录结构）、commit（提交）、tag（标签）都是对象，都用 SHA-1 命名。内容即身份——哈希相同的对象必然相同。用确定性哈希替代可变状态。

**Flecs：万物皆 Entity**

Component、System、Module、Relation、Query 都是 Entity。这意味着你可以用 Query 查询 System、给 Module 挂 Component、让 Relation 之间建立 Relation——统一抽象消除了"元层"和"对象层"的边界。

**PostgreSQL：万物皆 Oid**

Oid（unsigned int）标识所有数据库对象——表、索引、函数、类型、操作符。系统表本身就是用 Oid 自指的普通表。用简单的统一标识符替代复杂的类型系统，使得引用关系极其简洁。

**核心判断**：统一抽象的品味高度取决于原语的灵活度。Lua 的 table 有 metatable 扩展，Git 的对象有类型字段区分，Flecs 的 Entity 有任意 Component 挂载。如果原语不够灵活，统一反而成了枷锁。

---

### 2.3 函数签名即声明——让普通代码就是 API 契约

将框架需要的所有元信息编码到普通函数签名中，框架通过反射/类型推导/编译期分析自动提取。用户不需要学习专门的 DSL——他们只需要写普通的函数声明。

**FastAPI：类型注解即 API 契约**

```python
@app.get("/items/{item_id}")
async def read_item(
    item_id: int,                          # 路径参数 + 类型验证
    q: str | None = None,                  # 可选查询参数
    user: User = Depends(get_current_user), # 依赖注入
):
```

一次函数签名同时实现：参数验证（Pydantic）、API 文档（OpenAPI）、编辑器支持（类型补全）、依赖注入（`Depends()` 递归解析）。

**Bevy：函数签名即 ECS 查询 + 并行安全性**

```rust
fn move_players(
    time: Res<Time>,
    keyboard: Res<ButtonInput<KeyCode>>,
    mut query: Query<&mut Transform, With<Player>>,
) {
```

框架通过分析 `SystemParam` trait 的泛型参数自动推导：该系统需要读取/写入哪些组件、哪些系统可以并行执行、系统的执行顺序依赖。

**Go：函数签名即接口约束**

`func Copy(dst Writer, src Reader)`——`io.Reader` 和 `io.Writer` 是隐式接口，任何实现了 `Read(p []byte)` 方法的类型都可以传入。函数签名本身就是类型约束，不需要泛型或继承。

**Django：字段声明即验证 + 迁移 + Admin**

```python
class Article(models.Model):
    title = models.CharField(max_length=200)  # 字段声明即验证+迁移+Admin
```

Django 的字段声明通过元类引导，在类创建时自动注册验证规则、生成数据库迁移、构建 Admin 界面。

**核心判断**：演进方向从运行时到编译时，从手动到自动。Express 用参数位置推导（运行时）→ Go 用隐式接口（编译时）→ Django 用元类（类定义时）→ Bevy 用 derive 宏（编译时零开销）。但核心思想不变——让声明者只写最自然的代码，让框架推导一切。反模式：如果框架从签名推导的信息让调试变得困难，说明推导太深了。

---

### 2.4 工厂闭包消除运行时分支——初始化时固化，运行时零成本

当一个分支条件在实例生命周期内不变时，不应该在每次操作时重新判断。通过工厂函数在初始化时将变体"固化"到闭包中，后续所有操作直接使用闭包中的值。

**Vue：createPatchFunction 闭包固化平台**

```typescript
export function createPatchFunction(backend) {
  const { modules, nodeOps } = backend
  return function patch(oldVnode, vnode, hydrating, removeOnly) {
    nodeOps.insertBefore(parent, elm, ref)  // 没有 if (isWeb) 判断
  }
}
// 每个平台创建自己的 patch
const patch = createPatchFunction({ nodeOps: webNodeOps, modules: webModules })
```

patch 函数内部没有任何平台判断逻辑。Web 版本和 Weex 版本是两个不同的闭包实例。

**React：reconciler 工厂注入渲染器**

`reconciler()` 函数接收 `ReactFiberConfig`，返回完整的 reconciler 实例。ReactDOM 和 ReactNative 用不同配置。甚至测试也用这个工厂——77 个 reconciler 测试用 noop renderer，完全不涉及 DOM。

**Go：接口隐式满足消除类型分支**

Go 的接口不使用工厂模式，但达到了同样效果。`io.Reader` 接口在编译时将具体类型的方法表固化到 interface value 中，运行时分派只是间接调用，没有类型检查。interface value = (type, data) 对，分派是 O(1)。

**核心判断**：如果你发现代码中有 `if (platform === 'web')` 或 `switch (config.mode)` 在热路径中反复执行，且条件结果在实例生命周期内不变，就是工厂闭包的候选。测试友好是额外红利——工厂模式天然支持注入 mock/null 实现。
