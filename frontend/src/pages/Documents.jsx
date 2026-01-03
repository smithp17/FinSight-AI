import { useState, useEffect, useRef } from 'react';
import { documentAPI } from '../services/api';
import { 
  FileText, Upload, Trash2, Loader2, AlertCircle, Search,
  MessageSquare, Send, File, CheckCircle, Clock, X
} from 'lucide-react';

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(null);
  const [asking, setAsking] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const response = await documentAPI.getAll();
      setDocuments(response.data || []);
    } catch (error) {
      console.error('Error loading documents:', error);
    }
    setLoading(false);
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const description = prompt('Enter a description for this document (optional):');
    setUploading(true);
    setError('');

    try {
      await documentAPI.upload(file, description);
      loadDocuments();
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed');
    }
    setUploading(false);
    fileInputRef.current.value = '';
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await documentAPI.delete(id);
      loadDocuments();
      if (selectedDoc?.id === id) setSelectedDoc(null);
    } catch (error) {
      alert('Failed to delete');
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    setAnswer(null);
    try {
      const response = await documentAPI.ask(question, selectedDoc?.id);
      setAnswer(response.data);
    } catch (err) {
      setError('Failed to get answer');
    }
    setAsking(false);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle size={16} className="status-icon success" />;
      case 'PROCESSING': return <Loader2 size={16} className="status-icon spinning" />;
      default: return <AlertCircle size={16} className="status-icon error" />;
    }
  };

  if (loading) {
    return <div className="loading-container"><Loader2 size={48} className="spinning" /></div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1><FileText size={28} /> Documents</h1>
          <p>Upload financial documents and ask AI questions</p>
        </div>
        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleUpload}
            accept=".pdf,.txt"
            hidden
          />
          <button 
            className="btn-primary" 
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 size={20} className="spinning" /> : <><Upload size={20} /> Upload Document</>}
          </button>
        </div>
      </div>

      {error && <div className="error-banner"><AlertCircle size={16} /> {error}</div>}

      <div className="documents-layout">
        <div className="documents-list-section">
          <h3>Your Documents ({documents.length}/10)</h3>
          {documents.length === 0 ? (
            <div className="empty-state">
              <FileText size={48} />
              <p>No documents uploaded yet</p>
              <button className="btn-secondary" onClick={() => fileInputRef.current?.click()}>
                <Upload size={18} /> Upload your first document
              </button>
            </div>
          ) : (
            <div className="documents-list">
              {documents.map((doc) => (
                <div 
                  key={doc.id} 
                  className={`document-item ${selectedDoc?.id === doc.id ? 'selected' : ''}`}
                  onClick={() => setSelectedDoc(doc)}
                >
                  <div className="doc-icon"><File size={24} /></div>
                  <div className="doc-info">
                    <span className="doc-name">{doc.originalFileName}</span>
                    <span className="doc-meta">
                      {getStatusIcon(doc.status)}
                      {doc.status} • {doc.totalChunks || 0} chunks
                    </span>
                  </div>
                  <button 
                    className="btn-icon danger small"
                    onClick={(e) => { e.stopPropagation(); handleDelete(doc.id); }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="documents-qa-section">
          <div className="qa-header">
            <MessageSquare size={20} />
            <h3>Ask AI About Your Documents</h3>
          </div>
          
          {selectedDoc && (
            <div className="selected-doc-badge">
              Asking about: <strong>{selectedDoc.originalFileName}</strong>
              <button onClick={() => setSelectedDoc(null)}><X size={14} /></button>
            </div>
          )}

          <form onSubmit={handleAsk} className="qa-form">
            <div className="qa-input-wrapper">
              <input
                type="text"
                placeholder={selectedDoc ? `Ask about ${selectedDoc.originalFileName}...` : 'Select a document or ask about all...'}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <button type="submit" disabled={asking || !question.trim()}>
                {asking ? <Loader2 size={20} className="spinning" /> : <Send size={20} />}
              </button>
            </div>
          </form>

          {answer && (
            <div className="qa-answer">
              <div className="answer-header">
                <MessageSquare size={18} />
                <span>AI Response</span>
              </div>
              <div className="answer-content">
                {answer.answer}
              </div>
              {answer.sources?.length > 0 && (
                <div className="answer-sources">
                  <span>Sources:</span>
                  {answer.sources.map((source, i) => (
                    <span key={i} className="source-badge">{source.documentName}</span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Documents;