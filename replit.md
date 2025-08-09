# FloorPro CRM

## Overview

FloorPro CRM is a customer relationship management system designed specifically for flooring professionals. The application helps manage clients, projects, communications, and business metrics through a comprehensive dashboard interface. It supports different client categories (general contractors, property managers, end users) and tracks project lifecycles from leads to completion.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**Role-Based Permissions and Audit Logging Implementation (August 2025)**
- Built comprehensive role-based access control system differentiating Sales Representatives, Managers, and Administrators
- Sales reps can create, read, and update records but cannot delete or export data
- Managers have full access including deletions, exports, and audit log viewing capabilities  
- Administrators possess complete system access including user management functions
- Implemented audit logging system tracking all user actions (create, update, delete, export, login) with detailed metadata
- Created AuditLogViewer component with filtering, searching, and export capabilities for accountability tracking
- Added RoleSwitcher component for demo purposes allowing role testing between different permission levels
- Integrated permission controls throughout the application: delete buttons, export functions, navigation menu items
- Permission checks implemented before all sensitive operations with user-friendly denial messages
- Audit logs stored locally with comprehensive details including timestamps, user info, entity data, and action context
- Enhanced security with proper access controls preventing unauthorized operations across all CRM functions

**Error Handling and Form Validation Implementation (August 2025)**
- Implemented comprehensive form validation with inline feedback for required fields and invalid inputs
- Added input validation: costs must be ≥0, dates cannot be in future, email/phone format validation
- Enhanced forms with visual error indicators (red borders) and real-time validation feedback
- Created undo functionality for deletions with toast notifications and 10-second recovery window
- Built UndoManager system for handling deletion recovery across clients, documents, and communications
- Integrated cross-form validation (e.g., end date must be after start date) with contextual error messages

**Document Preview and Versioning Implementation (August 2025)**
- Created comprehensive DocumentPreview component with tabbed interface for preview, details, and version history
- Implemented image and PDF preview capabilities with zoom, rotation, and iframe viewing functionality
- Added project and client traceability links within document preview modal for enhanced workflow navigation
- Built document versioning system with version history tracking and change documentation
- Enhanced Documents page with Eye button preview functionality to eliminate need for downloads
- Integrated real-time document metadata display including file size, type, upload details, and related information

**Global Search and Keyboard Shortcuts Implementation (August 2025)**
- Implemented comprehensive command palette (Ctrl+K) for instant global search across clients, projects, communications, and documents
- Added power user keyboard shortcuts: N (new client), P (new project), C (communication), T (phone call), D (dashboard), L (clients), R (projects), M (communications), F (documents)
- Created intelligent search with relevance sorting, exact matches prioritized, and integrated quick actions
- Added visual search interface with type-specific icons, badges, and metadata for enhanced navigation
- Integrated sidebar keyboard shortcut reference for easy discovery of power user features
- Enabled seamless navigation and record creation without mouse interaction for maximum productivity

**Enhanced Dashboard with ROI Analytics (August 2025)**
- Implemented comprehensive ROI-focused metrics dashboard including gross margin calculations (15% industry standard)
- Added commission tracking with 3% industry standard rate and total commissions earned display
- Created Gift Interaction ROI percentage calculations showing return on relationship investments
- Implemented average payback period analysis tracking months from investment to deal closure
- Added cumulative spend vs revenue chart with line visualization showing investment returns over 12 months
- Integrated upcoming deadlines tracking for projects and reminders with priority-based color coding
- Implemented aging communications KPIs with urgency levels (critical/high/medium/low) for follow-up management
- Enhanced financial visibility for sales executives with data-driven relationship investment insights

**Advanced Filtering and Sorting Implementation (August 2025)**
- Added comprehensive filtering system for Communications with date range, type, and client filters
- Implemented sortable column headers for Communications (date, type, subject, client)
- Enhanced Projects page with advanced filters for status, client/company search, and value range
- Added sortable columns for Projects (name, client, status, value, start date)
- Integrated filter result counts and "Clear All Filters" functionality
- Improved data navigation and usability across all list views

**Expandable Content Implementation (August 2025)**
- Implemented expandable rows for Communications list to eliminate horizontal scrolling
- Added detail views that show full content, ROI tracking data, and gift interaction details
- Transformed Documents from grid cards to expandable list items with comprehensive detail views
- Users can now read full content without truncation by clicking to expand rows/cards
- Improved mobile and desktop readability with organized, structured information display

**Dashboard Quick Actions Modal Implementation (August 2025)**
- Converted dashboard quick action buttons from page redirects to popup modal forms
- Root path "/" now displays Dashboard with modal functionality as the homepage
- Modal forms for Add Client, Create Project, and Log Communication with full validation
- Improved user workflow - no page navigation required for common tasks
- All forms submit via API with automatic cache refresh on successful completion

**Status Display Consistency Fix (August 2025)**
- Created centralized status utilities in `/client/src/lib/statusUtils.ts` for consistent UI
- Fixed project status badge display inconsistency across Dashboard and Projects pages
- All status values now display as properly colored badges instead of plain text
- Eliminated duplicate status functions that caused UI inconsistencies

## System Architecture

### Frontend Architecture
The frontend is built with React using TypeScript and implements a single-page application (SPA) architecture. The UI is constructed with shadcn/ui components built on Radix UI primitives, providing a consistent and accessible design system. TailwindCSS handles styling with a custom design token system for theming.

**Key Patterns:**
- React Hook Form with Zod validation for form management
- TanStack Query for server state management and caching
- Wouter for lightweight client-side routing
- Component composition pattern using shadcn/ui components

### Backend Architecture
The backend follows a RESTful API design using Express.js with TypeScript. The server implements a layered architecture separating routing, storage abstraction, and business logic.

**Current Implementation:**
- PostgreSQL database with Drizzle ORM and schema migrations
- Centralized error handling middleware
- Request/response logging middleware
- CRUD operations for clients, projects, communications, and gift interactions
- Comprehensive ROI tracking and analytics for client relationship investments

**Database Schema Design:**
- **Clients**: Core entity with categories (general_contractor, property_manager, end_user)
- **Projects**: Linked to clients with status tracking (lead, proposal, awarded, complete)
- **Communications**: Activity tracking linked to clients and optionally projects
- **Gift Interactions**: Specialized communication type with expense tracking, gift categorization, expected/actual outcomes, and ROI analysis fields

### Data Management
The application uses Drizzle ORM configured for PostgreSQL with schema definitions in TypeScript. The database storage implementation provides persistent data storage with comprehensive relationship tracking, including specialized gift interaction analytics for ROI analysis of client relationship investments.

**Schema Validation:**
- Zod schemas derived from Drizzle table definitions
- Runtime validation for API requests
- Type-safe data handling throughout the application

### State Management
Client-side state is managed through TanStack Query for server state and React's built-in state management for UI state. The query client is configured with specific caching strategies and error handling patterns.

### Development Environment
The project uses Vite for development and build tooling with hot module replacement. The build process compiles both frontend and backend code, with the frontend building to static assets and the backend bundling with esbuild.

## External Dependencies

### UI Framework
- **Radix UI**: Provides accessible, unstyled UI primitives
- **shadcn/ui**: Pre-built component library built on Radix UI
- **TailwindCSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography

### Data Management
- **Drizzle ORM**: Type-safe database toolkit configured for PostgreSQL
- **Drizzle Kit**: Database migration and schema management tools
- **@neondatabase/serverless**: PostgreSQL database driver for serverless environments

### Form Handling
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: Schema validation library for runtime type checking
- **@hookform/resolvers**: Integration between React Hook Form and Zod

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Static type checking and enhanced developer experience
- **esbuild**: Fast JavaScript bundler for production builds

### Query Management
- **TanStack Query**: Server state management with caching, synchronization, and background updates

### Routing
- **Wouter**: Lightweight client-side routing library

### Date Handling
- **date-fns**: Modern JavaScript date utility library

## Key Features

### Gift Interaction ROI Tracking
The system includes comprehensive tracking of client relationship investments through gift interactions:

**Gift Types Supported:**
- Lunch meetings and dinners
- Golf outings and recreational activities
- Office drop-offs (donuts, coffee, promotional items)
- Events and entertainment
- Custom gift categories

**ROI Analysis Features:**
- Expense tracking with precise cost recording
- Expected outcome documentation before interactions
- Actual outcome recording for follow-up analysis
- ROI notes for qualitative assessment of investment effectiveness
- Analytics dashboard showing investment patterns by client and gift type
- Total investment tracking and average cost per interaction metrics

**Business Intelligence:**
- Client-specific investment analysis
- Gift type effectiveness comparison
- Timeline analysis of relationship investment patterns
- Integration with overall sales pipeline metrics for comprehensive ROI evaluation

This feature enables sales executives to make data-driven decisions about relationship building investments and track the effectiveness of different client engagement strategies.