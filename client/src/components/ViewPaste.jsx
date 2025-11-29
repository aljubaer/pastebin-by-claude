import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000';

function ViewPaste() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [paste, setPaste] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPaste();
  }, [id]);

  const fetchPaste = async () => {
    try {
      const response = await axios.get(`${API_URL}/content/${id}`);
      setPaste(response.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch paste');
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (paste?.content) {
      navigator.clipboard.writeText(paste.content);
      alert('Content copied to clipboard!');
    }
  };

  const handleNewPaste = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="loading">
        Loading paste...
      </div>
    );
  }

  if (error) {
    return (
      <div className="view-container">
        <div className="error-message">
          <h3>❌ Error</h3>
          <p>{error}</p>
          <div className="action-buttons">
            <button 
              className="btn btn-primary"
              onClick={handleNewPaste}
            >
              Create New Paste
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="view-container">
      <div className="paste-header">
        <h2>📄 Paste Content</h2>
        {paste?.source && (
          <span style={{ 
            fontSize: '12px', 
            color: '#999',
            background: '#f0f0f0',
            padding: '5px 10px',
            borderRadius: '4px'
          }}>
            Source: {paste.source}
          </span>
        )}
      </div>

      <div className="paste-content">
        {paste?.content}
      </div>

      <div className="action-buttons">
        <button 
          className="btn btn-primary"
          onClick={handleCopy}
        >
          Copy Content
        </button>
        <button 
          className="btn btn-secondary"
          onClick={handleNewPaste}
        >
          Create New Paste
        </button>
      </div>
    </div>
  );
}

export default ViewPaste;