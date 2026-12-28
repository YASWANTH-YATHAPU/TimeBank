import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { messagesAPI, getAuthToken } from '../services/api';
import { io } from 'socket.io-client';
import { FaPaperPlane, FaSpinner, FaTimes } from 'react-icons/fa';

const Chat = ({ requestId, otherUserId, otherUserName, onClose }) => {
  const { user } = useSelector(state => state.auth);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [socket, setSocket] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Initialize Socket.IO connection
  useEffect(() => {
    console.log('Initializing Socket.IO connection...');
    const newSocket = io('/', {
      transports: ['websocket', 'polling']
    });
    
    newSocket.on('connect', () => {
      console.log('Socket.IO connected successfully');
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error);
      setError('Failed to connect to chat server');
    });

    setSocket(newSocket);

    // Join the chat room
    newSocket.emit('join_room', requestId);
    console.log('Joined room:', requestId);

    // Listen for new messages
    newSocket.on('receive_message', (message) => {
      console.log('Received message:', message);
      setMessages(prev => {
        // Check if message already exists to avoid duplicates
        const exists = prev.find(m => m._id === message._id);
        if (exists) {
          console.log('Message already exists, skipping:', message._id);
          return prev;
        }
        console.log('Adding new message:', message._id);
        return [...prev, message];
      });
    });

    // Listen for typing indicators
    newSocket.on('user_typing', (data) => {
      if (data.user_id !== user.id) {
        setTypingUsers(prev => {
          if (!prev.find(u => u.user_id === data.user_id)) {
            return [...prev, { user_id: data.user_id, username: data.username }];
          }
          return prev;
        });
      }
    });

    newSocket.on('user_stop_typing', (data) => {
      if (data.user_id !== user.id) {
        setTypingUsers(prev => prev.filter(u => u.user_id !== data.user_id));
      }
    });

    return () => {
      console.log('Cleaning up Socket.IO connection...');
      newSocket.emit('leave_room', requestId);
      newSocket.disconnect();
    };
  }, [requestId, user.id]);

  // Load existing messages
  useEffect(() => {
    const loadMessages = async () => {
      try {
        console.log('Loading ALL messages with user:', otherUserId);
        const response = await messagesAPI.getAllMessagesWithUser(otherUserId);
        console.log('Loaded messages:', response);
        setMessages(response);
      } catch (error) {
        console.error('Failed to load messages:', error);
        setError('Failed to load messages: ' + error.message);
      } finally {
        setLoading(false);
      }
    };
    setMessages([]);
    setLoading(true);
    loadMessages();
  }, [otherUserId]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [messages]);

  // Handle typing indicator
  const handleTyping = () => {
    if (socket) {
      socket.emit('typing', {
        request_id: requestId,
        user_id: user.id,
        username: user.username || user.name
      });

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set timeout to stop typing indicator
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop_typing', {
          request_id: requestId,
          user_id: user.id
        });
      }, 1000);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || sending) return;

    // Validate required data
    if (!requestId || !otherUserId || !user?.id) {
      setError('Missing required data for sending message');
      return;
    }

    setSending(true);
    setError(null);
    
    try {
      // Debug authentication
      const token = getAuthToken();
      console.log('Current user:', user);
      console.log('Auth token exists:', !!token);
      console.log('Token length:', token ? token.length : 0);
      console.log('Request ID:', requestId);
      console.log('Other User ID:', otherUserId);

      console.log('Sending message:', {
        request_id: requestId,
        receiver_id: otherUserId,
        message: newMessage.trim()
      });

      const messageData = {
        request_id: requestId,
        receiver_id: otherUserId,
        message: newMessage.trim()
      };

      const response = await messagesAPI.sendMessage(messageData);
      console.log('Message sent successfully:', response);
      
      // Don't add the message to local state immediately since Socket.IO will handle it
      // This prevents duplication
      setNewMessage('');
      
      // Stop typing indicator
      if (socket) {
        socket.emit('stop_typing', {
          request_id: requestId,
          user_id: user.id
        });
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setError('Failed to send message: ' + (error.message || 'Unknown error'));
    } finally {
      setSending(false);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Helper function to check if message is from current user
  const isOwnMessage = (message) => {
    return message.sender_id === user.id || message.sender_id?._id === user.id;
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="flex items-center justify-center">
            <FaSpinner className="animate-spin text-2xl text-blue-600" />
            <span className="ml-2 text-gray-600">Loading chat...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10000]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          console.log('Closing chat by clicking outside');
          if (onClose && typeof onClose === 'function') {
            onClose();
          } else {
            console.error('onClose is not a function:', onClose);
          }
        }
      }}
    >
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 h-[600px] flex flex-col">
        {/* Chat Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gray-50">
          <div>
            <h3 className="font-semibold text-lg">Chat with {otherUserName}</h3>
          </div>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Closing chat by clicking X button');
              if (onClose && typeof onClose === 'function') {
                onClose();
              } else {
                console.error('onClose is not a function:', onClose);
              }
            }}
            className="text-gray-500 hover:text-gray-700"
          >
            <FaTimes />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 text-sm">
            {error}
          </div>
        )}

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
          {messages.map((msg, index) => {
            const ownMessage = isOwnMessage(msg);
            return (
              <div
                key={msg._id || index}
                className={`flex ${ownMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg ${
                    ownMessage
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-800 border border-gray-200'
                  }`}
                >
                  <div className="text-sm">{msg.message}</div>
                  <div className={`text-xs mt-1 ${
                    ownMessage ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {formatTime(msg.sent_at)}
                  </div>
                </div>
              </div>
            );
          })}
          
          {/* Typing indicator */}
          {typingUsers.length > 0 && (
            <div className="flex justify-start">
              <div className="bg-white text-gray-800 px-3 py-2 rounded-lg border border-gray-200">
                <div className="text-sm text-gray-500">
                  {typingUsers.map(u => u.username).join(', ')} typing...
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <form onSubmit={handleSendMessage} className="p-4 border-t bg-white">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                handleTyping();
              }}
              placeholder="Type your message..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={!newMessage.trim() || sending}
              className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
                !newMessage.trim() || sending
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {sending ? (
                <FaSpinner className="animate-spin" />
              ) : (
                <FaPaperPlane />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Chat; 