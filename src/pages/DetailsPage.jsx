import { useLocation, useNavigate } from 'react-router-dom';
import { useRef, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import Navbar from '../components/Navbar';
import './DetailsPage.css';

export default function DetailsPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { setCapturedPhoto } = useApp();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const row = state?.row || {};
  const entries = Object.entries(row);

  const startCamera = useCallback(async () => {
    setCameraError('');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(s);
      setCameraOn(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = s;
      }, 100);
    } catch {
      setCameraError('Camera access denied or not available.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    stream?.getTracks().forEach(t => t.stop());
    setStream(null);
    setCameraOn(false);
    if (videoRef.current) videoRef.current.srcObject = null;
  }, [stream]);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedPhoto(dataUrl);
    stopCamera();
    navigate('/photo-result');
  }, [setCapturedPhoto, stopCamera, navigate]);

  if (!state?.row) {
    return (
      <div className="page-bg">
        <Navbar />
        <div className="details-container">
          <p style={{ color: 'rgba(255,255,255,0.5)', textAlign: 'center', paddingTop: '4rem' }}>
            No record selected.{' '}
            <span className="back-link" onClick={() => navigate('/list')}>Go back</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-bg">
      <Navbar />
      <div className="details-container">
        <button className="back-btn" onClick={() => navigate('/list')}>← Back to List</button>

        <div className="details-grid">
          {/* Info Card */}
          <div className="info-card">
            <div className="card-header">
              <div className="avatar">{String(row.name || row.employee_name || 'E')[0].toUpperCase()}</div>
              <div>
                <h2>{row.name || row.employee_name || 'Employee Details'}</h2>
                <span className="badge">{row.position || row.department || row.designation || ''}</span>
              </div>
            </div>
            <div className="info-grid">
              {entries.map(([key, val]) => (
                <div key={key} className="info-item">
                  <span className="info-label">{key.replace(/_/g, ' ')}</span>
                  <span className="info-value">{val ?? '-'}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Camera Card */}
          <div className="camera-card">
            <h3>Capture Photo</h3>
            <p className="camera-hint">Take a photo associated with this record.</p>

            {cameraError && <p className="camera-error">{cameraError}</p>}

            {cameraOn ? (
              <div className="camera-view">
                <video ref={videoRef} autoPlay playsInline className="camera-video" />
                <div className="camera-controls">
                  <button className="btn-capture" onClick={capturePhoto}>
                    <span className="capture-dot" />
                    Capture
                  </button>
                  <button className="btn-cancel-cam" onClick={stopCamera}>Cancel</button>
                </div>
              </div>
            ) : (
              <button className="btn-start-cam" onClick={startCamera}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
                Open Camera
              </button>
            )}
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </div>
        </div>
      </div>
    </div>
  );
}
