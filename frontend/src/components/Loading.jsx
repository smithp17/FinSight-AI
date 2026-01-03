import { Loader2 } from 'lucide-react';

const Loading = ({ text = 'Loading...' }) => {
  return (
    <div className="loading-container">
      <Loader2 size={48} className="spinning" />
      <p>{text}</p>
    </div>
  );
};

export default Loading;