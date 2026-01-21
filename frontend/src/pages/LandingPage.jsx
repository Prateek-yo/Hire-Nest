import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const LandingPage = () => {
    const [search, setSearch] = useState('');
    const [location, setLocation] = useState('');
    const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
    const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
    const [jobSuggestions, setJobSuggestions] = useState([]);
    const [locationSuggestions, setLocationSuggestions] = useState([]);
    const searchRef = useRef(null);
    const locationRef = useRef(null);
    const navigate = useNavigate();

    // Fetch job suggestions from backend
    useEffect(() => {
        const fetchJobSuggestions = async () => {
            try {
                const response = await api.get('/jobs');
                const jobs = response.data.data;

                // Extract unique job titles
                const titles = [...new Set(jobs.map(job => job.title))];
                setJobSuggestions(titles.slice(0, 10)); // Top 10 unique titles
            } catch (error) {
                console.error('Error fetching job suggestions:', error);
                // Fallback suggestions
                setJobSuggestions(['work from home', 'fresher', 'part time', 'accountant', 'data entry']);
            }
        };

        fetchJobSuggestions();
    }, []);

    // Fetch location suggestions from backend
    useEffect(() => {
        const fetchLocationSuggestions = async () => {
            try {
                const response = await api.get('/jobs');
                const jobs = response.data.data;

                // Extract unique locations
                const locations = [...new Set(jobs.map(job => job.location))];
                setLocationSuggestions(locations.slice(0, 10)); // Top 10 unique locations
            } catch (error) {
                console.error('Error fetching location suggestions:', error);
                // Fallback suggestions
                setLocationSuggestions(['Delhi', 'Mumbai', 'Bangalore', 'Noida', 'Gurugram']);
            }
        };

        fetchLocationSuggestions();
    }, []);

    // Filter suggestions based on input
    const filteredSearchSuggestions = jobSuggestions.filter(s =>
        s.toLowerCase().includes(search.toLowerCase())
    );

    const filteredLocationSuggestions = locationSuggestions.filter(l =>
        l.toLowerCase().includes(location.toLowerCase())
    );

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSearchSuggestions(false);
            }
            if (locationRef.current && !locationRef.current.contains(event.target)) {
                setShowLocationSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/jobs?search=${search}&location=${location}`);
    };

    const handleSearchClick = (suggestion) => {
        setSearch(suggestion);
        setShowSearchSuggestions(false);
    };

    const handleLocationClick = (suggestion) => {
        setLocation(suggestion);
        setShowLocationSuggestions(false);
    };

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-8">
                            <Link to="/" className="flex items-center gap-3">
                                <img src="/hirenest-icon.png" alt="HireNest" className="h-12 w-12" />
                                <span className="text-3xl font-black text-blue-600 tracking-tight">
                                    Hire<span className="text-blue-800">Nest</span>
                                </span>
                            </Link>
                            <nav className="hidden md:flex items-center gap-6">
                                <Link to="#" className="text-gray-700 hover:text-gray-900 font-medium text-sm">Home</Link>
                                <Link to="#" className="text-gray-700 hover:text-gray-900 font-medium text-sm">Company reviews</Link>
                                <Link to="#" className="text-gray-700 hover:text-gray-900 font-medium text-sm">Salary guide</Link>
                            </nav>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link to="/login" className="text-blue-600 hover:text-blue-700 font-semibold text-sm">
                                Sign in
                            </Link>
                            <Link
                                to="/signup"
                                className="px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded transition-colors"
                            >
                                Employers / Post Job
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Search Bar */}
                <div className="max-w-4xl mx-auto mb-16 relative">
                    <form onSubmit={handleSearch} className="flex gap-0 bg-white rounded-lg shadow-lg border-2 border-blue-600 overflow-hidden">
                        {/* Job Search Input */}
                        <div ref={searchRef} className="flex-1 relative">
                            <div className="flex items-center gap-2 px-4 py-3 border-r-2 border-blue-600">
                                <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setShowSearchSuggestions(true);
                                    }}
                                    onFocus={() => setShowSearchSuggestions(true)}
                                    placeholder="Job title, keywords, or company"
                                    className="flex-1 border-none outline-none text-gray-900 placeholder-gray-500 text-base"
                                />
                            </div>

                            {/* Search Suggestions Dropdown */}
                            {showSearchSuggestions && filteredSearchSuggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto">
                                    {search && (
                                        <div className="px-4 py-2 text-xs font-semibold text-gray-500 border-b border-gray-100">
                                            Search suggestions
                                        </div>
                                    )}
                                    {filteredSearchSuggestions.map((suggestion, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => handleSearchClick(suggestion)}
                                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
                                        >
                                            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                            </svg>
                                            <span className="text-gray-800">{suggestion}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Location Input */}
                        <div ref={locationRef} className="flex-1 relative">
                            <div className="flex items-center gap-2 px-4 py-3">
                                <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                </svg>
                                <input
                                    type="text"
                                    value={location}
                                    onChange={(e) => {
                                        setLocation(e.target.value);
                                        setShowLocationSuggestions(true);
                                    }}
                                    onFocus={() => setShowLocationSuggestions(true)}
                                    placeholder='City, state, zip code, or "remote"'
                                    className="flex-1 border-none outline-none text-gray-900 placeholder-gray-500 text-base"
                                />
                            </div>

                            {/* Location Suggestions Dropdown */}
                            {showLocationSuggestions && filteredLocationSuggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto">
                                    {filteredLocationSuggestions.map((suggestion, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => handleLocationClick(suggestion)}
                                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
                                        >
                                            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            </svg>
                                            <span className="text-gray-800">{suggestion}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Search Button */}
                        <button
                            type="submit"
                            className="px-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors flex-shrink-0"
                        >
                            Find jobs
                        </button>
                    </form>
                </div>

                {/* Main CTA */}
                <div className="text-center max-w-3xl mx-auto">
                    <div className="mb-8">
                        <h2 className="text-6xl font-black text-blue-600 mb-2">
                            Hire<span className="text-blue-800">Nest</span>
                        </h2>
                        <p className="text-lg text-gray-500 italic">Where Talent Finds Home</p>
                    </div>
                    <h1 className="text-5xl font-bold text-gray-900 mb-4">
                        Your next job starts here
                    </h1>
                    <p className="text-xl text-gray-600 mb-8">
                        Create an account or sign in to see your personalised job recommendations.
                    </p>
                    <Link
                        to="/signup"
                        className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold rounded-lg transition-colors shadow-lg"
                    >
                        Get Started
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                    </Link>
                    <div className="mt-8">
                        <Link to="/signup" className="text-blue-600 hover:text-blue-700 hover:underline font-medium">
                            Post your resume
                        </Link>
                        <span className="text-gray-500"> - It only takes a few seconds</span>
                    </div>
                </div>

                {/* Tagline */}
                <div className="text-center mt-16">
                    <p className="text-gray-500 italic">Where Talent Finds Home</p>
                </div>
            </div>

            {/* Footer */}
            <footer className="border-t border-gray-200 mt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-4 text-sm">Career advice</h3>
                            <ul className="space-y-2 text-sm text-gray-600">
                                <li><Link to="#" className="hover:underline">Browse jobs</Link></li>
                                <li><Link to="#" className="hover:underline">Browse companies</Link></li>
                                <li><Link to="#" className="hover:underline">Salaries</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-4 text-sm">HireNest Events</h3>
                            <ul className="space-y-2 text-sm text-gray-600">
                                <li><Link to="/signup" className="hover:underline">Post a job</Link></li>
                                <li><Link to="#" className="hover:underline">Work at HireNest</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-4 text-sm">Countries</h3>
                            <ul className="space-y-2 text-sm text-gray-600">
                                <li><Link to="#" className="hover:underline">About</Link></li>
                                <li><Link to="#" className="hover:underline">Help</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-4 text-sm">ESG at HireNest</h3>
                            <ul className="space-y-2 text-sm text-gray-600">
                                <li><Link to="#" className="hover:underline">Privacy Centre and Ad Choices</Link></li>
                                <li><Link to="#" className="hover:underline">Terms</Link></li>
                            </ul>
                        </div>
                    </div>
                    <div className="text-center text-sm text-gray-500 pt-8 border-t border-gray-200">
                        © 2026 HireNest
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
