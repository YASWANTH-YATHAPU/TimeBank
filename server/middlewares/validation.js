const validateUserRegistration = (req, res, next) => {
  const { email, username, password } = req.body;
  
  if (!email || !username || !password) {
    return res.status(400).json({ message: 'Email, username and password are required' });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long' });
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please provide a valid email address' });
  }
  
  if (username.length < 3) {
    return res.status(400).json({ message: 'Username must be at least 3 characters long' });
  }
  
  next();
};

const validateUserLogin = (req, res, next) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  
  next();
};

const validateHelpRequest = (req, res, next) => {
  const { title, description, min_time } = req.body;
  
  if (!title || !description || !min_time) {
    return res.status(400).json({ message: 'Title, description and min_time are required' });
  }
  
  if (title.length < 3) {
    return res.status(400).json({ message: 'Title must be at least 3 characters long' });
  }
  
  if (description.length < 10) {
    return res.status(400).json({ message: 'Description must be at least 10 characters long' });
  }
  
  if (min_time < 15 || min_time > 480) {
    return res.status(400).json({ message: 'Min time must be between 15 and 480 minutes' });
  }
  
  next();
};

const validateRequestAcceptance = (req, res, next) => {
  const { helper_id } = req.body;
  
  if (!helper_id) {
    return res.status(400).json({ message: 'Helper ID is required' });
  }
  
  next();
};

const validateRequestCompletion = (req, res, next) => {
  const { credits } = req.body;
  
  if (!credits || credits <= 0) {
    return res.status(400).json({ message: 'Valid credits amount is required' });
  }
  
  if (credits > 100) {
    return res.status(400).json({ message: 'Credits cannot exceed 100' });
  }
  
  next();
};

const validateMessage = (req, res, next) => {
  const { request_id, receiver_id, message } = req.body;
  
  if (!request_id || !receiver_id || !message) {
    return res.status(400).json({ message: 'Request ID, receiver ID, and message are required' });
  }
  
  if (message.trim().length === 0) {
    return res.status(400).json({ message: 'Message cannot be empty' });
  }
  
  if (message.length > 1000) {
    return res.status(400).json({ message: 'Message cannot exceed 1000 characters' });
  }
  
  next();
};

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateHelpRequest,
  validateRequestAcceptance,
  validateRequestCompletion,
  validateMessage
}; 