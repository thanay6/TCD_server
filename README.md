Technical Consultants Directory — Backend
A Node.js REST API for the BusinessLabs Technical Consultants Directory. It supports consultant discovery, client project leads, membership entitlements, payments, consultation booking, messaging, reviews, and AI-assisted consultant matching.
Implementation note: The BusinessLabs internship guide specifies Brilliant Directories as its required platform. This README describes a custom Node.js backend implementation of the documented business rules. Confirm with the project owner that a custom backend is permitted before replacing the required Brilliant Directories build.

1. Suggested technology
Area	Technology
Runtime	Node.js LTS
Framework	Express.js
Language	JavaScript
Database	MySQL
ORM	Sequelize
Authentication	JWT or secure cookie session
API documentation	Swagger / OpenAPI
Validation	Joi or Zod
Password hashing	bcrypt
Payments	Razorpay (India), Stripe (outside India)
AI	Anthropic Claude API
Email	SMTP or a transactional email provider
Scheduling	Cron / job queue
Testing	Jest or Vitest + Supertest
This stack is a suggested implementation choice, not a technology requirement stated by the BRD.
2. Prerequisites
- Node.js LTS and npm
- MySQL server
- Git
- Razorpay test account and test keys
- Stripe test account and test keys
- Anthropic API access for Claude
- SMTP or transactional email credentials
3. Installation
git clone <backend-repository-url>
cd <backend-directory>
npm install
cp .env.example .env
Create the MySQL database, configure .env, then run migrations and seeders:
npx sequelize-cli db:create
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
npm run dev
Adjust commands to match the Sequelize CLI configuration and scripts actually present in the repository. Use migrations in controlled environments; do not rely on sync({ alter: true }) as a production schema-management strategy.
4. Environment variables
Example .env.example:
NODE_ENV=development
PORT=5000
API_PREFIX=/api/v1
APP_URL=http://localhost:5173
API_PUBLIC_URL=http://localhost:5000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=technical_consultants_directory
DB_USER=root
DB_PASSWORD=

JWT_ACCESS_SECRET=replace_with_long_random_secret
JWT_REFRESH_SECRET=replace_with_another_long_random_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=
EMAIL_FROM=

FRONTEND_URL=http://localhost:5173
Do not commit .env. Keep all secrets on the server. Use separate test credentials for development and staging. The project requirements specify test-mode payments only.
5. Suggested folder structure
src/
├── app.js
├── server.js
├── config/
│   ├── database.js
│   ├── env.js
│   └── payment.js
├── models/
├── migrations/
├── seeders/
├── modules/
│   ├── auth/
│   ├── users/
│   ├── consultants/
│   ├── clients/
│   ├── categories/
│   ├── memberships/
│   ├── projects/
│   ├── leads/
│   ├── matching/
│   ├── bookings/
│   ├── availability/
│   ├── messaging/
│   ├── payments/
│   ├── reviews/
│   ├── portfolios/
│   ├── chatbot/
│   ├── notifications/
│   ├── content/
│   ├── banners/
│   └── admin/
├── middlewares/
│   ├── authenticate.js
│   ├── authorize.js
│   ├── validate.js
│   ├── errorHandler.js
│   └── rateLimiter.js
├── services/
├── jobs/
├── templates/
├── utils/
├── docs/
└── tests/
Each module should own its routes, controller, service, validation schema, and (where appropriate) repository. Keep controllers thin and place business rules in services.
6. Main user roles
- ADMIN
- CONSULTANT
- CLIENT
A user account should have one or more explicitly supported roles only if the product owner approves multi-role accounts. Do not assume a user can switch roles unless this is implemented and authorized.
7. Functional modules
7.1 Authentication and users
Responsibilities:
- Consultant and client registration
- Login and logout
- Password hashing and password reset
- Email verification if configured
- Access-token/session validation and refresh
- Role-based authorization
- Account status and profile ownership checks
7.2 Consultant profiles and categories
Consultant profile data should support:
- Name and professional description
- Technical skills and programming languages
- Main category, subcategory, and specialisation
- Location and spoken languages
- Working hours and timezone
- Hourly budget/rate
- 30-minute and 60-minute consultation fees
- GitHub and LinkedIn URLs
- Portfolio entries and past work
- Membership tier and badge
- Completed-project count
- Profile visibility and verification status
Use normalized category, skill, language, and portfolio relations where practical. Do not store multiple searchable skills as an unstructured comma-separated string.
7.3 Membership plans and entitlements
Consultant plans
Plan	Completed projects	Monthly	Yearly	Lead access
Standard Member	0	Free	Free	$25 per lead
Verified Consultant	1–5	$29	$290	$5 per lead
Premium Consultant	6–25	$59	$590	$5 per lead
Exclusive Partner	26+	$149	$1,490	Unlimited free leads
A consultant can purchase only a tier allowed by their completed-project count. Completed projects count only after the consultant marks the booking/project complete, the client confirms it, and the admin approves it. Only the admin can edit the completed-project count.

Client plans
Plan	Monthly	Yearly	Entitlement
Client Free	$0	$0	1 active project post; $10 per post for 30 days
Client Verified	$9	$90	Admin-verified company badge; direct chat with Premium/Exclusive consultants; up to 3 free active posts
Client Business	$29	$290	Verified features; up to 10 free active posts; posts featured
Client Enterprise	$79	$790	Business features; unlimited posts; Get Matched to top 5; priority admin support
Additional rules:
- Each plan has its own name, price, and badge.
- The $50/month homepage featuring add-on can be purchased by any consultant plan.
- All Exclusive Partners appear in Featured Consultants without buying the add-on.
- Newly registered consultants appear in New Consultants for their first 30 days.
- Paid memberships that expire without renewal downgrade to the relevant free plan; accounts remain active and profile data is retained.
- Direct chat requires both an eligible consultant tier (Premium or Exclusive Partner) and a paid client plan.
Implement a centralized entitlement service. Controllers must not duplicate plan checks or trust plan IDs/prices supplied by clients.
7.4 Consultant search and homepage showcase
Search supports:
- Skills and categories
- Languages
- Availability
- Location
- Membership tier
- Hourly budget brackets: Under $25, $25–$50, $50–$100, $100–$200, $200+
Homepage rows:
- New Consultants: up to 30 newest consultants registered within the last 30 days, newest first.
- Featured Consultants: active $50/month featuring subscribers plus all Exclusive Partners.
7.5 Projects, leads, and Get Matched
Clients can submit project requirements and create leads. Store project details, skills, budget, language, location, availability preferences, status, and relevant ownership/consent information.

Lead access prices:
- Standard Member: $25 per lead.
- Verified Consultant: $5 per lead.
- Premium Consultant: $5 per lead.
- Exclusive Partner: $0, unlimited leads.
- Get Matched leads: always free for the matched consultants.
Get Matched routing:
1. Match by skill, budget, language, location, and availability.
2. Rank membership tier first: Exclusive Partner, Premium, Verified, Standard.
3. Send to the top 3 matching consultants.
4. For Client Enterprise, send to the top 5 matching consultants.
Protect client contact details. A consultant must not receive private contact data until the relevant lead-access entitlement/payment is confirmed. Prevent duplicate lead creation and duplicate charging with idempotency controls.
7.6 Booking and availability
- Consultants configure working hours, timezone, and available slots.
- Consultants set prices for 30-minute and 60-minute consultations.
- Clients pay when booking.
- Prevent double booking using database transactions and appropriate uniqueness/locking strategy.
- Store timestamps consistently (UTC recommended) and preserve the consultant timezone for display.
- Support booking states such as pending payment, confirmed, completed, cancelled, and refunded as required by the final workflow.
7.7 Direct messaging
Enforce the rule on every message/thread access:
- Consultant must be Premium Consultant or Exclusive Partner.
- Client must have a paid client plan.
- Free client plans cannot use direct chat.
Do not rely on frontend visibility. Verify both parties' current entitlements on the server.
7.8 Payments and webhooks
Payment use cases:
- Membership upgrades
- Lead-detail purchases
- Client Free paid project posts ($10 per post for 30 days)
- $50/month homepage featuring
- Consultation booking fees
Provider selection:
- Users in India: Razorpay, INR.
- Users outside India: Stripe, USD.
- Test mode only.
Required payment behaviour:
1. Backend creates the checkout/order using server-side plan and product prices.
2. Frontend completes the provider checkout.
3. Provider sends a signed webhook to the backend.
4. Backend verifies the webhook signature and event.
5. Backend processes the event idempotently and records the transaction.
6. Only confirmed successful payment grants the corresponding entitlement.
7. Failed, declined, or unverified payments must not grant access.
8. Send a payment receipt email for every successful payment.
9. Test successful, declined, and 3-D Secure/OTP flows for both providers.
10. Test at least one refund; refunded paid access must be removed.
Never use a browser success redirect as proof of payment. Never store card data. Keep webhook secrets private and log event IDs/status without logging sensitive payment credentials.
7.9 Subscription renewals and downgrades
- Send renewal reminder emails 7 days and 1 day before a paid plan ends.
- If payment has not been received by the end date, downgrade the member to the free plan on that day.
- Keep the account active and retain profile data.
- Update badges and remove paid-only entitlements after downgrade.
- Make the renewal/downgrade job safe to rerun without duplicate notifications or duplicate state changes.
7.10 Claude AI chatbot and recommendations
The project guide explicitly requires Anthropic Claude.

Backend responsibilities:
- Keep the Claude API key exclusively on the backend.
- Provide a system prompt containing platform information, plan prices, eligibility, and access rules.
- Read live consultant profiles, tiers, and availability from the directory data/API.
- Supply help pages and FAQs as chatbot knowledge.
- Collect skill, project type, budget, preferred date, and language one question at a time.
- Recommend up to 5 consultants, ranking membership tier first and then match quality.
- Show name, skills, rate, badge, and profile link.
- Do not expose client or consultant private contact details in chat.
- Block or safely handle malicious script/SQL-like input.
- Save every conversation for admin review.
- Create a lead only after the client explicitly says yes and confirms the details.
- If there is no exact match, say so and show nearest matches; offer the Get Matched form.
- If the user requests a human, direct them to Contact Us.
The backend must enforce the confirmation step and create exactly one lead for an accepted submission.
7.11 Reviews, content, banners, and notifications
- A client may review a consultant only after a completed booking or project with that consultant.
- Support consultant portfolio entries and project/case-study content.
- Support admin-managed articles/case studies and banner advertisements.
- Send branded emails for registration/workflow notifications, booking events, payments/receipts, membership reminders, and membership changes.
- Provide admin access to saved chatbot conversations and operational reports.
8. Suggested database entities
The final schema should be normalized and reviewed against the exact workflows. Suggested entities:
Entity	Purpose
users	Login identity, role, account status
consultant_profiles	Consultant professional details
client_profiles	Client/company details
categories	Hierarchical categories
skills	Searchable skills
consultant_skills	Consultant-skill relation
languages / consultant_languages	Spoken languages
portfolios	Consultant work samples
membership_plans	Consultant and client plan catalogue
subscriptions	User subscription periods and status
membership_entitlements	Effective access rules or plan features
featuring_subscriptions	$50/month homepage add-on
projects	Client project posts
leads	Lead requests and routing
lead_recipients	Consultants matched to each lead
lead_purchases	Paid lead access records
availability_rules	Consultant working hours
availability_slots	Bookable time slots
bookings	Consultation bookings
conversations / messages	Eligible direct chat
payments	Payment/order/transaction records
payment_webhook_events	Idempotent provider event processing
refunds	Refund records
reviews	Eligible client reviews
notifications	In-app notification records
email_logs	Outbound email audit
chatbot_conversations / chatbot_messages	Saved AI conversations
articles / case_studies	Content management
banners	Admin-managed advertisements
contact_enquiries	Contact Us submissions
audit_logs	Important admin and entitlement changes
Use foreign keys, indexes, unique constraints, timestamps, and migrations. Keep payment provider IDs and webhook event IDs unique where appropriate.
9. Suggested REST API layout
Prefix: /api/v1

The paths below are a proposed contract, not endpoint names supplied by the BRD.
Module	Example endpoints
Auth	POST /auth/register, POST /auth/login, POST /auth/logout, GET /auth/me, POST /auth/refresh
Consultants	GET /consultants, GET /consultants/:id, PUT /consultants/me, GET /consultants/featured
Categories	GET /categories, GET /categories/:slug
Memberships	GET /membership-plans, POST /subscriptions/checkout, GET /subscriptions/me
Clients	GET /clients/me, PUT /clients/me
Projects	POST /projects, GET /projects, GET /projects/:id, PATCH /projects/:id
Matching	POST /matching/requests, GET /matching/requests/:id
Leads	GET /consultant/leads, POST /leads/:id/purchase, GET /leads/:id
Availability	GET /consultants/:id/availability, PUT /consultants/me/availability
Bookings	POST /bookings, GET /bookings, PATCH /bookings/:id/status
Messaging	GET /conversations, GET /conversations/:id/messages, POST /conversations/:id/messages
Payments	POST /payments/checkout, GET /payments/:id, provider webhook endpoints
Reviews	POST /consultants/:id/reviews, GET /consultants/:id/reviews
Chatbot	POST /chatbot/messages, POST /chatbot/confirm-lead, GET /admin/chatbot/conversations
Contact	POST /contact-enquiries
Admin	/admin/users, /admin/leads, /admin/projects, /admin/reviews, /admin/reports
Publish the actual request/response schemas in Swagger/OpenAPI. Validate all request parameters, query strings, and bodies.
10. Security and authorization
- Hash passwords using bcrypt with an appropriate work factor.
- Use short-lived access tokens and secure refresh/session handling.
- Apply authentication and role/ownership authorization middleware.
- Validate and sanitize input; use Sequelize parameterization and avoid raw SQL interpolation.
- Rate-limit login, password reset, chatbot, and public form endpoints.
- Configure CORS for known frontend origins.
- Use HTTPS in deployed environments.
- Verify payment webhook signatures against the raw request body as required by each provider.
- Process webhook events idempotently.
- Never trust client-submitted price, role, membership, completed-project count, payment status, or permission.
- Keep private lead contact data out of unauthorized API responses.
- Record sensitive admin actions in audit logs.
- Do not log passwords, tokens, API secrets, payment secrets, or private contact data unnecessarily.
11. Background jobs
Use a scheduler or job queue for:
- Membership reminders at 7 days and 1 day before expiry.
- Membership downgrade at the plan end date if renewal payment is not confirmed.
- Expiring homepage featuring entitlements.
- New-consultant showcase window (first 30 days).
- Notification retries and email delivery.
- Cleanup/retention tasks only where approved by the product owner.
Jobs must be idempotent, observable, and safe to retry.
12. Testing and acceptance criteria
Test at service, API integration, and end-to-end levels.

Critical business acceptance tests:
1. Consultant tier eligibility uses the admin-approved completed-project count.
2. A completed project counts only after consultant completion, client confirmation, and admin approval.
3. Standard lead purchase costs $25; Verified and Premium cost $5; Exclusive is unlimited and free.
4. Get Matched leads are free for matched consultants.
5. Get Matched routes to top 3, or top 5 for Client Enterprise, using tier-first ranking then match criteria.
6. Direct chat is available only when both consultant and client satisfy the plan rules.
7. Consultation booking charges the configured 30-minute or 60-minute fee at booking.
8. A review cannot be created without a completed booking/project.
9. India payments use Razorpay/INR; other users use Stripe/USD.
10. No entitlement is granted until a valid provider webhook confirms payment.
11. Failed payments grant no paid access; refunds remove the relevant paid access.
12. Renewal reminders run 7 days and 1 day before expiry; non-renewed paid plans downgrade on the end date while the account stays active.
13. Chatbot recommendations use live directory data and tier-first ordering.
14. A chatbot lead is created only after explicit client confirmation, exactly once.
15. Chatbot responses never reveal private client contact details; malicious input is safely handled.
16. Every chatbot conversation is available for admin review.
The BusinessLabs guide also requires the 10 chatbot acceptance tests to be demonstrated on the live website and screen-recorded.
13. Scripts
Example scripts (adapt to package.json):
npm run dev
npm start
npm run migrate
npm run seed
npm test
npm run lint
14. Suggested development order
1. Database configuration, migrations, seed data, and API error handling.
2. Authentication, roles, and user profiles.
3. Categories, skills, consultant profiles, and public search.
4. Membership plans, badges, and centralized entitlements.
5. Client projects, lead generation, Get Matched, and lead access.
6. Payment checkout, webhooks, receipts, renewals, and downgrades.
7. Availability, booking, and direct messaging.
8. Portfolio, completed-project approvals, and reviews.
9. Claude chatbot, recommendations, and confirmed lead creation.
10. Admin operations, notifications, content, banners, reporting, and final testing.
15. Configuration and delivery checklist
- [ ] .env.example committed; real .env excluded from Git.
- [ ] Migrations and seeders run on a clean database.
- [ ] Swagger/OpenAPI documentation is available.
- [ ] Role and ownership authorization tested.
- [ ] All eight membership plans and their badges are configured.
- [ ] Consultant tier eligibility and lead pricing are tested.
- [ ] Client project-post limits and paid posting are tested.
- [ ] Razorpay and Stripe test webhooks are verified.
- [ ] Receipts, renewal reminders, and downgrades are tested.
- [ ] Booking, timezone, messaging, and review restrictions are tested.
- [ ] Claude key is server-side only and chatbot conversations are stored.
- [ ] Admin can review leads, payments, approvals, and chatbot conversations.
- [ ] Bug log records what broke, why, and how it was fixed.
- [ ] Live workflows are demonstrated; screenshots and test evidence are retained.