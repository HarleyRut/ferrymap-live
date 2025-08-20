# Brisbane CityCat Live Tracker

A real-time web application that tracks the live locations of Brisbane's CityCat ferries using TransLink's open data APIs.

## Features

- **Real-time Ferry Tracking**: Live positions of CityCat ferries updated every 30 seconds
- **Interactive Map**: Brisbane-centered map showing ferry positions and terminals
- **Ferry Information**: Detailed information for each ferry including speed, heading, and status
- **Terminal Details**: All ferry terminal locations with accessibility and parking information
- **Service Alerts**: Real-time service disruptions and announcements
- **Mobile Responsive**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Frontend**: Next.js 15 with TypeScript and Tailwind CSS
- **Mapping**: Leaflet with React-Leaflet
- **APIs**: TransLink GTFS-RT + Brisbane City Council Open Data
- **Caching**: Redis (Upstash) with memory fallback
- **Deployment**: Vercel with Edge Functions

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ferrymap-live
```

2. Install dependencies:
```bash
pnpm install
```

3. Copy environment variables:
```bash
cp .env.example .env.local
```

4. Start the development server:
```bash
pnpm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

```bash
# Development
pnpm run dev          # Start development server with Turbopack
pnpm run build        # Build for production
pnpm run start        # Start production server

# Quality & Testing
pnpm run lint         # Run ESLint
pnpm run type-check   # Run TypeScript compiler
pnpm run test         # Run unit tests
pnpm run test:e2e     # Run end-to-end tests

# Analysis
pnpm run analyze      # Analyze bundle size
```

## API Endpoints

The application provides several API endpoints:

- `GET /api/ferry/positions` - Real-time ferry positions (GTFS-RT)
- `GET /api/terminals` - Ferry terminal locations and information
- `GET /api/ferry/alerts` - Service alerts and disruptions
- `GET /api/health` - Application health check

## Environment Variables

Required environment variables for production:

```bash
# APIs
TRANSLINK_API_URL=https://gtfsrt.api.translink.com.au
BRISBANE_OPENDATA_API_URL=https://prod-brisbane-queensland.opendatasoft.com

# Caching (Optional - falls back to memory cache)
REDIS_URL=your_redis_url
REDIS_TOKEN=your_redis_token

# Monitoring (Optional)
SENTRY_DSN=your_sentry_dsn

# App Configuration
NEXT_PUBLIC_APP_VERSION=1.0.0
```

## Deployment on Vercel

1. Fork this repository
2. Connect your repository to Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy!

The application uses Vercel Edge Functions for optimal performance and global distribution.

## Data Sources

- **Real-time Ferry Data**: [TransLink GTFS-RT API](https://translink.com.au/about-translink/open-data)
- **Terminal Information**: [Brisbane City Council Open Data](https://www.data.brisbane.qld.gov.au/)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `pnpm run test && pnpm run type-check`
5. Submit a pull request

## Performance

- ✅ Page load time: <2 seconds
- ✅ Real-time updates: Every 30 seconds
- ✅ Core Web Vitals optimized
- ✅ Mobile responsive design
- ✅ Offline terminal data

## Browser Support

- Chrome (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Edge (latest 2 versions)

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- Brisbane City Council for open ferry terminal data
- TransLink Queensland for real-time ferry APIs
- OpenStreetMap contributors for map tiles
