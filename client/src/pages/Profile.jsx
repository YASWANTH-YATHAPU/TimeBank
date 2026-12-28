import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../redux/slices/authSlice';
import { fetchRequestsByUser } from '../redux/slices/requestsSlice';
import { transactionsAPI } from '../services/api';
import { FaUser, FaListAlt, FaHandsHelping, FaHistory, FaCog, FaSpinner, FaArrowLeft, FaCoins } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { setUser } from '../redux/slices/authSlice';
import { usersAPI } from '../services/api';

const navLinks = [
  { label: 'My Requests', icon: <FaListAlt />, to: '/my-requests' },
  { label: 'Help Requests', icon: <FaHandsHelping />, to: '/help-requests' },
  { label: 'Transactions', icon: <FaHistory />, to: '/profile#transactions' },
  { label: 'Profile Settings', icon: <FaCog />, to: '#' },
];

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [editingAbout, setEditingAbout] = useState(false);
  const [aboutText, setAboutText] = useState('');
  const [stats, setStats] = useState({
    requestsMade: 0,
    requestsFulfilled: 0,
    hoursGiven: 0,
    hoursReceived: 0
  });

  useEffect(() => {
    if (user) {
      fetchUserData();
      setAboutText(user.about || '');
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      
      // Fetch user's transactions
      const transactionsResponse = await transactionsAPI.getTransactionsByUser(user.id);
      const userTransactions = transactionsResponse || [];
      setTransactions(userTransactions);
      
      // Calculate statistics
      // Requests Made = Number of requests where user is the requester
      const requestsMade = userTransactions.filter(tx => tx.requester_id === user.id || tx.requester_id === user._id || tx.requester_id?._id === user.id).length;
      // Requests Fulfilled = Number of requests where user is the helper
      const requestsFulfilled = userTransactions.filter(tx => tx.helper_id === user.id || tx.helper_id === user._id || tx.helper_id?._id === user.id).length;
      // Hours Given = Credits received (when user was helper)
      const hoursGiven = userTransactions
        .filter(tx => tx.helper_id === user.id || tx.helper_id === user._id || tx.helper_id?._id === user.id)
        .reduce((sum, tx) => sum + (tx.credits || 0), 0);
      // Hours Received = Credits transferred (when user was requester)
      const hoursReceived = userTransactions
        .filter(tx => tx.requester_id === user.id || tx.requester_id === user._id || tx.requester_id?._id === user.id)
        .reduce((sum, tx) => sum + (tx.credits || 0), 0);
      setStats({
        requestsMade,
        requestsFulfilled,
        hoursGiven,
        hoursReceived
      });
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleSaveAbout = async () => {
    try {
      await usersAPI.updateUser(user.id, { about: aboutText });
      // Update the user in Redux store
      dispatch(setUser({ ...user, about: aboutText }));
      setEditingAbout(false);
    } catch (error) {
      console.error('Failed to update about:', error);
    }
  };

  const handleCancelAbout = () => {
    setAboutText(user.about || '');
    setEditingAbout(false);
  };

  if (!user) {
    return (
      <div className="flex min-h-screen bg-background items-center justify-center">
        <div className="text-center">
          <div className="text-gray-500 mb-4">Please log in to view your profile</div>
          <Link to="/login" className="text-blue-600 hover:underline">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <div className="bg-surface shadow-sm border-b px-4 py-3 flex items-center justify-between lg:hidden">
        <h1 className="text-lg font-semibold text-primary">Profile</h1>
        <button
          onClick={handleLogout}
          className="text-red-600 hover:text-red-700 text-sm font-medium"
        >
          Logout
        </button>
      </div>

      <div className="flex flex-col lg:flex-row min-h-screen">
        {/* Sidebar - Hidden on mobile, shown on desktop */}
        <aside className="hidden lg:flex w-64 bg-surface border-r flex-col items-center py-8 px-4 min-h-screen">
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 rounded-full bg-accent-light flex items-center justify-center text-3xl font-bold text-accent mb-2">
              {user.name?.[0] || user.username?.[0] || 'U'}
            </div>
            <div className="text-lg font-semibold text-center text-primary">
              {user.name || user.username}
            </div>
            <div className="text-xs text-gray-500 text-center mb-2">{user.email}</div>
            <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-2">
              {user.time_credits || 0} credits
            </div>
          </div>
          <nav className="w-full flex-1">
            <ul className="space-y-2">
              {navLinks.map(link => (
                <li key={link.label}>
                  <Link to={link.to} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-primary/10 text-gray-700">
                    {link.icon}
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <button
            onClick={handleLogout}
            className="mt-8 w-full bg-red-100 text-red-700 font-semibold py-2 rounded-lg hover:bg-red-200 transition-colors"
          >
            Logout
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 ">
          {/* Mobile Profile Header */}
          <div className="lg:hidden bg-surface rounded-xl shadow p-6 mb-6">
            <div className="flex items-center space-x-4 justify-center">
              <div className="w-16 h-16 rounded-full bg-accent-light flex items-center justify-center text-2xl font-bold text-accent">
                {user.name?.[0] || user.username?.[0] || 'U'}
              </div>
              <div className="text-center">
                <h2 className="text-lg font-semibold text-primary">
                  {user.name || user.username}
                </h2>
                <div className="text-sm text-gray-500">{user.email}</div>
                <div className="flex items-center gap-2 mt-1">
                  <FaCoins className="text-yellow-500 text-sm" />
                  <span className="text-sm font-medium text-primary">{user.time_credits || 0} credits</span>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Profile Header */}
          <div className="hidden lg:block bg-surface rounded-xl shadow p-8 flex flex-col items-center mb-8">
            <div className="w-24 h-24 rounded-full bg-accent-light flex items-center justify-center text-4xl font-bold text-accent mb-4 border-4 border-accent-light shadow">
              {user.name?.[0] || user.username?.[0] || 'U'}
            </div>
            <h2 className="text-2xl font-bold mb-1 text-primary">
              {user.name || user.username}
            </h2>
            <div className="text-gray-500 mb-1">{user.email}</div>
            {user.about && (
              <div className="text-gray-600 text-center max-w-md mt-2">{user.about}</div>
            )}
            {user.skills && user.skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2 justify-center">
                {user.skills.map(skill => (
                  <span key={skill} className="bg-violet-light text-violet px-2 py-1 rounded text-xs font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* About Section */}
          <section className="bg-surface rounded-xl shadow p-6 mb-6">
            <h3 className="text-lg font-bold mb-2 text-primary">About</h3>
            {editingAbout ? (
              <div className="space-y-3">
                <textarea
                  value={aboutText}
                  onChange={(e) => setAboutText(e.target.value)}
                  placeholder="Tell us about yourself..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="4"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveAbout}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleCancelAbout}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : user.about ? (
              <div>
                <div className="text-gray-700 mb-2">{user.about}</div>
                <button 
                  onClick={() => setEditingAbout(true)}
                  className="text-accent hover:underline text-sm"
                >
                  Edit About
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setEditingAbout(true)}
                className="text-accent hover:underline text-sm"
              >
                Add About
              </button>
            )}
          </section>

          {/* Stats Cards - Mobile Grid */}
          <section className="bg-surface rounded-xl shadow p-6 mb-6">
            <h3 className="text-lg font-bold mb-4 text-primary">Activity Summary</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.requestsMade}</div>
                <div className="text-gray-600 text-sm">Requests Made</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{stats.requestsFulfilled}</div>
                <div className="text-gray-600 text-sm">Requests Fulfilled</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{stats.hoursGiven}</div>
                <div className="text-gray-600 text-sm">Credits Earned</div>
              </div>
              <div className="bg-orange-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">{stats.hoursReceived}</div>
                <div className="text-gray-600 text-sm">Credits Spent</div>
              </div>
            </div>
          </section>

          {/* Transactions - Mobile Cards */}
          <section id="transactions" className="bg-surface rounded-xl shadow p-6 mb-6">
            <h3 className="text-lg font-bold mb-4 text-primary">Transaction History</h3>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <FaSpinner className="animate-spin text-2xl text-primary" />
                <span className="ml-2 text-gray-600">Loading transactions...</span>
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-gray-500 text-center py-8">No transactions yet.</div>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx, idx) => {
                  const isHelper = tx.helper_id === user.id || tx.helper_id === user._id || tx.helper_id?._id === user.id;
                  const isRequester = tx.requester_id === user.id || tx.requester_id === user._id || tx.requester_id?._id === user.id;
                  // Earned = helper, Spent = requester
                  const sign = isHelper ? '+' : '-';
                  const color = isHelper ? 'text-green-600' : 'text-red-600';
                  const label = isHelper ? 'Earned' : 'Spent';
                  return (
                    <div key={idx} className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex justify-between items-start mb-2">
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
                      {tx.request_id?.helper_id && (
                        <div className="text-xs text-gray-600 mt-2">
                          {isHelper 
                            ? `You helped ${tx.request_id?.requester_id?.username || 'someone'}`
                            : `${tx.request_id?.helper_id?.username || 'Someone'} helped you`
                          }
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
} 