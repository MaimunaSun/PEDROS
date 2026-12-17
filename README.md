# Pedros Order-Ahead (your app name here)

Keep this top section filled in. The reviewer starts here.

## Submission

- **Live app:**
- **Video 1, the app in use (max 5 min):**
- **Video 2, the code (max 10 min, link both parts if you split it):**

### Screens

How to open each screen and choose the store.

| Screen | Link | How to choose the store |
|--------|------|-------------------------|
| Customer ordering | | |
| Kitchen screen | | |
| Manager screen | | |

### Run it locally

```
# exact commands, copy-paste ready
```

### Run the tests

```
# one command
```

### What is done

Be honest: a clear "not done" scores better than a hidden gap.

| Requirement | Done / Partly / Not done | Notes |
|-------------|--------------------------|-------|
| Customer ordering and live status | | |
| Kitchen screen | | |
| Manager: menu, sold out, day summary | | |
| Two stores kept separate | | |
| Server-side rules (totals, validation, sold out, no double orders) | | |
| Deployed, works on a phone | | |
| Automated tests | | |
| Nice-to-haves (list) | | |

### Choices I made

The details the brief left open, what you decided, and why.

-

### Known issues

-

### Declaration

I confirm that no other person wrote code or prompts for this, that all my AI chats are saved in `.logs/ai/` and summarised in AI_LOG.md, and that I can explain every part of this code.

**Name:** &nbsp;&nbsp; **Date:**

---

## About the app

Write the rest of your README here.

# 🍗 Pedros Order-Ahead System

A web-based food ordering application that allows customers to place orders ahead of time and collect them from their selected Pedros store.

The initial implementation will support two pilot stores:

- Umhlanga
- Pinetown

The system provides three interfaces: Customer, Kitchen Staff, and Store Manager. Customers can browse the menu, place orders, and track their progress without creating an account. Kitchen Staff can manage incoming orders, while Store Managers can manage menu information, item availability, and daily operational summaries.

---

# 1. Project Objectives

The main objectives of the system are to:

- Allow customers to place orders online before arriving at a store.
- Enable customers to track their orders until they are ready for collection.
- Provide Kitchen Staff with an interface for managing incoming orders.
- Allow Store Managers to manage menu items, prices, and store-specific availability.
- Maintain a shared menu and price list across both stores.
- Keep orders, kitchen operations, and item availability separate for each store.
- Provide daily order and sales summaries.
- Validate orders and calculate totals on the backend.
- Prevent orders containing unavailable items.
- Prevent duplicate orders caused by repeated submissions.
- Provide a responsive web application suitable for mobile phones and tablets.

# 2. System Users and Roles

The system supports three user roles.

| Role | Responsibilities |
|---|---|
| Customer | Browse the menu, place orders, and track existing orders. |
| Kitchen Staff | View incoming orders and update their preparation statuses. |
| Store Manager | Manage menu information, prices, item availability, and daily summaries. |

Each role has a dedicated interface for the selected store.

## 2.1 Store and Role Selection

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

### User Navigation Flowchart

```mermaid
flowchart TD
    A([Start]) --> B[Open Pedros Order-Ahead Application]
    B --> C[Landing Page]
    C --> D[Select Store]
    D --> E{Which Store?}
    E -->|Umhlanga| F[Set Store: Umhlanga]
    E -->|Pinetown| G[Set Store: Pinetown]
    F --> H[Select User Role]
    G --> H
    H --> I{Which Role?}
    I -->|Customer| J[Customer Interface]
    I -->|Kitchen Staff| K[Kitchen Interface]
    I -->|Store Manager| L[Manager Dashboard]
```

**Note:** The store and role selection page is a navigation mechanism for the challenge demonstration, not an authentication system. The challenge does not require customer accounts or logins.

# 3. Functional Requirements

## 3.1 Customer Interface

Customers will be able to:

- Select a Pedros store.
- Browse the shared menu.
- View menu categories, descriptions, images, and prices in ZAR.
- See which items are available at their selected store.
- Add items to a shopping cart.
- Increase or decrease item quantities.
- Remove items from their cart.
- Enter their first name and mobile number during checkout.
- Submit an order.
- Receive a unique order number.
- View an order confirmation.
- Track an existing order.

The Customer homepage will provide two main options:

1. Place a New Order.
2. Track an Existing Order.

### Customer Order Placement Flowchart

```mermaid
flowchart TD
    A([Start]) --> B[Customer Selects Store]
    B --> C[Open Customer Interface]
    C --> D[Select Place a New Order]
    D --> E[Retrieve Shared Menu]
    E --> F[Retrieve Store-Specific Availability]
    F --> G[Display Available Menu Items]
    G --> H[Customer Adds Items to Cart]
    H --> I[Review Shopping Cart]
    I --> J{Proceed to Checkout?}
    J -->|No| G
    J -->|Yes| K[Enter First Name and Mobile Number]
    K --> L[Submit Order]
    L --> M[Backend Validates Order]
    M --> N{Valid and Available?}
    N -->|No| O[Return Validation Error]
    O --> G
    N -->|Yes| P[Calculate Total Using Database Prices]
    P --> Q[Generate Unique Order Number]
    Q --> R[Save Order and Order Items]
    R --> S[Display Order Confirmation]
    S --> T[Order Appears on Kitchen Screen]
    T --> U([End])
```

### Order Confirmation

After a successful submission, the customer will receive:

- Unique order number.
- Selected store.
- Customer's first name.
- Ordered items and quantities.
- Total order amount.
- Current order status.
- Collection instructions.

## 3.2 Order Tracking

Customers will be able to track an existing order using their order number and additional verification information, such as their mobile number.

The system will display the latest order status.

### Order Tracking Flowchart

```mermaid
flowchart TD
    A([Start]) --> B[Customer Selects Track Order]
    B --> C[Enter Order Number]
    C --> D[Enter Verification Details]
    D --> E[Submit Tracking Request]
    E --> F[Backend Validates Details]
    F --> G{Order Found and Verified?}
    G -->|No| H[Display Error Message]
    H --> C
    G -->|Yes| I[Retrieve Current Order Status]
    I --> J[Display Order Progress]
    J --> K{Check Again?}
    K -->|Yes| I
    K -->|No| L([End])
```

### Order Status Progression

| Status | Description |
|---|---|
| Placed | The order has been successfully submitted. |
| Preparing | Kitchen Staff have started preparing the order. |
| Ready for Collection | The order is ready for the customer to collect. |
| Collected | The customer has collected the order. |

```mermaid
flowchart LR
    A[Placed] --> B[Preparing]
    B --> C[Ready for Collection]
    C --> D[Collected]
```

## 3.3 Kitchen Interface

Kitchen Staff will use a dedicated, tablet-friendly interface.

The interface will display active orders belonging to the selected store.

Each order will display:

- Order number.
- Customer name.
- Items ordered.
- Item quantities.
- Time the order was placed.
- Current order status.

Kitchen Staff will be able to update an order's status as preparation progresses.

### Kitchen Order Management Flowchart

```mermaid
flowchart TD
    A([Start]) --> B[Kitchen Staff Select Store]
    B --> C[Open Kitchen Interface]
    C --> D[Retrieve Store-Specific Orders]
    D --> E[Display Active Orders]
    E --> F{New or Existing Order?}
    F -->|New| G[Display Incoming Order]
    F -->|Existing| H[Select Existing Order]
    G --> I[Update Status to Preparing]
    H --> I
    I --> J[Prepare Customer Order]
    J --> K[Update Status to Ready for Collection]
    K --> L[Customer Can View Ready Status]
    L --> M[Customer Collects Order]
    M --> N[Update Status to Collected]
    N --> O[Remove from Active Orders]
    O --> P([End])
```

The kitchen screen will periodically retrieve updated information from the backend so that new orders and status changes appear without requiring a complete page reload.

## 3.4 Store Manager Interface

Each store will have its own Manager Dashboard.

The Store Manager will be responsible for managing the store's operations.

### Manager Dashboard Features

**Order Monitoring**
- View orders belonging to the selected store.
- Monitor order statuses.
- View customer order information.
- View order totals and creation times.

**Shared Menu Management**
- Add menu items.
- Edit item names and descriptions.
- Update prices.
- Assign menu categories.
- Add or update menu images.
- Deactivate menu items.

**Store-Specific Availability**
- Mark menu items as sold out.
- Restore the availability of items.
- View the availability of menu items at the selected store.

**Daily Reporting**
- Total number of orders.
- Completed orders.
- Pending orders.
- Total sales.
- Average order value.
- Most popular menu items.

### Manager Workflow Flowchart

```mermaid
flowchart TD
    A([Start]) --> B[Store Manager Selects Store]
    B --> C[Open Manager Dashboard]
    C --> D{Select Management Function}
    D -->|Menu Management| E[View Shared Menu]
    E --> F{Select Action}
    F -->|Add Item| G[Enter New Menu Item]
    F -->|Edit Item| H[Update Item Information]
    F -->|Update Price| I[Change Item Price]
    F -->|Deactivate| J[Deactivate Menu Item]
    G --> K[Send Update to Backend]
    H --> K
    I --> K
    J --> K
    K --> L[Update Shared Menu Database]
    L --> M[Changes Available to Both Stores]
    D -->|Item Availability| N[Select Menu Item]
    N --> O[Mark Available or Sold Out]
    O --> P[Update Selected Store Availability]
    P --> Q[Save Availability]
    D -->|Reports| R[Request Daily Summary]
    R --> S[Calculate Store-Specific Statistics]
    S --> T[Display Manager Report]
    M --> U([End])
    Q --> U
    T --> U
```

# 4. Shared Menu and Store-Specific Availability

The system will maintain one shared menu and price list for both stores.

However, each store will independently manage the availability of its menu items.

This separation ensures that changes to menu information and pricing apply to both stores, while sold-out items only affect the store that updates their availability.

### Example

| Menu Item | Umhlanga | Pinetown |
|---|---|---|
| Chicken Burger | Available | Available |
| Full Chicken | Sold Out | Available |
| Chips | Available | Sold Out |
| Wings | Available | Available |

For example, if the Umhlanga Manager marks Full Chicken as sold out, the item will become unavailable to Umhlanga customers but will remain available to Pinetown customers.

### Shared Menu Architecture Diagram

```mermaid
flowchart TD
    A[Shared Menu Database] --> B[Menu Items]
    A --> C[Menu Categories]
    A --> D[Shared Prices]

    B --> E[Umhlanga Store]
    B --> F[Pinetown Store]

    E --> G[Umhlanga Availability]
    F --> H[Pinetown Availability]

    G --> I[Umhlanga Customer Menu]
    H --> J[Pinetown Customer Menu]

    D --> I
    D --> J
```

**Design decision:** Either Store Manager can update shared menu information and pricing. Changes apply to both stores. Each manager only manages availability for their own store.

# 5. System Architecture

The application will follow a three-tier architecture consisting of:

1. Presentation Layer – React frontend.
2. Application Layer – Python FastAPI backend.
3. Data Layer – PostgreSQL database.

Each layer will have a separate responsibility.

## 5.1 Overall System Block Diagram

The following diagram illustrates how the main components communicate.

```mermaid
flowchart TB
    subgraph USERS["USER LAYER"]
        A[Customer]
        B[Kitchen Staff]
        C[Store Manager]
    end

    subgraph FRONTEND["PRESENTATION LAYER - REACT"]
        D[Customer Interface]
        E[Kitchen Interface]
        F[Manager Dashboard]
        G[Store and Role Selection]
    end

    subgraph BACKEND["APPLICATION LAYER - PYTHON FASTAPI"]
        H[REST API]
        I[Store Management]
        J[Menu Management]
        K[Availability Management]
        L[Order Management]
        M[Kitchen Management]
        N[Reporting]
    end

    subgraph DATABASE["DATA LAYER - POSTGRESQL"]
        O[(Stores)]
        P[(Menu Categories)]
        Q[(Menu Items)]
        R[(Store Availability)]
        S[(Orders)]
        T[(Order Items)]
    end

    A --> G
    B --> G
    C --> G

    G --> D
    G --> E
    G --> F

    D <--> H
    E <--> H
    F <--> H

    H --> I
    H --> J
    H --> K
    H --> L
    H --> M
    H --> N

    I <--> O
    J <--> P
    J <--> Q
    K <--> R
    L <--> S
    L <--> T
    M <--> S
    N <--> S
    N <--> T

    Q --- R
    Q --- T
    S --- T
    O --- S
```

### Architecture Explanation

**Presentation Layer**

React.js will provide the interfaces used by Customers, Kitchen Staff, and Store Managers.

**Application Layer**

Python FastAPI will process requests, enforce business rules, validate information, calculate order totals, and communicate with the database.

**Data Layer**

PostgreSQL will store the application's persistent information, including menu items, availability, orders, and order details.

The frontend will communicate with the backend through REST API requests using JSON.

## 5.2 Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Frontend | React.js | Build the user interfaces |
| Routing | React Router | Navigate between application pages |
| Styling | CSS / Bootstrap | Responsive application design |
| Backend | Python FastAPI | Backend application logic |
| API | REST API | Frontend and backend communication |
| Validation | Pydantic | Validate API requests |
| ORM | SQLAlchemy | Database interaction |
| Database | PostgreSQL | Persistent data storage |
| API Documentation | Swagger UI | API documentation and testing |
| API Testing | Postman | Test API requests and responses |
| Automated Testing | Pytest | Backend testing |
| Version Control | Git and GitHub | Source code management |
| Deployment | Frontend and Python-compatible hosting | Online application hosting |
| Security | HTTPS | Secure communication |

# 6. Frontend Architecture

The frontend will be developed using React.js.

It will be responsible for displaying information and handling user interactions.

The frontend will contain the following main components:

| Component | Responsibility |
|---|---|
| Landing Page | Store and role selection |
| Customer Homepage | Customer navigation |
| Menu Page | Display menu items and prices |
| Shopping Cart | Manage selected items |
| Checkout Page | Collect customer information |
| Order Confirmation | Display successful order details |
| Order Tracking | Display order progress |
| Kitchen Dashboard | Display and manage active orders |
| Manager Dashboard | Display store management information |
| Menu Management | Add and edit menu information |
| Availability Management | Update store-specific availability |
| Reports | Display daily operational summaries |

React Router will handle navigation between pages.

A shared frontend API service will manage communication with the backend.

The selected StoreID will be maintained throughout the application so that the correct store information is retrieved.

# 7. Backend Architecture

The backend will be developed using Python FastAPI.

It will handle all application logic and communicate with PostgreSQL through SQLAlchemy.

The backend will be organised into the following functional modules:

| Module | Responsibility |
|---|---|
| Store Management | Retrieve store information |
| Menu Management | Manage shared menu items, categories, and prices |
| Availability Management | Manage store-specific item availability |
| Order Management | Validate and process customer orders |
| Kitchen Management | Retrieve orders and update statuses |
| Reporting | Generate daily order and sales summaries |

The backend will enforce business rules to ensure that the frontend cannot manipulate important information such as item prices, order totals, or store-specific availability.

# 8. REST API Design

The REST API will provide communication between the React frontend and FastAPI backend.

The API will use the following HTTP methods:

| Method | Purpose |
|---|---|
| GET | Retrieve information |
| POST | Create or submit information |
| PUT | Update existing information |
| PATCH | Update specific fields |
| DELETE | Deactivate or remove a resource where appropriate |

## 8.1 Store Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stores` | Retrieve available stores |
| GET | `/api/stores/{store_id}` | Retrieve selected store information |

## 8.2 Menu Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/menu` | Retrieve shared menu |
| GET | `/api/menu/categories` | Retrieve menu categories |
| GET | `/api/menu/{item_id}` | Retrieve a specific menu item |
| POST | `/api/menu` | Add a menu item |
| PUT | `/api/menu/{item_id}` | Update menu information or price |
| DELETE | `/api/menu/{item_id}` | Deactivate a menu item |

## 8.3 Availability Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stores/{store_id}/availability` | Retrieve availability for a selected store |
| PUT | `/api/stores/{store_id}/availability/{item_id}` | Update store-specific availability |

## 8.4 Order Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Create a new order |
| POST | `/api/orders/track` | Retrieve a verified order |
| GET | `/api/stores/{store_id}/orders` | Retrieve orders for a selected store |

## 8.5 Kitchen Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stores/{store_id}/kitchen/orders` | Retrieve active kitchen orders |
| PATCH | `/api/orders/{order_id}/status` | Update order status |

## 8.6 Manager and Reporting Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stores/{store_id}/manager/dashboard` | Retrieve manager dashboard information |
| GET | `/api/stores/{store_id}/reports/daily` | Retrieve daily summary |
| GET | `/api/stores/{store_id}/reports/popular-items` | Retrieve popular menu items |

All store-specific requests will be filtered using StoreID. The backend will verify that orders belong to the selected store before returning or updating their information.

# 9. Database Design

The application will use one PostgreSQL database shared by both stores.

The database will contain six main tables:

1. Stores
2. MenuCategories
3. MenuItems
4. StoreAvailability
5. Orders
6. OrderItems

## 9.1 Entity Relationship Diagram (ERD)

The following diagram illustrates the proposed database structure and relationships.

```mermaid
erDiagram
    STORES ||--o{ ORDERS : receives
    STORES ||--o{ STORE_AVAILABILITY : manages
    MENU_CATEGORIES ||--o{ MENU_ITEMS : contains
    MENU_ITEMS ||--o{ STORE_AVAILABILITY : has
    ORDERS ||--|{ ORDER_ITEMS : contains
    MENU_ITEMS ||--o{ ORDER_ITEMS : included_in

    STORES {
        int StoreID PK
        string StoreName
        string Location
        boolean IsActive
    }

    MENU_CATEGORIES {
        int CategoryID PK
        string CategoryName
    }

    MENU_ITEMS {
        int MenuItemID PK
        int CategoryID FK
        string ItemName
        string Description
        decimal Price
        string ImageURL
        boolean IsActive
    }

    STORE_AVAILABILITY {
        int AvailabilityID PK
        int StoreID FK
        int MenuItemID FK
        boolean IsAvailable
        datetime UpdatedAt
    }

    ORDERS {
        int OrderID PK
        string OrderNumber UK
        int StoreID FK
        string CustomerName
        string CustomerPhone
        decimal TotalAmount
        string OrderStatus
        datetime CreatedAt
        datetime UpdatedAt
    }

    ORDER_ITEMS {
        int OrderItemID PK
        int OrderID FK
        int MenuItemID FK
        int Quantity
        decimal UnitPrice
        decimal Subtotal
    }
```

## 9.2 Database Table Descriptions

### Stores

Stores information about Umhlanga and Pinetown.

### MenuCategories

Stores the different categories used to organise menu items.

### MenuItems

Stores the shared menu information, descriptions, images, and prices.

### StoreAvailability

Stores the availability of each menu item at each individual store.

A unique constraint will apply to StoreID and MenuItemID to prevent duplicate availability records.

### Orders

Stores the main information associated with each customer order.

Each order belongs to one store and receives a unique customer-facing order number.

### OrderItems

Stores the individual menu items included in each order.

The UnitPrice field preserves the price at the time the order was placed so that future menu price changes do not affect historical orders.

# 10. Business Logic and Validation

The backend will enforce the following business rules.

| Business Rule | Description |
|---|---|
| Order Validation | Validate customer details, selected store, items, and quantities. |
| Price Calculation | Retrieve prices from PostgreSQL and calculate totals on the backend. |
| Availability Validation | Reject orders containing items marked as sold out at the selected store. |
| Duplicate Prevention | Use an idempotency mechanism to prevent repeated submissions creating duplicate orders. |
| Store Separation | Retrieve and update store-specific information using StoreID. |
| Order Status Validation | Ensure order statuses follow the intended preparation workflow. |
| Historical Pricing | Preserve the original item price in OrderItems. |
| Data Integrity | Use database constraints and transactions to maintain consistent records. |

# 11. System Data Flow

The following diagram summarises the movement of information through the application.

```mermaid
flowchart TB
    A[User Interaction] --> B[React Frontend]
    B --> C[REST API Request]
    C --> D[FastAPI Backend]
    D --> E[Request Validation]
    E --> F[Business Logic]
    F --> G[SQLAlchemy ORM]
    G --> H[(PostgreSQL Database)]
    H --> G
    G --> F
    F --> I[API Response]
    I --> J[React Frontend]
    J --> K[Display Updated Information]
```

For example, when a customer submits an order, the backend validates the request, checks availability, calculates the order total, and saves the order in PostgreSQL. The resulting order confirmation is then returned to the frontend.

# 12. Security and Data Integrity

The application will implement basic security and data integrity measures.

These include:

- HTTPS for secure communication.
- Server-side validation of submitted information.
- Database primary and foreign key constraints.
- Unique order numbers.
- Idempotency protection against duplicate orders.
- Store-specific data filtering.
- Verification of customer details when tracking orders.
- Validation of order status changes.
- Database transactions when creating orders.
- Preservation of historical order prices.

**Authentication limitation:** The challenge does not require user accounts or logins. Therefore, the landing page role selector is only for navigating between demonstration interfaces. It does not provide secure role-based access control.

# 13. Testing Strategy

The system will be tested at frontend, backend, database, and integration levels.

## 13.1 Frontend Testing

- Store and role selection.
- Page navigation.
- Menu display.
- Shopping cart functionality.
- Checkout validation.
- Order confirmation.
- Order tracking.
- Kitchen order display.
- Order status updates.
- Manager menu management.
- Item availability management.

## 13.2 Backend Testing

Automated backend tests will use Pytest.

Tests will cover:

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

## 13.3 Integration Testing

Integration testing will verify that the frontend, backend, and database operate correctly together.

A complete order should be submitted through the customer interface, processed by FastAPI, stored in PostgreSQL, displayed on the correct kitchen screen, and made available through the customer tracking interface.

# 14. Deployment Architecture

The application will be deployed online so that customers and store staff can access it through a web browser.

The deployment will consist of three components:

- **Frontend hosting:** Hosts the React application.
- **Backend hosting:** Hosts the Python FastAPI application and REST API.
- **Database hosting:** Hosts the PostgreSQL database.

### Deployment Block Diagram

```mermaid
flowchart TB
    A[Customer / Kitchen Staff / Store Manager]
    B[Web Browser - Mobile or Tablet]
    C[React Frontend Hosting]
    D[FastAPI Backend Hosting]
    E[(Managed PostgreSQL Database)]

    A --> B
    B --> C
    C <-->|HTTPS / REST API| D
    D <-->|SQLAlchemy| E
```

The frontend and backend will communicate over HTTPS. Database credentials and configuration information will be stored securely using environment variables.

# 15. Development Plan

Development will be divided into the following stages.

| Phase | Activities |
|---|---|
| Phase 1: Project Setup | Set up React, FastAPI, PostgreSQL, and database connections. |
| Phase 2: Store and Menu | Implement store selection, shared menu, categories, and availability. |
| Phase 3: Customer Ordering | Implement menu browsing, cart, checkout, order creation, and tracking. |
| Phase 4: Kitchen Interface | Implement active orders and order status management. |
| Phase 5: Manager Interface | Implement menu management, availability, and daily reporting. |
| Phase 6: Testing and Deployment | Test all workflows, deploy the application, and verify online functionality. |

# 16. Project Scope

The application will focus on the core functionality required by the challenge.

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
- Database storage.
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

# 17. Conclusion

The Pedros Order-Ahead System will provide a centralised web-based ordering platform for the Umhlanga and Pinetown stores.

The system will use React.js for the frontend, Python FastAPI for the backend, REST APIs for communication, and PostgreSQL for data storage.

Its architecture will maintain a shared menu and price list while keeping orders, kitchen operations, and item availability separate for each store.

Customers will be able to place orders without registering or installing an application. Kitchen Staff will manage order preparation through a dedicated interface, while Store Managers will manage menu information, store-specific availability, and daily operational summaries.

The proposed architecture provides a structured and maintainable foundation for implementing the challenge requirements while allowing the system to be expanded in the future.
