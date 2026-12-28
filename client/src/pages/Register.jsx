import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError } from '../redux/slices/authSlice';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error, isAuthenticated } = useSelector(state => state.auth);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    about: '',
    skills: []
  });
  const [validationErrors, setValidationErrors] = useState({});

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  // Clear error when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.email.trim()) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Please enter a valid email';
    
    if (!formData.username.trim()) errors.username = 'Username is required';
    else if (formData.username.length < 3) errors.username = 'Username must be at least 3 characters';
    
    if (!formData.password) errors.password = 'Password is required';
    else if (formData.password.length < 6) errors.password = 'Password must be at least 6 characters';
    
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const { confirmPassword, ...registerData } = formData;
      await dispatch(registerUser(registerData)).unwrap();
      navigate('/');
    } catch (error) {
      // Error is handled by the Redux slice
      console.error('Registration failed:', error);
    }
  };

  const getFieldError = (fieldName) => {
    return validationErrors[fieldName] || '';
  };

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <h1 className="text-2xl font-bold mb-6">Register</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-full max-w-sm space-y-4">
        <div>
          <input 
            type="text" 
            name="name"
            placeholder="Full Name" 
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.name}
            onChange={handleInputChange}
            disabled={loading}
          />
          {getFieldError('name') && (
            <div className="text-red-500 text-xs mt-1">{getFieldError('name')}</div>
          )}
        </div>
        
        <div>
          <input 
            type="email" 
            name="email"
            placeholder="Email" 
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.email}
            onChange={handleInputChange}
            disabled={loading}
          />
          {getFieldError('email') && (
            <div className="text-red-500 text-xs mt-1">{getFieldError('email')}</div>
          )}
        </div>
        
        <div>
          <input 
            type="text" 
            name="username"
            placeholder="Username" 
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.username}
            onChange={handleInputChange}
            disabled={loading}
          />
          {getFieldError('username') && (
            <div className="text-red-500 text-xs mt-1">{getFieldError('username')}</div>
          )}
        </div>
        
        <div>
          <input 
            type="password" 
            name="password"
            placeholder="Password" 
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.password}
            onChange={handleInputChange}
            disabled={loading}
          />
          {getFieldError('password') && (
            <div className="text-red-500 text-xs mt-1">{getFieldError('password')}</div>
          )}
        </div>
        
        <div>
          <input 
            type="password" 
            name="confirmPassword"
            placeholder="Confirm Password" 
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            disabled={loading}
          />
          {getFieldError('confirmPassword') && (
            <div className="text-red-500 text-xs mt-1">{getFieldError('confirmPassword')}</div>
          )}
        </div>
        
        <div>
          <textarea 
            name="about"
            placeholder="About yourself (optional)" 
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.about}
            onChange={handleInputChange}
            disabled={loading}
            rows="3"
          />
        </div>
        
        {error && (
          <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">
            {error}
          </div>
        )}
        
        <button 
          type="submit" 
          disabled={loading}
          className={`w-full py-2 rounded font-medium transition ${
            loading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {loading ? 'Creating Account...' : 'Register'}
        </button>
        
        <div className="text-gray-400 text-xs text-center mt-2">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-500 hover:underline">
            Sign in
          </Link>
        </div>
      </form>
    </div>
  );
} 