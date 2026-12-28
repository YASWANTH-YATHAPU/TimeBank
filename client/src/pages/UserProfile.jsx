import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { usersAPI, transactionsAPI } from '../services/api';
import { FaUser, FaArrowLeft, FaCoins, FaHandsHelping, FaSpinner, FaClock } from 'react-icons/fa';
import Chat from '../components/Chat';

export default function UserProfile({ openDrawerWithChat }) {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useSelector(state => state.auth);
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    requestsMade: 0,
    requestsFulfilled: 0,
    creditsEarned: 0,
    creditsSpent: 0
  });

  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const userData = await usersAPI.getUserById(userId);
      setUser(userData);
      const userTransactions = await transactionsAPI.getTransactionsByUser(userId);
      setTransactions(userTransactions);
      const requestsMade = userTransactions.filter(tx => tx.requester_id === userId || tx.requester_id?._id === userId).length;
      const requestsFulfilled = userTransactions.filter(tx => tx.helper_id === userId || tx.helper_id?._id === userId).length;
      const creditsEarned = userTransactions.filter(tx => tx.helper_id === userId || tx.helper_id?._id === userId).reduce((sum, tx) => sum + (tx.credits || 0), 0);
      const creditsSpent = userTransactions.filter(tx => tx.requester_id === userId || tx.requester_id?._id === userId).reduce((sum, tx) => sum + (tx.credits || 0), 0);
      setStats({ requestsMade, requestsFulfilled, creditsEarned, creditsSpent });
    } catch (error) {
      console.error('Failed to fetch user data:', error);
      setError('Failed to load user profile');
    } finally {
      setLoading(false);
    }
  };

  const handleMessageUser = () => {
    if (!currentUser || !currentUser.id) {
      alert('You must be logged in to send a message.');
      return;
    }
    if (currentUser.id === userId) {
      alert('You cannot message yourself.');
      return;
    }
    // Find a shared request (where current user is requester or helper and profile user is the other)
    const sharedTx = transactions.find(tx =>
      (tx.requester_id === userId && tx.helper_id === currentUser.id) ||
      (tx.helper_id === userId && tx.requester_id === currentUser.id) ||
      (tx.requester_id?._id === userId && tx.helper_id?._id === currentUser.id) ||
      (tx.helper_id?._id === userId && tx.requester_id?._id === currentUser.id)
    );
    if (sharedTx && sharedTx.request_id) {
      openDrawerWithChat({
        requestId: sharedTx.request_id?._id || sharedTx.request_id,
        otherUserId: userId,
        otherUserName: user.name || user.username
      });
    } else {
      // No shared request, allow general chat
      const ids = [currentUser.id, userId].sort();
      const generalRequestId = `general_${ids[0]}_${ids[1]}`;
      openDrawerWithChat({
        requestId: generalRequestId,
        otherUserId: userId,
        otherUserName: user.name || user.username
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-primary mx-auto mb-4" />
          <div className="text-gray-600">Loading profile...</div>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-500 mb-4">{error || 'User not found'}</div>
          <button
            onClick={() => navigate(-1)}
            className="text-blue-600 hover:underline"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <div className="bg-surface shadow-sm border-b px-4 py-3 flex items-center gap-3 lg:hidden">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-600 hover:text-gray-800"
        >
          <FaArrowLeft />
        </button>
        <h1 className="text-lg font-semibold text-primary">User Profile</h1>
      </div>

      <div className="max-w-2xl mx-auto p-4 lg:p-8">
        {/* Desktop Back Button */}
        <div className="hidden lg:block mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <FaArrowLeft />
            <span>Back</span>
          </button>
        </div>

        {/* Profile Header */}
        <div className="bg-surface rounded-xl shadow p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-full bg-accent-light flex items-center justify-center text-2xl lg:text-3xl font-bold text-accent">
              {user.name?.[0] || user.username?.[0] || 'U'}
            </div>
            <div className="flex-1">
              <h2 className="text-xl lg:text-2xl font-bold text-primary">
                {user.name || user.username}
              </h2>
              <div className="text-sm text-gray-500">{user.email}</div>
              <div className="flex items-center gap-2 mt-1">
                <FaCoins className="text-yellow-500 text-sm" />
                <span className="text-sm font-medium text-primary">{user.time_credits || 0} credits</span>
              </div>
            </div>
          </div>
          
          {user.about && (
            <div className="mt-4 text-gray-700">{user.about}</div>
          )}
          
          {user.skills && user.skills.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {user.skills.map(skill => (
                <span key={skill} className="bg-violet-light text-violet px-2 py-1 rounded text-xs font-medium">
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Activity Summary */}
        <div className="bg-surface rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-bold mb-4 text-primary">Activity Summary</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-purple-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.requestsMade}</div>
              <div className="text-gray-600 text-sm">Requests Made</div>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{stats.requestsFulfilled}</div>
              <div className="text-gray-600 text-sm">Requests Fulfilled</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.creditsEarned}</div>
              <div className="text-gray-600 text-sm">Credits Earned</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{stats.creditsSpent}</div>
              <div className="text-gray-600 text-sm">Credits Spent</div>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-surface rounded-xl shadow p-6">
          <h3 className="text-lg font-bold mb-4 text-primary">Recent Activity</h3>
          {transactions.length === 0 ? (
            <div className="text-gray-500 text-center py-8">No recent activity</div>
          ) : (
            <div className="space-y-3">
              {transactions.slice(0, 5).map((tx, idx) => {
                const isHelper = tx.helper_id === userId || tx.helper_id?._id === userId;
                const isRequester = tx.requester_id === userId || tx.requester_id?._id === userId;
                // Earned = helper, Spent = requester
                const sign = isHelper ? '+' : '-';
                const color = isHelper ? 'text-green-600' : 'text-red-600';
                const label = isHelper ? 'Earned' : 'Spent';
                return (
                  <div key={idx} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {isHelper 
                            ? `Helped with "${tx.request_id?.title || 'Request'}"`
                            : `Received help for "${tx.request_id?.title || 'Request'}"`}
                        </div>
                        <div className="text-sm text-gray-500">
                          {tx.completed_at ? new Date(tx.completed_at).toLocaleDateString() : '-'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${color}`}>
                          {sign}{tx.credits}
                        </div>
                        <div className="text-xs text-gray-500">{label}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Contact Button */}
        <div className="mt-6 text-center">
          <button
            onClick={handleMessageUser}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 mx-auto"
          >
            <FaHandsHelping />
            <span>Message User</span>
          </button>
        </div>
      </div>
    </div>
  );
} 