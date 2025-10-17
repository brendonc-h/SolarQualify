# Helping Hand Systems Solar Calculator

## Overview

A conversion-optimized solar qualification calculator built for Texas homeowners. The application provides a multi-step funnel that allows users to either upload their electricity bill or manually enter information to determine if they qualify for $0 upfront cost solar panel installation. The system evaluates qualification based on credit score (≥650) and monthly electricity bill (≥$150), then captures lead information for qualified prospects.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Styling:**
- React 18 with TypeScript using Vite as the build tool
- Wouter for lightweight client-side routing
- Tailwind CSS for utility-first styling with custom design system
- shadcn/ui component library (New York variant) for pre-built, accessible UI components
- Form handling via React Hook Form with Zod validation

**State Management:**
- TanStack Query (React Query) for server state management and API data fetching
- Local component state for multi-step form flow and UI interactions
- Custom hooks for toast notifications and responsive behavior

**Design System:**
- Custom color palette with HSL-based theming supporting light/dark modes
- Primary brand color: `hsl(202 100% 62%)` (light blue)
- Inter font family from Google Fonts
- Responsive breakpoints with mobile-first approach
- Custom elevation and border styling via CSS variables

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript running on Node.js
- ESM module system throughout the application
- Development mode uses Vite middleware for HMR
- Production builds bundle server code with esbuild

**API Design:**
- RESTful endpoints under `/api` prefix
- File upload handling via Multer middleware (10MB limit, PDF/JPG/PNG only)
- Simulated bill data extraction (placeholder for future OCR/AI integration)
- Qualification calculation based on business rules (credit ≥650, bill ≥$150)

**Key API Endpoints:**
- `POST /api/upload-bill` - Accepts bill file upload, returns simulated data
- `POST /api/calculate-qualification` - Evaluates qualification criteria
- `POST /api/leads` - Captures qualified lead information
- `GET /api/leads` - Admin endpoint to retrieve all leads

### Data Storage

**Current Implementation:**
- In-memory storage using Map data structure (`MemStorage` class)
- Temporary solution suitable for development/testing
- No persistence between server restarts

**Database Schema (Prepared for PostgreSQL):**
- Drizzle ORM configured for PostgreSQL via Neon serverless driver
- Lead table structure defined in `shared/schema.ts`:
  - Personal information: fullName, email, phone, address, city, zipCode
  - Qualification data: monthlyBill, creditScore, qualifies (yes/no)
  - Metadata: billFileName, entryMethod (upload/manual), createdAt timestamp
- Schema validation using Drizzle-Zod integration

**Migration Strategy:**
- Drizzle Kit configured for schema migrations
- Database credentials expected via `DATABASE_URL` environment variable
- `IStorage` interface allows seamless swap from in-memory to database implementation

### External Dependencies

**UI Component Libraries:**
- Radix UI primitives for accessible, unstyled components (dialogs, dropdowns, forms, etc.)
- Lucide React for consistent icon system
- Class Variance Authority (CVA) for component variant management

**Form & Validation:**
- React Hook Form for performant form state management
- Zod for runtime type validation and schema definition
- @hookform/resolvers for integrating Zod with React Hook Form

**File Handling:**
- Multer for multipart/form-data file uploads
- File type validation for PDF, JPEG, PNG formats
- Memory storage strategy (files not persisted to disk)

**Database & ORM (Configured, Not Active):**
- Drizzle ORM for type-safe database queries
- @neondatabase/serverless for PostgreSQL connection
- Prepared for production deployment with persistent storage

**Development Tools:**
- Replit-specific plugins for development experience (error overlay, cartographer, dev banner)
- TypeScript for full type safety across client/server/shared code
- Path aliases configured for clean imports (`@/`, `@shared/`, `@assets/`)

### Multi-Step User Flow

1. **Hero/Landing** - Presents value proposition with two entry options
2. **Bill Upload OR Manual Entry** - User chooses data input method
3. **Qualification Calculation** - Backend evaluates criteria and returns result
4. **Results Display** - Shows qualification status with estimated savings for qualified users
5. **Lead Capture Form** - Collects contact information from interested users
6. **Thank You** - Confirmation page with next steps

### Admin Features

- Dashboard view at `/admin` route
- Lead statistics (total, qualified, not qualified)
- Exportable CSV download of all leads
- Responsive data table with lead details and qualification status