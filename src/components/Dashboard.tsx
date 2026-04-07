import React from 'react';
import { StudentData, AnalyticsData } from '../types';
import { Users, Clock, TrendingUp, Target, Activity, BrainCircuit, ArrowUpRight, MoreHorizontal } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Chart, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface DashboardProps {
  students: StudentData[];
  analytics: AnalyticsData | null;
}

export default function Dashboard({ students, analytics }: DashboardProps) {
  if (students.length === 0 || !analytics) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-slate-500 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <Activity className="w-16 h-16 mb-4 text-slate-300" />
        <h2 className="text-xl font-medium text-slate-700">No Data Available</h2>
        <p>Please add student records in the Data Entry tab to view analytics.</p>
      </div>
    );
  }

  const minHours = Math.min(...students.map(s => s.currentHours), 0);
  const maxHours = Math.max(...students.map(s => s.currentHours), 40);

  const scatterChartData = {
    datasets: [
      {
        type: 'scatter' as const,
        label: 'Students',
        data: students.map(s => ({ x: s.currentHours, y: s.currentPercentage })),
        backgroundColor: '#6366f1',
      },
      {
        type: 'line' as const,
        label: 'Regression Line',
        data: [
          { x: minHours, y: analytics.regression.b * minHours + analytics.regression.a },
          { x: maxHours, y: analytics.regression.b * maxHours + analytics.regression.a }
        ],
        borderColor: '#f43f5e',
        borderWidth: 2,
        pointRadius: 0,
        fill: false,
      }
    ]
  };

  const scatterOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        type: 'linear' as const,
        position: 'bottom' as const,
        title: { display: true, text: 'Study Hours (h)', color: '#64748b' },
        grid: { color: '#f1f5f9' }
      },
      y: {
        title: { display: true, text: 'Percentage (%)', color: '#64748b' },
        grid: { color: '#f1f5f9' }
      }
    },
    plugins: {
      legend: { labels: { color: '#475569', usePointStyle: true } }
    }
  };

  const barChartData = {
    labels: ['Previous Sem', 'Current Sem'],
    datasets: [
      {
        label: 'Study Hours',
        data: [analytics.averages.prevHours, analytics.averages.currentHours],
        backgroundColor: '#818cf8',
        borderRadius: 4,
      },
      {
        label: 'Percentage',
        data: [analytics.averages.prevPercent, analytics.averages.currentPercent],
        backgroundColor: '#34d399',
        borderRadius: 4,
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: '#f1f5f9' } }
    },
    plugins: {
      legend: { position: 'top' as const, labels: { color: '#475569', usePointStyle: true } },
    }
  };

  // Calculate mock trends for the UI
  const hoursTrend = ((analytics.averages.currentHours - analytics.averages.prevHours) / analytics.averages.prevHours) * 100;
  const percentTrend = ((analytics.averages.currentPercent - analytics.averages.prevPercent) / analytics.averages.prevPercent) * 100;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Students</h3>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><Users className="w-5 h-5" /></div>
          </div>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-bold text-slate-800 tracking-tight">{analytics.total_students}</p>
            <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
              Active
            </span>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Avg Study Hours</h3>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><Clock className="w-5 h-5" /></div>
          </div>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-bold text-slate-800 tracking-tight">{analytics.averages.currentHours.toFixed(1)} <span className="text-lg font-normal text-slate-400">h/day</span></p>
            <span className={`flex items-center gap-0.5 text-xs font-medium px-2 py-1 rounded-md ${hoursTrend >= 0 ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
              {hoursTrend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : null}
              {Math.abs(hoursTrend).toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Avg Percentage</h3>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><Target className="w-5 h-5" /></div>
          </div>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-bold text-slate-800 tracking-tight">{analytics.averages.currentPercent.toFixed(1)}%</p>
            <span className={`flex items-center gap-0.5 text-xs font-medium px-2 py-1 rounded-md ${percentTrend >= 0 ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
              {percentTrend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : null}
              {Math.abs(percentTrend).toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Improvement Prob.</h3>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl"><TrendingUp className="w-5 h-5" /></div>
          </div>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-bold text-slate-800 tracking-tight">{(analytics.probability * 100).toFixed(1)}%</p>
            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
              Of Cohort
            </span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-800">Study Hours vs Performance</h3>
              <p className="text-sm text-slate-500">Current semester distribution</p>
            </div>
            <button className="p-1.5 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors"><MoreHorizontal className="w-5 h-5" /></button>
          </div>
          <div className="h-80 flex-1">
            <Chart type="scatter" data={scatterChartData} options={scatterOptions} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-800">Semester Comparison</h3>
              <p className="text-sm text-slate-500">Average hours and grades</p>
            </div>
            <button className="p-1.5 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors"><MoreHorizontal className="w-5 h-5" /></button>
          </div>
          <div className="h-80 flex-1">
            <Bar data={barChartData} options={barOptions} />
          </div>
        </div>
      </div>

      {/* Analysis Sections */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-50 rounded-lg"><BrainCircuit className="w-5 h-5 text-indigo-600" /></div>
            <h3 className="font-bold text-slate-800">Correlation Analysis</h3>
          </div>
          <p className="text-4xl font-bold text-indigo-600 tracking-tight mb-3">{analytics.correlation.toFixed(3)}</p>
          <p className="text-sm text-slate-600 leading-relaxed">
            {analytics.correlation > 0.7 ? "Strong positive correlation. More study hours strongly link to higher grades." :
             analytics.correlation > 0.3 ? "Moderate positive correlation. Studying more generally helps." :
             analytics.correlation > -0.3 ? "Weak or no correlation. Study hours don't strongly predict grades here." :
             "Negative correlation. Unusual pattern detected."}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-rose-50 rounded-lg"><TrendingUp className="w-5 h-5 text-rose-500" /></div>
            <h3 className="font-bold text-slate-800">Linear Regression</h3>
          </div>
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mb-3">
            <p className="text-lg font-mono font-semibold text-rose-600 text-center">
              Y = {analytics.regression.a.toFixed(2)} + {analytics.regression.b.toFixed(2)}X
            </p>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>a (Intercept):</strong> {analytics.regression.a.toFixed(2)}<br />
            <strong>b (Slope):</strong> {analytics.regression.b.toFixed(2)}<br />
            For every additional hour studied (X), performance (Y) changes by {analytics.regression.b.toFixed(2)}%.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-emerald-50 rounded-lg"><Target className="w-5 h-5 text-emerald-600" /></div>
            <h3 className="font-bold text-slate-800">Hypothesis Test</h3>
          </div>
          <div className="text-sm text-slate-600 space-y-2 mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
            <p><strong className="text-slate-800">H0:</strong> {analytics.hypothesis.h0}</p>
            <p><strong className="text-slate-800">H1:</strong> {analytics.hypothesis.h1}</p>
          </div>
          <div className={`p-3 rounded-lg text-sm font-semibold flex items-center justify-center text-center border ${analytics.hypothesis.is_h0_rejected ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
            {analytics.hypothesis.conclusion}
          </div>
        </div>
      </div>
    </div>
  );
}
