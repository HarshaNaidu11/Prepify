import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import {
  BuildingOfficeIcon,
  PlusIcon,
  ClipboardDocumentCheckIcon,
  BriefcaseIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

const FAANG_BRIEFS = {
  Meta: {
    values: ['Move fast', 'Focus on long-term impact', 'Be direct and respectful', 'Build awesome things'],
    techStack: ['React', 'GraphQL', 'Hack/PHP', 'Python', 'MySQL'],
    rounds: ['Recruiter Screening', 'Coding Rounds', 'System Design', 'Behavioral']
  },
  Amazon: {
    values: ['Customer Obsession', 'Ownership', 'Bias for Action', 'Dive Deep'],
    techStack: ['Java', 'AWS', 'DynamoDB', 'Microservices', 'Python'],
    rounds: ['Recruiter Screening', 'Online Assessment', 'Technical Loop', 'Bar Raiser']
  },
  Apple: {
    values: ['Innovation', 'Craftsmanship', 'Privacy', 'Cross-functional collaboration'],
    techStack: ['Swift', 'Objective-C', 'C++', 'Python', 'Metal'],
    rounds: ['Recruiter Screening', 'Technical Interviews', 'Team Match', 'Final Round']
  },
  Netflix: {
    values: ['Judgment', 'Communication', 'Curiosity', 'Impact'],
    techStack: ['Java', 'Kotlin', 'Node.js', 'AWS', 'Kafka'],
    rounds: ['Recruiter Screening', 'Technical Interviews', 'Architecture/System Design', 'Culture Fit']
  },
  Google: {
    values: ['Focus on user', 'Think 10x', 'Respect and inclusion', 'Technical excellence'],
    techStack: ['C++', 'Go', 'Java', 'Python', 'Borg/Kubernetes'],
    rounds: ['Recruiter Screening', 'Coding Interviews', 'Googliness', 'Team Matching']
  }
};

const FAANG_KEYS = Object.keys(FAANG_BRIEFS);

const getCompanyKey = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('meta') || n.includes('facebook')) return 'Meta';
  if (n.includes('amazon')) return 'Amazon';
  if (n.includes('apple')) return 'Apple';
  if (n.includes('netflix')) return 'Netflix';
  if (n.includes('google')) return 'Google';
  return null;
};

const getLifecycleFromInterview = (interview) => {
  if (
    interview.status === 'completed' ||
    ['selected', 'rejected', 'on hold', 'next round'].includes(interview.result)
  ) {
    return 'Outcome';
  }
  if (['hr', 'behavioral', 'managerial'].includes(interview.round)) return 'HR';
  if (['technical', 'final'].includes(interview.round)) return 'Technical';
  if (interview.round === 'screening') return 'Screening';
  return 'Applied';
};

const Companies = () => {
  const location = useLocation();
  const isInterviewsView = location.pathname === '/interviews';
  const [companies, setCompanies] = useState([]);
  const [extraCompanies, setExtraCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingCompany, setAddingCompany] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [interviewForm, setInterviewForm] = useState({
    position: 'Software Engineer',
    lifecycle: 'Applied',
    date: '',
    interviewType: 'video',
    result: 'pending',
    notes: ''
  });
  const [checklist, setChecklist] = useState([]);
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [starNotes, setStarNotes] = useState({ situation: '', task: '', action: '', result: '' });
  const [reflection, setReflection] = useState({ questionsAsked: '', confidenceLevel: '3' });
  const [workspaceSaving, setWorkspaceSaving] = useState(false);
  const [briefForm, setBriefForm] = useState({ coreValues: '', techStack: '', interviewRounds: '' });
  const [briefSaving, setBriefSaving] = useState(false);

  const allCompanies = useMemo(() => [...companies, ...extraCompanies], [companies, extraCompanies]);
  const selectedCompany = allCompanies.find((c) => c._id === selectedCompanyId) || null;
  const selectedCompanyKey = selectedCompany ? getCompanyKey(selectedCompany.name) : null;
  const selectedBrief = selectedCompanyKey ? FAANG_BRIEFS[selectedCompanyKey] : null;
  const isAdditionalCompany = selectedCompany && !selectedCompanyKey;

  const lifecycleOptions = ['Applied', 'Screening', 'Technical', 'HR', 'Outcome'];

  const loadData = async () => {
    try {
      setLoading(true);
      const [companiesRes, interviewsRes, allCompaniesRes] = await Promise.all([
        api.get('/api/companies?faang=true&limit=50'),
        api.get('/api/interviews?limit=100'),
        api.get('/api/companies?limit=200')
      ]);
      const list = companiesRes.data.companies || [];
      const allList = allCompaniesRes.data.companies || [];
      const additionalList = allList.filter((company) => !getCompanyKey(company.name));
      setCompanies(list);
      setExtraCompanies(additionalList);
      setInterviews(interviewsRes.data.interviews || []);
      if (!selectedCompanyId && list.length) {
        setSelectedCompanyId(list[0]._id);
      } else if (selectedCompanyId) {
        const stillExists = [...list, ...additionalList].some((c) => c._id === selectedCompanyId);
        if (!stillExists && list.length) setSelectedCompanyId(list[0]._id);
      }
    } catch (error) {
      toast.error('Failed to load FAANG Prep Hub');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const loadWorkspace = async () => {
      if (!selectedCompany?.name) return;
      try {
        const response = await api.get(`/api/interviews/workspace/${encodeURIComponent(selectedCompany.name)}`);
        const ws = response.data.workspace;
        setChecklist(ws?.checklist || []);
        setStarNotes(ws?.starNotes || { situation: '', task: '', action: '', result: '' });
        setReflection({
          questionsAsked: ws?.reflection?.questionsAsked || '',
          confidenceLevel: String(ws?.reflection?.confidenceLevel || 3)
        });
      } catch (_e) {
        setChecklist([]);
        setStarNotes({ situation: '', task: '', action: '', result: '' });
        setReflection({ questionsAsked: '', confidenceLevel: '3' });
      }
    };
    loadWorkspace();
  }, [selectedCompany?.name]);

  useEffect(() => {
    if (!selectedCompany) return;
    if (selectedCompanyKey) return;
    const coreValues = (selectedCompany.brief?.coreValues || []).join('\n');
    const techStack = (selectedCompany.brief?.techStack || []).join('\n');
    const interviewRounds =
      (selectedCompany.brief?.interviewRounds || selectedCompany.preparation?.interviewProcess?.map((r) => r.round) || []).join('\n');
    setBriefForm({ coreValues, techStack, interviewRounds });
  }, [selectedCompanyId, selectedCompanyKey, selectedCompany]);

  const saveAdditionalBrief = async () => {
    if (!selectedCompany || selectedCompanyKey) return;
    try {
      setBriefSaving(true);
      const toList = (text) =>
        text
          .split('\n')
          .map((v) => v.trim())
          .filter(Boolean);
      await api.put(`/api/companies/${selectedCompany._id}/brief`, {
        coreValues: toList(briefForm.coreValues),
        techStack: toList(briefForm.techStack),
        interviewRounds: toList(briefForm.interviewRounds)
      });
      toast.success('Company brief updated');
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update company brief');
    } finally {
      setBriefSaving(false);
    }
  };

  const persistWorkspace = async (nextChecklist, nextStarNotes, nextReflection) => {
    if (!selectedCompany?.name) return;
    try {
      setWorkspaceSaving(true);
      await api.put(`/api/interviews/workspace/${encodeURIComponent(selectedCompany.name)}`, {
        checklist: nextChecklist ?? checklist,
        starNotes: nextStarNotes ?? starNotes,
        reflection: {
          ...(nextReflection ?? reflection),
          confidenceLevel: Number((nextReflection ?? reflection).confidenceLevel || 3)
        }
      });
    } catch (_e) {
      toast.error('Failed to save workspace');
    } finally {
      setWorkspaceSaving(false);
    }
  };

  const handleAddCompany = async (e) => {
    e.preventDefault();
    if (!newCompanyName.trim()) return;
    try {
      await api.post('/api/companies', { name: newCompanyName.trim() });
      toast.success('Company added. FAANG view will still show only FAANG entries.');
      setNewCompanyName('');
      setAddingCompany(false);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add company');
    }
  };

  const handleCreateInterview = async (e) => {
    e.preventDefault();
    if (!selectedCompany) return;
    try {
      await api.post('/api/interviews', {
        company: selectedCompany.name,
        position: interviewForm.position,
        round:
          interviewForm.lifecycle === 'Screening'
            ? 'screening'
            : interviewForm.lifecycle === 'Technical'
            ? 'technical'
            : interviewForm.lifecycle === 'HR'
            ? 'hr'
            : interviewForm.lifecycle === 'Outcome'
            ? 'final'
            : 'other',
        date: interviewForm.date,
        interviewType: interviewForm.interviewType,
        status: interviewForm.lifecycle === 'Outcome' ? 'completed' : 'scheduled',
        result: interviewForm.lifecycle === 'Outcome' ? interviewForm.result : 'pending',
        notes: interviewForm.notes
      });
      toast.success('Interview card added to war room');
      setShowInterviewModal(false);
      setInterviewForm({
        position: 'Software Engineer',
        lifecycle: 'Applied',
        date: '',
        interviewType: 'video',
        result: 'pending',
        notes: ''
      });
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add interview');
    }
  };

  const companyInterviews = useMemo(() => {
    if (!selectedCompany) return [];
    return interviews.filter((i) => i.company?.toLowerCase() === selectedCompany.name.toLowerCase());
  }, [interviews, selectedCompany]);

  const handleInterviewAction = async (interview, action) => {
    try {
      const current = getLifecycleFromInterview(interview);
      let payload = {};

      if (action === 'next') {
        if (current === 'Applied') {
          payload = { round: 'screening', status: 'scheduled', result: 'pending' };
        } else if (current === 'Screening') {
          payload = { round: 'technical', status: 'scheduled', result: 'pending' };
        } else if (current === 'Technical') {
          payload = { round: 'hr', status: 'scheduled', result: 'pending' };
        } else if (current === 'HR') {
          // Move to outcome as selected if candidate clears final stage
          payload = { round: 'final', status: 'completed', result: 'selected' };
        } else {
          return;
        }
      } else if (action === 'reject') {
        // Any failed stage should immediately appear in Outcome as rejected
        if (current === 'HR') {
          payload = { round: 'final', status: 'completed', result: 'rejected' };
        } else {
          payload = { status: 'completed', result: 'rejected' };
        }
      }

      await api.put(`/api/interviews/${interview._id}`, payload);
      toast.success(action === 'next' ? 'Moved to next round' : 'Marked as rejected');
      loadData();
    } catch (error) {
      toast.error('Failed to update interview round');
    }
  };

  const kanban = useMemo(() => {
    const columns = { Applied: [], Screening: [], Technical: [], HR: [], Outcome: [] };
    companyInterviews.forEach((i) => {
      const lifecycle = getLifecycleFromInterview(i);
      columns[lifecycle].push(i);
    });
    return columns;
  }, [companyInterviews]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${isInterviewsView ? 'py-4' : 'py-8'}`}>
      <div className={`${isInterviewsView ? 'max-w-[120rem]' : 'max-w-7xl'} mx-auto px-4 sm:px-6 lg:px-8`}>
        <div className={isInterviewsView ? 'mb-4' : 'mb-6'}>
          <h1 className="text-3xl font-bold text-gray-900">FAANG Prep Hub</h1>
          <p className="text-gray-600 mt-2">Company research and interview tracking in one place.</p>
        </div>

        <div className={`grid grid-cols-1 ${isInterviewsView ? 'xl:grid-cols-12 lg:grid-cols-12' : 'lg:grid-cols-3'} ${isInterviewsView ? 'gap-4' : 'gap-6'}`}>
          <div className={isInterviewsView ? 'lg:col-span-3 xl:col-span-3' : 'lg:col-span-1'}>
            <div
              className={`bg-white rounded-lg shadow p-4 ${
                isInterviewsView ? 'lg:sticky lg:top-20 lg:h-[calc(100vh-7rem)] lg:flex lg:flex-col' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">FAANG Companies</h3>
                <button
                  onClick={() => setAddingCompany((v) => !v)}
                  className="inline-flex items-center px-3 py-1.5 text-sm bg-primary-600 text-white rounded-md hover:bg-primary-700"
                >
                  <PlusIcon className="w-4 h-4 mr-1" />
                  Add Company
                </button>
              </div>
              {addingCompany && (
                <form onSubmit={handleAddCompany} className="mb-3 flex gap-2">
                  <input
                    value={newCompanyName}
                    onChange={(e) => setNewCompanyName(e.target.value)}
                    placeholder="Company name"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <button type="submit" className="px-3 py-2 text-sm bg-gray-900 text-white rounded-md">Save</button>
                </form>
              )}
              <div className={`space-y-2 ${isInterviewsView ? 'lg:flex-1 lg:overflow-y-auto pr-1' : ''}`}>
                {companies.map((company) => (
                  <button
                    key={company._id}
                    onClick={() => setSelectedCompanyId(company._id)}
                    className={`w-full text-left px-3 py-2 rounded-md border ${
                      selectedCompanyId === company._id ? 'bg-primary-50 border-primary-300 text-primary-700' : 'bg-white border-gray-200'
                    }`}
                  >
                    {getCompanyKey(company.name) || company.name}
                  </button>
                ))}
                {extraCompanies.length > 0 && (
                  <>
                    <div className="pt-3 mt-2 border-t border-gray-200">
                      <h4 className="text-xs font-semibold tracking-wide text-gray-500 uppercase mb-2">
                        Additional Companies
                      </h4>
                      <div className="space-y-2">
                        {extraCompanies.map((company) => (
                          <button
                            key={company._id}
                            onClick={() => setSelectedCompanyId(company._id)}
                            className={`w-full text-left px-3 py-2 rounded-md border ${
                              selectedCompanyId === company._id
                                ? 'bg-primary-50 border-primary-300 text-primary-700'
                                : 'bg-white border-gray-200'
                            }`}
                          >
                            {company.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className={`${isInterviewsView ? 'lg:col-span-9 xl:col-span-9' : 'lg:col-span-2'} ${isInterviewsView ? 'space-y-4' : 'space-y-6'}`}>
            {!selectedCompany ? (
              <div className="bg-white rounded-lg shadow p-8 text-center text-gray-600">Select a company to start.</div>
            ) : (
              <>
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Company Brief - {selectedCompanyKey || selectedCompany.name}</h2>
                  {isAdditionalCompany ? (
                    <div>
                      <div className={`grid grid-cols-1 ${isInterviewsView ? 'xl:grid-cols-3 lg:grid-cols-3 md:grid-cols-2' : 'md:grid-cols-3'} gap-4`}>
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Core Values (one per line)</h4>
                          <textarea
                            rows={6}
                            value={briefForm.coreValues}
                            onChange={(e) => setBriefForm((p) => ({ ...p, coreValues: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                          />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Tech Stack (one per line)</h4>
                          <textarea
                            rows={6}
                            value={briefForm.techStack}
                            onChange={(e) => setBriefForm((p) => ({ ...p, techStack: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                          />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Typical Interview Rounds (one per line)</h4>
                          <textarea
                            rows={6}
                            value={briefForm.interviewRounds}
                            onChange={(e) => setBriefForm((p) => ({ ...p, interviewRounds: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                          />
                        </div>
                      </div>
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={saveAdditionalBrief}
                          className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                        >
                          {briefSaving ? 'Saving...' : 'Save Company Brief'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className={`grid grid-cols-1 ${isInterviewsView ? 'xl:grid-cols-3 lg:grid-cols-3 md:grid-cols-2' : 'md:grid-cols-3'} gap-4`}>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Core Values</h4>
                        <ul className="space-y-1 text-sm text-gray-700">
                          {(selectedBrief?.values || ['Data not available']).map((v) => <li key={v}>• {v}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Tech Stack</h4>
                        <div className="flex flex-wrap gap-2">
                          {(selectedBrief?.techStack || ['N/A']).map((t) => (
                            <span key={t} className="text-xs bg-gray-100 px-2 py-1 rounded-full">{t}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Typical Rounds</h4>
                        <ul className="space-y-1 text-sm text-gray-700">
                          {(selectedBrief?.rounds || selectedCompany.preparation?.interviewProcess?.map((r) => r.round) || ['N/A']).map((r) => <li key={r}>• {r}</li>)}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Interview War Room</h3>
                    <button
                      onClick={() => setShowInterviewModal(true)}
                      className="inline-flex items-center px-3 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                    >
                      <PlusIcon className="w-4 h-4 mr-1" />
                      Add Interview Card
                    </button>
                  </div>
                  <div className={`grid grid-cols-1 ${isInterviewsView ? 'xl:grid-cols-5 lg:grid-cols-5 md:grid-cols-3' : 'md:grid-cols-5'} gap-3`}>
                    {Object.keys(kanban).map((col) => (
                      <div
                        key={col}
                        className={`rounded-xl p-3 min-h-[220px] border ${
                          col === 'Applied'
                            ? 'bg-blue-50 border-blue-200'
                            : col === 'Screening'
                            ? 'bg-violet-50 border-violet-200'
                            : col === 'Technical'
                            ? 'bg-amber-50 border-amber-200'
                            : col === 'HR'
                            ? 'bg-emerald-50 border-emerald-200'
                            : 'bg-rose-50 border-rose-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-semibold text-gray-900">{col}</h4>
                          <span className="text-xs px-2 py-0.5 bg-white rounded-full border border-gray-200">{kanban[col].length}</span>
                        </div>
                        <div className="space-y-2">
                          {kanban[col].length === 0 ? (
                            <p className="text-xs text-gray-500">No cards</p>
                          ) : kanban[col].map((item) => (
                            <div key={item._id} className="bg-white border border-gray-200 rounded-lg p-2 text-xs shadow-sm">
                              <div className="font-medium text-gray-900">{item.position || 'SDE'}</div>
                              <div className="text-gray-600 capitalize mt-1">{item.round}</div>
                              <div className="text-gray-500 mt-1">{new Date(item.date).toLocaleDateString()}</div>
                              {col === 'Outcome' ? (
                                <div className="mt-2">
                                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                    item.result === 'selected'
                                      ? 'bg-green-100 text-green-700'
                                      : item.result === 'rejected'
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-gray-100 text-gray-700'
                                  }`}>
                                    {item.result || 'completed'}
                                  </span>
                                  <div className="text-[10px] text-gray-500 mt-1">
                                    {item.result === 'rejected' ? `Rejected at ${item.round}` : `Final status: ${item.round}`}
                                  </div>
                                </div>
                              ) : (
                                <div className="mt-2 flex gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleInterviewAction(item, 'next')}
                                    className="px-2 py-1 bg-primary-600 text-white rounded text-[10px] hover:bg-primary-700"
                                  >
                                    Next Round
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleInterviewAction(item, 'reject')}
                                    className="px-2 py-1 bg-red-600 text-white rounded text-[10px] hover:bg-red-700"
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`grid grid-cols-1 ${isInterviewsView ? 'xl:grid-cols-3 lg:grid-cols-3 md:grid-cols-2' : 'md:grid-cols-2'} gap-6`}>
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                      <ClipboardDocumentCheckIcon className="w-5 h-5 mr-2" />
                      Pre-Interview Checklist
                    </h3>
                    <div className="space-y-2 mb-3">
                      {checklist.map((item, idx) => (
                        <label key={`${item.text}-${idx}`} className="flex items-center justify-between text-sm text-gray-700 bg-gray-50 rounded-md px-2 py-1.5">
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              checked={item.done}
                              onChange={(e) => {
                                const next = checklist.map((c, i) => (i === idx ? { ...c, done: e.target.checked } : c));
                                setChecklist(next);
                                persistWorkspace(next, null, null);
                              }}
                              className="mr-2"
                            />
                            {item.text}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const next = checklist.filter((_, i) => i !== idx);
                              setChecklist(next);
                              persistWorkspace(next, null, null);
                            }}
                            className="text-xs text-red-500 hover:text-red-600"
                          >
                            remove
                          </button>
                        </label>
                      ))}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newChecklistItem.trim()) return;
                        const next = [...checklist, { text: newChecklistItem.trim(), done: false }];
                        setChecklist(next);
                        setNewChecklistItem('');
                        persistWorkspace(next, null, null);
                      }}
                      className="flex gap-2"
                    >
                      <input
                        value={newChecklistItem}
                        onChange={(e) => setNewChecklistItem(e.target.value)}
                        placeholder="Add checklist item"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      />
                      <button type="submit" className="px-3 py-2 text-sm bg-primary-600 text-white rounded-md hover:bg-primary-700">
                        Add
                      </button>
                    </form>
                    <button
                      type="button"
                      onClick={() => persistWorkspace()}
                      className="mt-3 text-xs text-gray-600 inline-flex items-center"
                    >
                      <SparklesIcon className="w-3 h-3 mr-1" />
                      {workspaceSaving ? 'Saving...' : 'Save checklist'}
                    </button>
                  </div>

                  <div className={`${isInterviewsView ? 'xl:col-span-2 lg:col-span-2' : ''} bg-white rounded-lg shadow p-6`}>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Reflection Form</h3>
                    <textarea
                      value={reflection.questionsAsked}
                      onChange={(e) => {
                        const next = { ...reflection, questionsAsked: e.target.value };
                        setReflection(next);
                      }}
                      rows={4}
                      placeholder="Questions asked in interview..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md mb-3"
                    />
                    <label className="text-sm text-gray-700">Confidence Level (1-5)</label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={reflection.confidenceLevel}
                      onChange={(e) => {
                        const next = { ...reflection, confidenceLevel: e.target.value };
                        setReflection(next);
                      }}
                      className="w-full"
                    />
                    <button
                      type="button"
                      onClick={() => persistWorkspace(null, null, reflection)}
                      className="mt-3 text-xs text-gray-600 inline-flex items-center"
                    >
                      <SparklesIcon className="w-3 h-3 mr-1" />
                      {workspaceSaving ? 'Saving...' : 'Save reflection'}
                    </button>
                  </div>
                </div>

                  <div className={`bg-white rounded-lg shadow p-6 ${isInterviewsView ? 'xl:col-span-2 lg:col-span-2' : ''}`}>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                    <BriefcaseIcon className="w-5 h-5 mr-2" />
                    STAR Notes
                  </h3>
                  <div className={`grid grid-cols-1 ${isInterviewsView ? 'md:grid-cols-2 lg:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
                    {[
                      ['situation', 'Situation'],
                      ['task', 'Task'],
                      ['action', 'Action'],
                      ['result', 'Result']
                    ].map(([key, label]) => (
                      <div key={key}>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                        <textarea
                          rows={3}
                          value={starNotes[key]}
                          onChange={(e) => {
                            const next = { ...starNotes, [key]: e.target.value };
                            setStarNotes(next);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => persistWorkspace(null, starNotes, null)}
                    className="mt-4 text-xs text-gray-600 inline-flex items-center"
                  >
                    <SparklesIcon className="w-3 h-3 mr-1" />
                    {workspaceSaving ? 'Saving...' : 'Save STAR notes'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {showInterviewModal && selectedCompany && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-xl w-full">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Add Interview - {selectedCompany.name}</h2>
              <form onSubmit={handleCreateInterview} className="space-y-3">
                <input
                  value={interviewForm.position}
                  onChange={(e) => setInterviewForm((p) => ({ ...p, position: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Position"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={interviewForm.lifecycle}
                    onChange={(e) => setInterviewForm((p) => ({ ...p, lifecycle: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    {lifecycleOptions.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                  <input
                    type="datetime-local"
                    required
                    value={interviewForm.date}
                    onChange={(e) => setInterviewForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <textarea
                  rows={3}
                  value={interviewForm.notes}
                  onChange={(e) => setInterviewForm((p) => ({ ...p, notes: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Notes"
                />
                {interviewForm.lifecycle === 'Outcome' && (
                  <select
                    value={interviewForm.result}
                    onChange={(e) => setInterviewForm((p) => ({ ...p, result: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="selected">Selected</option>
                    <option value="rejected">Rejected</option>
                    <option value="on hold">On Hold</option>
                    <option value="next round">Next Round</option>
                  </select>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowInterviewModal(false)} className="px-4 py-2 border border-gray-300 rounded-md">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Companies;
