import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function CreateElectionPage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [position, setPosition] = useState('');
  const [departmentOrTerm, setDepartmentOrTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [allowNota, setAllowNota] = useState(true);
  const [candidates, setCandidates] = useState([
    { name: '', subtitleOrParty: '' },
    { name: '', subtitleOrParty: '' },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const addCandidateRow = () => {
    setCandidates((prev) => [...prev, { name: '', subtitleOrParty: '' }]);
  };

  const removeCandidateRow = (index) => {
    if (candidates.length <= 1) return;
    setCandidates((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCandidate = (index, field, value) => {
    setCandidates((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validCandidates = candidates.filter((c) => c.name.trim().length > 0);
    if (!title.trim() || !position.trim() || !departmentOrTerm.trim() || !startDate || !endDate) {
      setError('Please fill in all required election fields.');
      return;
    }
    if (validCandidates.length < 1) {
      setError('Please add at least one candidate name.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/elections', {
        title: title.trim(),
        position: position.trim(),
        departmentOrTerm: departmentOrTerm.trim(),
        startDate,
        endDate,
        description: description.trim(),
        allowNota,
        status: 'open',
        candidates: validCandidates,
      });
      navigate('/elections');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create election list');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card stack-md">
        <div className="row-between">
          <h1 className="section-title">Create Election List</h1>
          <button
            type="button"
            onClick={() => navigate('/admin/dashboard')}
            className="btn btn-secondary btn-sm"
          >
            ← Back
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit} className="stack-md">
          <div className="form-group">
            <label className="form-label">Election Title *</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. College President 2026"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Position *</label>
            <input
              type="text"
              className="form-input"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="e.g. Student Body President"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Department / Term *</label>
            <input
              type="text"
              className="form-input"
              value={departmentOrTerm}
              onChange={(e) => setDepartmentOrTerm(e.target.value)}
              placeholder="e.g. All Departments • Fall 2026"
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Start Date *</label>
              <input
                type="date"
                className="form-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">End Date *</label>
              <input
                type="date"
                className="form-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description / Rules</label>
            <textarea
              rows={2}
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief guidelines or eligibility details..."
            />
          </div>

          <div className="stack-sm">
            <div className="row-between">
              <span className="form-label">Candidates *</span>
              <button
                type="button"
                onClick={addCandidateRow}
                className="btn btn-soft btn-sm"
              >
                + Add Candidate
              </button>
            </div>

            {candidates.map((cand, index) => (
              <div key={index} className="candidate-builder-box">
                <div className="row-center">
                  <input
                    type="text"
                    className="form-input"
                    value={cand.name}
                    onChange={(e) => updateCandidate(index, 'name', e.target.value)}
                    placeholder={`Candidate ${index + 1} Name`}
                  />
                  {candidates.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCandidateRow(index)}
                      className="btn btn-danger btn-sm"
                    >
                      ✕
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  className="form-input"
                  value={cand.subtitleOrParty}
                  onChange={(e) => updateCandidate(index, 'subtitleOrParty', e.target.value)}
                  placeholder="Department / Slogan / Party (optional)"
                />
              </div>
            ))}
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={allowNota}
              onChange={(e) => setAllowNota(e.target.checked)}
            />
            Include NOTA (None of the Above) option on ballot
          </label>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Election List ✓'}
          </button>
        </form>
      </div>
    </div>
  );
}
