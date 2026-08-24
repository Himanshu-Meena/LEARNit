import { Link } from 'react-router-dom';
import { useAdminStats, usePendingUsers, useApproveUser, useRejectUser } from '../../hooks/useAuth';
import {
  Users, BookOpen, Award, FileText, TrendingUp,
  CheckCircle, XCircle, ArrowRight, Clock
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const AdminDashboard = () => {
  const { data: stats, isLoading: loadingStats } = useAdminStats();
  const { data: pendingData, isLoading: loadingPending } = usePendingUsers();
  const approveUser = useApproveUser();
  const rejectUser = useRejectUser();

  if (loadingStats || loadingPending) return <Loader text="Loading dashboard..." />;

  const pendingUsers = pendingData?.users || [];

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="text-gray-600">Overview of your learning management system</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats?.users?.active || 0}</p>
              <p className="text-sm text-gray-500">Active Users</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-accent-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats?.courses?.active || 0}</p>
              <p className="text-sm text-gray-500">Active Courses</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats?.certificates?.total || 0}</p>
              <p className="text-sm text-gray-500">Certificates</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats?.enrollments?.active || 0}</p>
              <p className="text-sm text-gray-500">Active Enrollments</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Enrollment Chart */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Enrollment Overview</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={[
              { name: 'Active', value: stats?.enrollments?.active || 0 },
              { name: 'Completed', value: stats?.enrollments?.completed || 0 },
              { name: 'Total', value: stats?.enrollments?.total || 0 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* User Stats */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">User Distribution</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Active', value: stats?.users?.active || 0 },
                  { name: 'Pending', value: stats?.users?.pending || 0 },
                ]}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label
              >
                <Cell fill="#22c55e" />
                <Cell fill="#f59e0b" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pending Approvals */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-500" />
            Pending Approvals
          </h2>
          <Link to="/admin/users" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {pendingUsers.length === 0 ? (
          <p className="text-gray-500 text-sm">No pending approvals</p>
        ) : (
          <div className="space-y-3">
            {pendingUsers.map((user) => (
              <div key={user._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-primary-700">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                    <Badge variant="info">{user.role}</Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => approveUser.mutate(user._id)}
                    disabled={approveUser.isPending}
                    className="btn-success text-sm flex items-center gap-1"
                  >
                    <CheckCircle className="w-4 h-4" /> Approve
                  </button>
                  <button
                    onClick={() => rejectUser.mutate(user._id)}
                    disabled={rejectUser.isPending}
                    className="btn-danger text-sm flex items-center gap-1"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
