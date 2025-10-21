/**
 * 回测引擎
 * Backtesting Engine
 */

import type { TimeSeries, TradingSignal, Trade, BacktestResult, SignalType } from '../types';
import { BaseStrategy } from '../strategies/base-strategy';

/**
 * 回测引擎配置
 */
export interface BacktestConfig {
  initialCapital: number;
  commission?: number; // 手续费率
  slippage?: number; // 滑点
  riskPerTrade?: number; // 每笔交易的风险比例
}

/**
 * 回测引擎类
 */
export class BacktestEngine {
  private config: BacktestConfig;
  private capital: number;
  private trades: Trade[] = [];
  private position: Trade | null = null;

  constructor(config: BacktestConfig) {
    this.config = {
      commission: 0.001,
      slippage: 0.0005,
      riskPerTrade: 0.02,
      ...config,
    };
    this.capital = config.initialCapital;
  }

  /**
   * 运行回测
   * @param strategy 交易策略
   * @param data 市场数据
   * @returns 回测结果
   */
  run(strategy: BaseStrategy, data: TimeSeries): BacktestResult {
    // 重置状态
    this.capital = this.config.initialCapital;
    this.trades = [];
    this.position = null;

    // 获取交易信号
    const signals = strategy.analyze(data);

    // 执行信号
    for (const signal of signals) {
      this.executeSignal(signal, data);
    }

    // 关闭未平仓的持仓
    if (this.position) {
      const lastPrice = data[data.length - 1].close;
      this.closePosition(lastPrice, data[data.length - 1].timestamp);
    }

    // 计算回测结果
    return this.calculateResults();
  }

  /**
   * 执行交易信号
   */
  private executeSignal(signal: TradingSignal, data: TimeSeries): void {
    const price = this.applySlippage(signal.price);

    if (signal.type === ('BUY' as SignalType)) {
      if (!this.position) {
        this.openPosition(price, signal.timestamp, 'LONG');
      }
    } else if (signal.type === ('SELL' as SignalType)) {
      if (this.position) {
        this.closePosition(price, signal.timestamp);
      }
    }
  }

  /**
   * 开仓
   */
  private openPosition(price: number, timestamp: Date | number, type: 'LONG' | 'SHORT'): void {
    const positionSize = this.calculatePositionSize(price);
    const commission = positionSize * price * (this.config.commission || 0);

    this.position = {
      id: `trade_${Date.now()}`,
      entryTime: timestamp,
      entryPrice: price,
      quantity: positionSize,
      type,
    };

    this.capital -= positionSize * price + commission;
  }

  /**
   * 平仓
   */
  private closePosition(price: number, timestamp: Date | number): void {
    if (!this.position) return;

    const commission = this.position.quantity * price * (this.config.commission || 0);
    const proceeds = this.position.quantity * price - commission;

    this.capital += proceeds;

    const profit = proceeds - this.position.quantity * this.position.entryPrice;
    const profitPercent = (profit / (this.position.quantity * this.position.entryPrice)) * 100;

    const closedTrade: Trade = {
      ...this.position,
      exitTime: timestamp,
      exitPrice: price,
      profit,
      profitPercent,
    };

    this.trades.push(closedTrade);
    this.position = null;
  }

  /**
   * 应用滑点
   */
  private applySlippage(price: number): number {
    const slippage = this.config.slippage || 0;
    return price * (1 + (Math.random() - 0.5) * slippage);
  }

  /**
   * 计算持仓大小
   */
  private calculatePositionSize(price: number): number {
    const riskCapital = this.capital * (this.config.riskPerTrade || 0.02);
    return Math.floor(riskCapital / price);
  }

  /**
   * 计算回测结果
   */
  private calculateResults(): BacktestResult {
    const winningTrades = this.trades.filter((t) => (t.profit || 0) > 0);
    const losingTrades = this.trades.filter((t) => (t.profit || 0) <= 0);

    const totalProfit = winningTrades.reduce((sum, t) => sum + (t.profit || 0), 0);
    const totalLoss = Math.abs(losingTrades.reduce((sum, t) => sum + (t.profit || 0), 0));
    const netProfit = this.capital - this.config.initialCapital;

    const winRate = this.trades.length > 0 ? (winningTrades.length / this.trades.length) * 100 : 0;

    const maxDrawdown = this.calculateMaxDrawdown();
    const sharpeRatio = this.calculateSharpeRatio();

    return {
      totalTrades: this.trades.length,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
      winRate,
      totalProfit,
      totalLoss,
      netProfit,
      maxDrawdown,
      sharpeRatio,
      trades: this.trades,
    };
  }

  /**
   * 计算最大回撤
   */
  private calculateMaxDrawdown(): number {
    let peak = this.config.initialCapital;
    let maxDrawdown = 0;
    let capital = this.config.initialCapital;

    for (const trade of this.trades) {
      capital += trade.profit || 0;
      if (capital > peak) {
        peak = capital;
      }
      const drawdown = ((peak - capital) / peak) * 100;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    }

    return maxDrawdown;
  }

  /**
   * 计算夏普比率 (简化版本)
   */
  private calculateSharpeRatio(): number {
    if (this.trades.length === 0) return 0;

    const returns = this.trades.map((t) => t.profitPercent || 0);
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;

    const variance =
      returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    const stdDev = Math.sqrt(variance);

    return stdDev === 0 ? 0 : avgReturn / stdDev;
  }
}
