# Club Sphere - College Clubs & Events Management Platform

A comprehensive mobile application built with React Native and Node.js for managing college clubs and events. The app provides separate interfaces for students and administrators to explore and manage clubs and events.

## 🚀 Features

### For Students (Normal Users)
- **Authentication**: Sign up and login with email/password
- **Browse Clubs**: View all available clubs with logos, descriptions, and member counts
- **Club Details**: Explore individual clubs with member lists and upcoming events
- **Search**: Search clubs by name or description
- **Real-time Updates**: See instant updates when admins make changes

### For Administrators
- **Admin Access**: Login with @admin.com email for admin privileges
- **Club Management**: Create, edit, and delete clubs
- **Event Management**: Create, edit, and delete events for clubs
- **Member Management**: Add and remove members from clubs
- **Dashboard**: Overview of all clubs with statistics

## 🛠 Tech Stack

### Backend
- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **express-validator** for input validation
- **CORS** for cross-origin requests

### Frontend
- **React Native** with Expo
- **React Navigation** for navigation
- **React Native Paper** for UI components
- **Axios** for API calls
- **AsyncStorage** for local data persistence
- **Context API** for state management

## 📱 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- Expo CLI (`npm install -g expo-cli`)
- React Native development environment

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   - Copy `config.env` and update the values:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/clubsphere
   JWT_SECRET=your_jwt_secret_key_here_change_in_production
   NODE_ENV=development
   ```

4. **Start MongoDB** (if running locally):
   ```bash
   mongod
   ```

5. **Start the backend server**:
   ```bash
   npm run dev
   ```

The backend API will be available at `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Update API URL** (if needed):
   - Edit `src/services/api.js` and update the `API_BASE_URL` if your backend runs on a different port

4. **Start the Expo development server**:
   ```bash
   npm start
   ```

5. **Run on device/emulator**:
   - Scan the QR code with Expo Go app (mobile)
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Press `w` for web browser

## 🗄 Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String ("admin" | "user"),
  createdAt: Date,
  updatedAt: Date
}
```

### Clubs Collection
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  logo_url: String,
  members: [ObjectId], // References to User documents
  events: [ObjectId],  // References to Event documents
  createdBy: ObjectId, // Reference to User document
  createdAt: Date,
  updatedAt: Date
}
```

### Events Collection
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  date: Date,
  location: String,
  clubId: ObjectId,    // Reference to Club document
  createdBy: ObjectId, // Reference to User document
  createdAt: Date,
  updatedAt: Date
}
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Clubs (Public)
- `GET /api/clubs` - Get all clubs
- `GET /api/clubs/:id` - Get single club details

### Clubs (Admin Only)
- `POST /api/clubs` - Create new club
- `PUT /api/clubs/:id` - Update club
- `DELETE /api/clubs/:id` - Delete club
- `POST /api/clubs/:id/members` - Add member to club
- `DELETE /api/clubs/:id/members/:memberId` - Remove member from club

### Events
- `POST /api/events` - Create new event (Admin only)
- `PUT /api/events/:id` - Update event (Admin only)
- `DELETE /api/events/:id` - Delete event (Admin only)
- `GET /api/events/club/:clubId` - Get events for specific club

## 🎯 User Flows

### Student Flow
1. **Sign Up/Login** → Enter email and password
2. **Home Screen** → Browse all available clubs
3. **Search Clubs** → Use search bar to find specific clubs
4. **Club Details** → Tap on club to view details
5. **View Members/Events** → Toggle between members and events tabs

### Admin Flow
1. **Login** → Use @admin.com email for admin access
2. **Dashboard** → View all clubs with management options
3. **Create Club** → Add new club with logo, name, and description
4. **Manage Club** → Edit club details, add/remove members
5. **Create Events** → Add events for clubs with date and location
6. **Real-time Updates** → Changes reflect immediately for all users

## 🔐 Authentication & Authorization

- **Role-based Access**: Users are automatically assigned roles based on email domain
- **JWT Tokens**: Secure authentication with 7-day token expiration
- **Protected Routes**: Admin endpoints require admin role verification
- **Password Security**: bcryptjs hashing with salt rounds

## 📱 App Screens

### User Screens
- **Login Screen**: Email/password authentication
- **Signup Screen**: User registration with role detection
- **Home Screen**: Clubs listing with search functionality
- **Club Detail Screen**: Club information with members/events toggle

### Admin Screens
- **Admin Dashboard**: Club management overview
- **Create Club Screen**: Add new clubs
- **Edit Club Screen**: Modify club details
- **Create Event Screen**: Add events to clubs
- **Edit Event Screen**: Modify event details

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or cloud database
2. Configure environment variables for production
3. Deploy to services like Heroku, Railway, or AWS
4. Update CORS settings for production domain

### Frontend Deployment
1. Build the app for production:
   ```bash
   expo build:android
   expo build:ios
   ```
2. Submit to app stores (Google Play Store, Apple App Store)
3. Or deploy as web app using Expo web

## 🔧 Development

### Adding New Features
1. Backend: Add routes in appropriate files, update models if needed
2. Frontend: Create new screens, update navigation, add API calls
3. Test thoroughly on both user and admin interfaces

### Code Structure
```
club-sphere/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── middleware/      # Authentication middleware
│   └── server.js        # Main server file
├── frontend/
│   ├── src/
│   │   ├── screens/     # React Native screens
│   │   ├── context/     # State management
│   │   └── services/    # API service layer
│   └── App.js           # Main app component
└── README.md
```

## 🐛 Troubleshooting

### Common Issues
1. **MongoDB Connection**: Ensure MongoDB is running and connection string is correct
2. **API Calls Failing**: Check if backend server is running and CORS is configured
3. **Authentication Issues**: Verify JWT secret and token handling
4. **Expo Issues**: Clear Expo cache with `expo start -c`

### Debug Mode
- Backend: Set `NODE_ENV=development` for detailed error logs
- Frontend: Use React Native Debugger or Expo DevTools

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For support and questions, please contact the development team or create an issue in the repository.

---

**Club Sphere** - Connecting students through clubs and events! 🎓✨

