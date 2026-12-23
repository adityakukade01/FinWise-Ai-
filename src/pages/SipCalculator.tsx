import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { buildSIPTimeline, calculateSIP, formatINR } from '../utils/format';

const COMPARISON_RATES = [6, 8, 10, 12, 15];

export const SipCalculator: React.FC = () => {
  const [monthly, setMonthly] = useState(500);
  const [years, setYears] = useState(10);
  const [yearlyReturn, setYearlyReturn] = useState(10);

  const summary = useMemo(
    () => calculateSIP(monthly, years, yearlyReturn),
    [monthly, years, yearlyReturn]
  );

  const timeline = useMemo(
    () => buildSIPTimeline(monthly, years, yearlyReturn),
    [monthly, years, yearlyReturn]
  );

  const rateComparison = useMemo(
    () =>
      COMPARISON_RATES.map((rate) => {
        const res = calculateSIP(monthly, years, rate);
        return {
          rateLabel: `${rate}%`,
          rate,
          invested: res.invested,
          returns: res.returns,
          finalValue: res.finalValue,
        };
      }),
    [monthly, years]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC]">
          SIP Calculator
        </h1>
        <p className="text-xs sm:text-sm text-[#94A3B8]">
          Illustrative compounding projection using exact monthly SIP math · Returns are not guaranteed
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Controls */}
        <div className="glass-card p-5 lg:col-span-5 space-y-6">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sip-monthly" className="text-sm font-medium text-[#CBD5E1]">
                Monthly SIP Amount
              </label>
              <span className="text-sm font-bold text-[#38BDF8] tabular-nums">
                {formatINR(monthly)}
              </span>
            </div>
            <input
              id="sip-monthly"
              type="range"
              min={100}
              max={25000}
              step={100}
              value={Math.min(25000, monthly)}
              onChange={(e) => setMonthly(Number(e.target.value))}
              className="w-full"
            />
            <input
              type="number"
              min={0}
              step={100}
              value={monthly}
              onChange={(e) => setMonthly(Math.max(0, Math.round(Number(e.target.value) || 0)))}
              className="w-full min-h-[42px] px-3 glass-input text-sm tabular-nums"
              aria-label="Monthly SIP amount in rupees"
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sip-years" className="text-sm font-medium text-[#CBD5E1]">
                Time Period
              </label>
              <span className="text-sm font-bold text-[#2DD4BF] tabular-nums">
                {years} {years === 1 ? 'year' : 'years'}
              </span>
            </div>
            <input
              id="sip-years"
              type="range"
              min={1}
              max={30}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sip-rate" className="text-sm font-medium text-[#CBD5E1]">
                Assumed Yearly Return
              </label>
              <span className="text-sm font-bold text-[#34D399] tabular-nums">
                {yearlyReturn}% p.a.
              </span>
            </div>
            <input
              id="sip-rate"
              type="range"
              min={0}
              max={20}
              step={0.5}
              value={yearlyReturn}
              onChange={(e) => setYearlyReturn(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="pt-2 space-y-2.5 border-t border-white/[0.08]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#94A3B8]">Total Invested</span>
              <span className="font-semibold text-[#F8FAFC] tabular-nums">
                {formatINR(summary.invested)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#94A3B8]">Estimated Returns</span>
              <span className="font-semibold text-[#34D399] tabular-nums">
                {formatINR(summary.returns)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
              <span className="text-sm font-medium text-[#CBD5E1]">Illustrative Final Value</span>
              <span className="text-xl font-bold text-[#38BDF8] tabular-nums">
                {formatINR(summary.finalValue)}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-[#94A3B8] leading-relaxed">
            Formula: M = P × ((1+r)^n − 1) / r × (1+r), where r = yearly rate / 12 and n = years × 12. If r = 0, M = P × n.
          </p>
        </div>

        {/* Growth Chart */}
        <div className="glass-card p-5 lg:col-span-7 flex flex-col">
          <h2 className="text-base font-semibold text-[#F8FAFC] mb-1">
            Year-by-Year Growth Projection
          </h2>
          <p className="text-xs text-[#94A3B8] mb-4">
            Educational simulation for {formatINR(monthly)}/month at {yearlyReturn}% p.a.
          </p>

          <div className="h-[300px] w-full min-w-0 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="sipVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34D399" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#34D399" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="sipInv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) =>
                    v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${Math.round(v / 1000)}k`
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1F38',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                  formatter={(val: unknown, name: unknown) => [
                    formatINR(Number(val)),
                    name === 'value' ? 'Final Value' : 'Invested',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#34D399"
                  strokeWidth={2.5}
                  fill="url(#sipVal)"
                />
                <Area
                  type="monotone"
                  dataKey="invested"
                  stroke="#38BDF8"
                  strokeWidth={2}
                  fill="url(#sipInv)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Multi-Rate Comparison */}
      <div className="glass-card p-5 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-[#F8FAFC]">
            Compare Different Assumed Return Rates
          </h2>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            See how small rate differences affect {formatINR(monthly)}/month over {years}{' '}
            {years === 1 ? 'year' : 'years'} (illustrative only)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="h-[220px] lg:col-span-6 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rateComparison} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
                <XAxis
                  dataKey="rateLabel"
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) =>
                    v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${Math.round(v / 1000)}k`
                  }
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{
                    backgroundColor: '#0B1F38',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                  formatter={(val: unknown) => [formatINR(Number(val)), 'Final Value']}
                />
                <Bar dataKey="finalValue" radius={[8, 8, 2, 2]}>
                  {rateComparison.map((entry) => (
                    <Cell
                      key={entry.rate}
                      fill={entry.rate === yearlyReturn ? '#38BDF8' : '#2DD4BF'}
                      fillOpacity={entry.rate === yearlyReturn ? 1 : 0.65}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="lg:col-span-6 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/[0.1] text-[#94A3B8]">
                  <th className="py-2.5 pr-3 font-medium">Rate</th>
                  <th className="py-2.5 px-3 font-medium text-right">Invested</th>
                  <th className="py-2.5 px-3 font-medium text-right">Est. Returns</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Final Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {rateComparison.map((row) => (
                  <tr
                    key={row.rate}
                    className={
                      row.rate === yearlyReturn ? 'bg-[#38BDF8]/10 text-[#F8FAFC]' : 'text-[#CBD5E1]'
                    }
                  >
                    <td className="py-2.5 pr-3 font-semibold tabular-nums">{row.rateLabel}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{formatINR(row.invested)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#34D399]">
                      {formatINR(row.returns)}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-semibold tabular-nums text-[#F8FAFC]">
                      {formatINR(row.finalValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SipCalculator;
