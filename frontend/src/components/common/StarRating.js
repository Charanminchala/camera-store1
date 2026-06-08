// StarRating.js
const StarRating = ({ rating = 0, size = 'md', interactive = false, onChange }) => {
  const sizes = { sm: '12px', md: '16px', lg: '20px' };
  const fs = sizes[size] || sizes.md;
  return (
    <span className="stars" style={{ fontSize: fs }}>
      {[1,2,3,4,5].map(star => (
        <span
          key={star}
          className={star <= Math.round(rating) ? 'star-filled' : 'star-empty'}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
          onClick={() => interactive && onChange && onChange(star)}
        >
          {star <= Math.round(rating) ? '★' : '☆'}
        </span>
      ))}
    </span>
  );
};

export default StarRating;
