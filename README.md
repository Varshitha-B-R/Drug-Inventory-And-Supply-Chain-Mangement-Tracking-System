# Drug Inventory and Supply Chain Management System

A comprehensive web application for managing pharmaceutical inventory, supply chains, and distribution across hospitals, vendors, and administrators.

## 🚀 Features

- **User Authentication**: Secure login/signup with role-based access control
- **Role-Based Dashboards**: 
  - **Admin**: Complete system management and oversight
  - **Hospital**: Inventory tracking, drug ordering, and stock alerts
  - **Vendor**: Supply chain management and order fulfillment
- **Drug Management**: Add, track, and manage pharmaceutical inventory
- **Stock Alerts**: Automated notifications for low stock and expiring drugs
- **Real-time Updates**: Live inventory tracking and status updates

## 🏗️ Architecture

### Backend (Node.js + Express)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT tokens
- **Security**: bcryptjs for password hashing, CORS enabled
- **API Endpoints**: RESTful APIs for all operations

### Frontend (HTML/CSS/JavaScript)
- **Static Frontend**: Pure HTML, CSS, and JavaScript
- **API Integration**: Custom API client for backend communication
- **Responsive Design**: Mobile-friendly interface
- **Real-time Updates**: JavaScript-based dynamic content updates

## 📋 Prerequisites

- **Node.js** (version 14.0.0 or higher)
- **npm** (version 6.0.0 or higher)
- **MongoDB** (local installation or MongoDB Atlas)

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd capstone
```

### 2. Install Dependencies
```bash
# Install backend dependencies
npm run install-backend

# Or manually:
cd backend
npm install
cd ..
```

### 3. Environment Configuration
Create a `.env` file in the `backend` directory:
```env
MONGO_URL=mongodb://localhost:27017/drug-inventory
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
NODE_ENV=development
```

### 4. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# For local MongoDB installation
mongod

# Or use MongoDB Atlas (cloud database)
# Update MONGO_URL in .env file with your Atlas connection string
```

## 🚀 Running the Application

### Development Mode
```bash
# Start the development server
npm run dev

# Or manually:
cd backend
npm run dev
```

### Production Mode
```bash
# Start the production server
npm start

# Or manually:
cd backend
npm start
```

The application will be available at: `http://localhost:5000`

## 👥 User Roles & Access

### Admin
- **Login**: Use admin credentials
- **Access**: Complete system oversight
- **Features**: 
  - Manage all drugs and inventory
  - View system-wide reports
  - Manage vendors and hospitals
  - System settings and configuration

### Hospital
- **Login**: Use hospital credentials
- **Access**: Hospital-specific inventory management
- **Features**:
  - View available drugs
  - Place drug orders
  - Track inventory levels
  - Receive stock alerts

### Vendor
- **Login**: Use vendor credentials
- **Access**: Supply chain management
- **Features**:
  - Add new drugs to inventory
  - Manage supply chain
  - Fulfill hospital orders
  - Generate supply reports

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Drug Management
- `GET /api/drugs` - Get all drugs
- `POST /api/drugs/add` - Add new drug (Admin/Vendor)
- `POST /api/drugs/purchase/:id` - Purchase drug (Hospital)
- `GET /api/drugs/alerts` - Get stock alerts

## 📁 Project Structure

```
capstone/
├── backend/
│   ├── models/
│   │   ├── Drug.js          # Drug schema
│   │   └── user.js          # User schema
│   ├── routes/
│   │   ├── authRoutes.js    # Authentication routes
│   │   └── drugRoutes.js    # Drug management routes
│   ├── middleware/
│   │   └── authmiddleware.js # JWT authentication
│   ├── index.js             # Main server file
│   └── package.json         # Backend dependencies
├── Drug Inventory and supply chain management/
│   ├── index.html           # Login page
│   ├── signup.html          # Registration page
│   ├── AdminHome.html       # Admin dashboard
│   ├── HospitalHome.html    # Hospital dashboard
│   ├── VendorHome.html      # Vendor dashboard
│   ├── api.js              # API client
│   ├── dashboard.js        # Dashboard integration
│   ├── script.js           # Frontend scripts
│   └── style.css           # Styling
├── package.json             # Root package configuration
└── README.md               # This file
```

## 🔐 Security Features

- **Password Hashing**: bcryptjs for secure password storage
- **JWT Authentication**: Secure token-based authentication
- **CORS Protection**: Configured for safe cross-origin requests
- **Input Validation**: Client and server-side validation
- **Role-Based Access**: Different access levels for different user types

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check MONGO_URL in .env file
   - Verify MongoDB installation

2. **Port Already in Use**
   - Change PORT in .env file
   - Kill existing processes on port 5000

3. **Authentication Issues**
   - Clear browser localStorage
   - Check JWT_SECRET in .env file
   - Verify user credentials

4. **CORS Errors**
   - Check CORS configuration in backend/index.js
   - Ensure frontend is served from allowed origins

### Development Tips

- Use browser developer tools to monitor API calls
- Check console for JavaScript errors
- Use MongoDB Compass to view database data
- Monitor backend logs for server errors

## 🚀 Deployment

### Environment Setup
1. Set `NODE_ENV=production` in .env
2. Use a secure JWT_SECRET
3. Configure MongoDB Atlas for production
4. Set up proper CORS origins

### Production Considerations
- Use environment variables for sensitive data
- Implement proper error logging
- Set up monitoring and health checks
- Configure HTTPS for secure communication

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the ISC License.

## 📞 Support

For support and questions:
- Check the troubleshooting section
- Review the API documentation
- Check browser console for errors
- Verify environment configuration

---

**Happy Coding! 🎉**
