import { useMyCertificates } from '../../hooks/useAuth';
import { Award, Download, ExternalLink } from 'lucide-react';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const MyCertificates = () => {
  const { data: certificates, isLoading } = useMyCertificates();

  if (isLoading) return <Loader text="Loading certificates..." />;

  return (
    <div className="page-container">
      <h1 className="page-title">My Certificates</h1>

      {!certificates || certificates.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates yet"
          description="Complete courses to earn certificates"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert) => (
            <div key={cert._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Award className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{cert.courseId?.title}</h3>
                  <p className="text-sm text-gray-500">{cert.courseId?.subject}</p>
                </div>
              </div>
              <div className="text-sm text-gray-500 space-y-1 mb-4">
                <p>Certificate No: {cert.certificateNumber}</p>
                <p>Issued: {new Date(cert.issuedAt).toLocaleDateString()}</p>
              </div>
              {cert.fileUrl && (
                <a
                  href={cert.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Certificate
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCertificates;
