# Scalla

### Find a Boarding House That Fits Your Student Life.

Scalla is a student-focused boarding house discovery platform designed to help students find and explore accommodation options near their schools. It provides a centralized browsing experience where students can search listings, compare property information, and discover accommodations based on their preferences.

**Live Website:** [Explore Scalla](https://johancurato1-stack.github.io/Scalla-Website/)

---

## Overview

Finding suitable student accommodation can be challenging, especially when information about boarding houses is scattered across different platforms and sources.

Scalla aims to make this process easier by presenting boarding house information in a structured and accessible interface.

Students can explore available property listings, search by location or school, apply filters, and inspect individual property details to help them evaluate their options.

Scalla is currently a **static front-end academic prototype**. Its property records are fictional demonstration data intended to showcase the platform's interface and functionality.

---

## Features

### Property Discovery

- Browse featured boarding house listings.
- Explore available property information.
- View individual property details.
- Navigate between the homepage, exploration page, and property details.

### Search Functionality

- Search by boarding house name.
- Search by location.
- Search by school or campus.
- Use popular search suggestions from the homepage.

### Property Filtering

Narrow down listings using different preferences:

- **Budget Range** – Filter properties according to their monthly rental price.
- **Gender Preference** – Explore accommodations based on gender restrictions.
- **Amenities** – Filter properties according to available facilities.
- **Availability** – Distinguish available and occupied listings.

### Property Information

Each property listing can display:

- Property name and location.
- Monthly rental price.
- Gender preference.
- Availability status.
- Property description.
- Available amenities.
- Property owner information.
- Total number of rooms.
- Listing statistics.
- Property images.

### Responsive Interface

- Desktop, tablet, and mobile layouts.
- Responsive navigation.
- Adaptable property listings.
- Mobile-friendly search and filtering interface.

### User Interface

- Clean and modern design.
- Google Material Symbols Rounded icons.
- Custom typography and visual assets.
- Page transitions using CSS View Transitions.
- Reduced-motion consideration for supported browsers.

---

## Technology Stack

| Technology                      | Purpose                                      |
| ------------------------------- | -------------------------------------------- |
| HTML5                           | Page structure and semantic markup           |
| CSS3                            | Styling, responsive layouts, and transitions |
| JavaScript (ES Modules)         | Application functionality and interactions   |
| Google Material Symbols Rounded | Interface icons                              |
| Playwright                      | Browser testing and transition diagnostics   |
| Git & GitHub                    | Version control and project hosting          |
| GitHub Pages                    | Static website deployment                    |

Scalla uses vanilla JavaScript without a front-end framework.

---

## Project Structure

```text
Scalla/
│
├── assets/
│   ├── fonts/
│   └── images/
│       ├── home_page/
│       └── mock_pictures/
│
├── css/
│   ├── global.css
│   ├── home.css
│   ├── explore.css
│   └── property-details.css
│
├── js/
│   ├── components/
│   │   ├── navbar-entry.js
│   │   ├── navbar.js
│   │   ├── property-card.js
│   │   └── property-rail.js
│   │
│   ├── data/
│   │   └── properties.js
│   │
│   ├── pages/
│   │   ├── home.js
│   │   ├── explore.js
│   │   └── property-details.js
│   │
│   └── utils/
│       ├── property-filters.js
│       ├── property-search.js
│       └── property-sort.js
│
├── pages/
│   ├── explore.html
│   └── property-details.html
│
├── tests/
│   └── browser/
│       ├── isolated-transitions.spec.js
│       ├── opt-in-investigation.spec.js
│       ├── smoke.spec.js
│       └── transitions.spec.js
│
├── index.html
├── package.json
├── package-lock.json
├── playwright.config.js
├── .gitignore
└── README.md
```

---

## Architecture

Scalla follows a modular front-end structure to keep its code organized and maintainable.

The application separates its responsibilities into the following areas:

| Layer         | Responsibility                                               |
| ------------- | ------------------------------------------------------------ |
| HTML Pages    | Define the structure of each page                            |
| CSS           | Handle presentation, responsive layouts, and visual behavior |
| Components    | Provide reusable interface elements                          |
| Page Modules  | Handle page-specific functionality                           |
| Data          | Centralize demonstration property records                    |
| Utilities     | Handle reusable search, filtering, and sorting logic         |
| Browser Tests | Verify browser behavior and navigation transitions           |

### Centralized Property Data

Property information is maintained in:

`js/data/properties.js`

This makes it easier to update demonstration listings without manually modifying individual property cards or page layouts.

---

## Getting Started

Follow these instructions to run Scalla locally.

### Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/)
- A modern web browser
- Python or Visual Studio Code with the Live Server extension

### 1. Clone the Repository

```bash
git clone https://github.com/johancurato1-stack/Scalla-Website.git
```

### 2. Navigate to the Project

```bash
cd Scalla-Website
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Website

Scalla uses JavaScript ES modules, so serve the project through a local HTTP server.

**Option A: Python**

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/
```

**Option B: Visual Studio Code**

Open the project folder in VS Code, launch the homepage using the Live Server extension, and access the generated local URL.

---

## Browser Testing

Scalla uses [Playwright](https://playwright.dev/) for browser-based testing and diagnostics.

### Install Playwright Browsers

```bash
npx playwright install chromium
```

### Run Browser Tests

```bash
npm run test:browser
```

The Playwright configuration is located in:

`playwright.config.js`

The browser test suite includes checks for:

- Basic website behavior.
- Navigation and page transitions.
- Repeated navigation scenarios.
- Isolated transition behavior.

---

## Current Project Limitations

Scalla is currently an academic front-end prototype, not a production-ready housing marketplace.

- Property information uses fictional demonstration records.
- There is no connected production database or backend.
- User authentication and account management are not implemented.
- Property listings are not connected to real landlord accounts.
- Listing availability is demonstration data and is not updated in real time.
- Property owner contact details are sample information.

These limitations are intentional within the current prototype scope.

---

## Future Improvements

Potential improvements for future development include:

- Backend and database integration.
- Student and landlord authentication.
- Landlord property management.
- Real property submissions and listing verification.
- Real-time listing availability.
- Property inquiries and messaging.
- Saved properties and user preferences.
- Administrative dashboard and moderation tools.

---

## Project Information

**Project Name:** Scalla  
**Project Type:** Academic Web Development Project  
**Course:** Information Technology Elective 10 (ITE 10)  
**Development Approach:** Front-end Web Development  
**Deployment:** GitHub Pages

### Development Team

| Member           | Contribution                                                   |
| ---------------- | -------------------------------------------------------------- |
| Johan Curato     | UI/UX Design, Front-end Development, Testing, and Presentation |
| Jenerie Mariquit | Project Proposal and Documentation                             |
| Chloie Lleno     | Project Proposal and Documentation                             |

---

## License

This project was developed for academic purposes. The source code and demonstration assets are maintained in this repository as part of the Scalla project.

---

<p align="center">
  <strong>Scalla — Making student housing discovery simpler.</strong>
  <br>
  <a href="https://johancurato1-stack.github.io/Scalla-Website/">Visit the Live Website</a>
</p>
