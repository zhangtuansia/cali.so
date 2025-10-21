/**
 * 基础使用示例
 * Basic Usage Example
 */

import {
  generateMockData,
  calculateSMA,
  calculateEMA,
  calculateRSI,
  calculateMACD,
  isOverbought,
  isOversold,
  isBullishCrossover,
  isBearishCrossover,
} from '../index';

/**
 * 示例 1: 计算技术指标
 */
function example1_calculateIndicators() {
  console.log('===== 示例 1: 计算技术指标 =====\n');

  // 生成 100 个数据点的模拟数据
  const data = generateMockData({ symbol: 'BTC' }, 100);
  console.log(`生成了 ${data.length} 个数据点`);
  console.log(`当前价格: $${data[data.length - 1].close.toFixed(2)}\n`);

  // 计算 SMA
  const sma20 = calculateSMA(data, 20);
  console.log(`SMA(20): $${sma20[sma20.length - 1].value.toFixed(2)}`);

  // 计算 EMA
  const ema20 = calculateEMA(data, 20);
  console.log(`EMA(20): $${ema20[ema20.length - 1].value.toFixed(2)}`);

  // 计算 RSI
  const rsi = calculateRSI(data, 14);
  const currentRSI = rsi[rsi.length - 1].value;
  console.log(`RSI(14): ${currentRSI.toFixed(2)}`);
  console.log(`超买: ${isOverbought(currentRSI)}`);
  console.log(`超卖: ${isOversold(currentRSI)}`);

  // 计算 MACD
  const macd = calculateMACD(data);
  const currentMACD = macd[macd.length - 1];
  console.log(`\nMACD:`);
  console.log(`  MACD线: ${currentMACD.macd.toFixed(4)}`);
  console.log(`  信号线: ${currentMACD.signal.toFixed(4)}`);
  console.log(`  柱状图: ${currentMACD.histogram.toFixed(4)}`);

  if (macd.length > 1) {
    const prevMACD = macd[macd.length - 2];
    console.log(`  金叉: ${isBullishCrossover(currentMACD, prevMACD)}`);
    console.log(`  死叉: ${isBearishCrossover(currentMACD, prevMACD)}`);
  }

  console.log('\n');
}

/**
 * 示例 2: 多个时间周期分析
 */
function example2_multiTimeframeAnalysis() {
  console.log('===== 示例 2: 多时间周期分析 =====\n');

  const data = generateMockData({ symbol: 'ETH' }, 200);
  const currentPrice = data[data.length - 1].close;

  console.log(`当前价格: $${currentPrice.toFixed(2)}\n`);

  // 不同周期的移动平均线
  const periods = [5, 10, 20, 50, 100];

  console.log('移动平均线分析:');
  periods.forEach((period) => {
    const sma = calculateSMA(data, period);
    if (sma.length > 0) {
      const value = sma[sma.length - 1].value;
      const diff = ((currentPrice - value) / value) * 100;
      const trend = diff > 0 ? '↑' : '↓';
      console.log(
        `  SMA(${period.toString().padStart(3)}): $${value.toFixed(2)} ${trend} ${Math.abs(diff).toFixed(2)}%`
      );
    }
  });

  console.log('\n');
}

/**
 * 示例 3: 综合技术分析
 */
function example3_comprehensiveAnalysis() {
  console.log('===== 示例 3: 综合技术分析 =====\n');

  const data = generateMockData({ symbol: 'BTC' }, 150);
  const currentPrice = data[data.length - 1].close;

  console.log(`当前价格: $${currentPrice.toFixed(2)}\n`);

  // 趋势分析
  const sma20 = calculateSMA(data, 20);
  const sma50 = calculateSMA(data, 50);
  const currentSMA20 = sma20[sma20.length - 1].value;
  const currentSMA50 = sma50[sma50.length - 1].value;

  console.log('趋势分析:');
  console.log(`  SMA20: $${currentSMA20.toFixed(2)}`);
  console.log(`  SMA50: $${currentSMA50.toFixed(2)}`);
  console.log(`  趋势: ${currentSMA20 > currentSMA50 ? '上升趋势 ⬆️' : '下降趋势 ⬇️'}`);

  // 动量分析
  const rsi = calculateRSI(data, 14);
  const currentRSI = rsi[rsi.length - 1].value;

  console.log('\n动量分析:');
  console.log(`  RSI(14): ${currentRSI.toFixed(2)}`);
  if (isOverbought(currentRSI)) {
    console.log('  状态: 超买区域 ⚠️');
  } else if (isOversold(currentRSI)) {
    console.log('  状态: 超卖区域 💡');
  } else {
    console.log('  状态: 正常区域 ✓');
  }

  // MACD 分析
  const macd = calculateMACD(data);
  const currentMACD = macd[macd.length - 1];

  console.log('\nMACD 分析:');
  console.log(`  MACD值: ${currentMACD.macd.toFixed(4)}`);
  console.log(
    `  方向: ${currentMACD.macd > currentMACD.signal ? '看涨 📈' : '看跌 📉'}`
  );
  console.log(`  强度: ${Math.abs(currentMACD.histogram).toFixed(4)}`);

  // 综合建议
  console.log('\n综合建议:');
  let bullishSignals = 0;
  let bearishSignals = 0;

  if (currentPrice > currentSMA20) bullishSignals++;
  else bearishSignals++;

  if (currentSMA20 > currentSMA50) bullishSignals++;
  else bearishSignals++;

  if (currentRSI < 30) bullishSignals += 2;
  else if (currentRSI > 70) bearishSignals += 2;

  if (currentMACD.macd > currentMACD.signal) bullishSignals++;
  else bearishSignals++;

  console.log(`  看涨信号: ${bullishSignals}`);
  console.log(`  看跌信号: ${bearishSignals}`);

  if (bullishSignals > bearishSignals) {
    console.log('  建议: 考虑买入 🟢');
  } else if (bearishSignals > bullishSignals) {
    console.log('  建议: 考虑卖出 🔴');
  } else {
    console.log('  建议: 保持观望 🟡');
  }

  console.log('\n');
}

/**
 * 运行所有示例
 */
export function runBasicExamples() {
  example1_calculateIndicators();
  example2_multiTimeframeAnalysis();
  example3_comprehensiveAnalysis();
}

// 如果直接运行此文件
if (require.main === module) {
  runBasicExamples();
}
