
# Mistvale Tea Store Backend

Backend API for the Mistvale Tea Store application, built with Node.js, Express, and MongoDB.

## 1. Requirements

Install the following before starting:

- Node.js (LTS version)
- npm
- MongoDB locally or a MongoDB Atlas database

## 2. Install Dependencies

Open a terminal in the backend directory and run:

```bash
npm install
```

## 3. Configure Environment Variables

Create a `.env` file in the backend directory.

Copy the values from `.env.example` into `.env` and update them.

Example:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/mistvale_tea_store
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
ADMIN_NAME=Mistvale Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeThisToAStrongPassword123!
```

Use your own strong JWT secret and admin password. If you use MongoDB Atlas, replace the local MongoDB connection string with your Atlas URI.

Never upload `.env` to GitHub.

## 4. Start the Development Server

Run:

```bash
npm run dev
```

The server should start on:

http://localhost:5000

## 5. Create the Admin Account

After configuring the environment and confirming MongoDB is available, run:

```bash
npm run create-admin
```

Use the admin email and password configured in `.env`.

Keep admin credentials private.

## 6. API Endpoints

The exact request bodies and responses depend on each route implementation.

### Health Check

- `GET /api/health`

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Products

- `GET /api/products`
- `GET /api/products/:id`

### Orders

- `POST /api/orders`
- `GET /api/orders/my-orders`
- `GET /api/orders/:id`

### Admin

- `GET /api/admin/orders`
- `PATCH /api/admin/orders/:id/status`
- `POST /api/admin/products`
- `PATCH /api/admin/products/:id`
- `DELETE /api/admin/products/:id`

Protected endpoints require a valid authentication token. Admin endpoints also require admin authorization.

## 7. Authentication

After a successful login, use the authentication token returned by the API.

For bearer-token authentication, include this header:

```http
Authorization: Bearer YOUR_TOKEN
```

Do not hardcode real tokens in your source code or commit them to GitHub.

## 8. Suggested Development Order

1. Configure the environment.
2. Connect to MongoDB.
3. Start the server and verify the health endpoint.
4. Test registration and login.
5. Test product endpoints.
6. Test order creation and retrieval.
7. Test admin-only operations.
8. Connect the API to the React frontend.

## 9. Security Notes

- Store secrets in `.env`.
- Hash passwords before storing them.
- Validate request bodies on the server.
- Authenticate protected routes.
- Restrict admin operations to admin users.
- Validate product prices and stock on the server.
- Never trust prices supplied by the frontend.
- Use HTTPS in production.
