# SmartMart REST API Documentation

Base URL (Local): `http://localhost:5001/api`  
Base URL (Production): `https://<your-backend-domain>/api`

All responses follow a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Optional status message",
  "data": {}
}
```

Error responses return:

```json
{
  "success": false,
  "message": "Human-readable error description",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address." }
  ]
}
```

---

## Health Check

### `GET /api/health`
Verifies Express API and Neon PostgreSQL database connectivity.

---

## Authentication Endpoints

Protected endpoints accept either:
- Header: `Authorization: Bearer <jwt_token>`
- HTTP-only cookie: `smartmart_token`

### `POST /api/auth/register`
Registers a new customer account (rate-limited).

**Request Body:**
```json
{
  "full_name": "Alex Morgan",
  "email": "alex@example.com",
  "phone": "+1 555 0142",
  "password": "Password@123",
  "confirm_password": "Password@123"
}
```
**Responses:** `201 Created` (`{ user, token }`), `400 Bad Request` (validation error), `409 Conflict` (email exists).

### `POST /api/auth/login`
Authenticates an existing user (rate-limited).

**Request Body:**
```json
{
  "email": "alex@example.com",
  "password": "Password@123"
}
```
**Responses:** `200 OK` (`{ user, token }`), `401 Unauthorized`.

### `POST /api/auth/logout`
Clears the authentication cookie and ends the client session.  
**Responses:** `200 OK`.

### `GET /api/auth/me` *(Protected)*
Returns the currently authenticated user's profile.  
**Responses:** `200 OK` (`{ user }`), `401 Unauthorized`.

---

## Product Endpoints

### `GET /api/products`
Retrieves products with filtering, sorting, and pagination.

**Query Parameters:**
- `page` (default `1`)
- `limit` (default `12`, max `50`)
- `category` (category ID)
- `search` (search text matching name or description)
- `sort`: `newest` | `price_asc` | `price_desc` | `rating`
- `featured`: `true` to return featured items only

**Response:** `200 OK` (`{ products, pagination: { page, limit, total, totalPages } }`).

### `GET /api/products/search?query=phone`
Searches products by name or description.  
**Query Parameters:** `query` (required), `page`, `limit`, `sort`.

### `GET /api/products/category/:categoryId`
Retrieves products belonging to a specific category along with category metadata.

### `GET /api/products/:id`
Retrieves full product details and up to 4 related products in the same category.  
**Responses:** `200 OK` (`{ product, related }`), `404 Not Found`.

### `POST /api/products` *(Admin Only)*
Creates a new product. Requires `role === 'admin'`.

**Request Body:**
```json
{
  "name": "AeroPulse Pro Headphones",
  "description": "Wireless ANC headphones with 45-hour battery life.",
  "price": 299.99,
  "discount_price": 229.99,
  "stock_quantity": 35,
  "category_id": 1,
  "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  "is_featured": true
}
```
**Responses:** `201 Created`, `401 Unauthorized`, `403 Forbidden`.

### `PUT /api/products/:id` *(Admin Only)*
Updates an existing product. Requires `role === 'admin'`.

### `DELETE /api/products/:id` *(Admin Only)*
Deletes a product by ID. Requires `role === 'admin'`.

---

## Category Endpoints

### `GET /api/categories`
Lists all categories with their product counts.

### `GET /api/categories/:id`
Retrieves a single category by ID.

---

## Shopping Cart Endpoints *(Protected)*

All cart endpoints require a valid authenticated user session and persist directly to PostgreSQL (`carts` and `cart_items`).

### `GET /api/cart`
Retrieves the authenticated user's cart, items, and computed totals (`subtotal`, `discount_savings`, `total`, `item_count`).

### `POST /api/cart`
Adds a product to the cart (validates against `stock_quantity`).

**Request Body:**
```json
{
  "product_id": 1,
  "quantity": 2
}
```

### `PUT /api/cart/:itemId`
Updates the quantity of a cart item (validates against `stock_quantity`).

**Request Body:**
```json
{
  "quantity": 3
}
```

### `DELETE /api/cart/:itemId`
Removes an item from the user's cart.
