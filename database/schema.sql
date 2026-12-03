-- VIRASAT Estates database structure

CREATE TABLE IF NOT EXISTS categories(id serial PRIMARY KEY,name text UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS properties(id serial PRIMARY KEY,category_id int REFERENCES categories(id),title text NOT NULL,location text NOT NULL,price numeric CHECK(price>=0),listing_type text CHECK(listing_type IN ('Buy','Rent')),area int,beds int,baths int,availability text DEFAULT 'Available',description text,image_url text);
CREATE TABLE IF NOT EXISTS enquiries(id serial PRIMARY KEY,property_id int REFERENCES properties(id) ON DELETE SET NULL,name text NOT NULL,message text NOT NULL,status text DEFAULT 'New',created_at timestamptz DEFAULT now());
CREATE TABLE IF NOT EXISTS admins(id serial PRIMARY KEY,email text UNIQUE,password_hash text NOT NULL);

BEGIN;
CREATE TABLE IF NOT EXISTS users (
  id serial PRIMARY KEY,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS user_id integer REFERENCES users(id) ON DELETE SET NULL;
COMMIT;

CREATE TABLE IF NOT EXISTS wishlist (
 user_id integer REFERENCES users(id) ON DELETE CASCADE,
 property_id integer REFERENCES properties(id) ON DELETE CASCADE,
 PRIMARY KEY(user_id,property_id)
);

ALTER TABLE properties ADD COLUMN IF NOT EXISTS gallery jsonb NOT NULL DEFAULT '[]'::jsonb;

BEGIN;
CREATE TABLE IF NOT EXISTS enquiry_replies (
 id serial PRIMARY KEY,
 enquiry_id integer NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
 message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 2000),
 created_at timestamptz NOT NULL DEFAULT now(),
 read_at timestamptz
);
CREATE INDEX IF NOT EXISTS enquiry_replies_enquiry_idx ON enquiry_replies(enquiry_id);
COMMIT;

BEGIN;
ALTER TABLE enquiry_replies ADD COLUMN IF NOT EXISTS sender text NOT NULL DEFAULT 'admin' CHECK (sender IN ('admin','user'));
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS activity_at timestamptz;
UPDATE enquiries e SET activity_at=COALESCE((SELECT max(created_at) FROM enquiry_replies WHERE enquiry_id=e.id),e.created_at,now()) WHERE activity_at IS NULL;
ALTER TABLE enquiries ALTER COLUMN activity_at SET DEFAULT now();
COMMIT;

BEGIN;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified boolean NOT NULL DEFAULT true;
ALTER TABLE users ALTER COLUMN email_verified SET DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS session_version integer NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS auth_codes(email text REFERENCES users(email) ON DELETE CASCADE,purpose text CHECK(purpose IN ('verify','reset')),code_hash text NOT NULL,expires_at timestamptz NOT NULL,sent_at timestamptz NOT NULL,attempts integer NOT NULL DEFAULT 0,PRIMARY KEY(email,purpose));
COMMIT;
