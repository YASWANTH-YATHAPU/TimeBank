import React from 'react';
import { useParams } from 'react-router-dom';
import { users, messages } from '../services';

function getUserById(id) {
  return users.find((u) => u._id === id);
}

function getChatMessages(currentUserId, otherUserId) {
  // Return messages between currentUserId and otherUserId
  return messages.filter(
    (m) =>
      (m.sender_id === currentUserId && m.receiver_id === otherUserId) ||
      (m.sender_id === otherUserId && m.receiver_id === currentUserId)
  );
}

export default function Messages() {
  const { userId } = useParams();
  const currentUserId = 'u1';
  const otherUser = getUserById(userId);
  const chatMessages = getChatMessages(currentUserId, userId);

  // Add dummy messages if none exist
  const displayMessages = chatMessages.length > 0 ? chatMessages : [
    {
      _id: 'dummy1',
      sender_id: currentUserId,
      receiver_id: userId,
      message: 'Hi! How can I help you?',
      sent_at: new Date('2024-06-09T10:00:00Z'),
    },
    {
      _id: 'dummy2',
      sender_id: userId,
      receiver_id: currentUserId,
      message: 'I need some help with gardening.',
      sent_at: new Date('2024-06-09T10:01:00Z'),
    },
  ];

  return (
    <div className="max-w-xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <h2 className="text-xl font-bold mb-2">Chat with {otherUser?.name || 'User'}</h2>
      </div>
      <div className="bg-gray-50 rounded-lg p-4 min-h-[300px]">
        {displayMessages.map((msg) => (
          <div
            key={msg._id}
            className={`flex mb-3 ${msg.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`px-4 py-2 rounded-lg max-w-xs ${
                msg.sender_id === currentUserId
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-800'
              }`}
            >
              {msg.message}
              <div className="text-xs text-gray-400 mt-1 text-right">
                {new Date(msg.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
} 