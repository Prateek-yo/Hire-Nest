import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../../utils/api';

const JobListing = () => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: '',
        location: '',
        minSalary: '',
        maxSalary: '',
        skills: '',
        jobType: '',
    });
    const [showFilters, setShowFilters] = useState(false);

    // Side Panel & Application State
    const [selectedJob, setSelectedJob] = useState(null);
    const [showSidePanel, setShowSidePanel] = useState(false);
    const [resume, setResume] = useState(null);
    const [hasResume, setHasResume] = useState(false); // Check if user has profile resume
    const [applying, setApplying] = useState(false);
    const [applyError, setApplyError] = useState('');
    const [applySuccess, setApplySuccess] = useState('');
    const [showApplyForm, setShowApplyForm] = useState(false);

    const debounceRef = useRef(null);
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

    useEffect(() => {
        fetchUserProfile();
    }, []);

    useEffect(() => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }
        debounceRef.current = setTimeout(() => {
            fetchJobs();
        }, 500);
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [filters]);

    const fetchUserProfile = async () => {
        try {
            const response = await api.get('/profile');
            // Check if resume exists and has a URL
            // Backend returns res.json(profile), so data is sending directly
            if (response.data?.resume?.url) {
                setHasResume(true);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        }
    };

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const params = {
                ...(filters.search && { search: filters.search }),
                ...(filters.location && { location: filters.location }),
                ...(filters.minSalary && { minSalary: filters.minSalary }),
                ...(filters.maxSalary && { maxSalary: filters.maxSalary }),
                ...(filters.skills && { skills: filters.skills }),
                ...(filters.jobType && { jobType: filters.jobType }),
            };
            const response = await api.get('/jobs', { params });
            const jobsData = response.data.data || response.data;
            setJobs(jobsData);
        } catch (error) {
            console.error('Error fetching jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const clearFilters = () => {
        setFilters({
            search: '',
            location: '',
            minSalary: '',
            maxSalary: '',
            skills: '',
            jobType: '',
        });
    };

    // --- Side Panel Actions ---

    const openJobDetails = (job) => {
        setSelectedJob(job);
        setShowSidePanel(true);
        setShowApplyForm(false);
        setResume(null);
        setApplyError('');
        setApplySuccess('');
    };

    const closeSidePanel = () => {
        setShowSidePanel(false);
        setTimeout(() => setSelectedJob(null), 300);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type === 'application/pdf') {
            setResume(file);
            setApplyError('');
        } else {
            setApplyError('Please select a PDF file');
            setResume(null);
        }
    };

    const handleApply = async () => {
        // Backend handles validation (checks for file OR profile resume).
        // We'll proceed even if hasResume is false locally, to avoid frontend state sync issues blocking the user.

        setApplying(true);
        setApplyError('');

        try {
            const formData = new FormData();
            formData.append('jobId', selectedJob._id);
            // If resume file selected, append it. Backend handles the rest.
            if (resume) {
                formData.append('resume', resume);
            }
            // If no resume file, backend will auto-check profile.

            await api.post('/applications/apply', formData);

            setApplySuccess('Application submitted successfully!');
            setTimeout(() => {
                closeSidePanel();
                navigate('/applied-jobs');
            }, 2000);
        } catch (error) {
            setApplyError(error.response?.data?.message || 'Failed to submit application');
        } finally {
            setApplying(false);
        }
    };

    // Helper to format date range simply (mocking end date for now as per design)
    const formatTimeline = (dateString, duration) => {
        const start = new Date(dateString);
        // Mock end date: +2 days
        const end = new Date(start);
        end.setDate(start.getDate() + 2);

        return (
            <div className="flex flex-col text-xs text-gray-500 font-medium">
                <span>{start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                <span>{start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
        );
    };

    if (loading && jobs.length === 0) {
        return (
            <div className="flex items-center justify-center h-screen bg-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white relative overflow-x-hidden p-6 font-sans">
            <div className={`transition-all duration-300 ${showSidePanel ? 'mr-[600px]' : ''}`}>
                <div className="max-w-7xl mx-auto">

                    {/* Header search bar area */}
                    <div className="mb-8">
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </span>
                            <input
                                type="text"
                                name="search"
                                value={filters.search}
                                onChange={handleFilterChange}
                                placeholder="Search Company or Role"
                                className="w-full py-3 pl-10 pr-4 text-gray-700 bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-sm"
                            />
                        </div>

                        {/* Simple Filter Pills */}
                        <div className="flex items-center gap-3 mt-4 text-sm">
                            <span className="text-gray-500 font-medium">Filter Opportunities by</span>
                            <div className="flex gap-2">
                                {['Status', 'Role', 'Location', 'Experience'].map((filter) => (
                                    <button
                                        key={filter}
                                        onClick={() => setShowFilters(!showFilters)}
                                        className="px-4 py-1.5 bg-white border border-gray-200 rounded-full text-gray-600 hover:bg-gray-50 flex items-center gap-1 font-medium transition-colors"
                                    >
                                        {filter}
                                        <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Expanded Filters Block (Toggleable) */}
                        {showFilters && (
                            <div className="mt-4 p-4 bg-gray-50 rounded-lg grid grid-cols-1 md:grid-cols-3 gap-4 border border-gray-100">
                                <input
                                    type="text"
                                    name="location"
                                    value={filters.location}
                                    onChange={handleFilterChange}
                                    placeholder="Location..."
                                    className="px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
                                />
                                <input
                                    type="number"
                                    name="minSalary"
                                    value={filters.minSalary}
                                    onChange={handleFilterChange}
                                    placeholder="Min Salary"
                                    className="px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
                                />
                                <select
                                    name="jobType"
                                    value={filters.jobType}
                                    onChange={handleFilterChange}
                                    className="px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
                                >
                                    <option value="">All Job Types</option>
                                    <option value="Full-time">Full-time</option>
                                    <option value="Internship">Internship</option>
                                    <option value="Contract">Contract</option>
                                </select>
                            </div>
                        )}
                    </div>

                    {/* Table View */}
                    <div className="bg-white rounded-lg">
                        {/* Table Header */}
                        <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50/50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-wider">
                            <div className="col-span-3">COMPANY</div>
                            <div className="col-span-4">ROLE</div>
                            <div className="col-span-3">TIMELINE</div>
                            <div className="col-span-2">REMARKS</div>
                        </div>

                        {/* Table Rows */}
                        <div className="divide-y divide-gray-50">
                            {jobs.map((job) => (
                                <div
                                    key={job._id}
                                    className="grid grid-cols-12 gap-4 px-6 py-6 items-center hover:bg-gray-50/80 transition-colors"
                                >
                                    {/* Company */}
                                    <div className="col-span-3 font-bold text-gray-900 text-base">
                                        {job.company}
                                    </div>

                                    {/* Role */}
                                    <div className="col-span-4">
                                        <div className="font-bold text-gray-900 text-base mb-1">{job.title}</div>
                                        <div className="flex flex-wrap gap-1">
                                            {job.requirements?.slice(0, 3).map((req, i) => (
                                                <span key={i} className="text-xs text-gray-500">
                                                    {req}{i < Math.min(job.requirements.length, 3) - 1 ? ',' : ''}
                                                </span>
                                            ))}
                                            {job.jobType && <span className="text-xs text-gray-500"> ({job.jobType})</span>}
                                        </div>
                                    </div>

                                    {/* Timeline */}
                                    <div className="col-span-3 flex items-center gap-4">
                                        {formatTimeline(job.createdAt)}
                                        <span className="text-gray-300">-</span>
                                        {formatTimeline(new Date(new Date(job.createdAt).getTime() + 172800000))}
                                    </div>

                                    {/* Remarks / Action */}
                                    <div className="col-span-2">
                                        <button
                                            onClick={() => openJobDetails(job)}
                                            className="px-4 py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors"
                                        >
                                            Open for Application
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {jobs.length === 0 && !loading && (
                            <div className="p-12 text-center text-gray-500">
                                No opportunities found matching your criteria.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Backdrop */}
            {showSidePanel && (
                <div
                    className="fixed inset-0 bg-black/5 z-40 transition-opacity"
                    onClick={closeSidePanel}
                />
            )}

            {/* Slide-over Side Panel */}
            <div className={`fixed top-0 right-0 h-full w-[600px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${showSidePanel ? 'translate-x-0' : 'translate-x-full'}`}>
                {selectedJob && (
                    <>
                        {/* Header */}
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white">
                            <div className="flex items-center gap-3">
                                <button onClick={closeSidePanel} className="p-1 hover:bg-gray-100 rounded-full">
                                    <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                    </svg>
                                </button>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">{selectedJob.company}</h2>
                                    <p className="text-sm text-gray-500">{selectedJob.location}</p>
                                </div>
                            </div>
                            <button onClick={closeSidePanel} className="text-gray-400 hover:text-gray-600">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-8">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{selectedJob.title}</h1>
                                    <div className="flex gap-2 mt-2">
                                        {selectedJob.requirements?.map((req, i) => (
                                            <span key={i} className="px-3 py-1 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-600">
                                                {req}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                                    {selectedJob.company.charAt(0)}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8 mb-8 pb-8 border-b border-gray-100">
                                <div>
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Stipend/Salary</p>
                                    <p className="font-semibold text-gray-900">₹{selectedJob.salary?.min?.toLocaleString()} - {selectedJob.salary?.max?.toLocaleString()}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Duration</p>
                                    <p className="font-semibold text-gray-900">{selectedJob.jobType}</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <h3 className="font-bold text-gray-900 mb-2">About the job</h3>
                                    <p className="text-gray-600 leading-relaxed whitespace-pre-line text-sm">
                                        {selectedJob.description}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Footer / Apply Action */}
                        <div className="p-6 border-t border-gray-100 bg-white">
                            {showApplyForm ? (
                                <div className="space-y-4">
                                    {/* Auto-Submit Section */}
                                    {hasResume && !resume ? (
                                        <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <div>
                                                    <p className="text-sm font-medium text-blue-900">Your profile resume will be sent</p>
                                                    <p className="text-xs text-blue-700">No upload needed</p>
                                                </div>
                                            </div>
                                            <label className="text-xs font-bold text-blue-600 cursor-pointer hover:underline">
                                                Change
                                                <input type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />
                                            </label>
                                        </div>
                                    ) : (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Upload Resume (PDF)
                                            </label>
                                            <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition-colors">
                                                <input
                                                    type="file"
                                                    accept=".pdf"
                                                    onChange={handleFileChange}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                />
                                                <div className="flex flex-col items-center">
                                                    <svg className="w-8 h-8 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                    </svg>
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {resume ? resume.name : 'Click to Upload'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {applyError && (
                                        <p className="text-sm text-red-600">{applyError}</p>
                                    )}

                                    {applySuccess && (
                                        <p className="text-sm text-green-600">{applySuccess}</p>
                                    )}

                                    <div className="flex gap-3 pt-2">
                                        <button
                                            onClick={() => { setShowApplyForm(false); setResume(null); }}
                                            className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleApply}
                                            disabled={applying}
                                            className="flex-1 px-4 py-3 bg-black text-white font-bold rounded-lg hover:bg-gray-800 disabled:opacity-50"
                                        >
                                            {applying ? 'Submitting...' : 'Confirm Application'}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setShowApplyForm(true)}
                                    className="w-full py-4 bg-black text-white rounded-lg font-bold text-lg hover:bg-gray-800 transition-colors"
                                >
                                    Apply
                                </button>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default JobListing;
