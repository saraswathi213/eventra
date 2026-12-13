Eventra – Event Ticket Booking System

Eventra is a full-stack web application developed to simplify event management and ticket booking. It allows users to discover upcoming events, book tickets, manage their bookings, and cancel reservations. Administrators can create and manage events and control seat availability.

Technologies Used

Backend

Java 17

Spring Boot

Spring Security

Spring Data JPA

Hibernate

PostgreSQL

Maven

Frontend

React.js

Vite

JavaScript

HTML5

CSS3

Tools

Eclipse IDE

Visual Studio Code

PostgreSQL and pgAdmin

Postman

Git and GitHub

Features

User Module

User registration and login.

Browse upcoming events.

Search events by name.

View event details, location, date, ticket price, and available seats.

Book one or more tickets.

View personal booking history.

Cancel confirmed bookings before the event starts.

Admin Module

Create new events.

Update existing event details.

Delete events.

Manage total seat capacity.

Maintain event information.

Booking Management

Validate ticket quantity.

Check seat availability before booking.

Prevent booking for past events.

Calculate total booking price.

Store the ticket price at the time of booking.

Maintain booking status (CONFIRMED or CANCELLED).

Restore available seats after successful cancellation.

Prevent repeated cancellation and unauthorized cancellation of another user's booking.

Project Structure

Eventra/
│
├── backend/
│   └── backend/
│       ├── src/
│       │   ├── main/
│       │   │   ├── java/com/eventra/backend/
│       │   │   │   ├── config/
│       │   │   │   ├── controller/
│       │   │   │   ├── dto/
│       │   │   │   ├── entity/
│       │   │   │   ├── repository/
│       │   │   │   └── service/
│       │   │   └── resources/
│       │   └── test/
│       └── pom.xml
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── screenshots/
├── prompts/
├── .gitignore
└── README.md

Prerequisites

Make sure the following are installed:

Java JDK 17

PostgreSQL

Node.js and npm

Git

Installation and Setup

1. Clone the Repository

git clone https://github.com/saraswathi213/eventra.git
cd eventra

2. Database Configuration

Open PostgreSQL using pgAdmin.

Create a database named eventra_db.

Open the backend configuration file:

backend/backend/src/main/resources/application.properties

Configure your local database credentials:

spring.application.name=backend

spring.datasource.url=jdbc:postgresql://localhost:5432/eventra_db
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

Replace the username and password placeholders with your PostgreSQL credentials.

Note: Never commit your actual database password or other secrets to GitHub.

3. Run the Backend

Open a terminal in the backend/backend directory.

Run:

mvnw.cmd spring-boot:run

The Spring Boot application starts at:

http://localhost:8080

4. Run the Frontend

Open a separate terminal in the frontend directory.

Install the dependencies:

npm install

Start the development server:

npm run dev

Open the application in your browser:

http://localhost:5173

Admin Account Configuration

Newly registered users receive the default USER role.

To grant administrator access to an account, execute the following SQL query in the eventra_db database:

UPDATE users
SET role = 'ADMIN'
WHERE email = 'admin@example.com';

Log in using the administrator account to access the Admin Dashboard.

API Endpoints

Authentication

HTTP Method

Endpoint

Description

POST

/api/auth/register

Register a new user

POST

/api/auth/login

Authenticate a user

Events

HTTP Method

Endpoint

Description

GET

/api/events

Retrieve upcoming events

GET

/api/events/search?name=

Search events by name

POST

/api/events

Create an event

PUT

/api/events/{id}

Update an event

DELETE

/api/events/{id}

Delete an event

PUT

/api/events/{id}/seats?totalSeats=

Update event seat capacity

Event creation, updating, deletion, and seat management require administrator access.

Bookings

HTTP Method

Endpoint

Description

POST

/api/bookings?eventId={id}&ticketCount={count}

Book tickets

GET

/api/bookings/my

Retrieve the logged-in user's bookings

DELETE

/api/bookings/{bookingId}

Cancel a booking

Booking endpoints require authentication.

Security

Passwords are stored using BCrypt hashing.

Spring Security handles authentication and authorization.

Administrator-only operations are protected using role-based access.

Users can access and cancel only their own bookings.

Password hashes are excluded from serialized user responses.

Testing

Backend tests are located in:

backend/backend/src/test

The backend test suite includes user registration and authentication-related tests.

The application has also been manually tested for:

User registration and login.

Administrator login.

Event creation and editing.

Ticket booking.

Booking history.

Booking cancellation.

Restoration of available seats after cancellation.

Role-based access restrictions for event management.

My AI Usage

ChatGPT was used as an AI assistance tool during development.

AI assistance was used for:

Understanding and breaking down project requirements.

Planning the application structure.

Learning and implementing backend and frontend functionality.

Debugging errors and resolving implementation issues.

Understanding test cases and validation.

Improving documentation and README preparation.

All suggested code and solutions were reviewed, adapted, and tested during development.

AI Tool Used: ChatGPT

The prompts/ directory is intended to contain the AI conversation history associated with the development sessions, as required by the assessment.

Repository

GitHub: https://github.com/saraswathi213/eventra

