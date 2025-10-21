/**
 * 相对强弱指标 (RSI - Relative Strength Index)
 */

import type { TimeSeries, IndicatorResult } from '../types';

/**
 * 计算RSI指标
 * @param data 时间序列数据
 * @param period 周期 (通常为14)
 * @returns 指标结果数组
 */
export function calculateRSI(data: TimeSeries, period: number = 14): IndicatorResult[] {
  const results: IndicatorResult[] = [];

  if (data.length < period + 1) {
    return results;
  }

  // 计算价格变化
  const changes: number[] = [];
  for (let i = 1; i < data.length; i++) {
    changes.push(data[i].close - data[i - 1].close);
  }

  // 计算初始平均涨跌幅
  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 0; i < period; i++) {
    if (changes[i] > 0) {
      avgGain += changes[i];
    } else {
      avgLoss += Math.abs(changes[i]);
    }
  }

  avgGain /= period;
  avgLoss /= period;

  // 计算第一个RSI值
  let rs = avgGain / (avgLoss || 1);
  let rsi = 100 - 100 / (1 + rs);
  results.push({
    timestamp: data[period].timestamp,
    value: rsi,
  });

  // 计算后续RSI值 (使用平滑方法)
  for (let i = period; i < changes.length; i++) {
    const change = changes[i];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    rs = avgGain / (avgLoss || 1);
    rsi = 100 - 100 / (1 + rs);

    results.push({
      timestamp: data[i + 1].timestamp,
      value: rsi,
    });
  }

  return results;
}

/**
 * 判断RSI是否处于超买区域
 * @param rsi RSI值
 * @param threshold 超买阈值 (默认70)
 */
export function isOverbought(rsi: number, threshold: number = 70): boolean {
  return rsi > threshold;
}

/**
 * 判断RSI是否处于超卖区域
 * @param rsi RSI值
 * @param threshold 超卖阈值 (默认30)
 */
export function isOversold(rsi: number, threshold: number = 30): boolean {
  return rsi < threshold;
}
