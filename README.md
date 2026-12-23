# Rıdvan Gülçe

Backend engineer in Istanbul. I work with PHP, Node.js and SQL, mostly on e-commerce.

At Biltek I build and maintain marketplace integrations (Amazon SP-API, Trendyol, Hepsiburada, N11) that keep orders, stock and prices in sync, along with payment gateway and ERP integrations. I also look after the hosting for 100+ client websites.

### Projects

- **[vendure-plugin-iyzico](https://github.com/ridvangulce/vendure-plugin-iyzico)**: iyzico payments for Vendure shops, with 3D Secure, payment notifications and full refunds. Records a payment once even when its notifications arrive at the same time. TypeScript, NestJS, PostgreSQL
- **[commerce-performance-engine](https://github.com/ridvangulce/commerce-performance-engine)**: e-commerce backend in raw SQL, no ORM. Seeds 100k products and 200k orders to work on indexing, full-text search and transactional checkout. Node.js, PostgreSQL
- **[workout-note](https://github.com/ridvangulce/workout-note)**: workout and nutrition tracker with JWT auth, rate limiting and a test suite. Node.js, Express, PostgreSQL ([live](https://workout-note-rouge.vercel.app))

### Open source

I work on payments, job queues and PostgreSQL tooling in Node.js. Pull requests in review:

- **Vendure**: [refunds that a payment provider has not confirmed yet](https://github.com/vendurehq/vendure/pull/6643) no longer end in an error
- **Vendure**: [cleaning up finished BullMQ jobs](https://github.com/vendurehq/vendure/pull/6631) only removes the queues and dates you asked for
- **pg-boss**: [the CLI rejects an invalid port](https://github.com/timgit/pg-boss/pull/1083) instead of connecting to the default one

I also reproduced a [Queue.close() bug in BullMQ](https://github.com/taskforcesh/bullmq/issues/5398) and tested the open fix for it.

### Tools I use

PHP, Node.js, TypeScript, Express, PostgreSQL, MySQL, MongoDB, Docker, Git

### Contact

[ridvangulce.vercel.app](https://ridvangulce.vercel.app) · [LinkedIn](https://www.linkedin.com/in/ridvangulce/)
