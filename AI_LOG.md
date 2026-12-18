# AI Log

Your own short account of how you worked with AI. Your saved chats in `https://chatgpt.com/share/6b253e27-519c-83e9-8361-fd073c599dcd` are the evidence; this is where you show your judgement. Honest beats polished.

# AI Usage and Development Reflection

This section documents how AI was used during the development of the Pedros Order-Ahead application, including the assistance received, decisions made during development, corrections and lessons learned.

**Name:** Maimuna Wilson

## 1. AI Tools Used

- **ChatGPT (OpenAI):** Used to assist with application planning, backend and frontend development, debugging, CSS styling, automated testing, database configuration, deployment and documentation.

Visual Studio Code, Git, GitHub, Render and Neon were also used during development. These are development tools and hosting services, not additional AI tools.

## 2. Development Sessions

### Session 1: Application Planning and Architecture

- **Asked for:** Assistance understanding the assessment requirements and planning the application structure.
- **AI assistance:** Suggested a React frontend, Python FastAPI backend and PostgreSQL database.
- **My decisions:** I decided to support two stores, Umhlanga and Pinetown, and allow users to select their preferred store and role from the landing page. I also decided to provide separate interfaces for Customers, Kitchen Staff and Store Managers.
- **Kept:** The three-tier architecture and separation of frontend, backend and database responsibilities.
- **Checked by:** Comparing the proposed architecture with the assessment requirements.

### Session 2: Backend and Database Development

- **Asked for:** Assistance implementing database models, API routes, schemas and backend functionality.
- **AI assistance:** Helped develop store, menu, availability and order functionality.
- **My decisions:** I decided that both stores should share the same menu and prices but maintain independent orders, kitchen operations and item availability. I also wanted order totals to be calculated on the server.
- **Kept:** The modular FastAPI structure using models, routers and schemas.
- **Checked by:** Running the backend locally and testing the API functionality.

### Session 3: Frontend Development

- **Asked for:** Assistance implementing the React pages and connecting them to the backend.
- **AI assistance:** Helped with React components, routing and API service functions.
- **My decisions:** I chose a landing page with store and role selection, dedicated interfaces for each role and straightforward navigation. I also chose not to include food images or unnecessary visual elements.
- **Changed:** I reviewed the suggested implementations and requested adjustments where the functionality or layout did not match my intended design.
- **Checked by:** Running the application locally and testing the different pages.

### Session 4: Frontend Styling

- **Asked for:** Assistance improving the appearance and responsiveness of the application.
- **AI assistance:** Suggested CSS for the customer, kitchen, tracking and manager pages.
- **My decisions:** I preferred a simple design using red, white and grey, with clear navigation and responsive layouts.
- **Changed:** I requested corrections to spacing, alignment, heading positioning and overlapping elements after reviewing the rendered pages.
- **Checked by:** Viewing the pages in the browser and confirming that the layouts displayed as intended.

### Session 5: Manager Functionality and Testing

- **Asked for:** Assistance implementing and testing menu management functionality.
- **AI assistance:** Helped with menu categories, menu item creation and editing, price updates, item deactivation and store-specific availability.
- **My decisions:** I wanted menu information and prices to remain shared while each store independently controlled item availability.
- **Checked by:** Running the backend Pytest suite, which reported 26 passing tests.

### Session 6: Database and Deployment

- **Asked for:** Assistance deploying the application using free hosting services and a real PostgreSQL database.
- **AI assistance:** Guided me through configuring Neon PostgreSQL and deploying the frontend and backend using Render.
- **My decisions:** I chose Neon for database hosting and Render for frontend and backend hosting.
- **Checked by:** Successfully connecting the local backend to Neon and confirming that both Render services deployed successfully.

### Session 7: Production Debugging

- **Asked for:** Assistance investigating why the deployed application was not retrieving data.
- **AI assistance:** Initially focused on CORS configuration. Further investigation identified that the frontend service files also contained a localhost API address.
- **Changed:** I configured the frontend to use `VITE_API_BASE_URL` with the deployed backend address and updated the backend CORS configuration to allow the deployed frontend.
- **Checked by:** Redeploying the services and confirming that the application could retrieve information from the backend.

### Session 8: Mobile Testing and Documentation

- **Asked for:** Assistance preparing the README and documenting the development process.
- **AI assistance:** Helped organise the documentation and distinguish my own design decisions from AI-assisted implementation suggestions.
- **My decisions:** I wanted the documentation to accurately describe the implemented application and the decisions I made rather than presenting AI suggestions as my own.
- **Checked by:** Opening the deployed application on a mobile phone and reviewing the implemented functionality.

## 3. Three Times AI Was Wrong

### 1. Incorrect Production API Configuration Diagnosis

When the deployed application initially failed to retrieve data, AI first focused on CORS as the cause. Although CORS needed updating, the frontend service files also contained `http://127.0.0.1:8000` as their fallback API address.

On a mobile phone or another device, this address refers to that device itself rather than the deployed backend.

**Correction:** I configured the frontend to use `VITE_API_BASE_URL` with the deployed Render backend address and updated CORS.

**Lesson:** I learned to investigate the complete frontend-to-backend communication path instead of assuming that the first identified issue is the only problem.

### 2. Incomplete CORS Configuration

The initial CORS configuration allowed local development addresses:

- `http://localhost:5173`
- `http://127.0.0.1:5173`

This worked locally but did not automatically allow requests from the deployed Render frontend.

**Correction:** I updated the backend CORS configuration to include the deployed frontend origin.

**Lesson:** Production and local development have different origins, and both must be considered when configuring cross-origin requests.

### 3. Inaccurate or Incomplete Documentation

When AI helped prepare the README, some suggested API endpoint descriptions did not accurately reflect the actual backend routes. Some proposed functionality was also described as though it had already been implemented.

**Correction:** I compared the documentation with the actual source code, checked the implemented endpoints and adjusted the descriptions.

**Lesson:** AI-generated documentation must be checked against the actual implementation. A proposed design is not necessarily the same as a completed feature.

## 4. Reflection

AI helped me most with breaking a large development task into smaller parts, understanding how the React frontend, FastAPI backend and PostgreSQL database work together, and troubleshooting implementation and deployment issues.

However, I learned that AI suggestions are not always correct or complete. Some solutions worked locally but were unsuitable for production, and some generated documentation did not accurately reflect the implemented application. I therefore had to review the code, compare suggestions with the requirements and test the application rather than relying entirely on AI explanations.

If I were to approach this project again, I would define the API contracts and deployment configuration earlier, maintain a clearer record of changes and test complete workflows more frequently. Most importantly, I would continue treating AI as a development assistant rather than assuming its output is correct.

## 5. Supporting AI Conversations

The development conversations documenting the use of AI are available here:

[Saved ChatGPT Conversations](https://chatgpt.com/share/6b253e27-519c-83e9-8361-fd073c599d