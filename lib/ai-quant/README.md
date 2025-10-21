# AI量化交易库 (AI Quantitative Trading Library)

一个功能完整的 TypeScript/JavaScript 量化交易库，集成了技术指标、交易策略、回测引擎和 AI 价格预测功能。

## 功能特性

### 📊 技术指标
- **移动平均线**: SMA (简单移动平均)、EMA (指数移动平均)、WMA (加权移动平均)
- **RSI**: 相对强弱指标，用于识别超买/超卖条件
- **MACD**: 移动平均收敛散度指标，用于识别趋势变化

### 📈 数据处理
- 模拟数据生成 (用于测试)
- CSV 数据解析
- 数据验证
- 支持接入实时数据源 (可扩展)

### 🎯 交易策略
- 基础策略框架
- 移动平均交叉策略
- RSI 策略
- 可自定义扩展新策略

### 🔄 回测引擎
- 完整的回测系统
- 交易成本计算 (手续费、滑点)
- 风险管理
- 性能指标分析:
  - 胜率
  - 总盈亏
  - 最大回撤
  - 夏普比率

### 🤖 AI 预测
- 简单线性回归预测
- 移动平均趋势预测
- 集成预测器 (组合多个模型)
- 置信度评估

## 安装

将库复制到项目的 `lib` 目录下即可使用。

```bash
# 库位置
lib/ai-quant/
```

## 快速开始

### 1. 基础使用

```typescript
import {
  generateMockData,
  calculateSMA,
  calculateRSI,
  calculateMACD
} from '~/lib/ai-quant';

// 生成模拟数据
const data = generateMockData({ symbol: 'BTC' }, 100);

// 计算技术指标
const sma20 = calculateSMA(data, 20);
const rsi = calculateRSI(data, 14);
const macd = calculateMACD(data);

console.log('SMA(20):', sma20[sma20.length - 1]);
console.log('RSI:', rsi[rsi.length - 1]);
console.log('MACD:', macd[macd.length - 1]);
```

### 2. 使用交易策略

```typescript
import {
  generateMockData,
  MovingAverageCrossStrategy,
  RSIStrategy
} from '~/lib/ai-quant';

// 生成测试数据
const data = generateMockData({ symbol: 'ETH' }, 200);

// 创建移动平均交叉策略
const maStrategy = new MovingAverageCrossStrategy({
  name: 'MA Cross Strategy',
  initialCapital: 10000,
  shortPeriod: 10,
  longPeriod: 20,
});

// 分析并获取交易信号
const signals = maStrategy.analyze(data);
console.log('交易信号:', signals);

// 使用 RSI 策略
const rsiStrategy = new RSIStrategy({
  name: 'RSI Strategy',
  initialCapital: 10000,
  period: 14,
  overbought: 70,
  oversold: 30,
});

const rsiSignals = rsiStrategy.analyze(data);
console.log('RSI 信号:', rsiSignals);
```

### 3. 运行回测

```typescript
import {
  generateMockData,
  MovingAverageCrossStrategy,
  BacktestEngine
} from '~/lib/ai-quant';

// 准备数据
const data = generateMockData({ symbol: 'BTC' }, 500);

// 创建策略
const strategy = new MovingAverageCrossStrategy({
  name: 'MA(10/20) Cross',
  initialCapital: 10000,
  shortPeriod: 10,
  longPeriod: 20,
});

// 创建回测引擎
const backtester = new BacktestEngine({
  initialCapital: 10000,
  commission: 0.001,      // 0.1% 手续费
  slippage: 0.0005,       // 0.05% 滑点
  riskPerTrade: 0.02,     // 每笔交易风险 2%
});

// 运行回测
const results = backtester.run(strategy, data);

// 打印结果
console.log('回测结果:');
console.log('总交易次数:', results.totalTrades);
console.log('胜率:', results.winRate.toFixed(2) + '%');
console.log('净利润:', results.netProfit.toFixed(2));
console.log('最大回撤:', results.maxDrawdown.toFixed(2) + '%');
console.log('夏普比率:', results.sharpeRatio.toFixed(2));
console.log('所有交易:', results.trades);
```

### 4. AI 价格预测

```typescript
import {
  generateMockData,
  SimplePredictor,
  MovingAveragePredictor,
  EnsemblePredictor
} from '~/lib/ai-quant';

// 准备数据
const data = generateMockData({ symbol: 'BTC' }, 100);

// 简单线性预测
const simplePredictor = new SimplePredictor(10);
const prediction1 = simplePredictor.predict(data);
console.log('简单预测:', prediction1);

// 移动平均趋势预测
const maPredictor = new MovingAveragePredictor(5, 20);
const prediction2 = maPredictor.predict(data);
console.log('MA 预测:', prediction2);

// 集成预测 (推荐)
const ensemble = new EnsemblePredictor();
const prediction3 = ensemble.predict(data);
console.log('集成预测:', prediction3);
// 输出示例:
// {
//   timestamp: 1698765432000,
//   predictedPrice: 42150.25,
//   confidence: 0.75,
//   direction: 'UP'
// }
```

## 完整示例

```typescript
import {
  generateMockData,
  MovingAverageCrossStrategy,
  BacktestEngine,
  EnsemblePredictor,
  calculateRSI,
  calculateMACD,
} from '~/lib/ai-quant';

// 1. 获取或生成数据
const historicalData = generateMockData({ symbol: 'BTC' }, 1000);

// 2. 分析技术指标
const rsi = calculateRSI(historicalData, 14);
const macd = calculateMACD(historicalData);

console.log('当前 RSI:', rsi[rsi.length - 1].value);
console.log('当前 MACD:', macd[macd.length - 1]);

// 3. 创建和测试策略
const strategy = new MovingAverageCrossStrategy({
  name: 'BTC MA Strategy',
  initialCapital: 100000,
  shortPeriod: 10,
  longPeriod: 30,
});

// 4. 回测策略
const backtester = new BacktestEngine({
  initialCapital: 100000,
  commission: 0.001,
  slippage: 0.0005,
  riskPerTrade: 0.02,
});

const results = backtester.run(strategy, historicalData);

console.log('\n===== 回测结果 =====');
console.log(`策略: ${strategy.getName()}`);
console.log(`总交易: ${results.totalTrades}`);
console.log(`盈利交易: ${results.winningTrades}`);
console.log(`亏损交易: ${results.losingTrades}`);
console.log(`胜率: ${results.winRate.toFixed(2)}%`);
console.log(`总盈利: $${results.totalProfit.toFixed(2)}`);
console.log(`总亏损: $${results.totalLoss.toFixed(2)}`);
console.log(`净利润: $${results.netProfit.toFixed(2)}`);
console.log(`最大回撤: ${results.maxDrawdown.toFixed(2)}%`);
console.log(`夏普比率: ${results.sharpeRatio.toFixed(2)}`);

// 5. AI 预测
const predictor = new EnsemblePredictor();
const prediction = predictor.predict(historicalData);

if (prediction) {
  console.log('\n===== AI 预测 =====');
  console.log(`预测价格: $${prediction.predictedPrice.toFixed(2)}`);
  console.log(`当前价格: $${historicalData[historicalData.length - 1].close.toFixed(2)}`);
  console.log(`方向: ${prediction.direction}`);
  console.log(`置信度: ${(prediction.confidence * 100).toFixed(2)}%`);
}
```

## API 文档

### 类型定义

详见 `types.ts` 文件，包含所有接口和类型定义。

### 技术指标

```typescript
// 移动平均线
calculateSMA(data: TimeSeries, period: number): IndicatorResult[]
calculateEMA(data: TimeSeries, period: number): IndicatorResult[]
calculateWMA(data: TimeSeries, period: number): IndicatorResult[]

// RSI
calculateRSI(data: TimeSeries, period?: number): IndicatorResult[]
isOverbought(rsi: number, threshold?: number): boolean
isOversold(rsi: number, threshold?: number): boolean

// MACD
calculateMACD(data: TimeSeries, fast?: number, slow?: number, signal?: number): MACDResult[]
isBullishCrossover(current: MACDResult, previous: MACDResult): boolean
isBearishCrossover(current: MACDResult, previous: MACDResult): boolean
```

### 数据处理

```typescript
generateMockData(config: Partial<DataSourceConfig>, dataPoints?: number): TimeSeries
parseCSVData(csvData: string): TimeSeries
fetchRealTimeData(config: DataSourceConfig): Promise<TimeSeries>
validateData(data: TimeSeries): boolean
```

### 策略类

```typescript
// 基础策略
class BaseStrategy {
  analyze(data: TimeSeries): TradingSignal[]
  getName(): string
  updateConfig(newConfig: Partial<StrategyConfig>): void
  getConfig(): StrategyConfig
}

// 移动平均交叉策略
class MovingAverageCrossStrategy extends BaseStrategy {
  constructor(config: StrategyConfig & { shortPeriod?: number; longPeriod?: number })
}

// RSI 策略
class RSIStrategy extends BaseStrategy {
  constructor(config: StrategyConfig & { period?: number; overbought?: number; oversold?: number })
}
```

### 回测引擎

```typescript
class BacktestEngine {
  constructor(config: BacktestConfig)
  run(strategy: BaseStrategy, data: TimeSeries): BacktestResult
}
```

### AI 预测器

```typescript
class SimplePredictor {
  constructor(windowSize?: number)
  predict(data: TimeSeries): PredictionResult | null
}

class MovingAveragePredictor {
  constructor(shortPeriod?: number, longPeriod?: number)
  predict(data: TimeSeries): PredictionResult | null
}

class EnsemblePredictor {
  predict(data: TimeSeries): PredictionResult | null
}
```

## 扩展开发

### 创建自定义策略

```typescript
import { BaseStrategy, TimeSeries, TradingSignal, StrategyConfig } from '~/lib/ai-quant';

class MyCustomStrategy extends BaseStrategy {
  constructor(config: StrategyConfig) {
    super(config);
  }

  analyze(data: TimeSeries): TradingSignal[] {
    const signals: TradingSignal[] = [];

    // 实现你的策略逻辑
    // ...

    return signals;
  }
}
```

### 接入真实数据源

修改 `data/fetcher.ts` 中的 `fetchRealTimeData` 函数:

```typescript
export async function fetchRealTimeData(config: DataSourceConfig): Promise<TimeSeries> {
  // 接入你的数据源 API
  const response = await fetch(`https://api.example.com/market-data?symbol=${config.symbol}`);
  const data = await response.json();

  // 转换为 TimeSeries 格式
  return data.map(item => ({
    timestamp: new Date(item.time).getTime(),
    open: item.open,
    high: item.high,
    low: item.low,
    close: item.close,
    volume: item.volume,
  }));
}
```

## 注意事项

1. **免责声明**: 本库仅供学习和研究使用，不构成任何投资建议
2. **风险警告**: 量化交易存在风险，请谨慎使用真实资金
3. **数据质量**: 回测结果的准确性取决于数据质量
4. **过度拟合**: 避免策略过度拟合历史数据
5. **实盘差异**: 实盘交易结果可能与回测结果存在差异

## 路线图

- [ ] 添加更多技术指标 (布林带、ATR、KDJ 等)
- [ ] 支持多币种/多资产回测
- [ ] 集成深度学习模型 (LSTM、Transformer)
- [ ] WebSocket 实时数据流
- [ ] 可视化图表组件
- [ ] 性能优化 (WebAssembly)
- [ ] 实盘交易接口

## 贡献

欢迎提交 Issue 和 Pull Request!

## 许可证

MIT License

## 作者

Cali - https://cali.so

---

⭐ 如果这个库对你有帮助，请给个 Star!
