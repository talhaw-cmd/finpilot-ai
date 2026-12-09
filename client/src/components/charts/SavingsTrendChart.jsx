import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatCurrency } from '../../utils/formatters';

function SavingsTooltip({ active, payload, label, currency }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg bg-slate-900 text-white px-3 py-2 shadow-lg border border-slate-800 text-xs">
      <p className="font-semibold">{label}</p>
      <p className="font-mono-nums text-emerald-400 mt-0.5">
        Net Retained: {formatCurrency(payload[0].value, currency)}
      </p>
    </div>
  );
}

export default function SavingsTrendChart({ data, currency = 'PKR', height = 260 }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-[220px] flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        No savings trend data available.
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="savingsTrendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0D9488" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.2} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => formatCurrency(v, currency, { compact: true })}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
            width={68}
          />
          <Tooltip content={<SavingsTooltip currency={currency} />} />
          <Area
            type="monotone"
            dataKey="savings"
            name="Savings"
            stroke="#0D9488"
            strokeWidth={2.4}
            fill="url(#savingsTrendGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
