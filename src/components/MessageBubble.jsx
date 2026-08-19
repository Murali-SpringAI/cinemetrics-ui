import React from 'react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';
import { User, Sparkles } from 'lucide-react';
import AgentResponse from './AgentResponse';
import { preprocessAnswerText } from '../services/formatter';

const MessageBubble = ({ message, filmNames }) => {
  const isUser = message.sender === 'user';

  const renderMarkdownComponents = {
    code({ node, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      if (!match) {
        return (
          <span 
            style={{ 
              background: 'rgba(223, 183, 108, 0.12)', 
              color: 'var(--primary)', 
              padding: '2px 6px', 
              borderRadius: '4px', 
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85em',
              fontWeight: '600',
              border: '1px solid rgba(223, 183, 108, 0.25)',
              display: 'inline-block',
              margin: '0 2px'
            }}
            {...props}
          >
            {children}
          </span>
        );
      }
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, cubicBezier: [0.16, 1, 0.3, 1] }}
      className={`chat-message ${isUser ? 'user' : 'agent'}`}
    >
      <div className="message-avatar" aria-hidden="true">
        {isUser ? (
          <User size={15} />
        ) : (
          <Sparkles size={15} style={{ color: 'var(--primary)', filter: 'drop-shadow(0 0 4px rgba(223, 183, 108, 0.3))' }} />
        )}
      </div>
      <div className="message-bubble">
        {isUser ? (
          <div style={{ whiteSpace: 'pre-wrap', fontSize: '14.5px', letterSpacing: '0.2px' }}>{message.text}</div>
        ) : (
          <div className="markdown-content">
            {message.agentResponse ? (
              <AgentResponse response={message.agentResponse} filmNames={filmNames} />
            ) : (
              <ReactMarkdown components={renderMarkdownComponents}>
                {preprocessAnswerText(message.text, filmNames)}
              </ReactMarkdown>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MessageBubble;
