import { useAuth } from '../../context/AuthContext';
import { Clock, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

const PendingApproval = () => {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-blue-100 px-4">
      <div className="w-full max-w-md text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-2xl mb-4">
          <Clock className="w-8 h-8 text-yellow-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Account Pending Approval</h1>
        <p className="text-gray-600 mb-6">
          Your account has been created and is awaiting administrator approval.
          You will be able to log in once your account is approved.
        </p>
        <div className="card">
          <p className="text-sm text-gray-500 mb-4">
            This usually takes 1-2 business days. If you need immediate access,
            please contact your administrator.
          </p>
          <button onClick={logout} className="btn-secondary w-full">
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default PendingApproval;
