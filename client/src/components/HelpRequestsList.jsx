import React, { useState, useEffect } from 'react';
import { FaUser, FaComments, FaSpinner, FaCoins } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllRequests, acceptRequest, clearError, clearSuccess } from '../redux/slices/requestsSlice';
import MessageDrawer from './MessageDrawer';
import Chat from './Chat';
import { Link } from 'react-router-dom';

function HelpRequestCard({ request, onMessageClick, onHelp, currentUser, openDrawerWithChat }) {
  const isOpen = request.status === 'open';
  const isOwnRequest = request.user_id === currentUser?.id;
  
  return (
    <div className="bg-surface rounded-lg shadow-md p-6 mb-4 flex flex-col relative">
      <div className="flex items-start justify-between w-full">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-accent-light rounded-full flex items-center justify-center">
            <FaUser className="text-accent text-xl" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <Link 
                to={`/user/${request.user_id?._id || request.user_id}`}
                className="font-semibold text-lg text-primary hover:text-accent transition-colors"
              >
                {request.user_id?.username || request.user_id?.name || 'Unknown User'}
              </Link>
            </div>
            <button 
              onClick={() => openDrawerWithChat({
                otherUserId: request.user_id?._id || request.user_id,
                otherUserName: request.user_id?.username || request.user_id?.name || 'Unknown User',
                requestId: request._id
              })}
              className="flex items-center space-x-1 text-accent hover:text-primary text-sm mt-1"
            >
              <FaComments />
              <span>Message</span>
            </button>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 min-w-[100px]">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            request.status === 'open' ? 'bg-highlight/40 text-highlight' : 
            request.status === 'accepted' ? 'bg-accent-light text-accent' : 
            'bg-gray-200 text-gray-700'
          }`}>
            {request.status}
          </span>
        </div>
      </div>
      <div className="mt-4">
        <h4 className="font-semibold text-lg mb-2 text-primary">{request.title}</h4>
        <p className="text-gray-600 mb-3">{request.description}</p>
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>Min time: {request.min_time} minutes</span>
          <span className="text-xs text-gray-400">
            {new Date(request.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>
      {isOpen && onHelp && !isOwnRequest && (
        <button
          onClick={onHelp}
          className="px-5 py-2 bg-primary text-white rounded-full font-semibold shadow hover:bg-accent transition-colors absolute right-6 bottom-6"
          style={{ minWidth: 90 }}
        >
          Help
        </button>
      )}
      {isOwnRequest && (
        <div className="text-xs text-gray-500 mt-2">
          This is your request
        </div>
      )}
    </div>
  );
}

export default function HelpRequestsList({ openDrawerWithChat }) {
  const dispatch = useDispatch();
  const { requests, loading, error, success } = useSelector(state => state.requests);
  const { user, isAuthenticated } = useSelector(state => state.auth);
  
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Remove showChat, chatUserId, chatUserName, currentRequestId state and Chat modal rendering
  // Pass openDrawerWithChat to HelpRequestCard

  // Fetch requests on component mount
  useEffect(() => {
    dispatch(fetchAllRequests());
  }, [dispatch]);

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

  // Remove handleMessageClick as it's now handled by openDrawerWithChat
  const handleCloseDrawer = () => {
    setDrawerOpen(false);
  };

  // Remove handleCloseChat as it's now handled by openDrawerWithChat
  // const handleCloseChat = () => {
  //   setShowChat(false);
  //   setChatUserId(null);
  //   setChatUserName('');
  //   setCurrentRequestId(null);
  // };

  const handleHelp = async (requestId) => {
    if (!user) {
      alert('Please log in to help with requests');
      return;
    }

    try {
      await dispatch(acceptRequest({ 
        requestId, 
        helperId: user.id 
      })).unwrap();
    } catch (error) {
      console.error('Failed to accept request:', error);
    }
  };

  if (loading && requests.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center justify-center py-12">
          <FaSpinner className="animate-spin text-2xl text-primary" />
          <span className="ml-2 text-gray-600">Loading requests...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-primary">All Help Requests</h2>
          {user && (
            <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
              <FaCoins className="text-yellow-500" />
              <span>Your credits: {user.time_credits || 0}</span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-3">
          {/* Messages Button */}
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <FaComments />
            <span>Messages</span>
          </button>
          
          {loading && (
            <div className="flex items-center text-sm text-gray-500">
              <FaSpinner className="animate-spin mr-2" />
              Updating...
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}

      {requests.length === 0 && !loading ? (
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4">No help requests found</div>
          <div className="text-sm text-gray-400">Be the first to post a request for help!</div>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <HelpRequestCard 
              key={request._id} 
              request={request} 
              onHelp={
                request.status === 'open' && request.user_id !== user?.id && isAuthenticated
                  ? () => handleHelp(request._id)
                  : undefined
              }
              currentUser={user}
              openDrawerWithChat={openDrawerWithChat}
            />
          ))}
        </div>
      )}
      {/* WhatsApp-style Message Drawer */}
      <MessageDrawer open={drawerOpen} onClose={handleCloseDrawer} />
    </div>
  );
} 