# Pharmacy Admin Portal

A complete standalone pharmacy admin dashboard built with Next.js, React, and TypeScript. This application provides a comprehensive ecommerce solution for managing medications, prescriptions, inventory, suppliers, and customers.

## Features

- **Medications Management**: Create, edit, and manage medication inventory
- **Prescriptions**: Handle prescription orders and tracking
- **Inventory Management**: Track stock levels and manage inventory
- **Suppliers**: Manage supplier relationships
- **Customers**: Customer management and profiles
- **Dashboard**: Real-time statistics and analytics
- **Ecommerce**: Full shopping cart and checkout functionality

## Getting Started

### Prerequisites

- Node.js 18.15.0 or later
- pnpm (recommended) or npm

### Installation

1. Install dependencies:
```bash
pnpm install
# or
npm install
```

2. Create a `.env.local` file in the root directory:
```env
NODE_ENV=development
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-change-in-production
```

### Running the Development Server

```bash
pnpm dev
# or
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### Building for Production

```bash
pnpm build
pnpm start
```

## Project Structure

```
pharmacy-admin-portal/
├── src/
│   ├── app/              # Next.js app directory
│   │   ├── (hydrogen)/   # Main app pages
│   │   │   └── pharmacy/ # Pharmacy-specific pages
│   │   ├── api/          # API routes
│   │   └── shared/       # Shared components
│   ├── config/           # Configuration files
│   ├── data/             # Data files
│   ├── layouts/          # Layout components
│   └── ...
├── lib/                  # Core library components (from isomorphic-core)
├── public/               # Static assets
└── package.json
```

## Routes

- `/pharmacy` - Dashboard
- `/pharmacy/medications` - Medications list
- `/pharmacy/medications/create` - Create medication
- `/pharmacy/prescriptions` - Prescriptions list
- `/pharmacy/prescriptions/create` - Create prescription
- `/pharmacy/categories` - Medication categories
- `/pharmacy/inventory` - Inventory management
- `/pharmacy/suppliers` - Supplier management
- `/pharmacy/customers` - Customer management

## Technologies

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Rizzui** - UI components
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Next Auth** - Authentication

## License

Private - Pharmacy Admin Portal
