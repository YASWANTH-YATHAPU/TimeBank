import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuthStatus } from './redux/slices/authSlice';
import Navbar from './components/Navbar';
import MessageDrawer from './components/MessageDrawer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import UserProfile from './pages/UserProfile';
import HelpRequestsList from './components/HelpRequestsList';
import Messages from './pages/Messages';
import MyRequests from './pages/MyRequests';
import ProtectedRoute from './components/ProtectedRoute';
import { FaSpinner } from 'react-icons/fa';

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, isInitialized, loading } = useSelector(state => state.auth);
  
  const [globalDrawerOpen, setGlobalDrawerOpen] = useState(false);
  const [initialChatData, setInitialChatData] = useState(null);

  // Check for existing authentication on app startup
  useEffect(() => {
    if (!isInitialized) {
      dispatch(checkAuthStatus());
    }
  }, [dispatch, isInitialized]);

  // Handler for Navbar messages icon
  const handleNavbarMessageClick = () => {
    openDrawerWithChat(null);
  };

  // Handler to open drawer and set initial chat (for Profile, HelpRequests, etc.)
  const openDrawerWithChat = (chatData) => {
    setInitialChatData(chatData);
    setGlobalDrawerOpen(true);
  };

  // Handler for closing the drawer
  const handleCloseDrawer = () => {
    setGlobalDrawerOpen(false);
    setInitialChatData(null);
  };

  // Global close chat function
  const forceCloseChat = () => {
    console.log('Force closing chat');
    setInitialChatData(null);
    setGlobalDrawerOpen(false);
  };

  // Show loading spinner while checking authentication
  if (!isInitialized || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-blue-600 mx-auto mb-4" />
          <div className="text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar openDrawerWithChat={openDrawerWithChat} />
      <Routes>
        <Route path="/" element={<Home openDrawerWithChat={openDrawerWithChat} forceCloseChat={forceCloseChat} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
       
        <Route element={<ProtectedRoute />}> {/* Protected routes start */}
          <Route path="/profile" element={<Profile openDrawerWithChat={openDrawerWithChat} forceCloseChat={forceCloseChat} />} />
          <Route path="/user/:userId" element={<UserProfile openDrawerWithChat={openDrawerWithChat} forceCloseChat={forceCloseChat} />} />
          <Route path="/help-requests" element={<HelpRequestsList openDrawerWithChat={openDrawerWithChat} forceCloseChat={forceCloseChat} />} />
          <Route path="/my-requests" element={<MyRequests openDrawerWithChat={openDrawerWithChat} forceCloseChat={forceCloseChat} />} />
        </Route>
        <Route path="/messages/:userId" element={<Messages openDrawerWithChat={openDrawerWithChat} forceCloseChat={forceCloseChat} />} />
      </Routes>
      
      {/* Global Message Drawer */}
      <MessageDrawer open={globalDrawerOpen} onClose={handleCloseDrawer} initialChat={initialChatData} forceCloseChat={forceCloseChat} />
    </div>
  );
}

export default App;
