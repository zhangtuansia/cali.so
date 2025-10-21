/**
 * AI预测器
 * AI-based Price Predictor
 */

import type { TimeSeries, PredictionResult } from '../types';

/**
 * 简单的时间序列预测器 (使用线性回归)
 */
export class SimplePredictor {
  private windowSize: number;

  constructor(windowSize: number = 10) {
    this.windowSize = windowSize;
  }

  /**
   * 预测下一个价格点
   * @param data 历史数据
   * @returns 预测结果
   */
  predict(data: TimeSeries): PredictionResult | null {
    if (data.length < this.windowSize) {
      return null;
    }

    // 使用最近的数据点进行预测
    const recentData = data.slice(-this.windowSize);
    const prices = recentData.map((d) => d.close);

    // 简单线性回归
    const prediction = this.linearRegression(prices);
    const lastPrice = prices[prices.length - 1];

    const direction = prediction > lastPrice ? 'UP' : prediction < lastPrice ? 'DOWN' : 'NEUTRAL';
    const confidence = this.calculateConfidence(prices, prediction);

    return {
      timestamp: Date.now(),
      predictedPrice: prediction,
      confidence,
      direction,
    };
  }

  /**
   * 线性回归预测
   */
  private linearRegression(prices: number[]): number {
    const n = prices.length;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;

    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += prices[i];
      sumXY += i * prices[i];
      sumX2 += i * i;
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // 预测下一个点
    return slope * n + intercept;
  }

  /**
   * 计算预测置信度
   */
  private calculateConfidence(prices: number[], prediction: number): number {
    // 计算标准差
    const mean = prices.reduce((sum, p) => sum + p, 0) / prices.length;
    const variance = prices.reduce((sum, p) => sum + Math.pow(p - mean, 2), 0) / prices.length;
    const stdDev = Math.sqrt(variance);

    // 基于预测值与平均值的距离计算置信度
    const deviation = Math.abs(prediction - mean);
    const confidence = Math.max(0, Math.min(1, 1 - deviation / (stdDev * 3)));

    return confidence;
  }
}

/**
 * 移动平均预测器
 */
export class MovingAveragePredictor {
  private shortPeriod: number;
  private longPeriod: number;

  constructor(shortPeriod: number = 5, longPeriod: number = 20) {
    this.shortPeriod = shortPeriod;
    this.longPeriod = longPeriod;
  }

  /**
   * 基于移动平均线的趋势预测
   * @param data 历史数据
   * @returns 预测结果
   */
  predict(data: TimeSeries): PredictionResult | null {
    if (data.length < this.longPeriod) {
      return null;
    }

    const recentData = data.slice(-this.longPeriod);
    const shortMA = this.calculateMA(recentData.slice(-this.shortPeriod));
    const longMA = this.calculateMA(recentData);
    const currentPrice = data[data.length - 1].close;

    // 计算趋势强度
    const trend = shortMA - longMA;
    const trendStrength = Math.abs(trend) / longMA;

    // 预测价格
    const predictedPrice = currentPrice + trend;

    // 确定方向和置信度
    const direction = trend > 0 ? 'UP' : trend < 0 ? 'DOWN' : 'NEUTRAL';
    const confidence = Math.min(trendStrength * 10, 1);

    return {
      timestamp: Date.now(),
      predictedPrice,
      confidence,
      direction,
    };
  }

  /**
   * 计算移动平均
   */
  private calculateMA(data: TimeSeries): number {
    const sum = data.reduce((acc, d) => acc + d.close, 0);
    return sum / data.length;
  }
}

/**
 * 集成预测器 (组合多个预测器的结果)
 */
export class EnsemblePredictor {
  private predictors: Array<SimplePredictor | MovingAveragePredictor>;

  constructor() {
    this.predictors = [
      new SimplePredictor(10),
      new SimplePredictor(20),
      new MovingAveragePredictor(5, 20),
      new MovingAveragePredictor(10, 30),
    ];
  }

  /**
   * 集成预测
   * @param data 历史数据
   * @returns 预测结果
   */
  predict(data: TimeSeries): PredictionResult | null {
    const predictions = this.predictors
      .map((p) => p.predict(data))
      .filter((p): p is PredictionResult => p !== null);

    if (predictions.length === 0) {
      return null;
    }

    // 加权平均
    const weightedPrice =
      predictions.reduce((sum, p) => sum + p.predictedPrice * p.confidence, 0) /
      predictions.reduce((sum, p) => sum + p.confidence, 0);

    const avgConfidence =
      predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length;

    const upVotes = predictions.filter((p) => p.direction === 'UP').length;
    const downVotes = predictions.filter((p) => p.direction === 'DOWN').length;

    let direction: 'UP' | 'DOWN' | 'NEUTRAL' = 'NEUTRAL';
    if (upVotes > downVotes) direction = 'UP';
    else if (downVotes > upVotes) direction = 'DOWN';

    return {
      timestamp: Date.now(),
      predictedPrice: weightedPrice,
      confidence: avgConfidence,
      direction,
    };
  }
}
