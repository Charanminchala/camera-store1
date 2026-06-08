import { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../../services/api';
import './Chatbot.css';

const QUICK_QUESTIONS = [
  'What camera is best for beginners?',
  'Which lens for portrait photography?',
  'What is your return policy?',
  'Recommend a tripod for travel',
];

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I\'m CameraBot 📷 Your personal photography assistant. Ask me anything about cameras, lenses, or our products!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); setUnread(0); inputRef.current?.focus(); }
  }, [open, messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    const history = messages.map(m => ({ role: m.role, content: m.content }));
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);
    try {
      const data = await aiAPI.chat(msg, history);
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      if (!open) setUnread(u => u + 1);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I\'m having trouble right now. Please try again in a moment.' }]);
    } finally { setLoading(false); }
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  return (
    <div className="chatbot-wrap">
      {/* Trigger */}
      <button className="chatbot-trigger" onClick={() => setOpen(o => !o)} title="Chat with CameraBot">
        {open ? '✕' : '🤖'}
        {unread > 0 && !open && <span className="chatbot-unread">{unread}</span>}
      </button>

      {/* Panel */}
      {open && (
        <div className="chatbot-panel">
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">🤖</div>
              <div>
                <div className="chatbot-name">CameraBot</div>
                <div className="chatbot-status">
                  <span className="chatbot-dot" />
                  Online — AI Photography Assistant
                </div>
              </div>
            </div>
            <button className="chatbot-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="chatbot-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role}`}>
                {m.role === 'assistant' && <div className="chat-avatar">🤖</div>}
                <div className="chat-bubble">{m.content}</div>
              </div>
            ))}
            {loading && (
              <div className="chat-msg assistant">
                <div className="chat-avatar">🤖</div>
                <div className="chat-bubble chat-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Questions */}
          {messages.length <= 1 && (
            <div className="chatbot-quick">
              {QUICK_QUESTIONS.map(q => (
                <button key={q} className="quick-btn" onClick={() => sendMessage(q)}>{q}</button>
              ))}
            </div>
          )}

          <div className="chatbot-input-row">
            <input
              ref={inputRef}
              className="chatbot-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask about cameras, lenses..."
              disabled={loading}
            />
            <button className="chatbot-send" onClick={() => sendMessage()} disabled={!input.trim() || loading}>
              {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : '➤'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
