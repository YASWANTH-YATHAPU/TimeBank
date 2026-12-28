import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { messagesAPI } from '../services/api';
import { FaComments, FaTimes, FaSpinner, FaUser } from 'react-icons/fa';
import Chat from './Chat';

const MessageDrawer = ({ open, onClose, initialChat, forceCloseChat }) => {
  const { user } = useSelector(state => state.auth);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedChat, setSelectedChat] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [pendingInitialChat, setPendingInitialChat] = useState(initialChat);
  const drawerRef = useRef(null);

  useEffect(() => {
    if (open && user) {
      loadConversations();
    }
  }, [open, user]);

  // Open initial chat if provided
  useEffect(() => {
    if (open && initialChat && !showChat) {
      // Try to find the conversation for this user/request
      const found = conversations.find(
        c => c.other_user?._id === initialChat.otherUserId &&
             (c.request_id?._id === initialChat.requestId || c.request_id === initialChat.requestId)
      );
      if (found) {
        setSelectedChat(found);
        setShowChat(true);
      } else if (initialChat.otherUserId && initialChat.requestId) {
        // If not found, create a synthetic conversation object
        setSelectedChat({
          other_user: { _id: initialChat.otherUserId, username: initialChat.otherUserName },
          request_id: { _id: initialChat.requestId },
          last_message: { message: '', sent_at: new Date().toISOString(), sender_id: user.id }
        });
        setShowChat(true);
      }
      setPendingInitialChat(null); // Clear after use
    }
  }, [open, initialChat, conversations, showChat, user]);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const response = await messagesAPI.getUserConversations();
      console.log('Loaded conversations:', response);
      setConversations(response);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChatClick = (conversation) => {
    setSelectedChat(conversation);
    setShowChat(true);
  };

  const handleCloseChat = () => {
    console.log('MessageDrawer: handleCloseChat called');
    if (forceCloseChat) {
      forceCloseChat();
    } else {
      setShowChat(false);
      setSelectedChat(null);
    }
    // Remove any scroll effect: scroll to top of drawer using ref
    if (drawerRef.current) {
      drawerRef.current.scrollTop = 0;
      console.log('MessageDrawer: Scrolled drawer to top');
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const truncateMessage = (message, maxLength = 50) => {
    return message.length > maxLength ? message.substring(0, maxLength) + '...' : message;
  };

  // Group conversations by other_user._id and keep only the latest message per user
  const groupedConversations = React.useMemo(() => {
    const map = new Map();
    conversations.forEach(conv => {
      const userId = conv.other_user?._id || conv.other_user;
      if (!userId) return;
      if (!map.has(userId)) {
        map.set(userId, conv);
      } else {
        // Keep the conversation with the latest message
        const existing = map.get(userId);
        if (new Date(conv.last_message.sent_at) > new Date(existing.last_message.sent_at)) {
          map.set(userId, conv);
        }
      }
    });
    return Array.from(map.values());
  }, [conversations]);

  if (!open) return null;

  return (
    <>
      {/* WhatsApp-style Drawer */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-[9998]" onClick={onClose}>
        <div 
          ref={drawerRef}
          className="fixed right-0 top-0 h-full w-80 bg-white shadow-xl z-[9999]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-green-600 text-white">
            <div className="flex items-center space-x-3">
              <FaComments className="text-xl" />
              <h2 className="text-lg font-semibold">Messages</h2>
            </div>
            <button onClick={onClose} className="text-white hover:text-gray-200">
              <FaTimes />
            </button>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <FaSpinner className="animate-spin text-2xl text-gray-400" />
                <span className="ml-2 text-gray-600">Loading conversations...</span>
              </div>
            ) : groupedConversations.length === 0 ? (
              <div className="text-center py-8">
                <FaComments className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No conversations yet</p>
                <p className="text-sm text-gray-400 mt-1">Start chatting with other users!</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {groupedConversations.map((conversation) => {
                  const otherUser = conversation.other_user;
                  const lastMessage = conversation.last_message;
                  const isOwnMessage = lastMessage.sender_id === user.id || lastMessage.sender_id?._id === user.id;

                  return (
                    <div
                      key={otherUser?._id || otherUser}
                      className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => handleChatClick(conversation)}
                    >
                      <div className="flex items-center space-x-3">
                        {/* User Avatar */}
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <FaUser className="text-green-600" />
                        </div>

                        {/* Conversation Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900 truncate">
                              {otherUser?.username || otherUser?.name || 'Unknown User'}
                            </h3>
                            <span className="text-xs text-gray-500">
                              {formatTime(lastMessage.sent_at)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between mt-1">
                            <p className={`text-sm truncate ${
                              isOwnMessage ? 'text-gray-500' : 'text-gray-900'
                            }`}>
                              {isOwnMessage ? 'You: ' : ''}{truncateMessage(lastMessage.message)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chat Modal */}
      {showChat && selectedChat && (
        <Chat
          requestId={selectedChat.request_id._id}
          otherUserId={selectedChat.other_user._id}
          otherUserName={selectedChat.other_user.username || selectedChat.other_user.name}
          onClose={handleCloseChat}
        />
      )}
    </>
  );
};

export default MessageDrawer; 