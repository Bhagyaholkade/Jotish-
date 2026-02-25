import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Navbar from '../components/Navbar';
import './PhotoResultPage.css';

export default function PhotoResultPage() {
  const { capturedPhoto, setCapturedPhoto } = useApp();
  const navigate = useNavigate();

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = capturedPhoto;
    a.download = `photo_${Date.now()}.jpg`;
    a.click();
  };

  const handleRetake = () => {
    setCapturedPhoto(null);
    navigate(-1);
  };

  return (
    <div className="page-bg">
      <Navbar />
      <div className="photo-container">
        <button className="back-btn" onClick={() => navigate('/list')}>← Back to List</button>
        <h2 className="photo-title">✦ <span>Captured</span> Photo</h2>

        {capturedPhoto ? (
          <div className="photo-card">
            <div className="photo-wrapper">
              <img src={capturedPhoto} alt="Captured" className="captured-img" />
            </div>
            <div className="photo-actions">
              <button className="btn-download" onClick={handleDownload}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Download
              </button>
              <button className="btn-retake" onClick={handleRetake}>
                Retake Photo
              </button>
              <button className="btn-back-list" onClick={() => navigate('/list')}>
                Back to List
              </button>
            </div>
          </div>
        ) : (
          <div className="no-photo">
            <p>No photo captured yet.</p>
            <button className="btn-back-list" onClick={() => navigate('/list')}>Go to List</button>
          </div>
        )}
      </div>
    </div>
  );
}
