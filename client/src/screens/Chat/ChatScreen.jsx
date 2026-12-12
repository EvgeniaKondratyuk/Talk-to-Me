import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Send, Mic, ChevronLeft, MoreVertical } from 'lucide-react';

// Server address comes from client/.env (REACT_APP_SERVER_URL)
const SOCKET_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:5001';

const ChatPage = ({ onBack }) => {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! I'm here to listen. How are you feeling today?",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // -----------------------------
  // SOCKET INITIALIZATION
  // -----------------------------
  useEffect(() => {
    const newSocket = io(SOCKET_URL, { transports: ['websocket'] });
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('🟢 Connected to server:', newSocket.id);
    });

    // Receive AI response
    newSocket.on('response', (data) => {
      console.log('🤖 AI replied:', data);

      const aiMessage = {
        id: Date.now(),
        text: data.text,
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    });

    newSocket.on('disconnect', () => {
      console.log('🔴 Disconnected from server');
    });

    newSocket.on('connect_error', (e) => {
      console.error('❌ Socket connection error:', e);
    });

    return () => newSocket.disconnect();
  }, []);

  // -----------------------------
  // AUTO SCROLL
  // -----------------------------
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // -----------------------------
  // AUTO-RESIZE TEXTAREA
  // -----------------------------
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [inputText]);

  // -----------------------------
  // SEND MESSAGE
  // -----------------------------
  const handleSendMessage = () => {
    if (!inputText.trim() || isTyping || !socket) return;

    const text = inputText.trim();
    setInputText('');

    const userMessage = {
      id: Date.now(),
      text,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    // Send to backend
    socket.emit('message', {
      userMessage: text,
      chatHistory: messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      })),
      language: 'en'
    });

    console.log('🔵 Sent to backend:', text);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // -----------------------------
  // TIME FORMATTER
  // -----------------------------
  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // -----------------------------
  // MESSAGE BUBBLE COMPONENT
  // -----------------------------
  const MessageBubble = ({ message }) => {
    const isUser = message.sender === 'user';

    return (
      <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 px-4 animate-fadeIn`}>
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[75%]`}>
          
          <div
            className={`px-4 py-3 rounded-2xl ${
              isUser
                ? 'bg-gradient-to-br from-pink-400 to-pink-500 text-white rounded-br-md'
                : 'bg-white text-gray-800 rounded-bl-md shadow-sm'
            }`}
            style={{ wordWrap: 'break-word', overflowWrap: 'break-word' }}
          >
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
              {message.text}
            </p>
          </div>

          <span className="text-xs text-gray-400 mt-1 px-1">
            {formatTime(message.timestamp)}
          </span>
        </div>
      </div>
    );
  };

  const TypingIndicator = () => (
    <div className="flex justify-start mb-4 px-4 animate-fadeIn">
      <div className="bg-white rounded-2xl rounded-bl-md shadow-sm px-4 py-3">
        <div className="flex space-x-2">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );

  // -----------------------------
  // MAIN UI RENDER
  // -----------------------------
  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-pink-50 to-white">

      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between border-b border-gray-100">
        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" onClick={() => (onBack ? onBack() : window.history.back())}>
          <ChevronLeft className="w-6 h-6 text-gray-600" />
        </button>

        <div className="flex flex-col items-center">
          <h1 className="text-lg font-semibold text-gray-800">Talk to Me</h1>
          <p className="text-xs text-gray-500">Always here to listen</p>
        </div>

        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <MoreVertical className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4">
        {messages.map((m) => <MessageBubble key={m.id} message={m} />)}
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="bg-white border-t border-gray-100 px-4 py-3 safe-area-bottom">
        <div className="flex items-end gap-2 max-w-4xl mx-auto">

          {/* Voice Button */}
          <button
            onClick={() => setIsRecording(!isRecording)}
            className={`flex-shrink-0 p-3 rounded-full transition-all ${
              isRecording ? 'bg-red-500 text-white' : 'bg-pink-100 text-pink-500 hover:bg-pink-200'
            }`}
          >
            <Mic className="w-5 h-5" />
          </button>

          {/* Text Input */}
          <div className="flex-1 bg-gray-100 rounded-3xl px-4 py-2 flex items-end">
            <textarea
              ref={textareaRef}
              value={inputText}
              placeholder="How are you feeling today?"
              onChange={(e) => e.target.value.length <= 500 && setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 bg-transparent border-none outline-none resize-none text-gray-800 placeholder-gray-500 text-[15px] leading-relaxed py-2 max-h-[120px]"
              rows="1"
            />
          </div>

          {/* Counter + Send */}
          <div className="flex items-center gap-2">
            <span className={`text-xs ${inputText.length > 450 ? 'text-red-500' : 'text-gray-400'}`}>
              {inputText.length}/500
            </span>
            
            <button
              onClick={handleSendMessage}
              disabled={!inputText.trim() || isTyping}
              className={`flex-shrink-0 p-3 rounded-full transition-all ${
                inputText.trim() && !isTyping
                  ? 'bg-gradient-to-br from-pink-400 to-pink-500 text-white hover:scale-105'
                  : 'bg-gray-200 text-gray-400'
              }`}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>

        </div>
      </div>

    </div>
  );
};

export default ChatPage;