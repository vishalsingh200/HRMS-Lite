import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Search, Users, Mail, Briefcase, UserCircle2 } from 'lucide-react';
import { employeeAPI } from '../services/api';
import { getErrorMessage, filterBySearch } from '../utils/helpers';
import toast from 'react-hot-toast';
import AddEmployeeModal from './AddEmployeeModal';
import ConfirmDialog from './ConfirmDialog';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ show: false, employee: null });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await employeeAPI.getAll();
      setEmployees(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async (employeeData) => {
    try {
      await employeeAPI.create(employeeData);
      toast.success('Employee added successfully!');
      fetchEmployees();
      setShowAddModal(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const handleDeleteClick = (employee) => {
    setDeleteDialog({ show: true, employee });
  };

  const handleDeleteConfirm = async () => {
    const employee = deleteDialog.employee;
    try {
      await employeeAPI.delete(employee.employee_id);
      toast.success(`${employee.full_name} deleted successfully`);
      fetchEmployees();
      setDeleteDialog({ show: false, employee: null });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const filteredEmployees = filterBySearch(employees, searchTerm, [
    'employee_id',
    'full_name',
    'email',
    'department',
  ]);

  // Generate gradient colors for employee avatars
  const gradients = [
    'from-violet-500 to-purple-500',
    'from-fuchsia-500 to-pink-500',
    'from-cyan-500 to-blue-500',
    'from-emerald-500 to-teal-500',
    'from-orange-500 to-red-500',
    'from-indigo-500 to-purple-500',
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold font-display gradient-text mb-2">
            Employees
          </h1>
          <p className="text-gray-600 font-medium">Manage your team members</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary flex items-center gap-2 group"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          Add Employee
        </button>
      </div>

      {/* Search and Stats */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-purple-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-12 bg-gradient-to-r from-purple-50/50 to-fuchsia-50/50"
            />
          </div>
          <div className="flex items-center gap-3 bg-gradient-to-r from-purple-50 to-fuchsia-50 px-5 py-3 rounded-2xl border border-purple-200/50">
            <Users className="w-5 h-5 text-purple-600" />
            <span className="font-bold text-2xl gradient-text">{filteredEmployees.length}</span>
            <span className="text-gray-600 font-medium">employees</span>
          </div>
        </div>
      </div>

      {/* Employees List */}
      {filteredEmployees.length === 0 ? (
        <div className="card text-center py-16">
          <div className="bg-gradient-to-br from-purple-100 to-fuchsia-100 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/30">
            <Users className="w-12 h-12 text-purple-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            {searchTerm ? 'No employees found' : 'No employees yet'}
          </h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            {searchTerm
              ? 'Try adjusting your search terms to find what youre looking for'
              : 'Get started by adding your first employee to the system'}
          </p>
          {!searchTerm && (
            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Employee
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEmployees.map((employee, index) => {
            const gradientIndex = index % gradients.length;
            const gradient = gradients[gradientIndex];
            
            return (
              <div
                key={employee.employee_id}
                className="card hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 group cursor-pointer"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Employee Header */}
                <div className="flex items-start justify-between mb-5">
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      {employee.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg group-hover:text-purple-600 transition-colors">
                        {employee.full_name}
                      </h3>
                      <p className="text-sm text-purple-600 font-mono font-semibold">{employee.employee_id}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteClick(employee)}
                    className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 p-2.5 rounded-xl transition-all duration-200 group/delete"
                    title="Delete employee"
                  >
                    <Trash2 className="w-5 h-5 group-hover/delete:scale-110 transition-transform" />
                  </button>
                </div>

                {/* Employee Details */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 bg-gradient-to-r from-gray-50 to-purple-50/30 p-3 rounded-xl">
                    <div className="bg-white p-2 rounded-lg shadow-sm">
                      <Mail className="w-4 h-4 text-purple-500" />
                    </div>
                    <span className="text-sm text-gray-700 truncate font-medium">{employee.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-r from-purple-50 to-fuchsia-50 p-2 rounded-lg">
                      <Briefcase className="w-4 h-4 text-purple-600" />
                    </div>
                    <span className="badge badge-info shadow-sm">{employee.department}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddModal && (
        <AddEmployeeModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddEmployee}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteDialog.show && (
        <ConfirmDialog
          title="Delete Employee"
          message={`Are you sure you want to delete ${deleteDialog.employee?.full_name}? This will also delete all their attendance records.`}
          confirmText="Delete"
          confirmColor="danger"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteDialog({ show: false, employee: null })}
        />
      )}
    </div>
  );
};

export default Employees;