# 🍗 Pedros Order-Ahead System

A responsive web-based food ordering application that allows customers to place orders ahead of time and collect them from their selected Pedros store.

The application supports two pilot stores:

- Umhlanga
- Pinetown

It provides three interfaces: Customer, Kitchen Staff and Store Manager. Customers can browse the menu, place orders and track their progress without creating an account. Kitchen Staff can manage incoming orders, while Store Managers can manage menu information, item availability and daily operational summaries.

---

# Submission

- **Live application:** https://pedros-order-ahead-frontend.onrender.com
- **GitHub repository:** https://github.com/MaimunaSun/PEDROS
- **Video 1 – Application demonstration (maximum 5 minutes):** To be added.
- **Video 2 – Code walkthrough (maximum 10 minutes):** To be added.

## Screens and Navigation

The landing page allows users to select their preferred store and the interface they want to access.

| Screen | Umhlanga | Pinetown |
|---|---|---|
| Customer homepage | `/customer/1` | `/customer/2` |
| Customer ordering | `/customer/1/order` | `/customer/2/order` |
| Order tracking | `/customer/1/track` | `/customer/2/track` |
| Kitchen screen | `/kitchen/1` | `/kitchen/2` |
| Manager portal | `/manager/1` | `/manager/2` |
| Daily summary | `/manager/1/summary` | `/manager/2/summary` |
| Menu management | `/manager/1/menu` | `/manager/2/menu` |

**Base URL:** https://pedros-order-ahead-frontend.onrender.com

Users can also access these interfaces by opening the landing page and selecting their store and role.

## Running the Application Locally

### Backend

Open a terminal in the `backend` directory.

```bash
# Activate the virtual environment (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
uvicorn app.main:app --reload
```

The backend will be available at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

The backend requires a configured `DATABASE_URL` environment variable in `backend/.env`.

### Frontend

Open another terminal in the `frontend` directory.

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at:

`http://localhost:5173`

The frontend uses the `VITE_API_BASE_URL` environment variable to configure the backend API address. For local development, it can use the local FastAPI server.

## Running the Tests

Open a terminal in the `backend` directory, activate the virtual environment and execute:

```bash
pytest
```

**Latest test result:** 26 tests passed.

## What Is Done

| Requirement | Status | Notes |
|---|---|---|
| Customer ordering and order tracking | Done | Customers can browse the menu, place orders and track order progress. |
| Kitchen screen | Done | Kitchen Staff can view and update orders for their selected store. |
| Manager functionality | Done | Managers can manage menu items, prices, availability and daily summaries. |
| Two stores kept separate | Done | Both stores share menu information and prices but maintain separate orders and availability. |
| Server-side rules | Done | The backend calculates totals, validates orders, checks availability and uses idempotency to prevent duplicate submissions. |
| Deployed application | Done | The frontend and backend are publicly deployed using HTTPS. |
| Mobile responsiveness | Done | The deployed application has been tested on a mobile phone. |
| Automated tests | Done | 26 backend tests passed. |

## Choices I Made

The challenge deliberately left some implementation details open. I made the following decisions when designing the application.

### User Experience and Navigation

- **Store selection:** I decided to allow users to select between Umhlanga and Pinetown from the landing page rather than building separate applications for each location.
- **Role selection:** I included a role-selection option so users can choose whether they want to access the Customer, Kitchen Staff or Store Manager interface.
- **Dedicated interfaces:** I decided that each role should have its own interface, with the selected store determining which store's information is displayed.
- **No authentication:** I chose not to implement registration or login because authentication was outside the challenge requirements.
- **Simple navigation:** I wanted users to reach their intended interface without unnecessary navigation steps.

### Customer Experience

- **No account creation:** Customers only need to provide their first name and mobile number when placing an order.
- **Separate order tracking:** I included a separate option for customers who want to track an existing order rather than place a new one.
- **Order identification:** Each successful order receives a unique order number that customers can use to identify and track it.
- **Clear order progression:** I used four order statuses: Placed, Preparing, Ready for Collection and Collected.

### Store Operations

- **Shared menu and pricing:** Both stores use the same menu and prices to maintain consistency.
- **Independent availability:** Each store can mark an item as sold out without affecting its availability at the other store.
- **Store-specific orders:** Orders and kitchen operations remain separate for Umhlanga and Pinetown.
- **Separate manager views:** Managers access information and functionality associated with their selected store.

### Interface Design

- **Simple visual design:** I preferred a clean interface with clear navigation and minimal visual clutter.
- **No food images:** I chose not to include food images, keeping the application focused on its core functionality.
- **Responsive layouts:** I wanted the interfaces to work across desktop browsers, tablets and mobile phones.

## AI-Assisted Development Decisions and Refinements

AI assistance was used during development to help with implementation, debugging, styling and deployment.

Some suggestions were adopted, while others were reviewed, corrected or refined to match the intended application.

Examples include:

- **Interface styling:** AI suggested CSS approaches for the different application pages. I reviewed the results and requested adjustments where the layouts did not match my intended design.
- **Page layout refinements:** I requested corrections to spacing, alignment and heading positioning after reviewing the rendered interfaces.
- **Kitchen interface:** AI suggested retrieving the store name through the menu service so that the kitchen screen could display the actual store name instead of only its ID.
- **Deployment configuration:** AI assisted with configuring the frontend API URL, backend CORS settings and deployment using Render.
- **Database deployment:** AI guided the configuration of Neon PostgreSQL and the backend database connection.
- **Debugging:** AI helped investigate deployment issues, including the initial failure of the frontend to retrieve data from the deployed backend.

The final implementation reflects the original requirements and the decisions, corrections and refinements made during development.

## Known Issues and Limitations

- Render's free backend service may spin down after periods of inactivity. The first request after inactivity can take longer to respond.
- The application is a demonstration system and does not include online payments, customer accounts or delivery functionality.
- The role-selection page is for navigating between demonstration interfaces. It does not provide secure authentication or role-based access control.

## Declaration

AI tools were used to assist with development. I reviewed and tested the generated suggestions, made implementation decisions and corrected issues encountered during development.

The relevant AI conversations are saved in `.logs/ai/`, and AI usage and corrections are documented in `AI_LOG.md`.

I confirm that I can explain the application's architecture, implementation, design decisions and functionality.

**Name:** Maimuna Wilson  
**Date:** 18 December 2026

---

# About the Application

## 1. Project Objectives

The main objectives of the system are to:

- Allow customers to place orders online before arriving at a store.
- Enable customers to track their orders until they are ready for collection.
- Provide Kitchen Staff with an interface for managing incoming orders.
- Allow Store Managers to manage menu items, prices and store-specific availability.
- Maintain a shared menu and price list across both stores.
- Keep orders, kitchen operations and item availability separate for each store.
- Provide daily order and sales summaries.
- Validate orders and calculate totals on the backend.
- Prevent orders containing unavailable items.
- Prevent duplicate orders caused by repeated submissions.
- Provide a responsive web application suitable for mobile phones and tablets.

## 2. System Users and Roles

The system supports three user roles.

| Role | Responsibilities |
|---|---|
| Customer | Browse the menu, place orders and track existing orders. |
| Kitchen Staff | View incoming orders and update their preparation statuses. |
| Store Manager | Manage menu information, prices, item availability and daily summaries. |

Each role has a dedicated interface for the selected store.

### 2.1 Store and Role Selection

The application begins with a landing page where users select their preferred store and the interface they want to access.

**Available stores:**
- Umhlanga
- Pinetown

**Available roles:**
- Customer
- Store Manager
- Kitchen Staff

The selected store and role determine which interface the application displays.

| Store | Role | Interface |
|---|---|---|
| Umhlanga | Customer | Umhlanga Customer Interface |
| Umhlanga | Store Manager | Umhlanga Manager Dashboard |
| Umhlanga | Kitchen Staff | Umhlanga Kitchen Interface |
| Pinetown | Customer | Pinetown Customer Interface |
| Pinetown | Store Manager | Pinetown Manager Dashboard |
| Pinetown | Kitchen Staff | Pinetown Kitchen Interface |

**Note:** Store and role selection is a navigation mechanism for the challenge demonstration, not an authentication system.

## 3. Functional Requirements

### 3.1 Customer Interface

Customers can:

- Select a Pedros store.
- Browse the shared menu.
- View menu categories, descriptions and prices in ZAR.
- See which items are available at their selected store.
- Add items to a shopping cart.
- Increase or decrease item quantities.
- Remove items from their cart.
- Enter their first name and mobile number during checkout.
- Submit an order.
- Receive a unique order number.
- View an order confirmation.
- Track an existing order.

The Customer homepage provides two main options:

1. Place a New Order.
2. Track an Existing Order.

### 3.2 Order Tracking

Customers can track an existing order using their order information.

The tracking interface displays the order details and current status.

| Status | Description |
|---|---|
| Placed | The order has been successfully submitted. |
| Preparing | Kitchen Staff have started preparing the order. |
| Ready for Collection | The order is ready for the customer to collect. |
| Collected | The customer has collected the order. |

### 3.3 Kitchen Interface

Kitchen Staff use a dedicated interface to view and manage active orders belonging to their selected store.

Each order displays:

- Order number.
- Customer name.
- Items ordered.
- Item quantities.
- Order time.
- Current order status.

Kitchen Staff can update order statuses as preparation progresses.

The kitchen screen periodically retrieves updated information from the backend so new orders and status changes appear without requiring a complete page reload.

### 3.4 Store Manager Interface

Each store has its own Manager Dashboard.

Managers can:

**Menu Management**
- Add menu items.
- Edit item names and descriptions.
- Update prices.
- Assign menu categories.
- Deactivate menu items.

**Store-Specific Availability**
- Mark menu items as sold out.
- Restore item availability.
- View menu availability for their selected store.

**Daily Reporting**
- View the total number of orders.
- View order and sales summaries.
- Monitor order statuses.

## 4. Shared Menu and Store-Specific Availability

The system maintains one shared menu and price list for both stores.

However, each store independently manages the availability of its menu items.

This ensures that changes to menu information and pricing apply to both stores, while sold-out items only affect the store that updates their availability.

| Menu Item | Umhlanga | Pinetown |
|---|---|---|
| Chicken Burger | Available | Available |
| Full Chicken | Sold Out | Available |
| Chips | Available | Sold Out |
| Wings | Available | Available |

For example, if the Umhlanga Manager marks Full Chicken as sold out, it becomes unavailable to Umhlanga customers but remains available to Pinetown customers.

## 5. System Architecture

The application follows a three-tier architecture:

1. **Presentation Layer:** React frontend.
2. **Application Layer:** Python FastAPI backend.
3. **Data Layer:** PostgreSQL database.

Each layer has a separate responsibility.

### 5.1 Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Frontend | React.js | Build the user interfaces |
| Routing | React Router | Navigate between application pages |
| Styling | CSS | Responsive application design |
| Backend | Python FastAPI | Backend application logic |
| API | REST API | Frontend and backend communication |
| Validation | Pydantic | Validate API requests |
| ORM | SQLAlchemy | Database interaction |
| Database | PostgreSQL | Persistent data storage |
| API Documentation | Swagger UI | API documentation and testing |
| Automated Testing | Pytest | Backend testing |
| Version Control | Git and GitHub | Source code management |
| Frontend and Backend Hosting | Render | Online application hosting |
| Database Hosting | Neon | Managed PostgreSQL database |
| Security | HTTPS | Secure communication |

### 5.2 Deployment Architecture

The application is deployed using three components:

- **Frontend:** React application hosted on Render Static Sites.
- **Backend:** FastAPI application hosted on Render Web Services.
- **Database:** PostgreSQL hosted on Neon.

The frontend and backend communicate over HTTPS. Database credentials and configuration information are stored using environment variables rather than being included in the source code.

## 6. Frontend Architecture

The frontend is developed using React.js.

It is responsible for displaying information and handling user interactions.

The main application pages include:

| Page | Responsibility |
|---|---|
| Landing Page | Store and role selection |
| Customer Homepage | Customer navigation |
| Customer Ordering | Menu browsing and ordering |
| Order Tracking | Display order progress |
| Kitchen Dashboard | Display and manage active orders |
| Manager Homepage | Manager navigation |
| Manager Dashboard | Display daily operational summaries |
| Menu Management | Manage menu items, categories and prices |

React Router handles navigation between pages.

Frontend service modules manage communication with the backend API.

## 7. Backend Architecture

The backend is developed using Python FastAPI.

It handles application logic and communicates with PostgreSQL through SQLAlchemy.

The backend contains the following main functional modules:

| Module | Responsibility |
|---|---|
| Store Management | Retrieve store information |
| Menu Management | Manage shared menu items, categories and prices |
| Availability Management | Manage store-specific item availability |
| Order Management | Validate and process customer orders |
| Kitchen Management | Retrieve orders and update statuses |
| Reporting | Generate daily order and sales summaries |

The backend enforces business rules to prevent the frontend from manipulating important information such as item prices and order totals.

## 8. REST API Design

The REST API provides communication between the React frontend and FastAPI backend.

The application uses the following HTTP methods:

| Method | Purpose |
|---|---|
| GET | Retrieve information |
| POST | Create or submit information |
| PUT | Update existing information |
| PATCH | Update specific fields |
| DELETE | Deactivate or remove a resource where appropriate |

### Main API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stores/` | Retrieve available stores |
| GET | `/api/menu/categories` | Retrieve menu categories |
| GET | `/api/menu/{store_id}` | Retrieve the menu for a selected store |
| PATCH | `/api/menu/{store_id}/{menu_item_id}/availability` | Update store-specific availability |
| POST | `/api/menu/items` | Create a menu item |
| PUT | `/api/menu/items/{id}` | Update a menu item |
| PATCH | `/api/menu/items/{id}` | Partially update a menu item |
| DELETE | `/api/menu/items/{id}` | Deactivate a menu item |
| POST | `/api/orders/` | Create an order |
| GET | `/api/orders/{store_id}` | Retrieve orders for a selected store |
| PATCH | `/api/orders/{order_id}/status` | Update an order status |

Additional endpoints support order tracking and daily manager summaries.

Interactive API documentation is available through FastAPI Swagger UI at `/docs` when the backend is running.

## 9. Database Design

The application uses PostgreSQL to store persistent information.

The database contains the following main entities:

1. Stores
2. MenuCategories
3. MenuItems
4. StoreAvailability
5. Orders
6. OrderItems

### 9.1 Database Table Descriptions

**Stores**

Stores information about Umhlanga and Pinetown.

**MenuCategories**

Stores the categories used to organise menu items.

**MenuItems**

Stores shared menu information, descriptions and prices.

**StoreAvailability**

Stores the availability of each menu item at each individual store.

**Orders**

Stores customer order information, including the selected store, customer details, total amount and order status.

**OrderItems**

Stores the individual menu items included in each order, including quantities, unit prices and subtotals.

The original unit price is preserved in the order item record so that future menu price changes do not affect historical orders.

## 10. Business Logic and Validation

The backend enforces the following business rules:

| Business Rule | Description |
|---|---|
| Order Validation | Validate submitted customer details, selected store, items and quantities. |
| Price Calculation | Retrieve prices from PostgreSQL and calculate totals on the backend. |
| Availability Validation | Reject orders containing items marked as sold out at the selected store. |
| Duplicate Prevention | Use an idempotency key to prevent repeated submissions from creating duplicate orders. |
| Store Separation | Retrieve and update store-specific information using StoreID. |
| Order Status Validation | Validate order status updates. |
| Historical Pricing | Preserve item prices at the time an order is placed. |
| Data Integrity | Use database constraints and transactions to maintain consistent records. |

## 11. Security and Data Integrity

The application implements the following measures:

- HTTPS for secure communication.
- Server-side validation of submitted information.
- Database primary and foreign key constraints.
- Unique order numbers.
- Idempotency protection against duplicate orders.
- Store-specific data filtering.
- Validation of order status changes.
- Database transactions when creating orders.
- Environment variables for sensitive configuration information.

**Authentication limitation:** The challenge does not require user accounts or logins. The role-selection page is therefore a navigation mechanism and does not provide secure role-based access control.

## 12. Testing Strategy

The backend is tested using Pytest.

The automated tests cover:

- Store retrieval.
- Menu retrieval.
- Menu updates.
- Store-specific availability.
- Successful order creation.
- Correct order total calculations.
- Rejection of sold-out items.
- Duplicate order prevention.
- Order tracking.
- Order status transitions.
- Store-specific order retrieval.
- Daily summary calculations.

The application was also tested through its deployed frontend and on a mobile device.

**Latest backend test result: 26 passed.**

## 13. Project Scope

### Included

- Customer ordering.
- Order tracking.
- Kitchen order management.
- Store Manager dashboard.
- Shared menu and pricing.
- Store-specific item availability.
- Daily order and sales summaries.
- Responsive web interface.
- Backend validation.
- PostgreSQL database storage.
- Automated testing.
- Online deployment using HTTPS.

### Excluded

- Online payments.
- Customer registration and accounts.
- Customer login.
- Food delivery.
- Native Android or iOS applications.
- Complex inventory management.
- Central management role or central management dashboard.

## 14. Conclusion

The Pedros Order-Ahead System provides a web-based ordering platform for the Umhlanga and Pinetown stores.

It uses React.js for the frontend, Python FastAPI for the backend, REST APIs for communication and PostgreSQL for data storage.

The system maintains a shared menu and price list while keeping orders, kitchen operations and item availability separate for each store.

Customers can place orders without registering or installing an application. Kitchen Staff can manage order preparation through a dedicated interface, while Store Managers can manage menu information, store-specific availability and daily operational summaries.