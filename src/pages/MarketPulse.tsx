import React, { useMemo, useState } from 'react';
import { AlertCircle, Search } from 'lucide-react';
import {
  Area,
  AreaChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEMO_INDICES, DEMO_WATCHLIST, WatchlistStock } from '../data/marketData';
import { formatINR } from '../utils/format';

type RangeKey = '1D' | '1W' | '1M' | '6M';

export const MarketPulse: React.FC = () => {
  const [selectedIndexId, setSelectedIndexId] = useState(DEMO_INDICES[0].id);
  const [range, setRange] = useState<RangeKey>('1D');
  const [search, setSearch] = useState('');
  const [selectedStock, setSelectedStock] = useState<WatchlistStock>(DEMO_WATCHLIST[0]);

  const activeIndex = useMemo(
    () => DEMO_INDICES.find((i) => i.id === selectedIndexId) ?? DEMO_INDICES[0],
    [selectedIndexId]
  );

  const filteredWatchlist = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return DEMO_WATCHLIST;
    return DEMO_WATCHLIST.filter((s) =>
      `${s.ticker} ${s.name} ${s.sector}`.toLowerCase().includes(q)
    );
  }, [search]);

  const isPositive = activeIndex.change >= 0;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-amber-500/12 border border-amber-400/30 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-amber-200">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
        <p className="font-medium">
          DEMO DATA - live market data is not connected. All index points and stock prices shown below are illustrative sample figures for learning only.
        </p>
      </div>

      {/* Indices Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {DEMO_INDICES.map((idx) => {
          const active = idx.id === activeIndex.id;
          const up = idx.change >= 0;
          return (
            <button
              key={idx.id}
              type="button"
              onClick={() => setSelectedIndexId(idx.id)}
              className={`text-left glass-card p-5 transition-colors space-y-2 ${
                active ? 'border-[#38BDF8]/50 bg-[#38BDF8]/[0.08]' : 'hover:bg-white/[0.08]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#F8FAFC]">{idx.symbol}</span>
                <span className="text-[#94A3B8]">{idx.status}</span>
              </div>
              <p className="text-2xl font-bold text-[#F8FAFC] tabular-nums">
                {idx.value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
              <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                <span className={up ? 'text-[#34D399] font-medium' : 'text-rose-400 font-medium'}>
                  {up ? '+' : ''}
                  {idx.change.toFixed(2)} ({up ? '+' : ''}
                  {idx.changePercent.toFixed(2)}%)
                </span>
                <span className="text-[#94A3B8]">
                  Prev: {idx.previousClose.toLocaleString('en-IN')}
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Main Index Chart */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#F8FAFC]">
              {activeIndex.symbol} · {activeIndex.name}
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Previous close {activeIndex.previousClose.toLocaleString('en-IN')} · {activeIndex.status}
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/[0.08] self-start sm:self-auto">
            {(['1D', '1W', '1M', '6M'] as RangeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setRange(key)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors ${
                  range === key
                    ? 'bg-[#38BDF8]/20 text-[#38BDF8]'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[260px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={activeIndex.series[range]}
              margin={{ top: 10, right: 12, left: -8, bottom: 0 }}
            >
              <defs>
                <linearGradient id="idxGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={isPositive ? '#34D399' : '#FB7185'}
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor={isPositive ? '#34D399' : '#FB7185'}
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="label"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={['dataMin - 150', 'dataMax + 150']}
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B1F38',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '12px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
                formatter={(val: unknown) => [
                  Number(val).toLocaleString('en-IN', { maximumFractionDigits: 2 }),
                  'Demo Value',
                ]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={isPositive ? '#34D399' : '#FB7185'}
                strokeWidth={2.5}
                fill="url(#idxGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Watchlist & Selected Stock Detail */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="glass-card p-5 lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[#F8FAFC]">
              Sample Watchlist
            </h2>
            <div className="relative sm:w-56">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter stocks..."
                className="w-full min-h-[40px] pl-9 pr-3 glass-input text-xs"
              />
            </div>
          </div>

          <div className="divide-y divide-white/[0.07]">
            {filteredWatchlist.map((stock) => {
              const up = stock.changePercent >= 0;
              const active = selectedStock.id === stock.id;
              return (
                <button
                  key={stock.id}
                  type="button"
                  onClick={() => setSelectedStock(stock)}
                  className={`w-full py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 text-left transition-colors ${
                    active ? 'bg-[#38BDF8]/10' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F8FAFC]">
                      {stock.name}
                    </p>
                    <p className="text-xs text-[#94A3B8]">
                      {stock.ticker} · {stock.sector}
                    </p>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <p className="text-sm font-semibold text-[#F8FAFC]">
                      {formatINR(stock.price, 2)}
                    </p>
                    <p
                      className={`text-xs font-medium ${
                        up ? 'text-[#34D399]' : 'text-rose-400'
                      }`}
                    >
                      {up ? '+' : ''}
                      {stock.changePercent.toFixed(2)}%
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass-card p-5 lg:col-span-4 space-y-4">
          <div>
            <p className="text-xs text-[#94A3B8]">
              {selectedStock.ticker} · {selectedStock.sector}
            </p>
            <h3 className="text-lg font-semibold text-[#F8FAFC] mt-0.5">
              {selectedStock.name}
            </h3>
            <p className="text-2xl font-bold text-[#F8FAFC] tabular-nums mt-2">
              {formatINR(selectedStock.price, 2)}
            </p>
            <p
              className={`text-xs font-medium tabular-nums ${
                selectedStock.changePercent >= 0 ? 'text-[#34D399]' : 'text-rose-400'
              }`}
            >
              {selectedStock.changePercent >= 0 ? '+' : ''}
              {selectedStock.changePercent.toFixed(2)}% vs prev close{' '}
              {formatINR(selectedStock.previousClose, 2)}
            </p>
          </div>

          <div className="h-[110px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={selectedStock.sparkline.map((v, i) => ({ x: i + 1, v }))}
              >
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke={selectedStock.changePercent >= 0 ? '#34D399' : '#FB7185'}
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-white/[0.04] p-3">
              <p className="text-[#94A3B8]">Demo Day High</p>
              <p className="font-semibold text-[#F8FAFC] tabular-nums mt-0.5">
                {formatINR(selectedStock.dayHigh, 2)}
              </p>
            </div>
            <div className="rounded-xl bg-white/[0.04] p-3">
              <p className="text-[#94A3B8]">Demo Day Low</p>
              <p className="font-semibold text-[#F8FAFC] tabular-nums mt-0.5">
                {formatINR(selectedStock.dayLow, 2)}
              </p>
            </div>
          </div>

          <p className="text-xs text-[#94A3B8] leading-relaxed">
            {selectedStock.note}
          </p>
        </div>
      </section>
    </div>
  );
};

export default MarketPulse;
