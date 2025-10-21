/**
 * 移动平均线指标
 * Moving Average Indicators
 */

import type { TimeSeries, IndicatorResult } from '../types';

/**
 * 简单移动平均线 (SMA - Simple Moving Average)
 * @param data 时间序列数据
 * @param period 周期
 * @returns 指标结果数组
 */
export function calculateSMA(data: TimeSeries, period: number): IndicatorResult[] {
  const results: IndicatorResult[] = [];

  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close;
    }
    const average = sum / period;
    results.push({
      timestamp: data[i].timestamp,
      value: average,
    });
  }

  return results;
}

/**
 * 指数移动平均线 (EMA - Exponential Moving Average)
 * @param data 时间序列数据
 * @param period 周期
 * @returns 指标结果数组
 */
export function calculateEMA(data: TimeSeries, period: number): IndicatorResult[] {
  const results: IndicatorResult[] = [];
  const multiplier = 2 / (period + 1);

  // 计算初始SMA作为第一个EMA值
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += data[i].close;
  }
  let ema = sum / period;
  results.push({
    timestamp: data[period - 1].timestamp,
    value: ema,
  });

  // 计算后续的EMA值
  for (let i = period; i < data.length; i++) {
    ema = (data[i].close - ema) * multiplier + ema;
    results.push({
      timestamp: data[i].timestamp,
      value: ema,
    });
  }

  return results;
}

/**
 * 加权移动平均线 (WMA - Weighted Moving Average)
 * @param data 时间序列数据
 * @param period 周期
 * @returns 指标结果数组
 */
export function calculateWMA(data: TimeSeries, period: number): IndicatorResult[] {
  const results: IndicatorResult[] = [];
  const divisor = (period * (period + 1)) / 2;

  for (let i = period - 1; i < data.length; i++) {
    let weightedSum = 0;
    for (let j = 0; j < period; j++) {
      weightedSum += data[i - j].close * (period - j);
    }
    const wma = weightedSum / divisor;
    results.push({
      timestamp: data[i].timestamp,
      value: wma,
    });
  }

  return results;
}
