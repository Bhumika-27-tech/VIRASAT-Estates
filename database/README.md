# Database setup

1. Create a new PostgreSQL database.
2. Run `schema.sql` in that database.
3. Run `seed.sql` once to add fictional property listings.
4. Configure the backend environment and create an admin using the backend script.

These files are for a fresh database, not an existing installation. The seed includes the affordable listings from the supplied SQL files, so the number of properties may differ from the recorded demo. Images are illustrative and require internet access. No customer accounts are seeded.

The schema and seed files were tested successfully using PostgreSQL 15. The test database contains 8 tables and 540 sample property listings.