# GoFood - MERN Food Ordering Application

GoFood is a full-stack food ordering web application built with MongoDB, Express.js, React.js, and Node.js.

**Developed by:** Tarun Shankar Muragodnavar  
**GitHub:** [@1si23is114](https://github.com/1si23is114)

## Features

- User signup and login with JWT authentication
- Automatic and manual delivery-address entry
- 26 Indian dishes across 6 categories
- Search, vegetarian, and favorites filters
- Quantity and portion selection
- Persistent shopping cart
- Add/remove item notifications
- COD, UPI, and card checkout interfaces
- Delivery-address validation
- Order confirmation and 35-45 minute estimated delivery
- Order history
- Order cancellation
- Reorder previous purchases
- Responsive Bootstrap interface

## Technology Stack

### Frontend

- React 18
- React Router
- Bootstrap 5
- Material UI and Material UI Icons
- React Context API and `useReducer`
- Browser localStorage

### Backend

- Node.js
- Express.js
- MongoDB and Mongoose
- JWT authentication
- bcryptjs password hashing
- express-validator
- Axios

## Project Structure

```text
FoodDeliveryApp/
├── backend/
│   ├── Routes/
│   ├── middleware/
│   ├── models/
│   ├── db.js
│   ├── index.js
│   ├── seed.js
│   └── package.json
├── src/
│   ├── components/
│   ├── screens/
│   ├── App.js
│   └── index.css
├── package.json
└── README.md
```

## Prerequisites

- Node.js 18 or later
- npm
- MongoDB Atlas or a local MongoDB instance
- A modern web browser

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/1si23is114/FoodDeliveryApp-MERN.git
cd FoodDeliveryApp-MERN
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Install backend dependencies

```bash
cd backend
npm install
```

### 4. Configure environment variables

Create `backend/.env`:

```env
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=your-long-random-secret
```

Do not commit `backend/.env` or any credentials.

### 5. Seed the catalog

```bash
cd backend
npm run seed
```

### 6. Start the backend

```bash
cd backend
npm start
```

The API runs at `http://localhost:5000`.

### 7. Start the frontend

Open another terminal in the project root:

```bash
npm start
```

The application runs at `http://localhost:3000`.

## Application Routes

| Route | Purpose |
|---|---|
| `/` | Food catalog |
| `/signup` | Create an account |
| `/login` | Sign in |
| `/myorder` | View order history |

## API Endpoints

| Method | Endpoint | Authentication |
|---|---|---|
| POST | `/api/auth/createuser` | No |
| POST | `/api/auth/login` | No |
| POST | `/api/auth/getuser` | Yes |
| POST | `/api/auth/getlocation` | No |
| POST | `/api/auth/foodData` | No |
| POST | `/api/auth/orderData` | Yes |
| POST | `/api/auth/myOrderData` | Yes |
| POST | `/api/auth/cancelOrder` | Yes |

Protected requests use:

```text
auth-token: <JWT>
```

## Database Collections

### `user`

- `_id`
- `name`
- `email`
- `password`
- `location`
- `date`

### `food_items`

- `_id`
- `name`
- `CategoryName`
- `img`
- `options`

### `Categories`

- `_id`
- `CategoryName`

### `order`

- `_id`
- `email`
- `order_data`

Each order batch includes order date, payment method, estimated delivery, delivery address, and order status.

## Testing

The application was tested for:

- Signup and login
- Manual and automatic address entry
- Catalog loading
- Search and filters
- Favorites
- Cart persistence
- Add and remove notifications
- COD, UPI, and card checkout
- Payment validation
- Order placement
- Order history
- Reorder
- Order cancellation
- Unauthorized API access

## Payment Scope

COD, UPI, and card checkout are implemented as application demo flows. Production payments require an actual payment gateway and server-side payment verification.

## Future Enhancements

- Real payment gateway integration
- Admin restaurant dashboard
- Live order-status updates
- Delivery tracking
- Restaurant ratings and reviews
- Coupons and discounts
- Email or SMS notifications
- Automated unit and end-to-end tests
- Production deployment

## Deployment

### Backend on Render

1. Create a Web Service from this repository using `render.yaml`.
2. Set `MONGO_URI` to a MongoDB Atlas connection string.
3. Set `JWT_SECRET` to a long random value.
4. Set `CLIENT_URL` to the deployed frontend URL.

Example backend environment values:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/food_delivery_app
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=https://your-frontend.vercel.app
```

### Frontend on Vercel

1. Import this repository into Vercel.
2. Use the Create React App preset.
3. Set `REACT_APP_API_URL` to the deployed Render backend URL.
4. Deploy the project.

The included `vercel.json` configuration rewrites React Router paths to `index.html`.
