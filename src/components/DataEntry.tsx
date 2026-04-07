import React, { useState } from 'react';
import { StudentData } from '../types';
import { PlusCircle, Trash2, Database } from 'lucide-react';

interface DataEntryProps {
  students: StudentData[];
  onAddStudent: (student: Omit<StudentData, 'id'>) => void;
  onDeleteStudent: (id: string) => void;
}

export default function DataEntry({ students, onAddStudent, onDeleteStudent }: DataEntryProps) {
  const [formData, setFormData] = useState({
    prevHours: '',
    prevPercentage: '',
    currentHours: '',
    currentPercentage: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddStudent({
      prevHours: Number(formData.prevHours),
      prevPercentage: Number(formData.prevPercentage),
      currentHours: Number(formData.currentHours),
      currentPercentage: Number(formData.currentPercentage)
    });
    setFormData({ prevHours: '', prevPercentage: '', currentHours: '', currentPercentage: '' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200/60">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><Database className="w-5 h-5" /></div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">Add New Student Record</h2>
            <p className="text-sm text-slate-500">Enter daily study hours and percentage for analysis.</p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-5 p-6 bg-slate-50/50 rounded-2xl border border-slate-100">
              <h3 className="font-semibold text-slate-700 uppercase tracking-wider text-sm">Previous Semester</h3>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Study Hours / Day</label>
                <input required type="number" min="0" max="24" step="0.1" name="prevHours" value={formData.prevHours} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm" placeholder="e.g. 3" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Percentage (%)</label>
                <input required type="number" min="0" max="100" step="0.1" name="prevPercentage" value={formData.prevPercentage} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm" placeholder="e.g. 75.5" />
              </div>
            </div>

            <div className="space-y-5 p-6 bg-indigo-50/30 rounded-2xl border border-indigo-100/50">
              <h3 className="font-semibold text-indigo-800 uppercase tracking-wider text-sm">Current Semester</h3>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Study Hours / Day</label>
                <input required type="number" min="0" max="24" step="0.1" name="currentHours" value={formData.currentHours} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm" placeholder="e.g. 4" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Percentage (%)</label>
                <input required type="number" min="0" max="100" step="0.1" name="currentPercentage" value={formData.currentPercentage} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm" placeholder="e.g. 82.0" />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button type="submit" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-medium transition-all shadow-sm hover:shadow-md">
              <PlusCircle className="w-5 h-5" />
              Add Record
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800 tracking-tight">Recent Entries</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 bg-slate-50/50">
                <th className="py-4 px-6 font-semibold">ID</th>
                <th className="py-4 px-6 font-semibold">Prev Hours</th>
                <th className="py-4 px-6 font-semibold">Prev %</th>
                <th className="py-4 px-6 font-semibold">Current Hours</th>
                <th className="py-4 px-6 font-semibold">Current %</th>
                <th className="py-4 px-6 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">No data recorded yet. Add some students above.</td>
                </tr>
              ) : (
                students.map((student, index) => (
                  <tr key={student.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6 text-slate-500 font-medium">{index + 1}</td>
                    <td className="py-4 px-6 font-medium text-slate-600">{student.prevHours}h</td>
                    <td className="py-4 px-6 font-medium text-slate-600">{student.prevPercentage}%</td>
                    <td className="py-4 px-6 font-semibold text-indigo-600 bg-indigo-50/10">{student.currentHours}h</td>
                    <td className="py-4 px-6 font-semibold text-indigo-600 bg-indigo-50/10">{student.currentPercentage}%</td>
                    <td className="py-4 px-6 text-right">
                      <button onClick={() => onDeleteStudent(student.id)} className="text-slate-400 hover:text-rose-600 p-2 rounded-lg hover:bg-rose-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
