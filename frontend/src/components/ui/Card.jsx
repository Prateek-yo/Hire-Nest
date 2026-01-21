// Reusable Card component
const Card = ({ children, className = '', hover = false, onClick }) => {
    const hoverClass = hover ? 'card-hover cursor-pointer' : '';

    return (
        <div
            onClick={onClick}
            className={`glass rounded-xl p-6 ${hoverClass} ${className}`}
        >
            {children}
        </div>
    );
};

export default Card;
