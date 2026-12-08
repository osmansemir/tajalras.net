# Taj Alras Catalogue

A modern wholesale B2B product catalogue for **Taj Alras**, built to help customers discover products and brands and contact the company quickly.

**Live website:** [tajalras.net](https://tajalras.net)

## Features

- Responsive product catalogue
- Product detail pages with dynamic routes
- Brand listings and brand-specific pages
- Company, about, and contact pages
- Supabase-backed product data and migrations
- Dynamic sitemap and robots configuration
- Loading and error states
- Accessible UI components built with Radix UI
- Dark/light theme support

## Tech Stack

- [Next.js 16](https://nextjs.org/) with the App Router
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Supabase](https://supabase.com/)
- [Radix UI](https://www.radix-ui.com/)
- [Motion](https://motion.dev/) and [Lucide React](https://lucide.dev/)

## Getting Started

### Prerequisites

- Node.js 20 or later
- pnpm
- A Supabase project

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/osmansemir/tajalras.net.git
   cd tajalras.net
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Create a `.env.local` file in the project root and add your Supabase credentials:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```

   Add any additional environment variables required by your deployment configuration.

4. Start the development server:

   ```bash
   pnpm dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |

## Project Structure

```text
app/                    Next.js App Router pages and layouts
components/             Reusable UI and application components
data/                   Application data utilities
hooks/                  Custom React hooks
lib/                    Shared libraries and Supabase utilities
public/                 Static assets
supabase/
  migrations/           Database migrations
  config.toml           Supabase local configuration
types/                  Shared TypeScript types
```

## Database

The repository includes a Supabase configuration and migration history. To work with the database locally, install and use the Supabase CLI:

```bash
supabase start
```

Apply migrations to a local or remote Supabase project using the appropriate Supabase CLI commands and credentials.

## Deployment

The project can be deployed to any platform that supports Next.js. For Vercel:

1. Import the GitHub repository.
2. Add the required environment variables.
3. Configure the build command as `pnpm build`.
4. Deploy the project.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature
   ```

3. Commit your changes and open a pull request.

## License

License information has not been added yet.
