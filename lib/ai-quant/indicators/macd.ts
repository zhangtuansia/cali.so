/**
 * MACD指标 (Moving Average Convergence Divergence)
 */

import type { TimeSeries, MACDResult } from '../types';
import { calculateEMA } from './moving-average';

/**
 * 计算MACD指标
 * @param data 时间序列数据
 * @param fastPeriod 快线周期 (默认12)
 * @param slowPeriod 慢线周期 (默认26)
 * @param signalPeriod 信号线周期 (默认9)
 * @returns MACD结果数组
 */
export function calculateMACD(
  data: TimeSeries,
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): MACDResult[] {
  const results: MACDResult[] = [];

  // 计算快速和慢速EMA
  const fastEMA = calculateEMA(data, fastPeriod);
  const slowEMA = calculateEMA(data, slowPeriod);

  // 计算MACD线 (快线 - 慢线)
  const macdLine: number[] = [];
  const startIndex = slowPeriod - 1;

  for (let i = 0; i < slowEMA.length; i++) {
    const fastIndex = i + (slowPeriod - fastPeriod);
    if (fastIndex >= 0 && fastIndex < fastEMA.length) {
      macdLine.push(fastEMA[fastIndex].value - slowEMA[i].value);
    }
  }

  // 计算信号线 (MACD的EMA)
  if (macdLine.length < signalPeriod) {
    return results;
  }

  // 为信号线准备数据
  const macdData = macdLine.map((value, index) => ({
    timestamp: data[startIndex + index].timestamp,
    open: value,
    high: value,
    low: value,
    close: value,
    volume: 0,
  }));

  const signalEMA = calculateEMA(macdData, signalPeriod);

  // 组合结果
  for (let i = 0; i < signalEMA.length; i++) {
    const macdIndex = i + signalPeriod - 1;
    const dataIndex = startIndex + macdIndex;

    const macd = macdLine[macdIndex];
    const signal = signalEMA[i].value;
    const histogram = macd - signal;

    results.push({
      timestamp: data[dataIndex].timestamp,
      macd,
      signal,
      histogram,
    });
  }

  return results;
}

/**
 * 检测MACD金叉 (MACD线上穿信号线)
 * @param current 当前MACD值
 * @param previous 前一个MACD值
 */
export function isBullishCrossover(current: MACDResult, previous: MACDResult): boolean {
  return previous.macd <= previous.signal && current.macd > current.signal;
}

/**
 * 检测MACD死叉 (MACD线下穿信号线)
 * @param current 当前MACD值
 * @param previous 前一个MACD值
 */
export function isBearishCrossover(current: MACDResult, previous: MACDResult): boolean {
  return previous.macd >= previous.signal && current.macd < current.signal;
}
