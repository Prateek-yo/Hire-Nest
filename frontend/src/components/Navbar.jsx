import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const Navbar = () => {
    const { user, logout, isCandidate, isRecruiter } = useAuth();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const location = useLocation();
    const isAuthPage = ['/login', '/signup', '/'].includes(location.pathname);

    // Don't show navbar on auth pages or for candidates (they use sidebar)
    if ((isAuthPage && !user) || isCandidate) {
        return null;
    }

    return (
        <nav className="glass sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-3">
                        <img
                            src="/hirenest-icon.png"
                            alt="HireNest"
                            className="w-10 h-10 object-contain"
                        />
                        <span className="text-2xl font-black text-blue-600">
                            Hire<span className="text-blue-800">Nest</span>
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-6">
                        {user ? (
                            <>
                                {/* Recruiter Links Only - Candidates use sidebar */}
                                {isRecruiter && (
                                    <>
                                        <Link to="/recruiter/dashboard" className="text-gray-700 hover:text-primary-600 transition">
                                            Dashboard
                                        </Link>
                                        <Link to="/recruiter/jobs" className="text-gray-700 hover:text-primary-600 transition">
                                            Manage Jobs
                                        </Link>
                                        <Link to="/recruiter/create-job" className="text-gray-700 hover:text-primary-600 transition">
                                            Post Job
                                        </Link>
                                    </>
                                )}

                                {/* User Menu */}
                                <div className="flex items-center space-x-4 border-l pl-4">
                                    <div className="text-sm">
                                        <p className="font-medium text-gray-900">{user.name}</p>
                                        <p className="text-xs text-gray-500">{user.role}</p>
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-gray-700 hover:text-primary-600 transition">
                                    Login
                                </Link>
                                <Link
                                    to="/signup"
                                    className="px-4 py-2 gradient-primary text-white rounded-lg hover:shadow-lg transition"
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="md:hidden p-2 rounded-lg hover:bg-gray-100"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            {isMobileMenuOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden glass border-t border-gray-200/30">
                    <div className="px-4 py-4 space-y-3">
                        {user ? (
                            <>
                                <div className="pb-3 border-b">
                                    <p className="font-medium text-gray-900">{user.name}</p>
                                    <p className="text-sm text-gray-500">{user.role}</p>
                                </div>

                                {/* Recruiter Links Only - Candidates use sidebar */}
                                {isRecruiter && (
                                    <>
                                        <Link to="/recruiter/dashboard" className="block py-2 text-gray-700 hover:text-primary-600">
                                            Dashboard
                                        </Link>
                                        <Link to="/recruiter/jobs" className="block py-2 text-gray-700 hover:text-primary-600">
                                            Manage Jobs
                                        </Link>
                                        <Link to="/recruiter/create-job" className="block py-2 text-gray-700 hover:text-primary-600">
                                            Post Job
                                        </Link>
                                    </>
                                )}

                                <button
                                    onClick={handleLogout}
                                    className="w-full mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="block py-2 text-gray-700 hover:text-primary-600">
                                    Login
                                </Link>
                                <Link to="/signup" className="block py-2 gradient-primary text-white rounded-lg text-center">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
