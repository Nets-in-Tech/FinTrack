import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useTransactions } from '../../hooks/useTransactions';
import { useFinancialAnalytics } from '../../hooks/useFinancialAnalytics';
import { formatETB, EXPENSE_CATEGORIES } from '../../lib/utils';
import { PieChart as PieIcon } from 'lucide-react';

interface TooltipPayloadItem {
  name: string;
  value: number;
  payload: {
    name: string;
    value: number;
    percent: number;
    color: string;
  };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div className="rounded-xl bg-slate-900/95 border border-slate-700/80 p-3 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
          <span className="text-xs font-bold text-slate-100">{item.name}</span>
        </div>
        <div className="mt-1 text-sm font-bold font-mono text-emerald-400">
          {formatETB(item.value)}
        </div>
        <div className="text-[11px] text-slate-400">
          {item.percent}% of total spend
        </div>
      </div>
    );
  }
  return null;
}

export function CategoryDonutChart() {
  const { transactions } = useTransactions();
  const { currentMonthExpenses: totalExpense } = useFinancialAnalytics();

  const chartData = useMemo(() => {
    const expenseTxs = transactions.filter((t) => t.type === 'expense' || t.type === 'transfer');
    const categoryTotals: Record<string, number> = {};

    expenseTxs.forEach((tx) => {
      const cat = tx.category || 'Other';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + tx.amount;
    });

    const total = Object.values(categoryTotals).reduce((a, b) => a + b, 0);

    const sorted = Object.entries(categoryTotals)
      .map(([name, value]) => {
        const foundMeta = EXPENSE_CATEGORIES.find((c) => c.name.toLowerCase() === name.toLowerCase());
        const color = foundMeta ? foundMeta.color : '#94a3b8';
        const percent = total > 0 ? Math.round((value / total) * 100) : 0;
        return { name, value, percent, color };
      })
      .sort((a, b) => b.value - a.value);

    return sorted;
  }, [transactions]);

  return (
    <div className="glass-panel rounded-3xl p-6 border border-slate-800/80 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <PieIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">Category Breakdown</h3>
            <p className="text-[11px] text-slate-400">Where this month's money went</p>
          </div>
        </div>
        <span className="text-xs font-semibold font-mono text-slate-300">
          {formatETB(totalExpense)}
        </span>
      </div>

      {chartData.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center text-center p-6 space-y-2">
          <PieIcon className="w-10 h-10 text-slate-600" />
          <p className="text-xs text-slate-400">No expense entries logged for this period yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Donut Chart Container */}
          <div className="h-56 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<CustomTooltip />} />
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={88}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry) => (
                    <Cell key={`cell-${entry.name}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Centered Donut Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Total Spent
              </span>
              <span className="text-sm font-extrabold font-mono text-slate-100">
                {formatETB(totalExpense, false)}
              </span>
            </div>
          </div>

          {/* Category Chips with Percentages */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80">
            {chartData.slice(0, 6).map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-900/60 border border-slate-800/60 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-slate-300 font-medium truncate">{item.name}</span>
                </div>
                <span className="font-bold text-slate-200 shrink-0 ml-2">{item.percent}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
