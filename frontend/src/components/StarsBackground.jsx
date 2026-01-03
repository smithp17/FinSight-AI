const StarsBackground = () => {
  return (
    <div className="stars-container">
      {[...Array(80)].map((_, i) => (
        <div
          key={i}
          className="star"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${2 + Math.random() * 3}s`
          }}
        />
      ))}
      {[...Array(15)].map((_, i) => (
        <div
          key={`shooting-${i}`}
          className="shooting-star"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 50}%`,
            animationDelay: `${Math.random() * 15}s`
          }}
        />
      ))}
      <div className="floating-money">
        {[...Array(12)].map((_, i) => (
          <span
            key={i}
            className="money-symbol"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${15 + Math.random() * 10}s`,
              fontSize: `${14 + Math.random() * 18}px`,
              opacity: 0.08 + Math.random() * 0.12
            }}
          >
            {['$', '€', '£', '¥', '₿', '📈', '💰', '💎'][Math.floor(Math.random() * 8)]}
          </span>
        ))}
      </div>
    </div>
  );
};

export default StarsBackground;