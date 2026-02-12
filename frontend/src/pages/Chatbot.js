
import React, { useState, useEffect, useRef } from 'react';
import { MdSend, MdSmartToy } from 'react-icons/md';

// Helper function to convert markdown bold (**text**) to HTML bold
const parseMarkdownBold = (text) => {
  if (!text) return '';
  
  const result = [];
  let keyCounter = 0;
  
  // Split text by **text** pattern while keeping the delimiters
  const parts = text.split(/(\*\*[^*]+?\*\*)/g);
  
  parts.forEach((part) => {
    if (!part) return;
    
    // Check if this part is bold (starts and ends with **)
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const boldText = part.slice(2, -2); // Remove ** from both sides
      result.push(<strong key={`bold-${keyCounter++}`} className="font-semibold">{boldText}</strong>);
    } else {
      // Regular text - handle line breaks
      const lines = part.split('\n');
      lines.forEach((line, lineIdx) => {
        if (lineIdx > 0) {
          result.push(<br key={`br-${keyCounter++}`} />);
        }
        if (line) {
          result.push(<span key={`text-${keyCounter++}`}>{line}</span>);
        }
      });
    }
  });
  
  return result.length > 0 ? result : text;
};

const greetingKeywords = [
  'hello',
  'hi',
  'hey',
  'salam',
  'salaam',
  'asalam',
  'assalamualaikum',
  'alaikum',
  'o'
];

const greetingPhrases = ['how are you', 'how r you', 'how are u', 'how r u'];
const greetingFillerWords = ['there', 'bot', 'assistant', 'buddy'];

const isGreetingMessage = (message) => {
  if (!message) return false;

  const normalized = message
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return false;

  if (greetingPhrases.includes(normalized)) {
    return true;
  }

  const words = normalized.split(' ');

  return words.every((word) => greetingKeywords.includes(word) || greetingFillerWords.includes(word));
};

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [conversationHistory, setConversationHistory] = useState([]);
  const messagesEndRef = useRef(null);
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');
  const userRole = user?.role || 'guest';

  // Role-based welcome messages and descriptions
  const getWelcomeMessage = () => {
    if (userRole === 'seller') {
      return {
        text: 'Hello! I\'m your AI assistant for PetConnect. I can help you with managing your listings, understanding sales analytics, handling orders, pricing strategies, and more. How can I assist you today?',
        role: 'Seller Assistant'
      };
    } else if (userRole === 'buyer') {
      return {
        text: 'Hello! I\'m your AI assistant for PetConnect. I can help you find the right pets, products, and services, answer pet care questions, and guide you through the platform. How can I help you today?',
        role: 'Buyer Assistant'
      };
    } else if (userRole === 'vet') {
      return {
        text: 'Hello! I\'m your AI assistant for PetConnect. I can help you manage consultations, understand pet health records, provide professional veterinary resources, and assist with client communications. How can I assist you today?',
        role: 'Vet Assistant'
      };
    } else {
      return {
        text: 'Hello! I\'m your AI assistant for PetConnect. I can help you with pet-related questions and guide you through the platform. How can I help you today?',
        role: 'Pet Assistant'
      };
    }
  };

  // Initialize with welcome message
  useEffect(() => {
    const welcome = getWelcomeMessage();
    setMessages([{ from: 'bot', text: welcome.text, role: welcome.role }]);
  }, [userRole]);

  // Load chat history on mount
  useEffect(() => {
    if (token && user) {
      loadChatHistory();
    }
  }, [token, user]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChatHistory = async () => {
    // Silently fail if history can't be loaded - it's optional
    if (!token || !user) return;
    
    try {
      const response = await fetch('/api/chatbot/history', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.history && data.history.length > 0) {
          // Convert history to message format (optional - you can show recent history)
          // For now, we'll just keep the welcome message
        }
      }
    } catch (err) {
      // Silently fail - history is optional
      console.log('Chat history not available:', err.message);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setError(null);

    // Add user message to UI immediately
    const newUserMessage = { from: 'user', text: userMessage };
    setMessages(prev => [...prev, newUserMessage]);

    // Update conversation history
    const updatedHistory = [...conversationHistory, newUserMessage];

    if (isGreetingMessage(userMessage)) {
      const greetingResponse = { from: 'bot', text: 'I\'m doing well, thank you! How can I assist you today?' };
      setConversationHistory([...updatedHistory, greetingResponse]);
      setMessages(prev => [...prev, greetingResponse]);
      setLoading(false);
      return;
    }

    setConversationHistory(updatedHistory);
    setLoading(true);

    try {
      const response = await fetch('/api/chatbot/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: userMessage,
          conversationHistory: updatedHistory,
        }),
      });

      // Check if response is OK before parsing JSON
      if (!response.ok) {
        // Try to get error message from response
        let errorMessage = 'Failed to get response from server';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          // If response is not JSON, use status text
          errorMessage = response.statusText || `Server error (${response.status})`;
        }
        throw new Error(errorMessage);
      }

      // Parse JSON response
      let data;
      try {
        const text = await response.text();
        if (!text) {
          throw new Error('Empty response from server');
        }
        data = JSON.parse(text);
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        throw new Error('Invalid response format from server');
      }

      if (data.success && data.answer) {
        // Add bot response to UI
        const botMessage = { from: 'bot', text: data.answer };
        setMessages(prev => [...prev, botMessage]);
        setConversationHistory(prev => [...prev, botMessage]);
        setError(null); // Clear any previous errors
      } else {
        // Show error from backend
        const errorMsg = data.error ? `${data.message}\n\nDetails: ${data.error}` : data.message;
        throw new Error(errorMsg || 'Invalid response from server');
      }
    } catch (err) {
      console.error('Chatbot error:', err);
      const errorMessage = err.message || 'Error processing your message. Please try again.';
      setError(errorMessage);
      // Add error message to UI with more details
      setMessages(prev => [...prev, { 
        from: 'bot', 
        text: `Sorry, I encountered an error:\n\n${errorMessage}\n\nPlease check:\n1. Is the Gemini API key configured in backend/.env file?\n2. Is the API key valid?\n3. Check backend console for more details.` 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = () => {
    if (userRole === 'seller') {
      return <span className="text-xs bg-amber-100 text-amber-800 px-3 py-1.5 rounded-full font-medium">Seller Mode</span>;
    } else if (userRole === 'buyer') {
      return <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1.5 rounded-full font-medium">Buyer Mode</span>;
    } else if (userRole === 'vet') {
      return <span className="text-xs bg-green-100 text-green-800 px-3 py-1.5 rounded-full font-medium">Vet Mode</span>;
    }
    return null;
  };

  // Get user's name for greeting
  const userName = user?.name || user?.email?.split('@')[0] || 'there';

  return (
    <div 
      className="fixed left-0 md:left-56 right-0 flex justify-center z-10 px-3 md:px-0" 
      style={{ 
        background: '#f8f9fa',
        top: '90px', // Navbar height + top margin
        height: 'calc(100vh - 200px)', // Reduced height (90px top + 110px bottom margin)
        maxHeight: 'calc(100vh - 200px)',
        overflowY: 'auto'
      }}
    >
      <div 
        className="h-full flex flex-col w-full"
        style={{ 
          maxWidth: '850px', // Increased width - 850px max width
          width: '100%',
          paddingLeft: '0.75rem',
          paddingRight: '0.75rem',
          boxSizing: 'border-box'
        }}
      >
        {/* Header Section - Compact and Responsive */}
        <div className="flex-shrink-0 text-center py-1.5 sm:py-2">
          <h1 className="text-lg sm:text-xl md:text-2xl font-medium text-gray-800 mb-1">
            Hello, {userName}
          </h1>
          {getRoleBadge() && (
            <div className="mt-1">
              {getRoleBadge()}
            </div>
          )}
        </div>

        {/* Chat Messages Container - Full Height Responsive */}
        <div
          className="bg-white rounded-3xl sm:rounded-[2rem] border border-gray-200 shadow-sm overflow-hidden flex flex-col relative flex-1 min-h-0"
          style={{
            borderColor: '#E5E7EB', // Light gray border
            borderRadius: '2rem', // More curved
            width: '100%',
            maxWidth: '100%'
          }}
        >
          {/* Messages Area - Scrollable */}
          <div 
            className="flex-1 overflow-x-hidden p-3 sm:p-4 pb-16 sm:pb-20 space-y-2 sm:space-y-3 chatbot-messages" 
            style={{ 
              background: '#ffffff', 
              width: '100%',
              overflowY: 'auto'
            }}
          >
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'} w-full`}
              >
                <div
                  className={`rounded-2xl sm:rounded-3xl px-2.5 sm:px-3 py-1.5 sm:py-2 ${
                    msg.from === 'user'
                      ? 'bg-gray-100 text-gray-800'
                      : 'bg-white text-gray-800 border border-gray-100'
                  }`}
                  style={{
                    boxShadow: msg.from === 'user' ? 'none' : '0 1px 2px rgba(0,0,0,0.05)',
                    borderRadius: '1.5rem',
                    maxWidth: '85%',
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word'
                  }}
                >
                  {msg.from === 'bot' && (
                    <div className="flex items-center gap-1.5 mb-1">
                      <MdSmartToy className="text-gray-600 text-xs sm:text-sm" />
                      <span className="text-xs font-medium text-gray-600">AI Assistant</span>
                    </div>
                  )}
                  <div className="text-xs sm:text-sm leading-relaxed break-words text-gray-800">
                    {parseMarkdownBold(msg.text)}
                  </div>
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start w-full">
                <div className="bg-white border border-gray-100 rounded-2xl px-2.5 sm:px-3 py-1.5 sm:py-2 shadow-sm" style={{ borderRadius: '1.5rem' }}>
                  <div className="flex items-center gap-1.5">
                    <div className="flex gap-0.5">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                    <span className="text-xs text-gray-600">Thinking...</span>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="flex justify-center w-full">
                <div className="bg-red-50 border border-red-100 text-red-700 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs max-w-md" style={{ borderRadius: '1.5rem' }}>
                  {error}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Floating Input Box at Bottom - Responsive */}
          <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-3 bg-gradient-to-t from-white via-white to-transparent">
            <form onSubmit={handleSend} className="relative w-full">
              <div
                className="w-full bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-200 flex items-center px-2.5 sm:px-3 py-2 sm:py-2.5"
                style={{
                  minHeight: '48px',
                  borderColor: '#E5E7EB', // Light gray border
                  borderRadius: '1.75rem', // More curved
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                }}
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask PetConnect AI"
                  disabled={loading}
                  className="flex-1 bg-transparent border-none outline-none text-gray-800 placeholder-gray-500 text-xs sm:text-sm w-0"
                  style={{ fontSize: '13px' }}
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className={`ml-1.5 sm:ml-2 p-1 sm:p-1.5 rounded-full transition-all duration-200 flex-shrink-0 ${
                    loading || !input.trim()
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'text-gray-700 hover:bg-gray-100 active:scale-95'
                  }`}
                  aria-label="Send message"
                >
                  <MdSend className="text-lg sm:text-xl" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
