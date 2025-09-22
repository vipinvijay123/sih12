# Meditech Healthcare Backend

A comprehensive Node.js/Express backend server for the Meditech healthcare application with full medicine inventory management, prescription workflow, appointment scheduling, and video calling capabilities.

## Features

- **Medicine Inventory Management**: Complete CRUD operations for medicines with stock tracking
- **Prescription Management**: Full prescription workflow from creation to verification
- **Appointment Scheduling**: Doctor-patient appointment booking with availability checking
- **Video Calling**: Real-time video consultation support with Socket.io
- **User Management**: Role-based user profiles (patient, doctor, pharmacist, health worker)
- **Purchase History**: Patient medicine purchase tracking
- **Inventory Alerts**: Low stock notifications and reorder management
- **Statistics & Analytics**: Comprehensive reporting for all modules

## Tech Stack

- **Runtime**: Node.js with ES6 modules
- **Framework**: Express.js
- **Database**: Supabase (PostgreSQL)
- **Real-time**: Socket.io for video calling
- **Authentication**: JWT (ready for implementation)
- **CORS**: Cross-origin resource sharing enabled

## Installation

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Setup**
   Create a `.env` file in the backend directory:
   ```env
   PORT=3001
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   VITE_SUPABASE_URL=your-supabase-url
   SUPABASE_SERVICE_ROLE_KEY=your-service-key
   JWT_SECRET=your-jwt-secret
   ```

3. **Database Setup**
   Run the migration to create all necessary tables:
   ```bash
   # Apply the complete backend schema migration
   supabase db push
   ```

## API Endpoints

### Medicine Routes (`/api/medicines`)
- `GET /` - Get all medicines with pagination and search
- `GET /:id` - Get medicine by ID
- `POST /purchase` - Purchase medicine
- `GET /patient/:patientId` - Get patient's purchase history
- `GET /search/:query` - Search medicines

### Prescription Routes (`/api/prescriptions`)
- `GET /` - Get all prescriptions with filtering
- `POST /` - Create new prescription
- `GET /:id` - Get prescription by ID
- `PUT /:id/status` - Update prescription status
- `GET /patient/:patientId` - Get patient's prescriptions
- `GET /doctor/:doctorId` - Get doctor's prescriptions
- `POST /:id/verify` - Verify prescription (pharmacist)
- `GET /stats/overview` - Get prescription statistics

### Appointment Routes (`/api/appointments`)
- `GET /` - Get all appointments with filtering
- `POST /` - Create new appointment
- `PUT /:id/status` - Update appointment status
- `GET /doctor/:doctorId/availability` - Get doctor's available slots
- `DELETE /:id` - Cancel appointment

### Inventory Routes (`/api/inventory`)
- `GET /` - Get all inventory items
- `POST /` - Add new medicine to inventory
- `PUT /:id/stock` - Update medicine stock
- `GET /alerts/low-stock` - Get low stock alerts
- `GET /stats/overview` - Get inventory statistics
- `GET /:id/movements` - Get stock movement history

### Video Call Routes (`/api/video-calls`)
- `GET /` - Get all video calls
- `POST /` - Create new video call room
- `GET /room/:roomId` - Get video call by room ID
- `PUT /:id/status` - Update video call status
- `GET /stats/overview` - Get video call statistics
- `GET /user/:userId` - Get user's video calls
- `POST /:id/join` - Join video call

### User Routes (`/api/users`)
- `GET /` - Get all users with filtering
- `GET /:id` - Get user by ID
- `PUT /:id` - Update user profile
- `PUT /:id/verify` - Verify user
- `GET /stats/overview` - Get user statistics
- `GET /role/doctor` - Get all doctors
- `GET /role/pharmacist` - Get all pharmacists
- `PUT /:id/medical-profile` - Update medical profile
- `GET /:id/medical-profile` - Get medical profile

## Running the Server

### Development Mode
```bash
cd backend
npm run dev
```

### Production Mode
```bash
cd backend
npm start
```

The server will start on `http://localhost:3001` by default.

## Frontend Integration

1. **Update Frontend Environment Variables**
   Add to your frontend `.env` file:
   ```env
   VITE_API_URL=http://localhost:3001/api
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   VITE_OPENAI_API_KEY=your-openai-key
   ```

2. **Import Services**
   ```typescript
   import { medicineService } from './services/medicineService';
   import { prescriptionService } from './services/prescriptionService';
   ```

3. **Example Usage**
   ```typescript
   // Get medicines
   const medicines = await medicineService.getMedicines({ page: 1, limit: 10 });

   // Create prescription
   const prescription = await prescriptionService.createPrescription({
     patient_id: 'patient-123',
     doctor_id: 'doctor-456',
     medicines: [...],
     instructions: 'Take with food'
   });

   // Purchase medicine
   const purchase = await medicineService.purchaseMedicine({
     patientId: 'patient-123',
     medicineId: 'medicine-789',
     quantity: 2
   });
   ```

## Database Schema

The backend expects the following main tables:
- `medicines` - Medicine inventory
- `medicine_purchases` - Purchase history
- `prescriptions` - Prescription records
- `appointments` - Appointment scheduling
- `video_calls` - Video call sessions
- `inventory_movements` - Stock tracking
- `users` - Extended user profiles

Run the migration file `supabase/migrations/20250122000000_complete_backend_schema.sql` to create all tables.

## Security Features

- **Row Level Security (RLS)** enabled on all tables
- **Role-based access control** for different user types
- **Input validation** and sanitization
- **CORS protection** configured
- **Error handling** with detailed logging

## Real-time Features

The backend includes Socket.io integration for:
- Video call signaling
- Real-time notifications
- Live appointment updates
- Inventory alerts

## Error Handling

The API includes comprehensive error handling:
- 400 - Bad Request (validation errors)
- 401 - Unauthorized (authentication required)
- 403 - Forbidden (insufficient permissions)
- 404 - Not Found (resource doesn't exist)
- 500 - Internal Server Error (server issues)

## Monitoring & Logging

- Request logging with timestamps
- Error tracking and reporting
- Performance monitoring ready
- Health check endpoint at `/api/health`

## Development Notes

- All API responses follow consistent JSON structure
- Pagination included where applicable
- Search and filtering capabilities
- Fallback mechanisms for database operations
- TypeScript support ready for future migration

## Support

For issues and questions:
1. Check the logs in the console
2. Verify database connectivity
3. Ensure all environment variables are set
4. Check network connectivity between frontend and backend

## License

MIT License - see LICENSE file for details.
