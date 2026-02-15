import React, { useState, useEffect } from 'react';
import { Users, Calendar, CheckCircle, XCircle, TrendingUp, RefreshCw } from 'lucide-react';
import { dashboardAPI } from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      const data = await dashboardAPI.getSummary();
      setSummary(data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  const stats = [
    {
      title: 'Total Employees',
      value: summary?.total_employees || 0,
      icon: Users,
      gradient: 'from-violet-500 via-purple-500 to-fuchsia-500',
      bgGradient: 'from-violet-50 to-purple-50',
      iconBg: 'bg-gradient-to-br from-violet-100 to-purple-100',
      iconColor: 'text-violet-600',
      shadowColor: 'shadow-violet-500/30',
    },
    {
      title: 'Total Records',
      value: summary?.total_attendance_records || 0,
      icon: Calendar,
      gradient: 'from-fuchsia-500 via-pink-500 to-rose-500',
      bgGradient: 'from-fuchsia-50 to-pink-50',
      iconBg: 'bg-gradient-to-br from-fuchsia-100 to-pink-100',
      iconColor: 'text-fuchsia-600',
      shadowColor: 'shadow-fuchsia-500/30',
    },
    {
      title: "Today's Present",
      value: summary?.today?.present || 0,
      icon: CheckCircle,
      gradient: 'from-emerald-500 via-green-500 to-teal-500',
      bgGradient: 'from-emerald-50 to-green-50',
      iconBg: 'bg-gradient-to-br from-emerald-100 to-green-100',
      iconColor: 'text-emerald-600',
      shadowColor: 'shadow-emerald-500/30',
    },
    {
      title: "Today's Absent",
      value: summary?.today?.absent || 0,
      icon: XCircle,
      gradient: 'from-rose-500 via-red-500 to-pink-500',
      bgGradient: 'from-rose-50 to-red-50',
      iconBg: 'bg-gradient-to-br from-rose-100 to-red-100',
      iconColor: 'text-rose-600',
      shadowColor: 'shadow-rose-500/30',
    },
  ];

  const attendancePercentage = summary?.today?.total_marked > 0
    ? Math.round((summary.today.present / summary.today.total_marked) * 100)
    : 0;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold font-display gradient-text mb-2">
            Dashboard
          </h1>
          <p className="text-gray-600 font-medium">Welcome back! Here's your overview</p>
        </div>
        <button
          onClick={fetchSummary}
          className="btn btn-secondary flex items-center gap-2 group"
        >
          <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={stat.title}
            className="card hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer group"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.iconBg} p-4 rounded-2xl group-hover:scale-110 transition-transform duration-300 ${stat.shadowColor} shadow-lg`}>
                <stat.icon className={`w-7 h-7 ${stat.iconColor}`} />
              </div>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-600 mb-2 uppercase tracking-wider">
                {stat.title}
              </p>
              <p className={`text-4xl font-bold font-display bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Today's Attendance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Chart */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold font-display text-gray-900">
                Today's Attendance
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {summary?.today?.date || new Date().toLocaleDateString()}
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-fuchsia-50 px-4 py-2 rounded-xl border border-purple-200/50">
              <span className="text-sm font-bold text-purple-600">
                Live Data
              </span>
            </div>
          </div>

          <div className="space-y-6">
            {/* Present Bar */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-r from-emerald-500 to-green-500"></div>
                  <span className="text-sm font-bold text-gray-700">Present</span>
                </div>
                <span className="text-lg font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                  {summary?.today?.present || 0}
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden shadow-inner">
                <div
                  className="bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 h-4 rounded-full transition-all duration-1000 ease-out shadow-lg"
                  style={{
                    width: `${summary?.today?.total_marked > 0
                      ? (summary.today.present / summary.today.total_marked) * 100
                      : 0}%`
                  }}
                ></div>
              </div>
            </div>

            {/* Absent Bar */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-r from-rose-500 to-red-500"></div>
                  <span className="text-sm font-bold text-gray-700">Absent</span>
                </div>
                <span className="text-lg font-bold bg-gradient-to-r from-rose-600 to-red-600 bg-clip-text text-transparent">
                  {summary?.today?.absent || 0}
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden shadow-inner">
                <div
                  className="bg-gradient-to-r from-rose-500 via-red-500 to-pink-500 h-4 rounded-full transition-all duration-1000 ease-out shadow-lg"
                  style={{
                    width: `${summary?.today?.total_marked > 0
                      ? (summary.today.absent / summary.today.total_marked) * 100
                      : 0}%`
                  }}
                ></div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-purple-100">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-gray-600 uppercase tracking-wider">Total Marked</span>
              <span className="text-3xl font-bold font-display gradient-text">
                {summary?.today?.total_marked || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Attendance Percentage */}
        <div className="card bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16"></div>
          
          <div className="relative flex flex-col items-center justify-center h-full text-center py-8">
            <div className="bg-white/20 p-4 rounded-2xl mb-4 backdrop-blur-sm">
              <TrendingUp className="w-10 h-10" />
            </div>
            <p className="text-sm font-bold opacity-90 mb-3 uppercase tracking-wider">
              Attendance Rate
            </p>
            <p className="text-6xl font-bold font-display mb-3">
              {attendancePercentage}%
            </p>
            <div className="bg-white/20 px-4 py-2 rounded-full backdrop-blur-sm">
              <p className="text-sm font-medium">
                {summary?.today?.present || 0} of {summary?.today?.total_marked || 0} marked
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Info */}
      <div className="card bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 border-amber-200/50">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
            <span className="text-3xl">💡</span>
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 mb-2 text-lg">Quick Tip</h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              Navigate to the <span className="font-bold text-purple-600">Employees</span> page to add new team members, or use the <span className="font-bold text-purple-600">Attendance</span> page to mark today's attendance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;