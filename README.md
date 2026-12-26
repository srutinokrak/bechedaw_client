# Bechedaw.com Client

The Next.js frontend for Bechedaw, a community marketplace for pre-owned goods.

Live site https://bechedaw-client-blush.vercel.app

Repository https://github.com/srutinokrak/bechedaw_client.git

## Features

- Browse featured listings and categories, search and filter listings, and open listing details.
- Register as a buyer or seller and apply for seller approval.
- Buyer, seller, and admin dashboards for orders, listings, applications, reviews, and analytics.
- Stripe Checkout handoff, payment history, and order status views.
- Bechedaw Assistant chat and marketplace recommendations.
- Responsive navigation, notifications, light and dark themes, and Motion animations.

## Local setup

1. Install Node.js and npm. Use a Node.js version supported by Next.js and the project dependencies.
2. Run `npm ci` in this directory.
3. Copy `.env.example` to `.env.local` and fill in the configuration.
4. Start the backend separately, then run `npm run dev`.
5. Open http://localhost:3000.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | BetterAuth secret |
| `BETTER_AUTH_URL` | Frontend origin, such as http://localhost:3000 |
| `BETTER_AUTH_DB_URI` | MongoDB connection URI for authentication |
| `BETTER_AUTH_DB_NAME` | Database name, normally `bechedaw` |
| `NEXT_PUBLIC_API_URL` | Backend origin, such as http://localhost:5000 |

Optional Google login uses `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Set `CHATBOT_REQUIRE_AUTH=true` to require a session for the chat route.

Use the same database as the backend. Keep local environment files out of Git.
For Vercel, configure these variables in the project settings and rebuild after changing the public API URL.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm start` | Serve the production build |

## Deployment

Use this directory as the Vercel project root. Set `BETTER_AUTH_URL` to the frontend HTTPS origin and `NEXT_PUBLIC_API_URL` to the backend HTTPS origin. The backend must be deployed and configured separately.

## Main packages

Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Lucide React, Motion, BetterAuth, the BetterAuth MongoDB adapter, and MongoDB.

## Test accounts

| Role | Test email | Password |
| --- | --- | --- |
| Admin | admincontrol@gmail.com | Provided separately |
| Buyer | buyer2@gmail.com | Provided separately |
| Seller | seller2@gmail.com | Provided separately |

Share dedicated test credentials through the assignment submission channel.
