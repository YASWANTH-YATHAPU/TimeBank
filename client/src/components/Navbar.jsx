import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../redux/slices/authSlice';
import { FaRegClock, FaRegEnvelope, FaUserCircle, FaSignOutAlt, FaComments } from 'react-icons/fa';
import MessageDrawer from './MessageDrawer';
const navLinks = [
  { to: '/help-requests', label: 'Help Requests' },
  { to: '/my-requests', label: 'My Requests' },
];

export default function Navbar({ openDrawerWithChat }) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const handleCloseDrawer = () => {
    setDrawerOpen(false);
  };

  // Get time credits from user data
  const timeCredits = user?.time_credits ?? 0;

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <nav className="flex items-center justify-between px-4 py-3 bg-white shadow-md sticky top-0 z-50">
      <Link to="/" className="font-bold text-xl text-blue-600 flex items-center gap-2">
        <FaRegClock className="text-blue-500" />
        TimeBank
      </Link>
      
      <div className="flex items-center gap-4">
        {isAuthenticated && navLinks.map(link => (
          <Link
            key={link.to}
            to={link.to}
            className={`px-2 py-1 rounded hover:bg-blue-100 transition-colors ${
              location.pathname === link.to
                ? 'text-blue-600 font-semibold'
                : 'text-gray-700'
            }`}
          >
            {link.label}
          </Link>
        ))}
        
        {isAuthenticated && (
          <span className="flex items-center gap-1 text-blue-700 font-semibold bg-blue-100 px-3 py-1 rounded-full">
            <FaRegClock className="inline-block mr-1" />
            {timeCredits} credits
          </span>
        )}
        
        {/* Messages Button */}
        {isAuthenticated && (
          <button
            //onClick={() => openDrawerWithChat(null)}
            onClick={() => setDrawerOpen(true)}
            className="relative p-2 rounded-full hover:bg-green-100 transition-colors"
            aria-label="Messages"
          >
            <FaComments className="text-2xl text-green-600" />
          </button>
          
          
        )}
        
        {!isAuthenticated ? (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className={`px-3 py-1 rounded hover:bg-blue-100 transition-colors ${
                location.pathname === '/login'
                  ? 'text-blue-600 font-semibold'
                  : 'text-gray-700'
              }`}
            >
              Login
            </Link>
            <Link
              to="/register"
              className={`px-3 py-1 rounded hover:bg-blue-100 transition-colors ${
                location.pathname === '/register'
                  ? 'text-blue-600 font-semibold'
                  : 'text-gray-700'
              }`}
            >
              Register
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/profile')}
              className="focus:outline-none"
              aria-label="Profile"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt="Profile"
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <FaUserCircle className="text-2xl text-blue-600" />
              )}
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-full hover:bg-red-100 transition-colors"
              aria-label="Logout"
            >
              <FaSignOutAlt className="text-xl text-red-600" />
            </button>
          </div>
        )}
      </div>
       <MessageDrawer open={drawerOpen} onClose={handleCloseDrawer} />
    </nav>
  );
}