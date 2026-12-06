import React, { useEffect, useState } from 'react';
import adminApi, { adminManagementService } from '../../services/adminApi';
import ConfirmModal from '../../components/ConfirmModal';
import Toast from '../../components/Toast';

interface Admin {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'super_admin';
  status: 'active' | 'suspended';
  last_login_at: string | null;
  created_at: string;
}

interface AdminStats {
  total_admins: number;
  total_super_admins: number;
  active_admins: number;
  suspended_admins: number;
}

const AdminManagement: React.FC = () => {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Password validation helper
  const validatePassword = (password: string): string => {
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return 'Password must contain at least one special character';
    return '';
  };

  const getPasswordStrength = (password: string) => {
    const hasMinLength = password.length >= 8;
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    return { hasMinLength, hasNumber, hasSpecial };
  };
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'admin' as 'admin' | 'super_admin',
  });

  // Get current admin from sessionStorage with localStorage fallback for new tabs
  const currentAdmin = JSON.parse(sessionStorage.getItem('admin') || localStorage.getItem('user') || '{}');

  // Toast state
  const [toast, setToast] = useState<{
    isOpen: boolean;
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
  }>({
    isOpen: false,
    message: '',
    type: 'success'
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setToast({ isOpen: true, message, type });
  };

  const closeToast = () => {
    setToast(prev => ({ ...prev, isOpen: false }));
  };

  useEffect(() => {
    loadAdmins();
    loadStats();
  }, []);

  // Prevent body scroll when modal is open and prevent layout shift
  useEffect(() => {
    const header = document.getElementById('admin-header');
    if (showCreateModal) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      if (header) header.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = 'unset';
      document.body.style.paddingRight = '';
      if (header) header.style.paddingRight = '';
    }
    return () => {
      document.body.style.overflow = 'unset';
      document.body.style.paddingRight = '';
      if (header) header.style.paddingRight = '';
    };
  }, [showCreateModal]);

  const loadAdmins = async () => {
    try {
      setLoading(true);
      const data = await adminManagementService.getAdmins();
      setAdmins(data);
    } catch (error: any) {
      console.error('Error loading admins:', error);
      showToast(error.response?.data?.message || 'Failed to load admins', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await adminManagementService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate password
    const error = validatePassword(formData.password);
    if (error) {
      setPasswordError(error);
      return;
    }
    
    try {
      await adminManagementService.createAdmin(formData);
      showToast('Admin created successfully!', 'success');
      setShowCreateModal(false);
      setFormData({ name: '', email: '', password: '', role: 'admin' });
      setPasswordError('');
      setShowPassword(false);
      loadAdmins();
      loadStats();
    } catch (error: any) {
      console.error('Error creating admin:', error);
      showToast(error.response?.data?.message || 'Failed to create admin', 'error');
    }
  };

  const handleUpdateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmin) return;

    // Validate password if provided
    if (formData.password) {
      const error = validatePassword(formData.password);
      if (error) {
        setPasswordError(error);
        return;
      }
    }

    try {
      const updateData: any = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
      };

      // Only include password if it's provided
      if (formData.password) {
        updateData.password = formData.password;
      }

      await adminManagementService.updateAdmin(selectedAdmin.id, updateData);
      showToast('Admin updated successfully!', 'success');
      setShowEditModal(false);
      setSelectedAdmin(null);
      setFormData({ name: '', email: '', password: '', role: 'admin' });
      setPasswordError('');
      setShowPassword(false);
      loadAdmins();
      loadStats();
    } catch (error: any) {
      console.error('Error updating admin:', error);
      showToast(error.response?.data?.message || 'Failed to update admin', 'error');
    }
  };

  const handleDeleteAdmin = async () => {
    if (!selectedAdmin) return;

    try {
      await adminManagementService.deleteAdmin(selectedAdmin.id);
      showToast('Admin deleted successfully!', 'success');
      setShowDeleteModal(false);
      setSelectedAdmin(null);
      loadAdmins();
      loadStats();
    } catch (error: any) {
      console.error('Error deleting admin:', error);
      showToast(error.response?.data?.message || 'Failed to delete admin', 'error');
    }
  };

  const handleSuspendAdmin = async (adminId: number, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
      await adminManagementService.updateAdmin(adminId, { status: newStatus });
      showToast(`Admin ${newStatus === 'suspended' ? 'suspended' : 'activated'} successfully!`, 'success');
      loadAdmins();
      loadStats();
    } catch (error: any) {
      console.error('Error updating admin status:', error);
      showToast(error.response?.data?.message || 'Failed to update admin status', 'error');
    }
  };

  const openEditModal = (admin: Admin) => {
    setSelectedAdmin(admin);
    setFormData({
      name: admin.name,
      email: admin.email,
      password: '',
      role: admin.role,
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (admin: Admin) => {
    setSelectedAdmin(admin);
    setShowDeleteModal(true);
  };

  const filteredAdmins = admins.filter(admin =>
    admin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    admin.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleBadgeColor = (role: string) => {
    return role === 'super_admin'
      ? 'bg-brass-100 text-brass-700'
      : 'bg-chambers-100 text-chambers-900';
  };

  const getStatusBadgeColor = (status: string) => {
    return status === 'active'
      ? 'bg-green-100 text-green-800'
      : 'bg-red-100 text-red-800';
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 animate-pulse">
        {/* Header Skeleton */}
        <div className="mb-6">
          <div className="h-9 bg-gray-200 rounded w-52 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-48"></div>
        </div>

        {/* Stats Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          {['Total Admins', 'Super Admins', 'Active', 'Suspended'].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-12"></div>
                </div>
                <div className={`p-3 rounded-full ${
                  i === 0 ? 'bg-chambers-100' :
                  i === 1 ? 'bg-brass-100' :
                  i === 2 ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  <div className="w-6 h-6"></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Search and Create Button Skeleton */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1 h-10 bg-gray-200 rounded-lg"></div>
            <div className="h-10 bg-chambers-200 rounded-lg w-36"></div>
          </div>
        </div>

        {/* Table Skeleton */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div>
                    <div className="h-5 bg-gray-200 rounded w-36 mb-2"></div>
                    <div className="h-3 bg-gray-100 rounded w-48"></div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="h-6 bg-gray-200 rounded-full w-20"></div>
                  <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                  <div className="flex gap-2">
                    <div className="h-8 bg-gray-200 rounded w-16"></div>
                    <div className="h-8 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-line">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="h-px w-6 bg-brass-500" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brass-600">
                Super Admin · Access Control
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-medium text-ink tracking-tight">
              Administrator Access
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              Provision, audit, and manage administrative roles across LegalKonect.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 bg-chambers-800 text-white rounded-lg hover:bg-chambers-900 transition-colors inline-flex items-center justify-center gap-2 text-sm font-semibold"
          >
            <svg className="w-4 h-4 text-brass-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Administrator
          </button>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white rounded-xl p-4 sm:p-5 border border-line">
              <p className="text-ink-subtle text-xs font-semibold uppercase tracking-wider">Total Admins</p>
              <p className="text-2xl sm:text-3xl font-bold text-ink mt-1.5 tabular-nums">{stats.total_admins}</p>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-5 border border-line">
              <p className="text-ink-subtle text-xs font-semibold uppercase tracking-wider">Super Admins</p>
              <p className="text-2xl sm:text-3xl font-bold text-brass-700 mt-1.5 tabular-nums">{stats.total_super_admins}</p>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-5 border border-line">
              <p className="text-ink-subtle text-xs font-semibold uppercase tracking-wider">Active</p>
              <p className="text-2xl sm:text-3xl font-bold text-chambers-800 mt-1.5 tabular-nums">{stats.active_admins}</p>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-5 border border-line">
              <p className="text-ink-subtle text-xs font-semibold uppercase tracking-wider">Suspended</p>
              <p className="text-2xl sm:text-3xl font-bold text-oxblood-700 mt-1.5 tabular-nums">{stats.suspended_admins}</p>
            </div>
          </div>
        )}

        {/* Search */}
        <div className="bg-white rounded-xl border border-line p-4">
          <div className="relative">
            <svg className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Filter administrators by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-line rounded-lg text-sm text-ink placeholder-ink-subtle focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 transition-colors"
            />
          </div>
        </div>

        {/* Admins Table - Desktop */}
        <div className="hidden md:block bg-white rounded-xl border border-line overflow-hidden">
          <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line">
            <thead className="bg-canvas/60">
              <tr>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-ink-subtle uppercase tracking-wider">
                  Admin
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-ink-subtle uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-ink-subtle uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-ink-subtle uppercase tracking-wider">
                  Last Login
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-ink-subtle uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-right text-[11px] font-semibold text-ink-subtle uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-line">
              {filteredAdmins.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-ink-subtle">
                    No administrators match your search criteria.
                  </td>
                </tr>
              ) : filteredAdmins.map((admin) => (
                <tr key={admin.id} className="hover:bg-canvas/40 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-semibold text-ink">{admin.name}</div>
                      <div className="text-xs text-ink-subtle">{admin.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-md ${getRoleBadgeColor(admin.role)}`}>
                      {admin.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-md capitalize ${getStatusBadgeColor(admin.status)}`}>
                      {admin.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-ink-muted tabular-nums">
                    {admin.last_login_at ? new Date(admin.last_login_at).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-ink-muted tabular-nums">
                    {new Date(admin.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {admin.id !== currentAdmin.id && (
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => openEditModal(admin)}
                          className="text-chambers-800 hover:text-brass-700 font-semibold text-xs"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleSuspendAdmin(admin.id, admin.status)}
                          className={`font-semibold text-xs ${admin.status === 'active' ? 'text-brass-700 hover:text-brass-600' : 'text-chambers-800 hover:text-chambers-900'}`}
                        >
                          {admin.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          onClick={() => openDeleteModal(admin)}
                          className="text-oxblood-700 hover:text-oxblood-600 font-semibold text-xs"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                    {admin.id === currentAdmin.id && (
                      <span className="text-xs font-medium text-ink-subtle">Current session</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>

        {/* Admins Cards - Mobile */}
        <div className="md:hidden space-y-3">
          {filteredAdmins.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <p className="text-gray-900 font-medium">No admins found</p>
              <p className="text-gray-500 text-sm mt-1">Try adjusting your search or create a new admin.</p>
            </div>
          ) : (
            filteredAdmins.map((admin) => (
              <div key={admin.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900 truncate">{admin.name}</h3>
                    <p className="text-xs text-gray-600 truncate mt-0.5">{admin.email}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 ml-2">
                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getRoleBadgeColor(admin.role)}`}>
                      {admin.role === 'super_admin' ? 'Super' : 'Admin'}
                    </span>
                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusBadgeColor(admin.status)}`}>
                      {admin.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 border-t border-gray-100">
                  <div>
                    <p className="text-xs text-gray-500">Last Login</p>
                    <p className="text-sm font-medium text-gray-900">
                      {admin.last_login_at ? new Date(admin.last_login_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Never'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Created</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(admin.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>

                {admin.id !== currentAdmin.id ? (
                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => openEditModal(admin)}
                      className="flex-1 px-3 py-2 bg-chambers-100 text-chambers-800 hover:bg-chambers-200 rounded-lg font-medium transition text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleSuspendAdmin(admin.id, admin.status)}
                      className={`flex-1 px-3 py-2 rounded-lg font-medium transition text-sm ${
                        admin.status === 'active' 
                          ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' 
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {admin.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                    <button
                      onClick={() => openDeleteModal(admin)}
                      className="flex-1 px-3 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg font-medium transition text-sm"
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-gray-100 text-center">
                    <span className="text-gray-400 italic text-sm">Your Account</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Create Admin Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[9999]" style={{ margin: 0 }}>
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h2 className="text-2xl font-bold mb-4">Create New Admin</h2>
              <form onSubmit={handleCreateAdmin}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chambers-800/20 focus:border-chambers-700"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chambers-800/20 focus:border-chambers-700"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={formData.password}
                        onChange={(e) => {
                          setFormData({ ...formData, password: e.target.value });
                          setPasswordError('');
                        }}
                        className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-chambers-800/20 focus:border-chambers-700 ${
                          passwordError ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                            <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {passwordError && (
                      <p className="text-xs text-red-500 mt-1">{passwordError}</p>
                    )}
                    {formData.password && !passwordError && (
                      <div className="mt-2 space-y-1">
                        <p className="text-xs text-gray-500">Password requirements:</p>
                        <div className="flex items-center gap-1">
                          <span className={`w-3 h-3 rounded-full ${getPasswordStrength(formData.password).hasMinLength ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                          <span className={`text-xs ${getPasswordStrength(formData.password).hasMinLength ? 'text-green-600' : 'text-gray-500'}`}>At least 8 characters</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={`w-3 h-3 rounded-full ${getPasswordStrength(formData.password).hasNumber ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                          <span className={`text-xs ${getPasswordStrength(formData.password).hasNumber ? 'text-green-600' : 'text-gray-500'}`}>Contains a number</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={`w-3 h-3 rounded-full ${getPasswordStrength(formData.password).hasSpecial ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                          <span className={`text-xs ${getPasswordStrength(formData.password).hasSpecial ? 'text-green-600' : 'text-gray-500'}`}>Contains a special character</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Role
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'super_admin' })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chambers-800/20 focus:border-chambers-700"
                    >
                      <option value="admin">Admin</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setFormData({ name: '', email: '', password: '', role: 'admin' });
                      setPasswordError('');
                      setShowPassword(false);
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-chambers-800 text-white rounded-lg hover:bg-chambers-900 transition"
                  >
                    Create Admin
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Admin Modal */}
        {showEditModal && selectedAdmin && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h2 className="text-2xl font-bold mb-4">Edit Admin</h2>
              <form onSubmit={handleUpdateAdmin}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chambers-800/20 focus:border-chambers-700"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chambers-800/20 focus:border-chambers-700"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Password (leave blank to keep unchanged)
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={(e) => {
                          setFormData({ ...formData, password: e.target.value });
                          setPasswordError('');
                        }}
                        className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-chambers-800/20 focus:border-chambers-700 ${
                          passwordError ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                            <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {passwordError && (
                      <p className="text-xs text-red-500 mt-1">{passwordError}</p>
                    )}
                    {formData.password && !passwordError && (
                      <div className="mt-2 space-y-1">
                        <p className="text-xs text-gray-500">Password requirements:</p>
                        <div className="flex items-center gap-1">
                          <span className={`w-3 h-3 rounded-full ${getPasswordStrength(formData.password).hasMinLength ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                          <span className={`text-xs ${getPasswordStrength(formData.password).hasMinLength ? 'text-green-600' : 'text-gray-500'}`}>At least 8 characters</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={`w-3 h-3 rounded-full ${getPasswordStrength(formData.password).hasNumber ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                          <span className={`text-xs ${getPasswordStrength(formData.password).hasNumber ? 'text-green-600' : 'text-gray-500'}`}>Contains a number</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={`w-3 h-3 rounded-full ${getPasswordStrength(formData.password).hasSpecial ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                          <span className={`text-xs ${getPasswordStrength(formData.password).hasSpecial ? 'text-green-600' : 'text-gray-500'}`}>Contains a special character</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Role
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'super_admin' })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chambers-800/20 focus:border-chambers-700"
                    >
                      <option value="admin">Admin</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setSelectedAdmin(null);
                      setFormData({ name: '', email: '', password: '', role: 'admin' });
                      setPasswordError('');
                      setShowPassword(false);
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-chambers-800 text-white rounded-lg hover:bg-chambers-900 transition"
                  >
                    Update Admin
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <ConfirmModal
          isOpen={showDeleteModal}
          onCancel={() => {
            setShowDeleteModal(false);
            setSelectedAdmin(null);
          }}
          onConfirm={handleDeleteAdmin}
          title="Delete Admin"
          message={`Are you sure you want to delete ${selectedAdmin?.name}? This action cannot be undone.`}
          confirmText="Delete"
          type="danger"
        />

        {/* Toast Notification */}
        <Toast
          isOpen={toast.isOpen}
          message={toast.message}
          type={toast.type}
          onClose={closeToast}
        />
    </div>
  );
};

export default AdminManagement;
