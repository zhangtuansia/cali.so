/**
 * 数据获取器
 * Data Fetcher for Market Data
 */

import type { TimeSeries, DataSourceConfig } from '../types';

/**
 * 生成模拟市场数据 (用于测试和演示)
 * @param config 数据源配置
 * @param dataPoints 数据点数量
 * @returns 时间序列数据
 */
export function generateMockData(
  config: Partial<DataSourceConfig>,
  dataPoints: number = 100
): TimeSeries {
  const data: TimeSeries = [];
  let basePrice = 100;
  const startTime = config.startDate ? config.startDate.getTime() : Date.now() - dataPoints * 60000;

  for (let i = 0; i < dataPoints; i++) {
    // 生成随机价格变动
    const change = (Math.random() - 0.5) * 5;
    basePrice += change;

    const high = basePrice + Math.random() * 2;
    const low = basePrice - Math.random() * 2;
    const open = i === 0 ? basePrice : data[i - 1].close;
    const close = basePrice;
    const volume = Math.floor(Math.random() * 1000000) + 500000;

    data.push({
      timestamp: startTime + i * 60000,
      open,
      high,
      low,
      close,
      volume,
    });
  }

  return data;
}

/**
 * 从CSV数据解析市场数据
 * @param csvData CSV格式的数据字符串
 * @returns 时间序列数据
 */
export function parseCSVData(csvData: string): TimeSeries {
  const lines = csvData.trim().split('\n');
  const data: TimeSeries = [];

  // 跳过标题行
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    if (values.length < 6) continue;

    data.push({
      timestamp: new Date(values[0]).getTime(),
      open: parseFloat(values[1]),
      high: parseFloat(values[2]),
      low: parseFloat(values[3]),
      close: parseFloat(values[4]),
      volume: parseFloat(values[5]),
    });
  }

  return data;
}

/**
 * 获取实时市场数据 (需要API密钥)
 * 这是一个示例接口，实际使用时需要连接真实的数据源
 * @param config 数据源配置
 */
export async function fetchRealTimeData(config: DataSourceConfig): Promise<TimeSeries> {
  // TODO: 实现真实的数据获取逻辑
  // 可以集成 Alpha Vantage, Binance API, Yahoo Finance 等
  console.warn('fetchRealTimeData is not implemented yet. Using mock data instead.');
  return generateMockData(config, 100);
}

/**
 * 数据验证
 * @param data 时间序列数据
 * @returns 是否有效
 */
export function validateData(data: TimeSeries): boolean {
  if (!data || data.length === 0) {
    return false;
  }

  for (const point of data) {
    if (
      typeof point.open !== 'number' ||
      typeof point.high !== 'number' ||
      typeof point.low !== 'number' ||
      typeof point.close !== 'number' ||
      typeof point.volume !== 'number'
    ) {
      return false;
    }

    if (point.high < point.low || point.high < point.open || point.high < point.close) {
      return false;
    }

    if (point.low > point.open || point.low > point.close) {
      return false;
    }
  }

  return true;
}
