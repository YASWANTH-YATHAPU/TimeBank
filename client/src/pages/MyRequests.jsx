import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { 
  fetchRequestsByUser, 
  createRequest, 
  completeRequest, 
  clearError, 
  clearSuccess 
} from '../redux/slices/requestsSlice';
import { FaPlus, FaSpinner, FaUser, FaClock, FaCheck, FaCoins, FaHandsHelping, FaComments } from 'react-icons/fa';
import Chat from '../components/Chat';

function SendCreditsForm({ requestId, onSend }) {
  const [credits, setCredits] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!credits || isNaN(credits) || Number(credits) <= 0) return;
    
    setLoading(true);
    try {
      await onSend(requestId, credits);
      setSent(true);
    } catch (error) {
      console.error('Failed to send credits:', error);
    } finally {
      setLoading(false);
    }
  };

  return sent ? (
    <div className="text-green-700 text-sm font-semibold mt-2 flex items-center">
      <FaCheck className="mr-1" />
      Credits sent!
    </div>
  ) : (
    <form
      className="flex items-center gap-2 mt-2"
      onSubmit={handleSubmit}
    >
      <input
        type="number"
        min="1"
        max="100"
        value={credits}
        onChange={e => setCredits(e.target.value)}
        className="w-20 p-1 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Credits"
        required
        disabled={loading}
      />
      <button
        type="submit"
        disabled={loading}
        className={`px-3 py-1 rounded font-medium transition ${
          loading 
            ? 'bg-gray-400 cursor-not-allowed' 
            : 'bg-green-600 hover:bg-green-700 text-white'
        }`}
      >
        {loading ? 'Sending...' : 'Send Credits'}
      </button>
    </form>
  );
}

function MyRequests() {
  const dispatch = useDispatch();
  const { userRequests, loading, error, success } = useSelector(state => state.requests);
  const { user, isAuthenticated, isInitialized } = useSelector(state => state.auth);
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    min_time: '',
    skills: ''
  });
  const [showChat, setShowChat] = useState(false);
  const [chatData, setChatData] = useState({
    requestId: null,
    otherUserId: null,
    otherUserName: ''
  });

  // Fetch user's requests when user is authenticated and initialized
  useEffect(() => {
    if (isAuthenticated && user?.id && isInitialized) {
      dispatch(fetchRequestsByUser(user.id));
    }
  }, [dispatch, user?.id, isAuthenticated, isInitialized]);

  // Clear messages after a delay
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        if (error) dispatch(clearError());
        if (success) dispatch(clearSuccess());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user?.id) {
      alert('Please log in to create requests');
      return;
    }

    // Check if user has enough credits
    if (user.time_credits < 1) {
      alert('You need at least 1 credit to create a help request. Please help others first to earn credits.');
      return;
    }

    try {
      const requestData = {
        title: formData.title,
        description: formData.description,
        min_time: parseInt(formData.min_time),
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s)
      };

      await dispatch(createRequest(requestData)).unwrap();
      setFormData({ title: '', description: '', min_time: '', skills: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Failed to create request:', error);
    }
  };

  const handleSendCredits = async (requestId, credits) => {
    try {
      await dispatch(completeRequest({ requestId, credits: parseInt(credits) })).unwrap();
    } catch (error) {
      console.error('Failed to complete request:', error);
      throw error;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleMessageHelper = (requestId, helperId, helperName) => {
    setChatData({
      requestId,
      otherUserId: helperId,
      otherUserName: helperName
    });
    setShowChat(true);
  };

  const handleCloseChat = () => {
    setShowChat(false);
    setChatData({
      requestId: null,
      otherUserId: null,
      otherUserName: ''
    });
  };

  // Show loading while checking authentication
  if (!isInitialized) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center justify-center py-12">
          <FaSpinner className="animate-spin text-2xl text-primary" />
          <span className="ml-2 text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4">Please log in to view your requests</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 lg:p-6 space-y-6">
      {/* Mobile Header */}
      <div className="lg:hidden bg-surface rounded-lg shadow p-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-primary">My Requests</h2>
            <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
              <FaCoins className="text-yellow-500" />
              <span>Your credits: {user.time_credits || 0}</span>
            </div>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            disabled={user.time_credits < 1}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition ${
              user.time_credits < 1
                ? 'bg-gray-400 cursor-not-allowed text-gray-600'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            <FaPlus className="text-sm" />
            <span className="hidden sm:inline">New Request</span>
          </button>
        </div>
      </div>

      {/* Desktop Header */}
      <div className="hidden lg:flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-primary">My Requests</h2>
          <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
            <FaCoins className="text-yellow-500" />
            <span>Your credits: {user.time_credits || 0}</span>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          disabled={user.time_credits < 1}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition ${
            user.time_credits < 1
              ? 'bg-gray-400 cursor-not-allowed text-gray-600'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          <FaPlus className="text-sm" />
          <span>New Request</span>
        </button>
      </div>

      {user.time_credits < 1 && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded">
          <div className="font-semibold mb-1">Need credits to create requests</div>
          <div className="text-sm">You need at least 1 credit to create a help request. Help others first to earn credits!</div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-4 lg:p-6">
          <h3 className="text-lg lg:text-xl font-semibold mb-4">Create New Request</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
                required
              />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Min Time (minutes)</label>
                <input
                  type="number"
                  name="min_time"
                  value={formData.min_time}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="15"
                  max="480"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Skills (comma separated)</label>
                <input
                  type="text"
                  name="skills"
                  value={formData.skills}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="gardening, cooking"
                />
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
              >
                Create Request
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div>
        <h3 className="text-lg lg:text-xl font-semibold mb-4">My Requests</h3>
        {loading && userRequests.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <FaSpinner className="animate-spin text-2xl text-primary" />
            <span className="ml-2 text-gray-600">Loading your requests...</span>
          </div>
        ) : userRequests.length === 0 ? (
          <div className="text-gray-500 text-center py-8">
            <div className="mb-4">No requests found</div>
            <div className="text-sm text-gray-400">Create your first request to get started!</div>
          </div>
        ) : (
          <div className="space-y-4">
            {userRequests.map((request) => {
              const isAccepted = request.status === 'accepted' && request.helper_id;
              const isCompleted = request.status === 'completed';
              
              return (
                <div key={request._id} className="bg-white rounded-lg shadow-md p-4 lg:p-6">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg text-primary">{request.title}</h4>
                      <p className="text-gray-600 text-sm mt-1">{request.description}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      request.status === 'open' ? 'bg-green-100 text-green-800' : 
                      request.status === 'accepted' ? 'bg-yellow-100 text-yellow-800' : 
                      request.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-200 text-gray-700'
                    }`}>
                      {request.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-500 mb-3">
                    <FaClock className="mr-1" />
                    <span>Min time: {request.min_time} minutes</span>
                  </div>
                  
                  {isAccepted && (
                    <div className="bg-yellow-50 rounded-lg p-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <FaHandsHelping className="text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-blue-700">
                            <Link 
                              to={`/user/${request.helper_id?._id || request.helper_id}`}
                              className="hover:text-blue-800 transition-colors"
                            >
                              {request.helper_id?.username || request.helper_id?.name || 'Helper'}
                            </Link>
                          </div>
                          <div className="text-xs text-gray-500">
                            {request.helper_id?.email || 'Helper email'}
                          </div>
                        </div>
                        <button
                          className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition text-sm flex items-center gap-1"
                          onClick={() => handleMessageHelper(
                            request._id,
                            request.helper_id?._id || request.helper_id,
                            request.helper_id?.username || request.helper_id?.name || 'Helper'
                          )}
                        >
                          <FaComments className="text-xs" />
                          Message
                        </button>
                      </div>
                    </div>
                  )}
                  
                  {isAccepted && !isCompleted && (
                    <SendCreditsForm
                      requestId={request._id}
                      onSend={handleSendCredits}
                    />
                  )}
                  
                  {isCompleted && request.transaction && (
                    <div className="bg-green-50 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FaCheck className="text-green-600" />
                          <span className="font-semibold text-green-700">
                            Completed - {request.transaction.credits} credits sent
                          </span>
                        </div>
                        {request.helper_id && (
                          <div className="text-sm text-gray-600">
                            Helped by: 
                            <Link 
                              to={`/user/${request.helper_id?._id || request.helper_id}`}
                              className="ml-1 text-blue-600 hover:text-blue-800 transition-colors"
                            >
                              {request.helper_id?.username || request.helper_id?.name || 'Helper'}
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Real-time Chat Modal */}
      {showChat && chatData.otherUserId && (
        <Chat
          requestId={chatData.requestId}
          otherUserId={chatData.otherUserId}
          otherUserName={chatData.otherUserName}
          onClose={handleCloseChat}
        />
      )}
    </div>
  );
}

export default MyRequests; 