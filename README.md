# Luxe Tiles CRM - Multi-Layer CRM System

A comprehensive Customer Relationship Management system for a tiles and sanitaryware business with three distinct user interfaces:

1. **Client Landing Page** - Public-facing website showcasing products
2. **Sales Employee Dashboard** - Personalized dashboard for sales staff
3. **Admin Dashboard** - Complete oversight and management interface

## 🎨 Features

### Client Landing Page
- Hero section with product showcase
- Premium product collection grid
- Customer testimonials
- Responsive design with elegant animations

### Sales Employee Dashboard
- Personal performance statistics
- Pending follow-up activities
- Active client management
- Revenue tracking
- Activity completion workflow

### Admin Dashboard
- Company-wide statistics
- Employee performance metrics
- Complete client database
- Product inventory management
- Multi-tab interface for different data views

## 🗄️ Database Schema

The application uses **SQLite** with the following tables:

### Users Table
- Stores employee and admin accounts
- Fields: id, username, password (hashed), full_name, email, role

### Clients Table
- Customer information and project details
- Fields: id, name, email, phone, address, city, state, assigned_to, project_value, status, source, notes

### Products Table
- Inventory management
- Fields: id, name, category, description, stock_quantity, unit, reorder_level, price

### Leads Table
- Sales opportunities tracking
- Fields: id, client_id, product_interest, lead_value, probability, status, assigned_to, expected_close_date

### Activities Table
- Follow-ups and tasks
- Fields: id, client_id, user_id, activity_type, subject, description, status, due_date

### Sales Table
- Completed transactions
- Fields: id, client_id, user_id, product_id, quantity, unit_price, total_amount, discount, final_amount, payment_status

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Step 1: Install Dependencies

```bash
cd crm-project
npm install
```

### Step 2: Initialize Database

```bash
npm run init-db
```

This creates the SQLite database with sample data including:
- Admin user: `admin` / `admin123`
- Sales users: `arun.kumar` / `sales123`, `sneha.patel` / `sales123`, `rajesh.sharma` / `sales123`
- Sample clients, products, leads, and activities

### Step 3: Start the Server

```bash
npm start
```

The server will start on http://localhost:5000

### Step 4: Open the Application

Open your browser and navigate to:
```
http://localhost:5000
```

## 🔐 Demo Credentials

### Admin Access
- Username: `admin`
- Password: `admin123`

### Sales Employee Access
- Username: `arun.kumar`
- Password: `sales123`

(Or use `sneha.patel` / `rajesh.sharma` with password `sales123`)

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Statistics
- `GET /api/stats/sales/:userId` - Sales employee stats
- `GET /api/stats/admin` - Admin dashboard stats

### Clients
- `GET /api/clients` - Get all clients
- `GET /api/clients/:id` - Get single client
- `POST /api/clients` - Create new client
- `PUT /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client (admin only)

### Activities
- `GET /api/activities` - Get activities (filterable)
- `POST /api/activities` - Create activity
- `PATCH /api/activities/:id` - Update activity status

### Products
- `GET /api/products` - Get all products
- `PUT /api/products/:id` - Update product (admin only)

### Users
- `GET /api/users` - Get all users
- `GET /api/users/performance` - Get sales performance (admin only)

### Leads
- `GET /api/leads` - Get leads (filterable)

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite3** - Database
- **bcryptjs** - Password hashing
- **jsonwebtoken** - Authentication
- **CORS** - Cross-origin resource sharing

### Frontend
- **React 18** - UI framework
- **Lucide React** - Icon library
- **Custom CSS-in-JS** - Styling

## 📁 Project Structure

```
crm-project/
├── server.js           # Express server and API routes
├── init-db.js          # Database initialization script
├── package.json        # Dependencies
├── .env                # Environment variables
├── crm.db              # SQLite database (created on init)
└── public/
    ├── index.html      # HTML entry point
    └── App.jsx         # React application
```

## 🎯 Key Features

### Security
- Password hashing with bcrypt
- JWT-based authentication
- Protected API routes
- Role-based access control

### Data Management
- CRUD operations for all entities
- Relational data with foreign keys
- Activity tracking and status updates
- Real-time statistics calculation

### User Experience
- Responsive design
- Smooth animations
- Intuitive navigation
- Role-specific dashboards
- Real-time data updates

## 🔄 Development

For development with auto-reload:

```bash
npm run dev
```

This uses nodemon to automatically restart the server on file changes.

## 📊 Database Management

To reset and reinitialize the database:

```bash
# Delete existing database
rm crm.db

# Reinitialize with fresh data
npm run init-db
```

## 🎨 Design System

### Colors
- Primary: `#1a3a3a` (Deep Teal)
- Secondary: `#d4a574` (Gold)
- Accent: `#8b6f47` (Bronze)
- Light: `#f5f1ed` (Cream)
- Success: `#10b981`
- Warning: `#f59e0b`
- Danger: `#ef4444`

### Typography
- Display Font: Crimson Pro (serif)
- Body Font: Poppins (sans-serif)

## 📝 Future Enhancements

- Email notifications for follow-ups
- Advanced reporting and analytics
- Export data to Excel/PDF
- Mobile app version
- Customer portal for order tracking
- Integration with payment gateways
- Automated lead assignment
- SMS reminders for activities

## 🤝 Support

For issues or questions:
1. Check the console for error messages
2. Verify database is initialized
3. Ensure all dependencies are installed
4. Check that port 5000 is available

## 📄 License

This is a demonstration project for a tiles and sanitaryware CRM system.

---

**Built with** ❤️ **for Luxe Tiles & Sanitaryware**
