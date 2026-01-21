// Loading spinner component
const Loader = ({ size = 'md', fullScreen = false }) => {
    const sizeClasses = {
        sm: 'h-6 w-6',
        md: 'h-12 w-12',
        lg: 'h-16 w-16',
    };

    if (fullScreen) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className={`animate-spin rounded-full ${sizeClasses[size]} border-b-2 border-primary-600`}></div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center p-4">
            <div className={`animate-spin rounded-full ${sizeClasses[size]} border-b-2 border-primary-600`}></div>
        </div>
    );
};

export default Loader;
