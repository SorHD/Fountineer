# FountainFinder

## Overview

FountainFinder is a community-driven web application for discovering, rating, and sharing public water fountains. Users can find nearby fountains, read and write reviews, add new fountain locations, and contribute to a comprehensive database of public water sources. The application features an intuitive mobile-first design with location-based services and social features for building a community around accessible public water.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built with React and TypeScript using a modern component-based architecture:

- **Framework**: React with TypeScript for type safety and developer experience
- **Routing**: Wouter for lightweight client-side routing with authentication-aware route protection
- **State Management**: TanStack Query (React Query) for server state management and caching, with local component state for UI interactions
- **Styling**: Tailwind CSS with a custom design system using CSS variables for theming
- **Component Library**: Radix UI primitives with custom components using shadcn/ui patterns
- **Form Handling**: React Hook Form with Zod schema validation for type-safe form management
- **Build System**: Vite for fast development and optimized production builds

The application uses a mobile-first responsive design with a bottom navigation pattern optimized for mobile usage. Authentication state is managed globally with automatic redirects for protected routes.

### Backend Architecture

The backend follows a RESTful API design with Express.js:

- **Framework**: Express.js with TypeScript for the web server
- **Authentication**: Replit Auth (OpenID Connect) with session-based authentication using Passport.js
- **Session Storage**: PostgreSQL-backed session store using connect-pg-simple
- **API Design**: RESTful endpoints with consistent error handling and response formatting
- **Request Logging**: Comprehensive request/response logging with timing information
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes

The server architecture separates concerns with dedicated modules for authentication, database operations, and route handling.

### Data Storage

The application uses PostgreSQL with Drizzle ORM for type-safe database operations:

- **Database**: PostgreSQL (compatible with Neon serverless)
- **ORM**: Drizzle ORM with schema-first approach providing full TypeScript integration
- **Schema Design**: Relational data model with users, fountains, reviews, and sessions tables
- **Query Builder**: Type-safe queries with automatic TypeScript inference
- **Migrations**: Schema versioning through Drizzle migrations system
- **Connection Management**: Connection pooling with Neon serverless driver

The database schema supports user authentication, fountain management with geolocation data, and a review system with ratings and detailed feedback.

### Authentication System

Authentication is handled through Replit's OAuth integration:

- **Provider**: Replit OpenID Connect for secure authentication
- **Session Management**: Server-side sessions stored in PostgreSQL with configurable TTL
- **Security**: HTTP-only cookies with secure flags, CSRF protection through session validation
- **User Management**: Automatic user creation and profile updates on authentication
- **Route Protection**: Middleware-based route protection with automatic redirects

The authentication system integrates seamlessly with the frontend routing to provide protected areas and user-specific features.

## External Dependencies

### Third-Party Services

- **Neon Database**: Serverless PostgreSQL hosting with connection pooling and automatic scaling
- **Replit Auth**: OAuth authentication service providing secure user authentication and profile management
- **Google Fonts**: Web font delivery for Inter typography used throughout the application

### Key Libraries and Frameworks

- **Frontend**: React, TypeScript, Wouter, TanStack Query, React Hook Form, Tailwind CSS, Radix UI
- **Backend**: Express.js, Passport.js, TypeScript, Drizzle ORM
- **Database**: PostgreSQL with Neon serverless driver
- **Validation**: Zod for schema validation across frontend and backend
- **Development**: Vite, ESBuild, PostCSS, Autoprefixer
- **Session Management**: connect-pg-simple for PostgreSQL session storage
- **Utilities**: date-fns for date formatting, clsx and tailwind-merge for conditional styling

The application is designed to be deployed on Replit with automatic environment configuration and integrated authentication services.