# TimeBank Project

A complete timebank application where users can exchange time credits for help. Built with Node.js + Express backend and React frontend with real-time messaging capabilities.

## Features

### Backend Features
- ✅ JWT Authentication with middleware
- ✅ Input validation for all endpoints
- ✅ User registration and login
- ✅ Help request management (CRUD operations)
- ✅ Time credit transaction system
- ✅ Password hashing with bcrypt
- ✅ MongoDB integration with Mongoose
- ✅ Error handling middleware
- ✅ RESTful API design
- ✅ Real-time messaging with Socket.IO
- ✅ Message management and conversation tracking
- ✅ User profile management
- ✅ Transaction history and statistics

### Frontend Features
- ✅ Redux Toolkit for state management
- ✅ Async thunks for API calls
- ✅ Authentication flow with protected routes
- ✅ Help request management (create, view, accept, complete)
- ✅ Real-time messaging with Socket.IO
- ✅ Message drawer for conversations
- ✅ User profiles and statistics
- ✅ Time credit system
- ✅ Responsive design with Tailwind CSS
- ✅ Loading states and error handling
- ✅ Navigation with React Router
- ✅ Modern UI with React Icons

### Real-time Features
- ✅ Live messaging between users
- ✅ Typing indicators
- ✅ Real-time conversation updates
- ✅ Socket.IO integration for instant communication

## Project Structure

```
time_project/
├── server/                 # Backend API
│   ├── controllers/
│   │   ├── helpRequestController.js
│   │   ├── messageController.js
│   │   ├── transactionController.js
│   │   └── userController.js
│   ├── middlewares/
│   │   ├── auth.js        # JWT authentication
│   │   ├── validation.js  # Input validation
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── helpRequest.js
│   │   ├── message.js
│   │   ├── transaction.js
│   │   └── user.js
│   ├── routes/
│   │   ├── helpRequestRoutes.js
│   │   ├── messageRoutes.js
│   │   ├── transactionRoutes.js
│   │   └── userRoutes.js
│   ├── services/
│   ├── app.js
│   ├── server.js          # Socket.IO server
│   └── package.json
├── client/                 # Frontend React App
│   ├── src/
│   │   ├── components/
│   │   │   ├── Chat.jsx
│   │   │   ├── HelpRequestsList.jsx
│   │   │   ├── HomeHelpRequestCard.jsx
│   │   │   ├── HowItWorksStep.jsx
│   │   │   ├── MessageDrawer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Messages.jsx
│   │   │   ├── MyRequests.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Register.jsx
│   │   │   └── UserProfile.jsx
│   │   ├── redux/
│   │   │   ├── slices/
│   │   │   │   ├── authSlice.js
│   │   │   │   └── requestsSlice.js
│   │   │   └── store.js
│   │   ├── services/
│   │   │   ├── api.js     # API service
│   │   │   └── index.js
│   │   └── App.js
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or Atlas)
- npm or yarn

### 1. Backend Setup

```bash
cd server

# Install dependencies
npm install

# Create confidential.env file
echo "PORT=4000
MONGODB_URI=mongodb://localhost:27017/timebankdb
JWT_SECRET=your_jwt_secret_here_make_it_long_and_secure
CLIENT_URL=http://localhost:3000" > confidential.env

# Start MongoDB (if running locally)
mongod

# Start the server
npm run dev
```

The backend will be running on `http://localhost:4000`

### 2. Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will be running on `http://localhost:3000`

## Core Features

### 1. User Authentication
- User registration with email, username, password, name, about, and skills
- Secure login with JWT tokens
- Protected routes for authenticated users
- User profile management

### 2. Help Request System
- Create help requests with title, description, and minimum time requirements
- Browse all help requests from the community
- Accept help requests from other users
- Complete help requests and transfer time credits
- View personal help request history

### 3. Time Credit System
- Earn credits by helping others (1 credit per hour)
- Spend credits to receive help
- View transaction history and statistics
- Track hours given and received

### 4. Real-time Messaging
- Instant messaging between users
- Typing indicators
- Message history and conversation management
- Global message drawer accessible from any page
- Socket.IO integration for real-time updates

### 5. User Profiles
- View personal statistics (requests made, requests fulfilled, hours given/received)
- Edit profile information
- View other user profiles
- Track transaction history

## API Endpoints

### Authentication
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login user
- `GET /api/users/me` - Get current user (protected)

### Users
- `GET /api/users` - Get all users (protected)
- `GET /api/users/:id` - Get user by ID (protected)
- `PUT /api/users/:id` - Update user profile (protected)

### Help Requests
- `POST /api/requests` - Create a new help request (protected)
- `GET /api/requests` - Get all help requests (public)
- `GET /api/requests/:id` - Get help request by ID (public)
- `PUT /api/requests/:id` - Update help request (protected)
- `DELETE /api/requests/:id` - Delete help request (protected)
- `POST /api/requests/:id/accept` - Accept a help request (protected)
- `POST /api/requests/:id/complete` - Complete a help request (protected)
- `GET /api/requests/user/:userId` - Get requests by user (protected)

### Messages
- `GET /api/messages/conversations` - Get user conversations (protected)
- `GET /api/messages/:userId` - Get messages with specific user (protected)
- `POST /api/messages` - Send a message (protected)

### Transactions
- `GET /api/transactions` - Get all transactions (protected)
- `GET /api/transactions/:id` - Get transaction by ID (protected)
- `GET /api/transactions/user/:userId` - Get transactions by user (protected)
- `GET /api/transactions/credits/:userId` - Get user credits (protected)
- `GET /api/transactions/stats/overview` - Get transaction statistics (protected)

## Frontend Components

### Key Pages
1. **Home** - Landing page with how-it-works guide and featured help requests
2. **Login/Register** - Authentication pages
3. **Help Requests** - Browse and interact with community requests
4. **My Requests** - Manage personal help requests
5. **Profile** - User profile and statistics
6. **Messages** - Real-time messaging interface

### Key Components
1. **MessageDrawer** - Global messaging interface
2. **Chat** - Real-time chat component with Socket.IO
3. **HelpRequestsList** - Display and manage help requests
4. **Navbar** - Navigation with messaging integration
5. **ProtectedRoute** - Route protection for authenticated users

## Real-time Features

### Socket.IO Integration
- Real-time messaging between users
- Typing indicators
- Automatic room management for help requests
- Connection status handling

### Message System
- Global message drawer accessible from any page
- Conversation history
- Real-time message updates
- User-friendly interface with timestamps

## Security Features

### Backend Security
- JWT authentication middleware
- Password hashing with bcrypt
- Input validation for all endpoints
- CORS configuration
- Helmet for security headers
- Protected API endpoints

### Frontend Security
- Token storage in localStorage
- Automatic token inclusion in API requests
- Protected routes for authenticated users
- Error handling for unauthorized requests

## Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Socket.IO** - Real-time communication
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Helmet** - Security headers

### Frontend
- **React** - UI library
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **Socket.IO Client** - Real-time communication
- **Tailwind CSS** - Styling
- **React Icons** - Icon library

## Development

### Backend Development
```bash
cd server
npm run dev  # Uses nodemon for auto-restart
```

### Frontend Development
```bash
cd client
npm start    # Starts React development server
```

### Database
The application uses MongoDB. Make sure MongoDB is running:
```bash
# Local MongoDB
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in confidential.env file
```

## Testing the Application

### 1. Register a User
Navigate to `/register` and create a new account with your details.

### 2. Create a Help Request
Go to `/my-requests` and create a new help request.

### 3. Browse Help Requests
Visit `/help-requests` to see all community requests.

### 4. Start Messaging
Click the message button on any help request to start a conversation.

### 5. Accept and Complete Requests
Help others by accepting their requests and completing them to earn credits.

## Next Steps

1. **Add File Upload**: Image upload for user profiles and help requests
2. **Add Notifications**: Email/SMS notifications for new messages and requests
3. **Add Search & Filtering**: Advanced search and filtering for help requests
4. **Add Rating System**: User ratings and reviews
5. **Add Categories**: Categorize help requests by type
6. **Add Tests**: Unit and integration tests
7. **Add Mobile App**: React Native mobile application
8. **Deploy**: Deploy to production (Heroku, Vercel, etc.)

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check MONGODB_URI in confidential.env file

2. **CORS Error**
   - Backend CORS is configured for localhost:3000
   - Update CORS settings if using different ports

3. **JWT Token Error**
   - Check JWT_SECRET in confidential.env file
   - Ensure token is being sent in Authorization header

4. **Socket.IO Connection Error**
   - Ensure backend is running on port 4000
   - Check CLIENT_URL in confidential.env file

5. **Frontend API Errors**
   - Check if backend is running on port 4000
   - Verify proxy configuration in client/package.json

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License. 