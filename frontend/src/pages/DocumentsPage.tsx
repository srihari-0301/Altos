import React, { useCallback, useEffect, useState } from 'react';
import { FileText, Upload, CheckCircle, AlertTriangle, Send } from 'lucide-react';
import {
  getDocuments,
  createDocument,
  uploadDocument,
  reviewDocument,
  requestDocumentSubmit,
} from '../api/endpoints';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

interface DocumentItem {
  id: number;
  filename: string;
  file_type: string;
  content_text: string;
  extracted_data: Record<string, any>;
  missing_fields: string[];
  suggested_values: Record<string, string>;
  status: string;
  created_at: string;
}

export const DocumentsPage: React.FC = () => {
  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [selected, setSelected] = useState<DocumentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [filename, setFilename] = useState('');
  const [contentText, setContentText] = useState('');
  const [notice, setNotice] = useState('');

  const loadDocs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getDocuments();
      if (Array.isArray(res.data)) {
        setDocs(res.data);
        if (res.data.length > 0) setSelected((prev) => prev || res.data[0]);
      }
    } catch (err) {
      console.error('Failed to load documents', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  const handleAnalyzeText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!filename.trim() || !contentText.trim()) return;
    const res = await createDocument({
      filename: filename.trim(),
      file_type: 'text/plain',
      content_text: contentText.trim(),
    });
    setDocs((prev) => [res.data, ...prev]);
    setSelected(res.data);
    setFilename('');
    setContentText('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await uploadDocument(file);
    setDocs((prev) => [res.data, ...prev]);
    setSelected(res.data);
  };

  const handleReview = async (id: number) => {
    const res = await reviewDocument(id);
    setDocs((prev) => prev.map((d) => (d.id === id ? res.data : d)));
    setSelected(res.data);
    setNotice('Document marked as reviewed.');
  };

  const handleRequestSubmit = async (id: number) => {
    const res = await requestDocumentSubmit(id);
    setNotice(`Form submission queued for human approval (#${res.data.approval_id}).`);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
            <FileText className="text-purple-400" />
            Document & Form Center
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Upload documents, extract key fields, detect missing form info, and review AI suggestions
          </p>
        </div>
        <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-purple-600 hover:bg-purple-500">
          <Upload size={16} />
          Upload File (.txt / .md / .csv)
          <input type="file" accept=".txt,.md,.csv,.json" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>

      {notice && (
        <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 text-sm text-blue-300">
          {notice}
        </div>
      )}

      {/* Paste Document Form */}
      <form
        onSubmit={handleAnalyzeText}
        className="p-4 rounded-xl space-y-3"
        style={{ background: '#161b22', border: '1px solid #30363d' }}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Document name (e.g., visa_form.txt)"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            className="px-3 py-2 rounded-lg text-sm bg-slate-950 border border-slate-800 text-slate-100"
            required
          />
          <input
            type="text"
            placeholder="Paste document or form text..."
            value={contentText}
            onChange={(e) => setContentText(e.target.value)}
            className="md:col-span-2 px-3 py-2 rounded-lg text-sm bg-slate-950 border border-slate-800 text-slate-100"
            required
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #3b82f6)' }}
        >
          Process & Extract Fields
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            {docs.map((doc) => (
              <button
                key={doc.id}
                onClick={() => setSelected(doc)}
                className={`w-full text-left p-4 rounded-xl border transition-colors ${
                  selected?.id === doc.id
                    ? 'bg-purple-500/10 border-purple-500/40'
                    : 'bg-[#161b22] border-[#30363d] hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-100 truncate">{doc.filename}</span>
                  <Badge variant={doc.status === 'reviewed' ? 'success' : 'warning'}>
                    {doc.status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {doc.missing_fields.length} missing field(s)
                </p>
              </button>
            ))}
          </div>

          <div
            className="lg:col-span-2 p-6 rounded-xl space-y-5"
            style={{ background: '#161b22', border: '1px solid #30363d' }}
          >
            {selected ? (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-100">{selected.filename}</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReview(selected.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600/20 text-emerald-300 border border-emerald-500/30"
                    >
                      <CheckCircle size={14} /> Mark Reviewed
                    </button>
                    <button
                      onClick={() => handleRequestSubmit(selected.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600/20 text-blue-300 border border-blue-500/30"
                    >
                      <Send size={14} /> Queue Form Submit
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Extracted Text
                  </h3>
                  <pre className="whitespace-pre-wrap text-sm text-slate-300 bg-slate-950 p-3 rounded-lg border border-slate-800 font-sans">
                    {selected.content_text}
                  </pre>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-1.5">
                      <AlertTriangle size={14} /> Missing Form Fields
                    </h3>
                    {selected.missing_fields.length > 0 ? (
                      <ul className="space-y-1 text-sm text-slate-300">
                        {selected.missing_fields.map((f) => (
                          <li key={f}>• {f}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-emerald-400">All required fields present.</p>
                    )}
                  </div>

                  <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-2">
                      Suggested Form Values
                    </h3>
                    <div className="space-y-1.5 text-sm">
                      {Object.entries(selected.suggested_values || {}).map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-2">
                          <span className="text-slate-400">{k}:</span>
                          <span className="text-slate-200 font-medium">{String(v)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-slate-400 text-sm">Select a document to inspect extracted fields.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
