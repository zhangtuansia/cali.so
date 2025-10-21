/**
 * AI量化交易库
 * AI Quantitative Trading Library
 *
 * 一个功能完整的量化交易库，包含：
 * - 技术指标计算 (移动平均、RSI、MACD等)
 * - 数据获取和处理
 * - 交易策略实现
 * - 回测引擎
 * - AI价格预测
 *
 * @author Cali
 * @version 1.0.0
 */

// 导出类型定义
export * from './types';

// 导出技术指标
export * from './indicators';

// 导出数据处理
export * from './data';

// 导出交易策略
export * from './strategies';

// 导出回测引擎
export * from './backtesting';

// 导出AI预测
export * from './ai';

// 导出版本信息
export const VERSION = '1.0.0';
export const LIBRARY_NAME = 'AI量化交易库 (AI Quantitative Trading Library)';
