import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
    const [step, setStep] = useState(1); // 1: email, 2: password & details
    const [formData, setFormData] = useState({
        email: '',
        name: '',
        password: '',
        role: 'Candidate',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState({ score: 0, text: '', color: '' });

    const { signup } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));

        // Check password strength
        if (name === 'password') {
            checkPasswordStrength(value);
        }
    };

    const checkPasswordStrength = (password) => {
        let score = 0;
        if (password.length >= 8) score++;
        if (password.length >= 12) score++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
        if (/\d/.test(password)) score++;
        if (/[^a-zA-Z0-9]/.test(password)) score++;

        if (score === 0 || password.length < 6) {
            setPasswordStrength({ score: 0, text: 'Too weak', color: 'text-red-600' });
        } else if (score <= 2) {
            setPasswordStrength({ score: 1, text: 'Weak', color: 'text-orange-600' });
        } else if (score <= 3) {
            setPasswordStrength({ score: 2, text: 'Fair', color: 'text-yellow-600' });
        } else if (score === 4) {
            setPasswordStrength({ score: 3, text: 'Good', color: 'text-blue-600' });
        } else {
            setPasswordStrength({ score: 4, text: 'Strong', color: 'text-green-600' });
        }
    };

    const handleEmailContinue = (e) => {
        e.preventDefault();
        if (!formData.email) {
            setError('Please enter your email address');
            return;
        }
        setError('');
        setStep(2);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validate password strength
        if (passwordStrength.score < 2) {
            setError('Please use a stronger password (at least 8 characters with uppercase, lowercase, and numbers)');
            return;
        }

        setLoading(true);

        const result = await signup(formData.name, formData.email, formData.password, formData.role);

        if (result.success) {
            navigate(formData.role === 'Candidate' ? '/jobs' : '/recruiter/dashboard');
        } else {
            setError(result.message);
        }

        setLoading(false);
    };

    const handleGoogleSignup = () => {
        window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/google`;
    };

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
            <div className="w-full max-w-xl">
                {/* Logo & Header */}
                <div className="text-center mb-10">
                    <Link to="/" className="inline-block mb-6">
                        <div className="flex items-center justify-center gap-3">
                            <img src="/hirenest-icon.png" alt="HireNest" className="w-16 h-16" />
                            <h1 className="text-5xl font-black text-blue-600">
                                Hire<span className="text-blue-800">Nest</span>
                            </h1>
                        </div>
                        <p className="text-sm text-gray-500 italic mt-2">Where Talent Finds Home</p>
                    </Link>
                </div>

                {/* Main Card */}
                <div className="bg-white rounded-xl border-2 border-gray-200 p-8 md:p-12">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-3">
                            Ready to take the next step?
                        </h1>
                        <p className="text-gray-600 text-lg">
                            Create an account or sign in.
                        </p>
                    </div>

                    {step === 1 && (
                        <>
                            <p className="text-sm text-gray-600 mb-6">
                                Enter your email to get started
                            </p>

                            {error && (
                                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleEmailContinue}>
                                <div className="mb-6">
                                    <label htmlFor="email" className="block text-base font-bold text-gray-900 mb-2">
                                        Email address <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3.5 text-base border-2 border-blue-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-900"
                                        placeholder="youremail@example.com"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-lg transition-colors mb-4"
                                >
                                    Continue
                                </button>

                                <div className="relative my-8">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-gray-300"></div>
                                    </div>
                                    <div className="relative flex justify-center text-sm">
                                        <span className="px-4 bg-white text-gray-500">OR</span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleGoogleSignup}
                                    className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold py-3.5 rounded-lg transition-all"
                                >
                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                    </svg>
                                    Continue with Google
                                </button>
                            </form>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <button
                                onClick={() => setStep(1)}
                                className="flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium"
                            >
                                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                                Back
                            </button>

                            <p className="text-sm text-gray-600 mb-6">
                                Complete your profile
                            </p>

                            {error && (
                                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-6">
                                    <label htmlFor="name" className="block text-base font-bold text-gray-900 mb-2">
                                        Full name <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        id="name"
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3.5 text-base border-2 border-blue-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-900"
                                        placeholder="John Doe"
                                    />
                                </div>

                                <div className="mb-6">
                                    <label htmlFor="password" className="block text-base font-bold text-gray-900 mb-2">
                                        Password <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        id="password"
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3.5 text-base border-2 border-blue-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-900"
                                        placeholder="••••••••"
                                    />
                                    {formData.password && (
                                        <div className="mt-3">
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full transition-all ${passwordStrength.score === 0 ? 'w-0 bg-gray-300' :
                                                            passwordStrength.score === 1 ? 'w-1/4 bg-red-500' :
                                                                passwordStrength.score === 2 ? 'w-2/4 bg-yellow-500' :
                                                                    passwordStrength.score === 3 ? 'w-3/4 bg-blue-500' :
                                                                        'w-full bg-green-500'
                                                            }`}
                                                    ></div>
                                                </div>
                                                <span className={`text-sm font-medium ${passwordStrength.color}`}>
                                                    {passwordStrength.text}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-600">
                                                Use 8+ characters with uppercase, lowercase, and numbers
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="mb-6">
                                    <label className="block text-base font-bold text-gray-900 mb-3">
                                        I am a <span className="text-red-600">*</span>
                                    </label>
                                    <div className="flex gap-4">
                                        <label className={`flex-1 cursor-pointer border-2 rounded-lg p-4 transition-all ${formData.role === 'Candidate'
                                            ? 'border-blue-600 bg-blue-50'
                                            : 'border-gray-300 hover:border-gray-400'
                                            }`}>
                                            <input
                                                type="radio"
                                                name="role"
                                                value="Candidate"
                                                checked={formData.role === 'Candidate'}
                                                onChange={handleChange}
                                                className="sr-only"
                                            />
                                            <div className="text-center">
                                                <div className="text-2xl mb-2">👤</div>
                                                <div className="font-semibold text-gray-900">Candidate</div>
                                                <div className="text-xs text-gray-600 mt-1">Looking for jobs</div>
                                            </div>
                                        </label>

                                        <label className={`flex-1 cursor-pointer border-2 rounded-lg p-4 transition-all ${formData.role === 'Recruiter'
                                            ? 'border-blue-600 bg-blue-50'
                                            : 'border-gray-300 hover:border-gray-400'
                                            }`}>
                                            <input
                                                type="radio"
                                                name="role"
                                                value="Recruiter"
                                                checked={formData.role === 'Recruiter'}
                                                onChange={handleChange}
                                                className="sr-only"
                                            />
                                            <div className="text-center">
                                                <div className="text-2xl mb-2">💼</div>
                                                <div className="font-semibold text-gray-900">Recruiter</div>
                                                <div className="text-xs text-gray-600 mt-1">Hiring talent</div>
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Creating account...' : 'Create account'}
                                </button>
                            </form>
                        </>
                    )}

                    {/* Sign in link */}
                    <p className="mt-8 text-center text-gray-600">
                        Already have an account?{' '}
                        <Link to="/login" className="text-blue-600 hover:text-blue-700 font-semibold hover:underline">
                            Sign in
                        </Link>
                    </p>

                    {/* Terms */}
                    <p className="mt-6 text-xs text-gray-500 text-center">
                        By creating an account, you agree to our{' '}
                        <a href="#" className="text-blue-600 hover:underline">Terms of Service</a>
                        {' '}and{' '}
                        <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
