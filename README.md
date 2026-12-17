# RTL verification lab

课程报告《大语言模型生成 Verilog RTL 的研究与评测》的配套实验。项目比较 RTL 能否通过 Verilog 读取和综合前端，与其能否满足明确的功能属性。九份候选是本项目构造的对照样本，没有请求或评价任何语言模型。

## 运行

需要 Node.js 20 或更新版本。依赖为固定版本的 YoWASP Yosys。

```sh
npm ci
npm test
```

命令会覆盖项目根目录的 `results.json`，并在任何实测分类偏离预期时返回非零退出码。

|模块|规格|故意错误|
|---|---|---|
|satadd|两个 4 位无符号输入相加，溢出时饱和至 15|截断高位，按模 16 回绕|
|counter|同步高有效复位优先于使能，未使能时保持|使能优先于复位|
|edge|同步采样输入，只在低到高跳变时产生一拍脉冲|异或形成双边沿脉冲|

每个任务另外提供一个明确的语法错误候选。组合任务检查完整输入空间，两个时序任务对第一次同步复位后的 5 步模型做有界检查。它不是无界时序证明，也不考察布线、时钟、电源或工艺。项目只运行随附的固定样本。

参考项目：[VerilogEval](https://github.com/NVlabs/verilog-eval)、[RTLLM](https://github.com/hkust-zhiyao/RTLLM)、[TuRTLe](https://github.com/HPAI-BSC/TuRTLe)。
