# E-Commerce Backend API Documentation

## Overview
This is a comprehensive REST API documentation for the E-Commerce Backend application built with Express.js and MongoDB. The API provides endpoints for managing users, products, collections, and media files.

**Base URL:** `http://localhost:PORT/api/v1`

---

## Table of Contents
1. [Authentication & Users](#users-api)
2. [Products](#products-api)
3. [Collections](#collections-api)
4. [Media Management](#media-api)
5. [Response Format](#response-format)
6. [Error Handling](#error-handling)

---

## Tech Stack:
1. Node.js
2. Express.js
3. MongoDB
4. JWT Authentication
5. Cloudinary
---
## Features:
1. User authentication with OTP
2. Product & collection management
3. Media upload
4. RESTful APIs
5. Rate limiting

---

## Users API

### 1. Register User
**Endpoint:** `POST /api/v1/users/`

**Description:** Create a new user account with email and password

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePassword123",
  "number": "9876543210",
  "dob": "1990-01-15"
}
```

**Required Fields:**
- `name` (string) - User's full name
- `email` (string) - User's email (must be unique)
- `password` (string) - User's password
- `number` (string) - Phone number (must be unique)
- `dob` (string) - Date of birth

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "Account created",
  "token": "JWT_TOKEN_HERE",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "number": "9876543210",
    "dob": "1990-01-15",
    "address": []
  }
}
```

**Response (Error - 400/409):**
```json
{
  "success": false,
  "message": "Name, Email, Password, Number, and DOB are required"
}
```

**Error Codes:**
- `400` - Missing required fields
- `409` - User already exists with this email or number
- `500` - Internal server error

---

### 2. User Login
**Endpoint:** `POST /api/v1/users/login`

**Description:** Login user with email and password

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

**Required Fields:**
- `email` (string)
- `password` (string)

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "JWT_TOKEN_HERE",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "lastlogin": "2026-02-02T10:30:00.000Z"
  }
}
```

**Response with 2FA Required (200):**
```json
{
  "success": true,
  "message": "OTP sent to your registered email address"
}
```

**Response (Error - 401):**
```json
{
  "success": false,
  "message": "Invalid Credentials"
}
```

**Error Codes:**
- `401` - Invalid email or password
- `500` - Internal server error

---

### 3. Verify OTP (2FA)
**Endpoint:** `POST /api/v1/users/verify`

**Description:** Verify OTP for two-factor authentication

**Request Body:**
```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

**Required Fields:**
- `email` (string)
- `otp` (string) - 6-digit OTP sent to email

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "token": "JWT_TOKEN_HERE",
  "user": { ... }
}
```

**Error Codes:**
- `400` - Invalid or expired OTP
- `401` - Invalid email
- `500` - Internal server error

---

### 4. User Logout
**Endpoint:** `GET /api/v1/users/logout`

**Description:** Logout user and blacklist token

**Headers:**
```
Authorization: Bearer JWT_TOKEN
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Error Codes:**
- `401` - Unauthorized (token required)
- `500` - Internal server error

---

### 5. Get User Profile
**Endpoint:** `GET /api/v1/users/me`

**Description:** Get current logged-in user profile

**Headers:**
```
Authorization: Bearer JWT_TOKEN
Cookie: token=JWT_TOKEN
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "User profile fetched",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "number": "9876543210",
    "dob": "1990-01-15",
    "address": [],
    "isTwoFactorEnabled": false
  }
}
```

**Error Codes:**
- `401` - Unauthorized
- `404` - User not found
- `500` - Internal server error

---

## Products API

### 1. Create Product
**Endpoint:** `POST /api/v1/products/`

**Description:** Create a new product

**Request Body:**
```json
{
  "title": "Wireless Headphones",
  "description": "Premium wireless headphones with noise cancellation",
  "images": ["image_id_1", "image_id_2"],
  "collection": "collection_id",
  "tag": ["electronics", "audio"],
  "mrp": 5000,
  "price": 3999,
  "stock": 50,
  "sku": "WH-001",
  "packageSize": "25x20x15 cm",
  "slug": "wireless-headphones",
  "metaTitle": "Premium Wireless Headphones",
  "metaDescription": "Shop premium wireless headphones with noise cancellation",
  "isActive": true
}
```

**Required Fields:**
- `title` (string) - Product name
- `collection` (ObjectId) - Collection ID (valid MongoDB ID)
- `sku` (string) - Stock Keeping Unit (must be unique)
- `mrp` (number) - Maximum Retail Price
- `price` (number) - Selling price (must be ≤ MRP)

**Optional Fields:**
- `description` (string)
- `images` (array of ObjectIds)
- `tag` (array of strings)
- `stock` (number)
- `packageSize` (string)
- `slug` (string)
- `metaTitle` (string) - SEO meta title
- `metaDescription` (string) - SEO meta description
- `isActive` (boolean) - Default: true

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "Product created successfully",
  "product": {
    "_id": "product_id",
    "title": "Wireless Headphones",
    "sku": "WH-001",
    "price": 3999,
    "mrp": 5000,
    "stock": 50,
    "isActive": true,
    "images": [...],
    "collectionId": {...}
  }
}
```

**Response (Error - 400):**
```json
{
  "success": false,
  "message": "Title is required"
}
```

**Error Codes:**
- `400` - Missing/invalid required fields, MRP < Price, Invalid collection ID
- `500` - Internal server error, validation error, duplicate SKU

---

### 2. Get All Products
**Endpoint:** `GET /api/v1/products/`

**Description:** Fetch all products with their details

**Query Parameters:**
- None

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Product fetched successfully",
  "count": 5,
  "product": [
    {
      "_id": "product_id",
      "title": "Wireless Headphones",
      "price": 3999,
      "mrp": 5000,
      "stock": 50,
      "sku": "WH-001",
      "isActive": true,
      "images": [...],
      "collectionId": {...}
    }
  ]
}
```

**Error Codes:**
- `500` - Internal server error

---

### 3. Get Product by Slug
**Endpoint:** `GET /api/v1/products/:slug`

**Description:** Fetch a single product by its slug

**URL Parameters:**
- `slug` (string) - Product slug

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Product fetched successfully",
  "product": {
    "_id": "product_id",
    "title": "Wireless Headphones",
    "slug": "wireless-headphones",
    "description": "Premium wireless headphones",
    "price": 3999,
    "mrp": 5000,
    "stock": 50,
    "sku": "WH-001",
    "isActive": true
  }
}
```

**Response (Error - 404):**
```json
{
  "success": false,
  "message": "Product not found"
}
```

**Error Codes:**
- `404` - Product not found
- `500` - Internal server error

---

### 4. Update Product
**Endpoint:** `PATCH /api/v1/products/:id`

**Description:** Update product details

**URL Parameters:**
- `id` (ObjectId) - Product ID

**Request Body:** (All fields optional)
```json
{
  "title": "Updated Title",
  "price": 4499,
  "stock": 30,
  "isActive": true
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Product updated successfully",
  "product": { ... }
}
```

**Error Codes:**
- `404` - Product not found
- `400` - Invalid data, duplicate SKU
- `500` - Internal server error

---

### 5. Delete Product
**Endpoint:** `DELETE /api/v1/products/:id`

**Description:** Delete a product

**URL Parameters:**
- `id` (ObjectId) - Product ID

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

**Error Codes:**
- `404` - Product not found
- `500` - Internal server error

---

## Collections API

### 1. Create Collection
**Endpoint:** `POST /api/v1/collections/`

**Description:** Create a new product collection

**Request Body:**
```json
{
  "title": "Electronics",
  "description": "All electronic items",
  "images": ["image_id_1", "image_id_2"],
  "slug": "electronics",
  "metaTitle": "Electronics Collection",
  "metaDescription": "Shop all electronics",
  "isActive": true
}
```

**Required Fields:**
- `title` (string)

**Optional Fields:**
- `description` (string)
- `images` (array of ObjectIds)
- `slug` (string)
- `metaTitle` (string)
- `metaDescription` (string)
- `isActive` (boolean) - Default: true

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "Collection created successfully",
  "collection": {
    "_id": "collection_id",
    "title": "Electronics",
    "slug": "electronics",
    "isActive": true
  }
}
```

**Error Codes:**
- `400` - Title is required
- `500` - Internal server error

---

### 2. Get All Collections
**Endpoint:** `GET /api/v1/collections/`

**Description:** Fetch all collections with populated images

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Collections fetched successfully",
  "collection": [
    {
      "_id": "collection_id",
      "title": "Electronics",
      "description": "All electronic items",
      "slug": "electronics",
      "isActive": true,
      "images": [...]
    }
  ],
  "count": 1
}
```

**Error Codes:**
- `500` - Internal server error

---

### 3. Get Collection by Slug
**Endpoint:** `GET /api/v1/collections/:slug`

**Description:** Fetch a collection by slug (only active collections)

**URL Parameters:**
- `slug` (string) - Collection slug

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Collections fetched successfully",
  "collection": {
    "_id": "collection_id",
    "title": "Electronics",
    "description": "All electronic items",
    "slug": "electronics",
    "isActive": true,
    "images": [...]
  }
}
```

**Response (Error - 404):**
```json
{
  "success": false,
  "message": "Collection not found"
}
```

**Error Codes:**
- `404` - Collection not found
- `500` - Internal server error

---

### 4. Update Collection
**Endpoint:** `PATCH /api/v1/collections/:id`

**Description:** Update collection details

**URL Parameters:**
- `id` (ObjectId) - Collection ID

**Request Body:** (All fields optional)
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "isActive": true
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Collection updated successfully",
  "collection": { ... }
}
```

**Error Codes:**
- `404` - Collection not found
- `500` - Internal server error

---

### 5. Delete Collection
**Endpoint:** `DELETE /api/v1/collections/:id`

**Description:** Delete a collection

**URL Parameters:**
- `id` (ObjectId) - Collection ID

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Collection deleted successfully"
}
```

**Error Codes:**
- `404` - Collection not found
- `500` - Internal server error

---

## Media API

### 1. Upload Media Files
**Endpoint:** `POST /api/v1/media/`

**Description:** Upload multiple media files to Cloudinary

**Headers:**
```
Content-Type: multipart/form-data
```

**Form Data:**
- `files` (file, multiple) - Max 10 files per request

**Supported File Types:**
- Images: JPEG, PNG, GIF, WebP
- Videos: MP4, WebM
- Documents: PDF

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "2 Media uploaded successfully",
  "data": [
    {
      "_id": "media_id_1",
      "url": "https://res.cloudinary.com/...",
      "public_id": "cloudinary_public_id",
      "mimetype": "image/jpeg",
      "fileSize": 245678
    },
    {
      "_id": "media_id_2",
      "url": "https://res.cloudinary.com/...",
      "public_id": "cloudinary_public_id",
      "mimetype": "image/png",
      "fileSize": 123456
    }
  ]
}
```

**Response (Error - 400):**
```json
{
  "success": false,
  "message": "No file uploaded"
}
```

**Error Codes:**
- `400` - No files uploaded
- `500` - Upload failed

---

### 2. Get All Media
**Endpoint:** `GET /api/v1/media/`

**Description:** Fetch all uploaded media files

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "All Media fetched successfully",
  "count": 5,
  "media": [
    {
      "_id": "media_id",
      "url": "https://res.cloudinary.com/...",
      "public_id": "cloudinary_public_id",
      "mimetype": "image/jpeg",
      "fileSize": 245678
    }
  ]
}
```

**Response (Error - 404):**
```json
{
  "success": false,
  "message": "Does not have any media"
}
```

**Error Codes:**
- `404` - No media files found
- `500` - Internal server error

---

### 3. Delete Media
**Endpoint:** `DELETE /api/v1/media/:id`

**Description:** Delete media file from Cloudinary and database

**URL Parameters:**
- `id` (ObjectId) - Media ID

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Media deleted successfully from Cloud and DB"
}
```

**Response (Error - 404):**
```json
{
  "success": false,
  "message": "Media not found"
}
```

**Error Codes:**
- `404` - Media not found
- `500` - Internal server error

---

## Response Format

### Success Response
All successful responses follow this structure:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

### Error Response
All error responses follow this structure:
```json
{
  "success": false,
  "message": "Error description"
}
```

---

## Error Handling

### Common HTTP Status Codes

| Status Code | Meaning |
|------------|---------|
| `200` | OK - Request succeeded |
| `201` | Created - Resource created successfully |
| `400` | Bad Request - Invalid parameters or missing required fields |
| `401` | Unauthorized - Authentication required or invalid token |
| `404` | Not Found - Resource does not exist |
| `409` | Conflict - Duplicate resource (e.g., user already exists) |
| `500` | Internal Server Error - Server-side error |

### Validation Errors
When validation fails, the response includes details:
```json
{
  "success": false,
  "message": "Email must be valid, Password must be at least 8 characters"
}
```

---

## Authentication

Most endpoints require JWT authentication via:
1. **Bearer Token** in Authorization header:
   ```
   Authorization: Bearer YOUR_JWT_TOKEN
   ```

2. **Cookie** (automatic from login):
   ```
   Cookie: token=YOUR_JWT_TOKEN
   ```

---

## Rate Limiting

The API implements rate limiting to prevent abuse:
- **Limit:** 100 requests per 15 minutes per IP
- **Response Header:** `X-RateLimit-Remaining`

---

## Additional Notes

- All timestamps are in ISO 8601 format
- MongoDB ObjectIds are used for resource identification
- Images are stored on Cloudinary (external cloud storage)
- Passwords are hashed using bcryptjs
- Tokens are JWT (JSON Web Tokens) with 24-hour expiry
- Slugs are auto-generated or manually set for SEO purposes
- All numeric values support decimal places

---

**Last Updated:** February 2, 2026
**API Version:** v1
