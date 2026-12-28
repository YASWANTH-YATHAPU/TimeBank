# TimeBank Backend API

A complete Node.js + Express backend for a timebank application where users can exchange time credits for help.

## Features

- User registration and authentication with JWT
- Help request management (create, read, update, delete)
- Time credit transactions
- Password hashing with bcrypt
- MongoDB integration with Mongoose
- RESTful API design
- Error handling middleware

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the server directory with the following variables:

```
PORT=4000
MONGODB_URI=mongodb://localhost:27017/timebankdb
JWT_SECRET=your_jwt_secret_here_make_it_long_and_secure
```

### 3. Start MongoDB

Make sure MongoDB is running on your system. If not, install and start it:

```bash
# On Windows
mongod

# On macOS/Linux
sudo systemctl start mongod
```

### 4. Run the Server

```bash
# Development mode with nodemon
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:4000`

## API Endpoints

### Authentication

- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login user

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user profile

### Help Requests

- `POST /api/requests` - Create a new help request
- `GET /api/requests` - Get all help requests
- `GET /api/requests/:id` - Get help request by ID
- `PUT /api/requests/:id` - Update help request
- `DELETE /api/requests/:id` - Delete help request
- `POST /api/requests/:id/accept` - Accept a help request
- `POST /api/requests/:id/complete` - Complete a help request
- `GET /api/requests/user/:userId` - Get requests by user

### Transactions

- `GET /api/transactions` - Get all transactions
- `GET /api/transactions/:id` - Get transaction by ID
- `GET /api/transactions/user/:userId` - Get transactions by user
- `GET /api/transactions/credits/:userId` - Get user credits
- `GET /api/transactions/stats/overview` - Get transaction statistics

### Health Check

- `GET /health` - Check if API is running

## Testing with Postman

### 1. Register a User

```
POST http://localhost:4000/api/users/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "testuser",
  "password": "password123",
  "name": "Test User",
  "about": "I'm a test user",
  "skills": ["JavaScript", "React"]
}
```

### 2. Login

```
POST http://localhost:4000/api/users/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### 3. Create a Help Request

```
POST http://localhost:4000/api/requests
Content-Type: application/json

{
  "user_id": "USER_ID_FROM_LOGIN",
  "title": "Need help with React",
  "description": "I need help understanding React hooks",
  "min_time": 60
}
```

### 4. Get All Requests

```
GET http://localhost:4000/api/requests
```

### 5. Accept a Request

```
POST http://localhost:4000/api/requests/REQUEST_ID/accept
Content-Type: application/json

{
  "helper_id": "HELPER_USER_ID"
}
```

### 6. Complete a Request

```
POST http://localhost:4000/api/requests/REQUEST_ID/complete
Content-Type: application/json

{
  "credits": 30
}
```

## Database Models

### User
- email (unique)
- username (unique)
- password_hash
- name
- about
- skills (array)
- time_credits (default: 0)

### HelpRequest
- user_id (reference to User)
- title
- description
- min_time (in minutes)
- helper_id (reference to User)
- status (open/accepted/completed)
- transaction (nested object)

### Transaction
- request_id (reference to HelpRequest)
- requester_id (reference to User)
- helper_id (reference to User)
- credits
- completed_at

## Project Structure

```
server/
├── config/
│   └── connections.js
├── controllers/
│   ├── userController.js
│   ├── helpRequestController.js
│   └── transactionController.js
├── middlewares/
│   └── errorHandler.js
├── models/
│   ├── user.js
│   ├── helpRequest.js
│   └── transaction.js
├── routes/
│   ├── userRoutes.js
│   ├── helpRequestRoutes.js
│   └── transactionRoutes.js
├── app.js
├── server.js
├── package.json
└── README.md
```

## Next Steps

1. Add JWT authentication middleware
2. Add input validation
3. Add rate limiting
4. Add logging
5. Add tests
6. Connect to React frontend 