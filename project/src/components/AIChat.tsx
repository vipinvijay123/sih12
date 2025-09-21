import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, Mic, Bot, User, Loader, X, Volume2 } from 'lucide-react';
import { ChatMessage, User as UserType } from '../types';
import { aiService } from '../services/aiService';
import { speechService } from '../services/speechService';
import VoiceEnabledButton from './VoiceEnabledButton';

interface AIChatProps {
  onClose: () => void;
  user?: UserType;
}

const AIChat: React.FC<AIChatProps> = ({ onClose, user }) => {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: t('ai.chatbot'),
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date(),
      language: i18n.language
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await aiService.getChatResponse(
        inputMessage, 
        i18n.language, 
        user?.role || 'patient'
      );
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        language: i18n.language
      };

      setMessages(prev => [...prev, aiMessage]);
      
      // Auto-speak the AI response
      await handleSpeakMessage(response);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: t('ai.error'),
        timestamp: new Date(),
        language: i18n.language
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceInput = async () => {
    if (isListening) return;

    try {
      setIsListening(true);
      const transcript = await speechService.startListening();
      setInputMessage(transcript);
    } catch (error) {
      console.error('Voice input error:', error);
    } finally {
      setIsListening(false);
    }
  };

  const handleSpeakMessage = async (text: string) => {
    if (isSpeaking) return;
    
    try {
      setIsSpeaking(true);
      await speechService.speak(text, i18n.language);
    } catch (error) {
      console.error('Speech error:', error);
    } finally {
      setIsSpeaking(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-500 to-pink-500 rounded-t-3xl">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Bot size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                {t('ai.chatbot')}
              </h2>
              <p className="text-white/80 text-sm">
                AI-powered health assistant for {user?.role || 'patients'}
              </p>
            </div>
          </div>
          <VoiceEnabledButton
            onClick={onClose}
            variant="secondary"
            size="sm"
            className="bg-white/20 hover:bg-white/30 text-white border-0"
            voiceLabel="Close chat"
            icon={X}
          >
            <span className="sr-only">Close</span>
          </VoiceEnabledButton>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-6 py-4 shadow-lg ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                    : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === 'user' ? 'bg-white/20' : 'bg-purple-100 dark:bg-purple-900'
                  }`}>
                    {message.role === 'assistant' ? (
                      <Bot size={16} className="text-purple-600 dark:text-purple-400" />
                    ) : (
                      <User size={16} className="text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm leading-relaxed mb-2">{message.content}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-xs opacity-70">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                      {message.role === 'assistant' && (
                        <VoiceEnabledButton
                          onClick={() => handleSpeakMessage(message.content)}
                          variant="secondary"
                          size="sm"
                          className="bg-transparent hover:bg-black/10 dark:hover:bg-white/10 border-0 p-1 min-h-[32px] w-8"
                          voiceLabel="Read message aloud"
                          icon={Volume2}
                          disabled={isSpeaking}
                        >
                          <span className="sr-only">Speak</span>
                        </VoiceEnabledButton>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white dark:bg-gray-700 rounded-2xl px-6 py-4 shadow-lg border border-gray-200 dark:border-gray-600">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                    <Bot size={16} className="text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Loader size={16} className="animate-spin text-purple-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {t('ai.thinking')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-b-3xl">
          <div className="flex items-end space-x-4">
            <div className="flex-1 relative">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={t('ai.placeholder')}
                className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none transition-all min-h-[52px]"
                rows={2}
                disabled={isLoading}
              />
              <VoiceEnabledButton
                onClick={handleVoiceInput}
                disabled={isListening || isLoading}
                variant="secondary"
                className={`absolute right-3 top-3 p-2 min-h-[40px] w-10 border-0 ${
                  isListening 
                    ? 'bg-red-500 text-white animate-pulse hover:bg-red-600' 
                    : 'bg-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                }`}
                voiceLabel={isListening ? "Listening" : "Voice input"}
                icon={Mic}
              >
                <span className="sr-only">{isListening ? "Listening" : "Voice input"}</span>
              </VoiceEnabledButton>
            </div>
            <VoiceEnabledButton
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              variant="primary"
              size="lg"
              icon={Send}
              voiceLabel="Send message"
              loading={isLoading}
            >
              Send
            </VoiceEnabledButton>
          </div>
          
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2 mt-4">
            <VoiceEnabledButton
              onClick={() => setInputMessage("What are the symptoms of fever?")}
              variant="secondary"
              size="sm"
              voiceLabel="Ask about fever symptoms"
            >
              🤒 Fever symptoms
            </VoiceEnabledButton>
            <VoiceEnabledButton
              onClick={() => setInputMessage("How to take care of diabetes?")}
              variant="secondary"
              size="sm"
              voiceLabel="Ask about diabetes care"
            >
              🩺 Diabetes care
            </VoiceEnabledButton>
            <VoiceEnabledButton
              onClick={() => setInputMessage("What medicines should I avoid during pregnancy?")}
              variant="secondary"
              size="sm"
              voiceLabel="Ask about pregnancy medicines"
            >
              🤱 Pregnancy care
            </VoiceEnabledButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;