import React, { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000';

function CreatePaste() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!content.trim()) {
      setError('Please enter some content');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_URL}/content`, {
        content: content
      });

      setResult(response.data);
      setContent('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create paste');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (result?.shortLink) {
      navigator.clipboard.writeText(result.shortLink);
      alert('Link copied to clipboard!');
    }
  };

  const handleNewPaste = () => {
    setResult(null);
    setContent('');
    setError(null);
  };

  return (
    <div className="container">
      {!result ? (
        <form onSubmit={handleSubmit}>
          <h2 style={{ marginBottom: '20px', color: '#333' }}>Create New Paste</h2>
          
          <textarea
            className="text-editor"
            placeholder="Paste or write your text here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={loading}
          />

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="button-group">
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading || !content.trim()}
            >
              {loading ? 'Creating...' : 'Create Paste'}
            </button>
          </div>
        </form>
      ) : (
        <div className="success-message">
          <h3>✅ Paste Created Successfully!</h3>
          
          <p style={{ marginBottom: '10px' }}>
            Your paste has been created. Share this link:
          </p>

          <div className="link-container">
            <input 
              type="text" 
              className="link-input"
              value={result.shortLink}
              readOnly
            />
            <button 
              className="btn btn-secondary"
              onClick={handleCopyLink}
            >
              Copy Link
            </button>
          </div>

          <div className="button-group" style={{ marginTop: '20px' }}>
            <button 
              className="btn btn-primary"
              onClick={handleNewPaste}
            >
              Create Another Paste
            </button>
            <a 
              href={`/${result.uniqueId}`}
              className="btn btn-secondary"
              style={{ textDecoration: 'none', textAlign: 'center' }}
            >
              View Paste
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default CreatePaste;