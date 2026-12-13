import { useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export default function EventFilters({ onSearch, onReset }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  function updateField(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(filters);
  }

  function handleReset() {
    setFilters(INITIAL_FILTERS);
    onReset();
  }

  return (
    <div role="search" aria-label="Filter upcoming events">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="filter-name" className="block text-xs font-semibold text-slate-600 mb-1">
              Event name
            </label>
            <input
              id="filter-name"
              name="name"
              type="search"
              enterKeyHint="search"
              value={filters.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="e.g. Symphony, Summit"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div>
            <label htmlFor="filter-venue" className="block text-xs font-semibold text-slate-600 mb-1">
              Venue
            </label>
            <input
              id="filter-venue"
              name="venue"
              type="text"
              value={filters.venue}
              onChange={(e) => updateField('venue', e.target.value)}
              placeholder="e.g. Arena, Hall"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div>
            <label htmlFor="filter-category" className="block text-xs font-semibold text-slate-600 mb-1">
              Category
            </label>
            <select
              id="filter-category"
              name="category"
              value={filters.category}
              onChange={(e) => updateField('category', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">All categories</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="filter-min-price" className="block text-xs font-semibold text-slate-600 mb-1">
                Min price ($)
              </label>
              <input
                id="filter-min-price"
                name="minPrice"
                type="number"
                min="0"
                step="1"
                value={filters.minPrice}
                onChange={(e) => updateField('minPrice', e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="filter-max-price" className="block text-xs font-semibold text-slate-600 mb-1">
                Max price ($)
              </label>
              <input
                id="filter-max-price"
                name="maxPrice"
                type="number"
                min="0"
                step="1"
                value={filters.maxPrice}
                onChange={(e) => updateField('maxPrice', e.target.value)}
                placeholder="500"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-start-date" className="block text-xs font-semibold text-slate-600 mb-1">
              From date
            </label>
            <input
              id="filter-start-date"
              name="startDate"
              type="date"
              value={filters.startDate}
              onChange={(e) => updateField('startDate', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="filter-end-date" className="block text-xs font-semibold text-slate-600 mb-1">
              To date
            </label>
            <input
              id="filter-end-date"
              name="endDate"
              type="date"
              value={filters.endDate}
              onChange={(e) => updateField('endDate', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="sm:col-span-2 flex items-end justify-end gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              Apply Filters
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
