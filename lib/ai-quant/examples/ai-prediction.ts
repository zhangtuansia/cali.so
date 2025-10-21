/**
 * AI 预测示例
 * AI Prediction Example
 */

import {
  generateMockData,
  SimplePredictor,
  MovingAveragePredictor,
  EnsemblePredictor,
  type TimeSeries,
  type PredictionResult,
} from '../index';

/**
 * 打印预测结果
 */
function printPrediction(
  predictorName: string,
  prediction: PredictionResult | null,
  currentPrice: number
) {
  if (!prediction) {
    console.log(`${predictorName}: 数据不足，无法预测\n`);
    return;
  }

  console.log(`${predictorName}:`);
  console.log(`  当前价格: $${currentPrice.toFixed(2)}`);
  console.log(`  预测价格: $${prediction.predictedPrice.toFixed(2)}`);

  const change = prediction.predictedPrice - currentPrice;
  const changePercent = (change / currentPrice) * 100;
  const arrow = change > 0 ? '↑' : change < 0 ? '↓' : '→';

  console.log(`  价格变化: ${arrow} $${Math.abs(change).toFixed(2)} (${Math.abs(changePercent).toFixed(2)}%)`);
  console.log(`  方向: ${prediction.direction}`);
  console.log(`  置信度: ${(prediction.confidence * 100).toFixed(2)}%`);
  console.log('');
}

/**
 * 示例 1: 单个预测器
 */
function example1_singlePredictors() {
  console.log('===== 示例 1: 不同预测器对比 =====\n');

  const data = generateMockData({ symbol: 'BTC' }, 100);
  const currentPrice = data[data.length - 1].close;

  console.log(`数据点数: ${data.length}\n`);

  // 简单线性预测器
  const simplePredictor = new SimplePredictor(10);
  const prediction1 = simplePredictor.predict(data);
  printPrediction('简单线性预测器 (窗口=10)', prediction1, currentPrice);

  // 移动平均预测器
  const maPredictor = new MovingAveragePredictor(5, 20);
  const prediction2 = maPredictor.predict(data);
  printPrediction('移动平均预测器 (5/20)', prediction2, currentPrice);

  // 集成预测器
  const ensemble = new EnsemblePredictor();
  const prediction3 = ensemble.predict(data);
  printPrediction('集成预测器', prediction3, currentPrice);
}

/**
 * 示例 2: 连续预测
 */
function example2_continuousPrediction() {
  console.log('===== 示例 2: 连续预测 (最近 5 个时间点) =====\n');

  const fullData = generateMockData({ symbol: 'ETH' }, 100);
  const predictor = new EnsemblePredictor();

  console.log('时间点 | 实际价格 | 预测价格 | 误差 | 方向');
  console.log('-'.repeat(65));

  for (let i = 95; i < fullData.length; i++) {
    const historicalData = fullData.slice(0, i);
    const prediction = predictor.predict(historicalData);

    if (prediction) {
      const actualPrice = fullData[i].close;
      const error = Math.abs(prediction.predictedPrice - actualPrice);
      const errorPercent = (error / actualPrice) * 100;
      const directionCorrect =
        (prediction.direction === 'UP' && i < fullData.length - 1 && fullData[i + 1].close > actualPrice) ||
        (prediction.direction === 'DOWN' && i < fullData.length - 1 && fullData[i + 1].close < actualPrice)
          ? '✓'
          : '✗';

      console.log(
        `${(i + 1).toString().padStart(6)} | ` +
          `$${actualPrice.toFixed(2).padStart(8)} | ` +
          `$${prediction.predictedPrice.toFixed(2).padStart(8)} | ` +
          `${errorPercent.toFixed(2).padStart(5)}% | ` +
          `${prediction.direction} ${directionCorrect}`
      );
    }
  }

  console.log('\n');
}

/**
 * 示例 3: 预测准确度评估
 */
function example3_accuracyEvaluation() {
  console.log('===== 示例 3: 预测准确度评估 =====\n');

  const fullData = generateMockData({ symbol: 'BTC' }, 200);
  const testSize = 50; // 最后 50 个点用于测试
  const trainSize = fullData.length - testSize;

  const predictors = [
    { name: 'Simple (窗口=10)', predictor: new SimplePredictor(10) },
    { name: 'Simple (窗口=20)', predictor: new SimplePredictor(20) },
    { name: 'MA (5/20)', predictor: new MovingAveragePredictor(5, 20) },
    { name: 'MA (10/30)', predictor: new MovingAveragePredictor(10, 30) },
    { name: 'Ensemble', predictor: new EnsemblePredictor() },
  ];

  console.log('预测器 | 平均误差 | 方向准确率 | 高置信度准确率');
  console.log('-'.repeat(65));

  predictors.forEach(({ name, predictor }) => {
    let totalError = 0;
    let directionCorrect = 0;
    let highConfidenceCorrect = 0;
    let highConfidenceCount = 0;
    let validPredictions = 0;

    for (let i = trainSize; i < fullData.length - 1; i++) {
      const historicalData = fullData.slice(0, i);
      const prediction = predictor.predict(historicalData);

      if (prediction) {
        validPredictions++;
        const actualPrice = fullData[i].close;
        const nextPrice = fullData[i + 1].close;

        // 计算误差
        const error = Math.abs(prediction.predictedPrice - actualPrice);
        const errorPercent = (error / actualPrice) * 100;
        totalError += errorPercent;

        // 方向准确率
        const actualDirection = nextPrice > actualPrice ? 'UP' : nextPrice < actualPrice ? 'DOWN' : 'NEUTRAL';
        if (prediction.direction === actualDirection) {
          directionCorrect++;
        }

        // 高置信度预测的准确率
        if (prediction.confidence > 0.6) {
          highConfidenceCount++;
          if (prediction.direction === actualDirection) {
            highConfidenceCorrect++;
          }
        }
      }
    }

    const avgError = validPredictions > 0 ? totalError / validPredictions : 0;
    const directionAccuracy = validPredictions > 0 ? (directionCorrect / validPredictions) * 100 : 0;
    const highConfAccuracy =
      highConfidenceCount > 0 ? (highConfidenceCorrect / highConfidenceCount) * 100 : 0;

    console.log(
      `${name.padEnd(20)} | ` +
        `${avgError.toFixed(2).padStart(7)}% | ` +
        `${directionAccuracy.toFixed(2).padStart(10)}% | ` +
        `${highConfAccuracy.toFixed(2).padStart(10)}% (${highConfidenceCount}/${validPredictions})`
    );
  });

  console.log('\n');
}

/**
 * 示例 4: 实时预测模拟
 */
function example4_realtimeSimulation() {
  console.log('===== 示例 4: 实时预测模拟 =====\n');

  let data = generateMockData({ symbol: 'BTC' }, 50);
  const predictor = new EnsemblePredictor();

  console.log('模拟实时数据流，每次添加新数据点并进行预测\n');
  console.log('时刻 | 当前价格 | 预测价格 | 方向 | 置信度 | 建议');
  console.log('-'.repeat(75));

  // 模拟接收 10 个新数据点
  for (let i = 0; i < 10; i++) {
    // 添加新数据点
    const lastPrice = data[data.length - 1].close;
    const change = (Math.random() - 0.5) * 5;
    const newPrice = lastPrice + change;

    const newPoint = {
      timestamp: Date.now() + i * 60000,
      open: lastPrice,
      high: Math.max(lastPrice, newPrice) + Math.random() * 2,
      low: Math.min(lastPrice, newPrice) - Math.random() * 2,
      close: newPrice,
      volume: Math.floor(Math.random() * 1000000) + 500000,
    };

    data.push(newPoint);

    // 进行预测
    const prediction = predictor.predict(data);

    if (prediction) {
      const confidence = (prediction.confidence * 100).toFixed(0);
      let action = '持有';

      if (prediction.confidence > 0.7) {
        if (prediction.direction === 'UP') {
          action = '考虑买入 🟢';
        } else if (prediction.direction === 'DOWN') {
          action = '考虑卖出 🔴';
        }
      }

      console.log(
        `${(i + 1).toString().padStart(4)} | ` +
          `$${newPrice.toFixed(2).padStart(8)} | ` +
          `$${prediction.predictedPrice.toFixed(2).padStart(8)} | ` +
          `${prediction.direction.padEnd(7)} | ` +
          `${confidence.padStart(3)}% | ` +
          `${action}`
      );
    }

    // 模拟延迟
    // await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n模拟结束\n');
}

/**
 * 运行所有示例
 */
export function runPredictionExamples() {
  example1_singlePredictors();
  example2_continuousPrediction();
  example3_accuracyEvaluation();
  example4_realtimeSimulation();
}

// 如果直接运行此文件
if (require.main === module) {
  runPredictionExamples();
}
