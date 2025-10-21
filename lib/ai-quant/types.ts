/**
 * AI量化交易库 - 类型定义
 * AI Quantitative Trading Library - Type Definitions
 */

/**
 * 市场数据点
 */
export interface MarketDataPoint {
  timestamp: Date | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/**
 * 时间序列数据
 */
export type TimeSeries = MarketDataPoint[];

/**
 * 技术指标结果
 */
export interface IndicatorResult {
  timestamp: Date | number;
  value: number;
}

/**
 * MACD指标结果
 */
export interface MACDResult {
  timestamp: Date | number;
  macd: number;
  signal: number;
  histogram: number;
}

/**
 * 交易信号类型
 */
export enum SignalType {
  BUY = 'BUY',
  SELL = 'SELL',
  HOLD = 'HOLD',
}

/**
 * 交易信号
 */
export interface TradingSignal {
  timestamp: Date | number;
  type: SignalType;
  price: number;
  confidence?: number;
  reason?: string;
}

/**
 * 交易记录
 */
export interface Trade {
  id: string;
  entryTime: Date | number;
  exitTime?: Date | number;
  entryPrice: number;
  exitPrice?: number;
  quantity: number;
  type: 'LONG' | 'SHORT';
  profit?: number;
  profitPercent?: number;
}

/**
 * 回测结果
 */
export interface BacktestResult {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalProfit: number;
  totalLoss: number;
  netProfit: number;
  maxDrawdown: number;
  sharpeRatio: number;
  trades: Trade[];
}

/**
 * 策略配置
 */
export interface StrategyConfig {
  name: string;
  initialCapital: number;
  riskPerTrade?: number;
  stopLoss?: number;
  takeProfit?: number;
  [key: string]: any;
}

/**
 * AI预测结果
 */
export interface PredictionResult {
  timestamp: Date | number;
  predictedPrice: number;
  confidence: number;
  direction: 'UP' | 'DOWN' | 'NEUTRAL';
}

/**
 * 数据源配置
 */
export interface DataSourceConfig {
  symbol: string;
  interval: '1m' | '5m' | '15m' | '1h' | '4h' | '1d';
  startDate?: Date;
  endDate?: Date;
}
