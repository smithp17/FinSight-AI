import { useState } from 'react';
import { ragAPI } from '../services/api';
import { MessageSquare, Send, Loader2, Sparkles, Bot, User } from 'lucide-react';

const AskAI = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await ragAPI.ask(input);
      const aiMessage = { role: 'assistant', content: response.data.answer };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' };
      setMessages((prev) => [...prev, errorMessage]);
    }
    setLoading(false);
  };

  const suggestedQuestions = [
    "What are the best dividend stocks for 2024?",
    "Explain dollar-cost averaging",
    "How does compound interest work?",
    "What is a P/E ratio?",
    "Tips for building an emergency fund",
  ];

  return (
    <div className="page-container chat-page">
      <div className="chat-container">
        <div className="chat-header">
          <div className="chat-title">
            <Sparkles size={24} />
            <div>
              <h1>Financial AI Assistant</h1>
              <p>Powered by Perplexity AI • Ask anything about finance</p>
            </div>
          </div>
        </div>

        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="chat-welcome">
              <div className="welcome-icon"><Bot size={48} /></div>
              <h2>How can I help you today?</h2>
              <p>Ask me anything about stocks, investing, or personal finance</p>
              <div className="suggested-questions">
                {suggestedQuestions.map((q, i) => (
                  <button 
                    key={i} 
                    className="suggestion-chip"
                    onClick={() => setInput(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div key={index} className={`message ${msg.role}`}>
                <div className="message-avatar">
                  {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                </div>
                <div className="message-content">
                  {msg.content}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="message assistant">
              <div className="message-avatar"><Bot size={20} /></div>
              <div className="message-content typing">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="chat-input-form">
          <div className="chat-input-wrapper">
            <input
              type="text"
              placeholder="Ask a financial question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()}>
              {loading ? <Loader2 size={20} className="spinning" /> : <Send size={20} />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AskAI;