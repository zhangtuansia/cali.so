/**
 * 基础交易策略类
 * Base Trading Strategy Class
 */

import type { TimeSeries, TradingSignal, StrategyConfig, SignalType } from '../types';

/**
 * 抽象策略基类
 */
export abstract class BaseStrategy {
  protected config: StrategyConfig;

  constructor(config: StrategyConfig) {
    this.config = config;
  }

  /**
   * 分析市场数据并生成交易信号
   * @param data 市场数据
   * @returns 交易信号数组
   */
  abstract analyze(data: TimeSeries): TradingSignal[];

  /**
   * 获取策略名称
   */
  getName(): string {
    return this.config.name;
  }

  /**
   * 更新策略配置
   */
  updateConfig(newConfig: Partial<StrategyConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * 获取当前配置
   */
  getConfig(): StrategyConfig {
    return { ...this.config };
  }
}

/**
 * 简单移动平均交叉策略
 */
export class MovingAverageCrossStrategy extends BaseStrategy {
  private shortPeriod: number;
  private longPeriod: number;

  constructor(config: StrategyConfig & { shortPeriod?: number; longPeriod?: number }) {
    super(config);
    this.shortPeriod = config.shortPeriod || 10;
    this.longPeriod = config.longPeriod || 20;
  }

  analyze(data: TimeSeries): TradingSignal[] {
    const signals: TradingSignal[] = [];

    // 计算移动平均线
    const shortMA = this.calculateSMA(data, this.shortPeriod);
    const longMA = this.calculateSMA(data, this.longPeriod);

    // 检测交叉点
    for (let i = 1; i < Math.min(shortMA.length, longMA.length); i++) {
      const prevShort = shortMA[i - 1];
      const prevLong = longMA[i - 1];
      const currShort = shortMA[i];
      const currLong = longMA[i];

      let signalType: SignalType | null = null;

      // 金叉 - 买入信号
      if (prevShort <= prevLong && currShort > currLong) {
        signalType = 'BUY' as SignalType;
      }
      // 死叉 - 卖出信号
      else if (prevShort >= prevLong && currShort < currLong) {
        signalType = 'SELL' as SignalType;
      }

      if (signalType) {
        signals.push({
          timestamp: data[i + this.longPeriod - 1].timestamp,
          type: signalType,
          price: data[i + this.longPeriod - 1].close,
          reason: `MA(${this.shortPeriod}) crossed MA(${this.longPeriod})`,
        });
      }
    }

    return signals;
  }

  private calculateSMA(data: TimeSeries, period: number): number[] {
    const result: number[] = [];
    for (let i = period - 1; i < data.length; i++) {
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += data[i - j].close;
      }
      result.push(sum / period);
    }
    return result;
  }
}

/**
 * RSI策略
 */
export class RSIStrategy extends BaseStrategy {
  private period: number;
  private overbought: number;
  private oversold: number;

  constructor(
    config: StrategyConfig & { period?: number; overbought?: number; oversold?: number }
  ) {
    super(config);
    this.period = config.period || 14;
    this.overbought = config.overbought || 70;
    this.oversold = config.oversold || 30;
  }

  analyze(data: TimeSeries): TradingSignal[] {
    const signals: TradingSignal[] = [];
    const rsiValues = this.calculateRSI(data, this.period);

    for (let i = 1; i < rsiValues.length; i++) {
      const prevRSI = rsiValues[i - 1];
      const currRSI = rsiValues[i];

      // 从超卖区域反弹 - 买入信号
      if (prevRSI < this.oversold && currRSI >= this.oversold) {
        signals.push({
          timestamp: data[i + this.period].timestamp,
          type: 'BUY' as SignalType,
          price: data[i + this.period].close,
          confidence: (this.oversold - prevRSI) / this.oversold,
          reason: `RSI bounced from oversold (${currRSI.toFixed(2)})`,
        });
      }
      // 从超买区域回落 - 卖出信号
      else if (prevRSI > this.overbought && currRSI <= this.overbought) {
        signals.push({
          timestamp: data[i + this.period].timestamp,
          type: 'SELL' as SignalType,
          price: data[i + this.period].close,
          confidence: (prevRSI - this.overbought) / (100 - this.overbought),
          reason: `RSI dropped from overbought (${currRSI.toFixed(2)})`,
        });
      }
    }

    return signals;
  }

  private calculateRSI(data: TimeSeries, period: number): number[] {
    const rsi: number[] = [];
    const changes: number[] = [];

    for (let i = 1; i < data.length; i++) {
      changes.push(data[i].close - data[i - 1].close);
    }

    let avgGain = 0;
    let avgLoss = 0;

    for (let i = 0; i < period; i++) {
      if (changes[i] > 0) avgGain += changes[i];
      else avgLoss += Math.abs(changes[i]);
    }

    avgGain /= period;
    avgLoss /= period;

    let rs = avgGain / (avgLoss || 1);
    rsi.push(100 - 100 / (1 + rs));

    for (let i = period; i < changes.length; i++) {
      const gain = changes[i] > 0 ? changes[i] : 0;
      const loss = changes[i] < 0 ? Math.abs(changes[i]) : 0;

      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;

      rs = avgGain / (avgLoss || 1);
      rsi.push(100 - 100 / (1 + rs));
    }

    return rsi;
  }
}
