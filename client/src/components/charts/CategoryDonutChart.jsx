import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { formatCurrency } from '../../utils/formatters';

function DonutTooltip({ active, payload, currency }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg bg-slate-900 text-white px-3 py-2 shadow-lg border border-slate-800 text-xs">
      <p className="font-semibold">{item.name}</p>
      <p className="font-mono-nums text-emerald-400 mt-0.5">
        {formatCurrency(item.value, currency)} ({item.percentage}%)
      </p>
    </div>
  );
}

export default function CategoryDonutChart({ data, currency = 'PKR' }) {
  if (!data || data.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
        No expense entries recorded for this month yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
      <div className="sm:col-span-5 h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={78}
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="sm:col-span-7 space-y-2.5">
        {data.slice(0, 6).map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate text-slate-700 dark:text-slate-200 font-medium">
                {item.name}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0 font-mono-nums">
              <span className="text-slate-900 dark:text-slate-100 font-medium">
                {formatCurrency(item.value, currency)}
              </span>
              <span className="text-slate-400 w-9 text-right">{item.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
