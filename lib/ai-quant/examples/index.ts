/**
 * AI量化库示例索引
 * Examples Index
 */

import { runBasicExamples } from './basic-usage';
import { runBacktestExamples } from './strategy-backtest';
import { runPredictionExamples } from './ai-prediction';

/**
 * 运行所有示例
 */
export function runAllExamples() {
  console.log('\n');
  console.log('='.repeat(80));
  console.log('AI量化交易库 - 完整示例演示');
  console.log('AI Quantitative Trading Library - Complete Examples');
  console.log('='.repeat(80));
  console.log('\n');

  // 基础使用示例
  console.log('📊 第一部分: 技术指标计算');
  console.log('-'.repeat(80));
  runBasicExamples();

  // 策略回测示例
  console.log('\n🎯 第二部分: 策略回测');
  console.log('-'.repeat(80));
  runBacktestExamples();

  // AI 预测示例
  console.log('\n🤖 第三部分: AI 价格预测');
  console.log('-'.repeat(80));
  runPredictionExamples();

  console.log('='.repeat(80));
  console.log('所有示例运行完成!');
  console.log('='.repeat(80));
  console.log('\n');
}

// 导出各个示例模块
export { runBasicExamples, runBacktestExamples, runPredictionExamples };

// 如果直接运行此文件
if (require.main === module) {
  runAllExamples();
}
