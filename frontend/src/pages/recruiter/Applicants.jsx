import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const Applicants = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [job, setJob] = useState(null);
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal States
    const [resumeUrl, setResumeUrl] = useState(null); // If set, shows resume modal
    const [selectedApp, setSelectedApp] = useState(null); // If set, shows status update modal
    const [statusForm, setStatusForm] = useState({ status: '', interviewDate: '', message: '' });

    useEffect(() => {
        fetchJobAndApplicants();
    }, [id]);

    const fetchJobAndApplicants = async () => {
        try {
            const [jobRes, applicantsRes] = await Promise.all([
                api.get(`/jobs/${id}`),
                api.get(`/applications/job/${id}`),
            ]);

            setJob(jobRes.data.data);
            setApplicants(applicantsRes.data.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const openStatusModal = (app) => {
        setSelectedApp(app);
        setStatusForm({
            status: app.status,
            interviewDate: app.interviewDate ? new Date(app.interviewDate).toISOString().slice(0, 16) : '',
            message: app.message || ''
        });
    };

    const handleStatusSubmit = async (e) => {
        e.preventDefault();
        if (!selectedApp) return;

        try {
            const payload = {
                status: statusForm.status,
                interviewDate: statusForm.status === 'Interview' ? statusForm.interviewDate : null,
                message: statusForm.message
            };

            await api.put(`/applications/${selectedApp._id}/status`, payload);

            setApplicants(prev =>
                prev.map(app =>
                    app._id === selectedApp._id ? { ...app, ...payload } : app
                )
            );
            setSelectedApp(null); // Close modal
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Applied': return 'bg-blue-100 text-blue-800';
            case 'Interview': return 'bg-amber-100 text-amber-800';
            case 'Hired': return 'bg-green-100 text-green-800';
            case 'Rejected': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-indigo-600"></div>
            </div>
        );
    }

    if (!job) return <div className="text-center p-10">Job not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6 sm:p-10">
            <div className="max-w-7xl mx-auto">
                <button
                    onClick={() => navigate('/recruiter/jobs')}
                    className="mb-8 text-gray-600 hover:text-gray-900 font-semibold flex items-center gap-2"
                >
                    &larr; Back to Jobs
                </button>

                {/* Header */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
                    <p className="text-gray-500 text-lg">{job.company} &bull; {applicants.length} Applicants</p>
                </div>

                {/* Applicants Grid */}
                {applicants.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
                        <p className="text-gray-500 text-xl">No applicants yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {applicants.map((app) => (
                            <div key={app._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-6 w-full">
                                    <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xl">
                                        {app.candidate?.name?.charAt(0)}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold text-gray-900">{app.candidate?.name}</h3>
                                        <p className="text-gray-500 mb-2">{app.candidate?.email}</p>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusColor(app.status)}`}>
                                                {app.status}
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                Applied: {new Date(app.appliedAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 w-full md:w-auto mt-4 md:mt-0">
                                    <button
                                        onClick={() => setResumeUrl(app.resumeUrl)}
                                        className="p-3 text-gray-500 hover:text-indigo-600 bg-gray-50 hover:bg-indigo-50 rounded-xl transition-all border border-transparent hover:border-indigo-100"
                                        title="View Resume"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => openStatusModal(app)}
                                        className="p-3 text-gray-500 hover:text-indigo-600 bg-gray-50 hover:bg-indigo-50 rounded-xl transition-all border border-transparent hover:border-indigo-100"
                                        title="Update Status"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Resume Modal */}
            {resumeUrl && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center p-4 border-b">
                            <h3 className="text-lg font-bold text-gray-900">Resume Viewer</h3>
                            <button onClick={() => setResumeUrl(null)} className="text-gray-500 hover:text-gray-900">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <div className="flex-1 bg-gray-100 p-0">
                            <iframe src={resumeUrl} className="w-full h-full" title="Resume" />
                        </div>
                    </div>
                </div>
            )}

            {/* Status Update Modal */}
            {selectedApp && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-bold text-gray-900">Update Application</h3>
                            <button onClick={() => setSelectedApp(null)} className="text-gray-400 hover:text-gray-600">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <form onSubmit={handleStatusSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Status</label>
                                <select
                                    value={statusForm.status}
                                    onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                >
                                    <option value="Applied">Applied</option>
                                    <option value="Interview">Interview</option>
                                    <option value="Hired">Hired</option>
                                    <option value="Rejected">Rejected</option>
                                </select>
                            </div>

                            {statusForm.status === 'Interview' && (
                                <div className="animate-in slide-in-from-top-2 duration-300">
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Interview Date & Time</label>
                                    <input
                                        type="datetime-local"
                                        value={statusForm.interviewDate}
                                        onChange={(e) => setStatusForm({ ...statusForm, interviewDate: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                        required
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Message to Candidate</label>
                                <textarea
                                    value={statusForm.message}
                                    onChange={(e) => setStatusForm({ ...statusForm, message: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px]"
                                    placeholder={statusForm.status === 'Interview' ? "Enter interview details, link, or instructions..." : "Add a note..."}
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 text-lg"
                            >
                                Send Update
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Applicants;
