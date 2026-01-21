import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const RoleSelection = () => {
    const navigate = useNavigate();
    const { setUser } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleRoleSelect = async (role) => {
        setLoading(true);
        setError('');

        try {
            const response = await api.put('/auth/role', { role });
            const userData = response.data.data.user;

            // Update auth context
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));

            // Redirect based on role
            const redirectPath = userData.role === 'Candidate' ? '/jobs' : '/recruiter/dashboard';
            navigate(redirectPath);
        } catch (err) {
            console.error('Role update error:', err);
            setError(err.response?.data?.message || 'Failed to update role. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex items-center justify-center p-4">
            <div className="max-w-4xl w-full">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Path</h1>
                    <p className="text-xl text-gray-600">Select how you want to use HireNest</p>
                </div>

                {error && (
                    <div className="max-w-md mx-auto mb-8 bg-red-50 border-l-4 border-red-500 p-4 rounded shadow-sm">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
                    {/* Candidate Card */}
                    <button
                        onClick={() => handleRoleSelect('Candidate')}
                        disabled={loading}
                        className="group relative bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 text-left disabled:opacity-50 disabled:cursor-not-allowed border-2 border-transparent hover:border-blue-500"
                    >
                        <div className="absolute inset-0 bg-blue-500 rounded-2xl opacity-0 group-hover:opacity-5 transition-opacity" />
                        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 text-blue-600 group-hover:scale-110 transition-transform duration-300">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">I'm a Candidate</h3>
                        <p className="text-gray-600 mb-6">
                            Find your dream job, track applications, and advance your career with top companies.
                        </p>
                        <div className="flex items-center text-blue-600 font-medium group-hover:translate-x-2 transition-transform">
                            Continue as Candidate
                            <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </div>
                    </button>

                    {/* Recruiter Card */}
                    <button
                        onClick={() => handleRoleSelect('Recruiter')}
                        disabled={loading}
                        className="group relative bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 text-left disabled:opacity-50 disabled:cursor-not-allowed border-2 border-transparent hover:border-purple-500"
                    >
                        <div className="absolute inset-0 bg-purple-500 rounded-2xl opacity-0 group-hover:opacity-5 transition-opacity" />
                        <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mb-6 text-purple-600 group-hover:scale-110 transition-transform duration-300">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">I'm a Recruiter</h3>
                        <p className="text-gray-600 mb-6">
                            Post jobs, manage applicants, and find the perfect talent for your organization.
                        </p>
                        <div className="flex items-center text-purple-600 font-medium group-hover:translate-x-2 transition-transform">
                            Continue as Recruiter
                            <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RoleSelection;
