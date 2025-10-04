# Overview

FoodForward is a community food-sharing platform designed to connect donors (restaurants, grocery stores, farmers, and individuals) with recipients (households, NGOs, shelters, etc.) to minimize food waste. The application provides a modern web interface for managing food listings, claims, and messaging between users in the community.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built using **React with TypeScript** and follows a component-based architecture:

- **Routing**: Uses Wouter for client-side routing with conditional rendering based on authentication state
- **State Management**: React Query (@tanstack/react-query) handles server state management and caching
- **UI Framework**: Radix UI components with shadcn/ui design system for consistent, accessible interfaces
- **Styling**: Tailwind CSS with CSS custom properties for theming and responsive design
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

The application implements role-based navigation where donors and recipients see different dashboard interfaces and available actions.

## Backend Architecture

The backend follows a **REST API architecture** built on Node.js:

- **Framework**: Express.js with TypeScript for the web server
- **Database ORM**: Drizzle ORM for type-safe database operations and schema management
- **Authentication**: Replit Auth integration with OpenID Connect for secure user authentication
- **Session Management**: Express sessions with PostgreSQL storage for persistent login state
- **API Structure**: RESTful endpoints organized by resource (users, food-listings, food-claims, messages)

The server implements middleware for authentication, request logging, and error handling with proper HTTP status codes.

## Database Design

Uses **PostgreSQL** as the primary database with the following key entities:

- **Users**: Stores user profiles with role-based types (donor/recipient)
- **Food Listings**: Manages available food items with status tracking (available/claimed/completed/expired)
- **Food Claims**: Handles recipient claims on food listings
- **Messages**: Enables communication between donors and recipients
- **Sessions**: Stores authentication session data

The schema uses PostgreSQL enums for type safety and includes proper indexing for performance.

## Authentication & Authorization

Implements **Replit Auth** as the primary authentication mechanism:

- OpenID Connect integration for secure login flows
- Session-based authentication with PostgreSQL session storage
- Role-based access control (donor vs recipient permissions)
- Automatic user profile creation and management
- Secure cookie handling with HttpOnly flags

## Development Architecture

The project uses a **monorepo structure** with shared type definitions:

- **Client**: React frontend with Vite for development and building
- **Server**: Express backend with TypeScript compilation
- **Shared**: Common schemas and type definitions using Drizzle-Zod integration
- **Build Process**: ESBuild for production server bundling, Vite for client assets

The development setup includes hot module replacement, error overlays, and TypeScript checking across all packages.

# External Dependencies

## Database Services
- **Neon Database**: PostgreSQL hosting service via @neondatabase/serverless
- **Connection Pooling**: Built-in connection pooling for database performance

## UI Component Libraries
- **Radix UI**: Comprehensive set of accessible React components (@radix-ui/*)
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Utility for managing component variants

## Development Tools
- **Replit Integration**: Development environment plugins for cartographer and dev banner
- **Vite**: Build tool with React plugin and runtime error modal
- **Drizzle Kit**: Database schema management and migrations

## Styling & Design
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **PostCSS**: CSS processing with Autoprefixer
- **Custom Fonts**: Google Fonts integration (Inter, DM Sans, Architects Daughter, Fira Code, Geist Mono)

## Authentication Services
- **Replit Auth**: Primary authentication provider using OpenID Connect
- **Passport.js**: Authentication middleware for Express

## Utility Libraries
- **React Hook Form**: Form state management with Zod resolvers
- **Date-fns**: Date manipulation and formatting
- **Memoizee**: Function memoization for performance optimization
- **nanoid**: Unique ID generation for various entities