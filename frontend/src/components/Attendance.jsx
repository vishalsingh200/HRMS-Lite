import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle, XCircle, Filter, TrendingUp, BarChart3 } from 'lucide-react';
import { attendanceAPI, employeeAPI } from '../services/api';
import { formatDate, getTodayDate, getErrorMessage, getStatusColor } from '../utils/helpers';
import toast from 'react-hot-toast';
import MarkAttendanceModal from './MarkAttendanceModal';

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    employee_id: '',
    date_from: '',
    date_to: '',
  });
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchEmployees();
    fetchAttendance();
  }, []);

  useEffect(() => {
    if (filters.employee_id) {
      fetchEmployeeStats(filters.employee_id);
    } else {
      setStats(null);
    }
  }, [filters.employee_id]);

  const fetchEmployees = async () => {
    try {
      const data = await employeeAPI.getAll();
      setEmployees(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const activeFilters = {};
      if (filters.employee_id) activeFilters.employee_id = filters.employee_id;
      if (filters.date_from) activeFilters.date_from = filters.date_from;
      if (filters.date_to) activeFilters.date_to = filters.date_to;

      const data = await attendanceAPI.getAll(activeFilters);
      setAttendance(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeStats = async (employeeId) => {
    try {
      const data = await attendanceAPI.getStats(employeeId);
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      setStats(null);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = () => {
    fetchAttendance();
  };

  const handleClearFilters = () => {
    setFilters({ employee_id: '', date_from: '', date_to: '' });
    setStats(null);
    setTimeout(fetchAttendance, 100);
  };

  const handleMarkAttendance = async (attendanceData) => {
    try {
      await attendanceAPI.mark(attendanceData);
      toast.success('Attendance marked successfully!');
      fetchAttendance();
      setShowMarkModal(false);
      setSelectedEmployee(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const presentCount = attendance.filter(a => a.status === 'Present').length;
  const absentCount = attendance.filter(a => a.status === 'Absent').length;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold font-display gradient-text mb-2">
            Attendance
          </h1>
          <p className="text-gray-600 font-medium">Track daily attendance records</p>
        </div>
        <button
          onClick={() => setShowMarkModal(true)}
          className="btn btn-primary flex items-center gap-2 group"
        >
          <CheckCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
          Mark Attendance
        </button>
      </div>

      {/* Filters Card */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-gradient-to-br from-purple-100 to-fuchsia-100 p-3 rounded-xl">
            <Filter className="w-5 h-5 text-purple-600" />
          </div>
          <h3 className="font-bold text-gray-900 text-xl">Filters</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Employee Filter */}
          <div>
            <label className="label">Employee</label>
            <select
              name="employee_id"
              value={filters.employee_id}
              onChange={handleFilterChange}
              className="input bg-gradient-to-r from-purple-50/50 to-fuchsia-50/50"
            >
              <option value="">All Employees</option>
              {employees.map(emp => (
                <option key={emp.employee_id} value={emp.employee_id}>
                  {emp.full_name} ({emp.employee_id})
                </option>
              ))}
            </select>
          </div>

          {/* Date From */}
          <div>
            <label className="label">From Date</label>
            <input
              type="date"
              name="date_from"
              value={filters.date_from}
              onChange={handleFilterChange}
              className="input bg-gradient-to-r from-purple-50/50 to-fuchsia-50/50"
            />
          </div>

          {/* Date To */}
          <div>
            <label className="label">To Date</label>
            <input
              type="date"
              name="date_to"
              value={filters.date_to}
              onChange={handleFilterChange}
              className="input bg-gradient-to-r from-purple-50/50 to-fuchsia-50/50"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={handleApplyFilters} className="btn btn-primary flex-1 sm:flex-none">
            Apply Filters
          </button>
          <button onClick={handleClearFilters} className="btn btn-secondary flex-1 sm:flex-none">
            Clear Filters
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Records */}
        <div className="card hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-bold text-gray-600 mb-2 uppercase tracking-wider">Total Records</p>
              <p className="text-4xl font-bold font-display bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                {attendance.length}
              </p>
            </div>
            <div className="bg-gradient-to-br from-violet-100 to-purple-100 p-5 rounded-2xl shadow-lg shadow-violet-500/30">
              <Calendar className="w-8 h-8 text-violet-600" />
            </div>
          </div>
        </div>

        {/* Present */}
        <div className="card hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-bold text-gray-600 mb-2 uppercase tracking-wider">Present</p>
              <p className="text-4xl font-bold font-display bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                {presentCount}
              </p>
            </div>
            <div className="bg-gradient-to-br from-emerald-100 to-green-100 p-5 rounded-2xl shadow-lg shadow-emerald-500/30">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
          </div>
        </div>

        {/* Absent */}
        <div className="card hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-bold text-gray-600 mb-2 uppercase tracking-wider">Absent</p>
              <p className="text-4xl font-bold font-display bg-gradient-to-r from-rose-600 to-red-600 bg-clip-text text-transparent">
                {absentCount}
              </p>
            </div>
            <div className="bg-gradient-to-br from-rose-100 to-red-100 p-5 rounded-2xl shadow-lg shadow-rose-500/30">
              <XCircle className="w-8 h-8 text-rose-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Employee Stats (when filtered by employee) */}
      {stats && (
        <div className="card bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 border-purple-200">
          <div className="flex items-start gap-5">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-4 rounded-2xl shadow-lg shadow-indigo-500/30">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 mb-4 text-xl">
                {stats.employee_name}'s Statistics
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-purple-200/50">
                  <p className="text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Total Days</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_days}</p>
                </div>
                <div className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-purple-200/50">
                  <p className="text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Present</p>
                  <p className="text-2xl font-bold text-emerald-600">{stats.present_days}</p>
                </div>
                <div className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-purple-200/50">
                  <p className="text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Absent</p>
                  <p className="text-2xl font-bold text-rose-600">{stats.absent_days}</p>
                </div>
                <div className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-purple-200/50">
                  <p className="text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Rate</p>
                  <p className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{stats.attendance_percentage}%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Attendance Table */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="spinner"></div>
          </div>
        ) : attendance.length === 0 ? (
          <div className="text-center py-16 px-6">
            <div className="bg-gradient-to-br from-purple-100 to-fuchsia-100 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/30">
              <Calendar className="w-12 h-12 text-purple-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              No attendance records found
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Start marking attendance for your employees to see records here
            </p>
            <button
              onClick={() => setShowMarkModal(true)}
              className="btn btn-primary inline-flex items-center gap-2"
            >
              <CheckCircle className="w-5 h-5" />
              Mark Attendance
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="rounded-tl-2xl">Date</th>
                  <th>Employee ID</th>
                  <th>Employee Name</th>
                  <th className="rounded-tr-2xl">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((record, index) => (
                  <tr key={record._id} className="group">
                    <td className="font-bold text-purple-600">{formatDate(record.date)}</td>
                    <td className="font-mono text-gray-600 font-semibold">{record.employee_id}</td>
                    <td className="font-medium">{record.employee_name}</td>
                    <td>
                      <span className={`badge ${getStatusColor(record.status)} shadow-sm`}>
                        {record.status === 'Present' ? '✓ ' : '✗ '}
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Mark Attendance Modal */}
      {showMarkModal && (
        <MarkAttendanceModal
          employees={employees}
          selectedEmployee={selectedEmployee}
          onClose={() => {
            setShowMarkModal(false);
            setSelectedEmployee(null);
          }}
          onSubmit={handleMarkAttendance}
        />
      )}
    </div>
  );
};

export default Attendance;