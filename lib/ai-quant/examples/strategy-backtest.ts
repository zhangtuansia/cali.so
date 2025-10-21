/**
 * 策略回测示例
 * Strategy Backtesting Example
 */

import {
  generateMockData,
  MovingAverageCrossStrategy,
  RSIStrategy,
  BacktestEngine,
  type BacktestResult,
} from '../index';

/**
 * 打印回测结果
 */
function printBacktestResults(strategyName: string, results: BacktestResult) {
  console.log(`\n===== ${strategyName} 回测结果 =====\n`);

  console.log('交易统计:');
  console.log(`  总交易次数: ${results.totalTrades}`);
  console.log(`  盈利交易: ${results.winningTrades}`);
  console.log(`  亏损交易: ${results.losingTrades}`);
  console.log(`  胜率: ${results.winRate.toFixed(2)}%`);

  console.log('\n盈亏分析:');
  console.log(`  总盈利: $${results.totalProfit.toFixed(2)}`);
  console.log(`  总亏损: $${results.totalLoss.toFixed(2)}`);
  console.log(`  净利润: $${results.netProfit.toFixed(2)}`);
  console.log(`  盈亏比: ${(results.totalProfit / (results.totalLoss || 1)).toFixed(2)}`);

  console.log('\n风险指标:');
  console.log(`  最大回撤: ${results.maxDrawdown.toFixed(2)}%`);
  console.log(`  夏普比率: ${results.sharpeRatio.toFixed(2)}`);

  if (results.trades.length > 0) {
    console.log('\n前 5 笔交易:');
    results.trades.slice(0, 5).forEach((trade, index) => {
      const profit = trade.profit || 0;
      const profitPercent = trade.profitPercent || 0;
      const status = profit > 0 ? '✓ 盈利' : '✗ 亏损';
      console.log(
        `  ${index + 1}. ${status}: $${profit.toFixed(2)} (${profitPercent.toFixed(2)}%)`
      );
    });
  }

  console.log('\n' + '='.repeat(50) + '\n');
}

/**
 * 示例 1: 移动平均交叉策略回测
 */
function example1_maStrategyBacktest() {
  console.log('===== 示例 1: 移动平均交叉策略 =====\n');

  // 生成测试数据
  const data = generateMockData({ symbol: 'BTC' }, 500);
  console.log(`数据点数: ${data.length}`);
  console.log(`初始价格: $${data[0].close.toFixed(2)}`);
  console.log(`最终价格: $${data[data.length - 1].close.toFixed(2)}`);

  // 创建策略
  const strategy = new MovingAverageCrossStrategy({
    name: 'MA(10/30) Cross Strategy',
    initialCapital: 10000,
    shortPeriod: 10,
    longPeriod: 30,
  });

  // 创建回测引擎
  const backtester = new BacktestEngine({
    initialCapital: 10000,
    commission: 0.001, // 0.1% 手续费
    slippage: 0.0005, // 0.05% 滑点
    riskPerTrade: 0.02, // 每笔交易 2% 风险
  });

  // 运行回测
  const results = backtester.run(strategy, data);

  // 打印结果
  printBacktestResults(strategy.getName(), results);
}

/**
 * 示例 2: RSI 策略回测
 */
function example2_rsiStrategyBacktest() {
  console.log('===== 示例 2: RSI 策略 =====\n');

  const data = generateMockData({ symbol: 'ETH' }, 500);
  console.log(`数据点数: ${data.length}`);

  const strategy = new RSIStrategy({
    name: 'RSI(14) Strategy',
    initialCapital: 10000,
    period: 14,
    overbought: 70,
    oversold: 30,
  });

  const backtester = new BacktestEngine({
    initialCapital: 10000,
    commission: 0.001,
    slippage: 0.0005,
    riskPerTrade: 0.02,
  });

  const results = backtester.run(strategy, data);
  printBacktestResults(strategy.getName(), results);
}

/**
 * 示例 3: 参数优化对比
 */
function example3_parameterOptimization() {
  console.log('===== 示例 3: 参数优化对比 =====\n');

  const data = generateMockData({ symbol: 'BTC' }, 1000);

  // 测试不同的参数组合
  const parameterSets = [
    { short: 5, long: 15 },
    { short: 10, long: 20 },
    { short: 10, long: 30 },
    { short: 20, long: 50 },
  ];

  console.log('对比不同参数组合的表现:\n');

  const results: Array<{ params: string; result: BacktestResult }> = [];

  parameterSets.forEach(({ short, long }) => {
    const strategy = new MovingAverageCrossStrategy({
      name: `MA(${short}/${long})`,
      initialCapital: 10000,
      shortPeriod: short,
      longPeriod: long,
    });

    const backtester = new BacktestEngine({
      initialCapital: 10000,
      commission: 0.001,
      slippage: 0.0005,
      riskPerTrade: 0.02,
    });

    const result = backtester.run(strategy, data);
    results.push({ params: `MA(${short}/${long})`, result });
  });

  // 排序并显示结果
  results.sort((a, b) => b.result.netProfit - a.result.netProfit);

  console.log('排名 | 参数组合 | 净利润 | 胜率 | 最大回撤 | 夏普比率');
  console.log('-'.repeat(70));

  results.forEach((item, index) => {
    const r = item.result;
    console.log(
      `${(index + 1).toString().padStart(4)} | ${item.params.padEnd(12)} | ` +
        `$${r.netProfit.toFixed(2).padStart(8)} | ` +
        `${r.winRate.toFixed(1).padStart(5)}% | ` +
        `${r.maxDrawdown.toFixed(2).padStart(6)}% | ` +
        `${r.sharpeRatio.toFixed(2).padStart(8)}`
    );
  });

  console.log('\n最佳参数组合: ' + results[0].params);
  console.log('\n');
}

/**
 * 示例 4: 长期回测
 */
function example4_longTermBacktest() {
  console.log('===== 示例 4: 长期回测 (2000 个数据点) =====\n');

  const data = generateMockData({ symbol: 'BTC' }, 2000);

  const strategy = new MovingAverageCrossStrategy({
    name: 'MA(20/50) Long-term Strategy',
    initialCapital: 50000,
    shortPeriod: 20,
    longPeriod: 50,
  });

  const backtester = new BacktestEngine({
    initialCapital: 50000,
    commission: 0.0008, // 更低的手续费 (批发价)
    slippage: 0.0003,
    riskPerTrade: 0.015, // 更保守的风险
  });

  const results = backtester.run(strategy, data);
  printBacktestResults(strategy.getName(), results);

  // 计算年化收益
  const totalReturn = (results.netProfit / 50000) * 100;
  console.log(`总收益率: ${totalReturn.toFixed(2)}%`);

  // 假设每个数据点是 1 小时
  const years = data.length / (365 * 24);
  const annualizedReturn = (Math.pow(1 + totalReturn / 100, 1 / years) - 1) * 100;
  console.log(`年化收益率 (估算): ${annualizedReturn.toFixed(2)}%`);
  console.log('\n');
}

/**
 * 运行所有示例
 */
export function runBacktestExamples() {
  example1_maStrategyBacktest();
  example2_rsiStrategyBacktest();
  example3_parameterOptimization();
  example4_longTermBacktest();
}

// 如果直接运行此文件
if (require.main === module) {
  runBacktestExamples();
}
