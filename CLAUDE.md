# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the **IronLogic Client Application** - a multi-tenant gym management frontend that integrates with the IronLogic API. The repository currently contains planning documents and API integration specifications for building a modern web application for gym owners, trainers, and clients.

## Architecture & Tech Stack

### Recommended Technology Stack
- **Framework**: Next.js 14 with App Router
- **UI Library**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand (global state) + TanStack Query (server state)
- **Authentication**: NextAuth.js v5 with custom IronLogic provider
- **Mobile Strategy**: Progressive Web App (PWA)
- **TypeScript**: Full TypeScript implementation

### Planned Project Structure
```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── gym-selection/
│   ├── dashboard/
│   ├── gyms/
│   │   └── [gymId]/
│   │       ├── clients/
│   │       ├── programs/
│   │       ├── locations/
│   │       │   └── [locationId]/
│   │       │       └── schedules/
│   │       ├── members/
│   │       └── settings/
│   ├── admin/
│   └── layout.tsx
├── components/
│   ├── ui/ (shadcn/ui components)
│   ├── auth/
│   ├── gym/
│   ├── client/
│   ├── schedule/
│   └── shared/
├── lib/
│   ├── api.ts
│   ├── auth.ts
│   ├── store/
│   └── utils.ts
└── types/
    └── api.ts
```

## API Integration

### Authentication Flow
The application uses session-based authentication with cookies. All API requests must include `credentials: 'include'`.

1. **User Login**: `POST /api/auth/login`
2. **Gym Selection**: `POST /api/auth/select-gym/:gymId` (for multi-gym users)
3. **Current User**: `GET /api/auth/me`

### Multi-Tenant Architecture
- Users can belong to multiple gyms with different roles (owner/trainer/client)
- All gym-scoped API endpoints follow pattern: `/api/gyms/{gymId}/...`
- Location-scoped endpoints: `/api/gyms/{gymId}/locations/{locationId}/...`

### API Response Format
All responses follow consistent structure:
```typescript
interface SuccessResponse<T> {
  success: true;
  data: T;
  count?: number;
  message?: string;
  meta?: {
    userRole: 'owner' | 'trainer' | 'client';
    gymId: string;
    locationId?: string;
  };
}
```

## Development Guidelines

### State Management Strategy
- **Global State (Zustand)**: Authentication, gym context, UI state
- **Server State (TanStack Query)**: API data with caching and synchronization
- **Role-based UI**: Use `meta.userRole` from API responses to show/hide features

### Key Implementation Patterns
1. **Always include credentials** in fetch requests
2. **Validate gym context** before making gym-scoped API calls
3. **Handle multi-gym users** with proper gym selection flow
4. **Leverage role metadata** for dynamic UI rendering
5. **Cache gym data** to optimize performance

### Error Handling
- Handle authentication errors with redirect to login
- Show appropriate messages for access denied scenarios
- Handle capacity limits for class enrollment
- Validate gym membership before operations

### Security Best Practices
- Never log or expose API keys or sensitive data
- Use role-based access controls throughout UI
- Validate user permissions before API calls
- Implement proper session management

## Development Commands

*Note: This repository is in planning phase. No package.json or build scripts exist yet. When implementation begins, typical Next.js commands will be:*

```bash
# Development
npm run dev

# Build
npm run build

# Type checking
npm run type-check

# Linting
npm run lint

# Testing
npm run test
```

## Key Features to Implement

### Core Features
- Multi-tenant authentication with gym switching
- Role-based UI (owner/trainer/client views)
- Gym management (locations, members, settings)
- Client management (profiles, programs, progress)
- Scheduling system (classes, enrollment, capacity)
- Program management (templates, assignments)

### Advanced Features
- Real-time updates for schedules
- Offline functionality (PWA)
- Push notifications for class reminders
- Dashboard analytics
- Mobile-optimized responsive design

## Important Notes

- This is a **client-only application** - no backend code should be implemented here
- All business logic resides in the IronLogic API server
- Focus on user experience and responsive design
- Prioritize desktop experience while ensuring mobile compatibility
- Implement proper TypeScript types based on API response schemas