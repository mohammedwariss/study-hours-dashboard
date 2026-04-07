import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Database, GraduationCap, Loader2, Search, Bell, UserCircle, Filter, ChevronDown, CheckCircle2, AlertCircle } from 'lucide-react';
import Dashboard from './components/Dashboard';
import DataEntry from './components/DataEntry';
import { StudentData, AnalyticsData } from './types';
import { calculateMean, calculateCorrelation, calculateRegression, calculateProbabilityOfImprovement } from './lib/stats';

const API_BASE = '/api';

export default function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'entry'>('dashboard');
  const [students, setStudents] = useState<StudentData[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSection, setSelectedSection] = useState('All Sections');

  const sections = ['All Sections'];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [studentsRes, analyticsRes] = await Promise.all([
        fetch(`${API_BASE}/students`),
        fetch(`${API_BASE}/analytics`)
      ]);
      
      if (studentsRes.ok && analyticsRes.ok) {
        const studentsData = await studentsRes.json();
        const analyticsData = await analyticsRes.json();
        setStudents(studentsData);
        setAnalytics(analyticsData);
      } else if (studentsRes.ok) {
        const studentsData = await studentsRes.json();
        setStudents(studentsData);
        setAnalytics(null);
      }
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddStudent = async (studentData: Omit<StudentData, 'id'>) => {
    try {
      const res = await fetch(`${API_BASE}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentData)
      });
      if (res.ok) {
        await fetchData();
        setCurrentView('dashboard');
      }
    } catch (err) {
      alert('Failed to add student.');
    }
  };

  const handleDeleteStudent = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/students/${id}`, { method: 'DELETE' });
      if (res.ok) await fetchData();
    } catch (err) {
      alert('Failed to delete student.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex font-sans text-slate-800">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-[#0f172a] text-slate-400 flex flex-col border-r border-slate-800">
        <div className="h-16 flex items-center px-6 border-b border-slate-800/60">
          <div className="bg-indigo-500/20 text-indigo-400 p-1.5 rounded-lg mr-3">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="text-white font-semibold tracking-wide">EduMetrics Pro</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 flex flex-col gap-8">
          {/* Main Menu */}
          <div className="px-4 space-y-1">
            <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Menu</p>
            <button
              onClick={() => setCurrentView('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                currentView === 'dashboard' 
                  ? 'bg-indigo-500/10 text-indigo-400' 
                  : 'hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Overview
            </button>
            <button
              onClick={() => setCurrentView('entry')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                currentView === 'entry' 
                  ? 'bg-indigo-500/10 text-indigo-400' 
                  : 'hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <Database className="w-4 h-4" />
              Data Management
            </button>
          </div>

          {/* Filters Section */}
          <div className="px-4">
            <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Filter className="w-3 h-3" /> Filters
            </p>
            <div className="space-y-1">
              {sections.map(section => (
                <button
                  key={section}
                  onClick={() => setSelectedSection(section)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all text-sm ${
                    selectedSection === section 
                      ? 'bg-slate-800 text-white' 
                      : 'hover:bg-slate-800/30 hover:text-slate-300'
                  }`}
                >
                  <span className="truncate">{section}</span>
                  {selectedSection === section && <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* User Profile Area */}
        <div className="p-4 border-t border-slate-800/60">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-800/50 cursor-pointer transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-medium text-sm">
              MW
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">Mohammed Waris</p>
              <p className="text-xs text-slate-500 truncate">AIML Student</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search analytics..." 
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {currentView === 'dashboard' ? 'Analytics Overview' : 'Data Management'}
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  {currentView === 'dashboard' 
                    ? `Viewing performance metrics for ${selectedSection}.` 
                    : 'Input and manage student records for analysis.'}
                </p>
              </div>
              
              {currentView === 'dashboard' && (
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm">
                  Export Report <ChevronDown className="w-4 h-4" />
                </button>
              )}
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center h-96 text-slate-500">
                <Loader2 className="w-10 h-10 mb-4 text-indigo-500 animate-spin" />
                <p className="text-sm font-medium">Loading analytics engine...</p>
              </div>
            ) : currentView === 'dashboard' ? (
              <Dashboard students={students} analytics={analytics} />
            ) : (
              <DataEntry 
                students={students} 
                onAddStudent={handleAddStudent} 
                onDeleteStudent={handleDeleteStudent} 
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
