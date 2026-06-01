# 跨语言与合约

### 5.1 双语言合约设计——纯数据、无行为

当系统由两种语言实现时（Python/Rust、Java/宿主语言、C/Lua），两个语言层之间需要一个"合约"。合约必须是**纯数据、无行为**的描述——只定义"什么合法"，不规定"怎么做"。合约越"愚蠢"，两个语言层就越自由。

**Pydantic：CoreSchema 作为 Python/Rust 合约**

Python 层从类型注解生成 CoreSchema（纯 JSON-serializable 的 TypedDict），Rust 层消费它构建 `CombinedValidator` 枚举。验证逻辑完全在 Rust 中完成，不需要回调 Python。CoreSchema 是一次性的"编译产物"，生成后 Python 层不再参与验证过程。

**Wasmtime：VMContext 作为 Wasm/运行时合约**

Wasm 代码不知道 `VMContext` 的内部结构——它只通过编译时生成的偏移量访问。`pub struct VMContext { _private: [u8; 0] }` 对 Wasm 侧完全透明。这种"对一侧透明、对另一侧不透明"的设计让 Wasm 模块可以在不同运行时之间迁移。

**Truffle：Library 消息协议作为多语言合约**

不同语言实现不需要共享类型，只需要响应相同的"消息"。`@GenerateLibrary`/`@ExportLibrary` 的消息协议实现互操作。与 COM/CORBA 的 IDL 不同，Truffle 用 Java 注解自动生成消息分发代码，不需要手写 IDL。

**Neovim：msgpack RPC 作为进程合约**

编辑器核心（C）与插件/远程客户端通过 msgpack RPC 通信。RPC 协议定义了"哪些方法存在、参数和返回值的类型"，但不定义实现。任何语言的客户端都可以接入。

**核心判断**：合约必须是纯数据（可序列化、可打印、可对比）。合约不应包含回调或函数引用。合约应支持版本化。由"理解语义"的一侧生成，由"执行计算"的一侧消费。反模式：合约中包含函数指针 → 两侧紧耦合；合约中有隐式状态 → 无法独立测试。

---

### 5.2 协议化扩展优于继承——鸭子类型的力量

最好的扩展机制不要求扩展者引入框架的依赖。只需要实现一个方法、响应一个协议，框架就能自动识别并消费。

**Pydantic：`__get_pydantic_core_schema__` 协议**

任何类型只要实现此方法即可被 Pydantic 理解。不需要继承 BaseModel，不需要引入 Pydantic 的类型层次。第三方库可以为自定义类型注册 Pydantic 支持，而不需要 Pydantic 知道它们的存在。

**Go：接口隐式满足**

只需要实现方法签名即可满足接口——不需要 `implements` 声明。`io.Reader` 的实现者不需要导入 `io` 包。这使得标准库和第三方库可以独立演进，只要签名匹配就能协作。

**CPython：序列协议**

只需要 `__getitem__` 即可成为序列。不需要继承任何基类。Python 的全部魔法方法（`__len__`、`__iter__`、`__contains__`）都是协议，不是继承。

**Rack：call(env) 三元素协议**

`call(env) -> [status, headers, body]` 三个元素统一整个 Ruby Web 生态。任何对象只要响应 `call` 方法并返回三元素数组，就是 Rack 中间件。SPEC.rdoc 定义语义，Lint 中间件验证合规——协议以自然语言和代码两种载体同时存在。

**核心判断**：协议化扩展（duck typing / structural typing）比继承式扩展（nominal typing）更适合"被框架消费"的场景——因为扩展者不需要引入框架的依赖。
