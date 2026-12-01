import React, { useState, useEffect } from 'react';
import {
  TrendingUp, Receipt, FileText, Users, Package, Warehouse, AlertTriangle, RotateCcw,
  CreditCard, DollarSign, Calendar, RefreshCw, ShoppingBag, ArrowUpRight, ArrowDownRight, Layers, BarChart2, LineChart
} from 'lucide-react';
import { apiFetch } from '../services/apiClient';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('THIS_MONTH');
  const [chartType, setChartType] = useState('BAR'); // 'BAR' or 'LINE'

  const loadDashboard = () => {
    setLoading(true);
    apiFetch(`dashboard/summary.php?filter=${dateFilter}`).then(res => {
      setLoading(false);
      if (res.success) {
        setData(res.data);
      }
    }).catch(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, [dateFilter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#C85A32]"></div>
      </div>
    );
  }

  const cards = data?.cards || {};
  const charts = data?.charts || {};
  const salesByDay = charts.sales_by_day || [];

  // Chart Dimensions calculation
  const maxSales = Math.max(...salesByDay.map(d => d.amount), 5000);
  const chartHeight = 180; // px

  // Calculate SVG Points for Smooth Line/Area Chart
  const svgWidth = 600;
  const points = salesByDay.map((d, i) => {
    const x = (i / (salesByDay.length - 1 || 1)) * (svgWidth - 60) + 30;
    const y = chartHeight - (d.amount / maxSales) * (chartHeight - 30) + 15;
    return `${x},${y}`;
  });

  const polylinePoints = points.join(' ');
  const areaPoints = `30,${chartHeight + 20} ` + polylinePoints + ` ${svgWidth - 30},${chartHeight + 20}`;

  return (
    <div className="space-y-6">
      {/* Top Banner & Date Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#2C221E] via-[#3D2C26] to-[#4D352E] p-6 rounded-2xl text-amber-50 shadow-xl border border-amber-900/30">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <span>Executive Monitoring Console</span>
          </div>
          <h1 className="text-2xl font-black text-amber-100 tracking-wide">
            DHANABAKIYA POTTERY DASHBOARD
          </h1>
          <p className="text-xs text-amber-200/70">
            Real-time Database Analytics · Manamadurai, Tamil Nadu
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-black/30 p-1.5 rounded-xl border border-amber-800/40">
          {[
            { id: 'TODAY', label: 'TODAY' },
            { id: 'THIS_WEEK', label: 'THIS WEEK' },
            { id: 'THIS_MONTH', label: 'THIS MONTH' },
            { id: 'THIS_YEAR', label: 'THIS YEAR' },
            { id: 'ALL', label: 'ALL TIME' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setDateFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                dateFilter === f.id ? 'bg-[#C85A32] text-white shadow-md' : 'text-amber-300 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
          <button
            onClick={loadDashboard}
            title="Refresh"
            className="p-1.5 text-amber-300 hover:text-white rounded-lg hover:bg-amber-800/40"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 8 Key Database Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Sales */}
        <div className="pottery-card p-5 border-l-4 border-l-[#C85A32]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Sales ({dateFilter.replace('_', ' ')})</p>
              <h3 className="text-2xl font-black text-gray-900 mt-1">₹{Number(cards.today_sales || 0).toLocaleString()}</h3>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center">
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                Live Revenue
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#FDF2EE] text-[#C85A32] flex items-center justify-center font-bold">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Card 2: Invoices Issued */}
        <div className="pottery-card p-5 border-l-4 border-l-amber-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Invoices Issued</p>
              <h3 className="text-2xl font-black text-gray-900 mt-1">{cards.today_invoices || 0}</h3>
              <p className="text-[11px] text-gray-500 font-semibold mt-1">Completed Sales</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
              <Receipt className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Card 3: Net Profit */}
        <div className="pottery-card p-5 border-l-4 border-l-emerald-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Net Profit ({dateFilter.replace('_', ' ')})</p>
              <h3 className="text-2xl font-black text-emerald-700 mt-1">₹{Number(cards.today_profit || 0).toLocaleString()}</h3>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">Sales - COGS - Expenses</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Card 4: Current Stock Value */}
        <div className="pottery-card p-5 border-l-4 border-l-blue-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Stock Valuation</p>
              <h3 className="text-2xl font-black text-gray-900 mt-1">₹{Number(cards.current_stock_value || 0).toLocaleString()}</h3>
              <p className="text-[11px] text-blue-600 font-semibold mt-1">{cards.total_products || 0} Active Products</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
              <Warehouse className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Card 5: Low Stock Products */}
        <div className="pottery-card p-5 border-l-4 border-l-rose-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Low Stock Products</p>
              <h3 className="text-2xl font-black text-rose-700 mt-1">{cards.low_stock_products || 0}</h3>
              <p className="text-[11px] text-rose-600 font-semibold mt-1">Below Reorder Level</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Card 6: Damaged / Broken Items */}
        <div className="pottery-card p-5 border-l-4 border-l-rose-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Damaged / Broken Items</p>
              <h3 className="text-2xl font-black text-rose-900 mt-1">{cards.damaged_items_count || 0} pcs</h3>
              <p className="text-[11px] text-rose-600 font-semibold mt-1">Loss: ₹{Number(cards.damaged_items_value || 0).toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-900 flex items-center justify-center font-bold">
              <Layers className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Card 7: Customer Returns */}
        <div className="pottery-card p-5 border-l-4 border-l-purple-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Returned Items</p>
              <h3 className="text-2xl font-black text-purple-900 mt-1">{cards.returned_items_count || 0} pcs</h3>
              <p className="text-[11px] text-purple-600 font-semibold mt-1">Sales Returns</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
              <RotateCcw className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Card 8: Outstanding Balance */}
        <div className="pottery-card p-5 border-l-4 border-l-amber-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Customer Outstanding</p>
              <h3 className="text-2xl font-black text-amber-900 mt-1">₹{Number(cards.outstanding_customer_balance || 0).toLocaleString()}</h3>
              <p className="text-[11px] text-amber-700 font-semibold mt-1">Pending Credit Balance</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <CreditCard className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts & Top Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend Chart Box */}
        <div className="lg:col-span-2 pottery-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h3 className="font-bold text-base text-gray-900">Recent Sales Trend (Last 7 Days)</h3>
              <p className="text-xs text-gray-500">Completed POS Billing Revenue Stream</p>
            </div>

            <div className="flex items-center space-x-2">
              <div className="flex bg-gray-100 p-1 rounded-xl">
                <button
                  onClick={() => setChartType('BAR')}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg flex items-center space-x-1 ${
                    chartType === 'BAR' ? 'bg-[#C85A32] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  <span>Bar</span>
                </button>
                <button
                  onClick={() => setChartType('LINE')}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg flex items-center space-x-1 ${
                    chartType === 'LINE' ? 'bg-[#C85A32] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <LineChart className="w-3.5 h-3.5" />
                  <span>Area</span>
                </button>
              </div>

              <span className="px-3 py-1 bg-[#FDF2EE] text-[#B3391B] font-bold text-xs rounded-full">
                Live Stream
              </span>
            </div>
          </div>

          {/* VISUAL CHART AREA */}
          <div className="pt-2">
            {chartType === 'BAR' ? (
              /* BAR CHART DISPLAY */
              <div className="space-y-2">
                <div className="h-48 flex items-end justify-between space-x-3 pt-6 pb-2 px-2 border-b border-gray-200">
                  {salesByDay.map((day, idx) => {
                    const heightPct = Math.round((day.amount / maxSales) * 100);
                    const barPixelHeight = Math.max(16, Math.round((day.amount / maxSales) * 150));

                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center group h-full justify-end">
                        {/* Amount Badge */}
                        <div className="text-[10px] font-black text-[#B3391B] bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 mb-1 opacity-90 group-hover:scale-110 transition-transform">
                          ₹{day.amount > 1000 ? `${(day.amount / 1000).toFixed(1)}k` : day.amount}
                        </div>

                        {/* Bar Pillar */}
                        <div
                          style={{ height: `${barPixelHeight}px` }}
                          className="w-full max-w-[36px] bg-gradient-to-t from-[#B3391B] via-[#C85A32] to-[#E07A5F] rounded-t-xl transition-all duration-300 group-hover:brightness-110 shadow-md relative overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* X-Axis Date Labels */}
                <div className="flex justify-between space-x-3 px-2 pt-1">
                  {salesByDay.map((day, idx) => (
                    <span key={idx} className="flex-1 text-center text-xs font-bold text-gray-700 truncate">
                      {day.date}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              /* AREA TREND CHART DISPLAY */
              <div className="space-y-2 relative">
                <svg className="w-full h-48 overflow-visible" viewBox={`0 0 ${svgWidth} ${chartHeight + 20}`}>
                  <defs>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C85A32" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#C85A32" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid lines */}
                  <line x1="20" y1="20" x2={svgWidth - 20} y2="20" stroke="#f3f4f6" strokeWidth="1" />
                  <line x1="20" y1="80" x2={svgWidth - 20} y2="80" stroke="#f3f4f6" strokeWidth="1" />
                  <line x1="20" y1="140" x2={svgWidth - 20} y2="140" stroke="#f3f4f6" strokeWidth="1" />

                  {/* Gradient Area Fill */}
                  <polygon points={areaPoints} fill="url(#areaGradient)" />

                  {/* Smooth Polyline */}
                  <polyline
                    fill="none"
                    stroke="#B3391B"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylinePoints}
                  />

                  {/* Data Point Circles */}
                  {salesByDay.map((d, i) => {
                    const x = (i / (salesByDay.length - 1 || 1)) * (svgWidth - 60) + 30;
                    const y = chartHeight - (d.amount / maxSales) * (chartHeight - 30) + 15;
                    return (
                      <g key={i} className="group cursor-pointer">
                        <circle cx={x} cy={y} r="5" fill="#B3391B" stroke="#ffffff" strokeWidth="2.5" />
                        <text x={x} y={y - 10} textAnchor="middle" className="text-[10px] font-black fill-[#B3391B]">
                          ₹{d.amount}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* X-Axis Date Labels */}
                <div className="flex justify-between space-x-3 px-2 pt-1 border-t border-gray-100">
                  {salesByDay.map((day, idx) => (
                    <span key={idx} className="flex-1 text-center text-xs font-bold text-gray-700 truncate">
                      {day.date}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Top Selling Products List */}
        <div className="pottery-card p-6 space-y-4">
          <div className="border-b pb-4">
            <h3 className="font-bold text-base text-gray-900">Top Selling Products</h3>
            <p className="text-xs text-gray-500">Highest Volume Pottery Sales</p>
          </div>

          <div className="space-y-3">
            {(charts.top_products || []).map((prod, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-center space-x-3">
                  <span className="w-6 h-6 rounded-full bg-[#C85A32] text-white text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-gray-900">{prod.name}</p>
                    <p className="text-[10px] text-gray-500">{prod.total_qty} units sold</p>
                  </div>
                </div>
                <p className="text-xs font-black text-[#B3391B]">₹{Number(prod.total_revenue).toFixed(2)}</p>
              </div>
            ))}

            {(!charts.top_products || charts.top_products.length === 0) && (
              <p className="text-xs text-gray-400 italic text-center py-6">No sales transactions logged yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
