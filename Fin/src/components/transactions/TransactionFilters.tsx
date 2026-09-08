import { Search, X, Filter, RotateCcw } from 'lucide-react';
import { 
  EXPENSE_CATEGORIES, 
  INCOME_CATEGORIES, 
  PAYMENT_METHODS, 
  cn 
} from '../../lib/utils';
import type { PaymentMethod } from '../../types';

interface TransactionFiltersProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string;
  setSelectedCategory: (c: string) => void;
  selectedType: string;
  setSelectedType: (t: string) => void;
  selectedPayment: string;
  setSelectedPayment: (p: string) => void;
  selectedDateRange: string;
  setSelectedDateRange: (d: string) => void;
  onResetFilters: () => void;
}

export function TransactionFilters({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedType,
  setSelectedType,
  selectedPayment,
  setSelectedPayment,
  selectedDateRange,
  setSelectedDateRange,
  onResetFilters,
}: TransactionFiltersProps) {
  const allCategories = [
    ...new Set([
      ...EXPENSE_CATEGORIES.map((c) => c.name),
      ...INCOME_CATEGORIES.map((c) => c.name),
    ]),
  ];

  const hasActiveFilters = 
    searchQuery.trim() !== '' || 
    selectedCategory !== 'ALL' || 
    selectedType !== 'ALL' || 
    selectedPayment !== 'ALL' || 
    selectedDateRange !== 'ALL';

  return (
    <div className="glass-panel rounded-3xl p-5 border border-slate-800/80 space-y-4">
      {/* Search Input Row */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by description, merchant, teff, rent, salary, notes..."
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-2xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Type Selector Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/80 border border-slate-800 w-full sm:w-auto shrink-0 justify-between sm:justify-start">
          {[
            { id: 'ALL', label: 'All Types' },
            { id: 'expense', label: 'Expenses' },
            { id: 'income', label: 'Income' },
            { id: 'transfer', label: 'Transfers' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedType(tab.id)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                selectedType === tab.id
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dropdown Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-slate-800/60">
        {/* Category Dropdown */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
            Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">All Categories</option>
            {allCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Payment Method Dropdown */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
            Payment Method
          </label>
          <select
            value={selectedPayment}
            onChange={(e) => setSelectedPayment(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">All Payment Methods</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm.id} value={pm.id}>
                {pm.label}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range Dropdown */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
            Date Range
          </label>
          <select
            value={selectedDateRange}
            onChange={(e) => setSelectedDateRange(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">All Time</option>
            <option value="THIS_MONTH">This Month</option>
            <option value="LAST_30_DAYS">Last 30 Days</option>
            <option value="LAST_MONTH">Last Month</option>
          </select>
        </div>
      </div>

      {/* Reset Filter Action */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between pt-2 text-xs border-t border-slate-800/60">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Filter className="w-3.5 h-3.5 text-emerald-400" />
            <span>Filtering active</span>
          </div>
          <button
            onClick={onResetFilters}
            className="flex items-center gap-1 text-xs font-semibold text-rose-400 hover:text-rose-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear all filters</span>
          </button>
        </div>
      )}
    </div>
  );
}
