import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * OAuth Callback Handler
 * Handles the redirect from Google OAuth authentication
 * Extracts the JWT token, fetches user data, and redirects to the appropriate dashboard
 */
const AuthCallback = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { setUser } = useAuth();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const handleCallback = async () => {
            try {
                // Extract token from URL
                const token = searchParams.get('token');

                if (!token) {
                    setError('Authentication failed. No token received.');
                    setLoading(false);
                    setTimeout(() => navigate('/login'), 2000);
                    return;
                }

                // Store token
                localStorage.setItem('token', token);


                // Fetch user data
                const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/me`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    throw new Error('Failed to fetch user data');
                }

                const data = await response.json();

                if (data.success) {
                    // Store user data
                    const userData = data.data.user;
                    localStorage.setItem('user', JSON.stringify(userData));
                    setUser(userData);

                    // Redirect based on role
                    if (userData.role === 'Pending') {
                        navigate('/select-role');
                        return;
                    }

                    const redirectPath = userData.role === 'Candidate' ? '/jobs' : '/recruiter/dashboard';
                    navigate(redirectPath);
                } else {
                    throw new Error('Invalid response from server');
                }

            } catch (err) {
                console.error('OAuth callback error:', err);
                setError('Authentication failed. Please try again.');
                setLoading(false);
                setTimeout(() => navigate('/login'), 2000);
            }
        };

        handleCallback();
    }, [searchParams, navigate, setUser]);

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
            <div className="text-center max-w-md">
                {loading ? (
                    <>
                        {/* Loading Spinner */}
                        <div className="mb-6">
                            <div className="inline-flex items-center justify-center w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Signing you in...</h2>
                        <p className="text-gray-600">Please wait while we complete your authentication</p>
                    </>
                ) : (
                    <>
                        {/* Error State */}
                        <div className="mb-6">
                            <svg className="w-16 h-16 text-red-500 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Authentication Failed</h2>
                        <p className="text-gray-600 mb-4">{error}</p>
                        <p className="text-sm text-gray-500">Redirecting to login page...</p>
                    </>
                )}
            </div>
        </div>
    );
};

export default AuthCallback;
