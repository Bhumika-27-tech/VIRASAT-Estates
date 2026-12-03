-- Fictional property listings for a fresh database. Run once.

INSERT INTO categories(name) VALUES ('Apartments'),('Villas'),('Penthouses'),('Commercial') ON CONFLICT DO NOTHING;
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,description) SELECT id,'The Olive Residence','Mumbai',45000000,'Buy',2400,3,3,'A fictional contemporary residence with generous living spaces.' FROM categories WHERE name='Apartments' AND NOT EXISTS(SELECT 1 FROM properties);

BEGIN;
INSERT INTO categories(name) VALUES ('Apartments'),('Villas'),('Penthouses') ON CONFLICT(name) DO NOTHING;
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'The Olive Residence','Mumbai',45000000,'Buy',2400,3,3,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Apartments' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='The Olive Residence');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=85' WHERE title='The Olive Residence' AND (image_url IS NULL OR image_url='');
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'Casa Verde','Goa',68000000,'Buy',4200,4,4,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Villas' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='Casa Verde');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85' WHERE title='Casa Verde' AND (image_url IS NULL OR image_url='');
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'Skyline Atelier','Mumbai',92000000,'Buy',3800,4,4,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Penthouses' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='Skyline Atelier');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1600&q=85' WHERE title='Skyline Atelier' AND (image_url IS NULL OR image_url='');
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'Ivory House','Pune',18000000,'Buy',1600,3,2,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Apartments' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='Ivory House');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1600&q=85' WHERE title='Ivory House' AND (image_url IS NULL OR image_url='');
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'The Palm Estate','Alibaug',75000000,'Buy',5100,5,5,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Villas' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='The Palm Estate');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&q=85' WHERE title='The Palm Estate' AND (image_url IS NULL OR image_url='');
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'The Amber Suite','Bengaluru',85000,'Rent',1500,2,2,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Apartments' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='The Amber Suite');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85' WHERE title='The Amber Suite' AND (image_url IS NULL OR image_url='');
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'Horizon Loft','Mumbai',250000,'Rent',3100,3,3,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Penthouses' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='Horizon Loft');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=85' WHERE title='Horizon Loft' AND (image_url IS NULL OR image_url='');
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'Stone & Sea','Goa',180000,'Rent',3500,4,4,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Villas' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='Stone & Sea');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85' WHERE title='Stone & Sea' AND (image_url IS NULL OR image_url='');
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'The Cedar Residence','Pune',65000,'Rent',1400,2,2,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Apartments' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='The Cedar Residence');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1600&q=85' WHERE title='The Cedar Residence' AND (image_url IS NULL OR image_url='');
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'Maison Sol','Lonavala',52000000,'Buy',3900,4,4,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Villas' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='Maison Sol');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1600&q=85' WHERE title='Maison Sol' AND (image_url IS NULL OR image_url='');
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'The Meridian','Bengaluru',48000000,'Buy',2900,3,3,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Penthouses' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='The Meridian');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&q=85' WHERE title='The Meridian' AND (image_url IS NULL OR image_url='');
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url) SELECT id,'Garden Court','Mumbai',32000000,'Buy',1900,3,3,'Available','Fictional portfolio residence. Illustrative photography.','https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85' FROM categories WHERE name='Apartments' AND NOT EXISTS (SELECT 1 FROM properties WHERE title='Garden Court');
UPDATE properties SET image_url='https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85' WHERE title='Garden Court' AND (image_url IS NULL OR image_url='');
COMMIT;
SELECT count(*) FROM properties;

BEGIN;
INSERT INTO categories(name) VALUES ('Apartments'),('Villas'),('Penthouses'),('Duplexes'),('Bungalows'),('Farmhouses') ON CONFLICT DO NOTHING;
-- Add four fictional residences per destination without deleting existing data.
WITH cities AS (SELECT city, n FROM unnest(ARRAY['Mumbai','Navi Mumbai','Thane','Pune','Alibaug','Lonavala','Nashik','Delhi','Gurugram','Noida','Chandigarh','Jaipur','Bengaluru','Hyderabad','Chennai','Kochi','Goa','Ahmedabad','Surat','Udaipur']) WITH ORDINALITY AS t(city,n)),
 demos AS (SELECT city,n,k, (ARRAY['Apartments','Villas','Penthouses','Duplexes','Bungalows','Farmhouses'])[1+((n+k)%6)::int] AS category, city || ' · ' || (ARRAY['Aster Court','Solstice House','The Veranda','Noor Residence'])[k] AS title FROM cities CROSS JOIN generate_series(1,4) k)
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url)
SELECT c.id,d.title,d.city,CASE WHEN k<=2 THEN 12000000+n*950000+k*3000000 ELSE 45000+n*3500+k*12000 END,CASE WHEN k<=2 THEN 'Buy' ELSE 'Rent' END,1100+k*650, k+1,k,'Available', 'A fictional '||lower(d.category)||' residence in '||d.city||', conceived around generous living spaces and contemporary design. Illustrative listing; not available for real transactions.', 'https://images.unsplash.com/'||(ARRAY['photo-1600596542815-ffad4c1539a9','photo-1600607687939-ce8a6c25118c','photo-1600566753086-00f18fb6b3ea','photo-1600047509807-ba8f99d2cdde','photo-1600607687920-4e2a09cf159d','photo-1600585154340-be6161a56a0c'])[1+((n+k)%6)::int]||'?auto=format&fit=crop&w=1200&q=85'
FROM demos d JOIN categories c ON c.name=d.category WHERE NOT EXISTS (SELECT 1 FROM properties p WHERE p.title=d.title);
COMMIT;

BEGIN;
-- 208 additional fictional listings on the standard 92-listing V9 dataset.
WITH cities AS (SELECT city,n FROM unnest(ARRAY['Mumbai','Navi Mumbai','Thane','Pune','Alibaug','Lonavala','Nashik','Delhi','Gurugram','Noida','Chandigarh','Jaipur','Bengaluru','Hyderabad','Chennai','Kochi','Goa','Ahmedabad','Surat','Udaipur']) WITH ORDINALITY AS t(city,n)), demos AS (SELECT city,n,k,city||' · Virasat Collection '||k AS title,(ARRAY['Apartments','Villas','Penthouses','Duplexes','Bungalows','Farmhouses'])[1+((k-1)%6)] AS category FROM cities CROSS JOIN generate_series(1,11) k WHERE k<=10 OR n<=8)
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url)
SELECT c.id,d.title,d.city,CASE WHEN k<=6 THEN 5500000+k*700000+n*100000 ELSE 18000+k*4000+n*800 END,CASE WHEN k<=6 THEN 'Buy' ELSE 'Rent' END,850+k*300,1+(k%6),1+(k%4),'Available','Fictional demonstration residence in '||city||'. Not a real listing.','https://images.unsplash.com/'||(ARRAY['photo-1600596542815-ffad4c1539a9','photo-1600607687939-ce8a6c25118c','photo-1600566753086-00f18fb6b3ea','photo-1600047509807-ba8f99d2cdde','photo-1600607687920-4e2a09cf159d','photo-1600585154340-be6161a56a0c'])[1+((k-1)%6)]||'?auto=format&fit=crop&w=1200&q=85' FROM demos d JOIN categories c ON c.name=d.category WHERE NOT EXISTS(SELECT 1 FROM properties p WHERE p.title=d.title);
COMMIT;

BEGIN;
-- Update only generated V10 demonstration listings, preserving IDs and user data.
WITH demo AS (
 SELECT id, location, listing_type, category_id,
 substring(title from 'Collection ([0-9]+)$')::int AS k
 FROM properties WHERE title ~ ' · Virasat Collection [0-9]+$'
)
UPDATE properties p SET title = d.location || ' · ' || (ARRAY['Emerald Heights','Gulmohar Villa','Skyline Crown','Ivory Retreat','Amaltas House','Mango Grove','Lotus Heights','Palm Courtyard','Azure Crown','Cedar Retreat','Neem House'])[d.k],
 beds = CASE WHEN d.k IN (1,7) THEN 3 ELSE 2+(d.k%4) END,
 description = 'Fictional portfolio demonstration residence in ' || d.location || '. Illustrative imagery; not a real listing.'
FROM demo d WHERE p.id=d.id;
-- Add a 4-bedroom apartment in every existing destination for each transaction mode.
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url)
SELECT c.id, city || ' · ' || CASE WHEN mode='Buy' THEN 'Aranya Heights' ELSE 'Aarohan Residences' END, city,
 CASE WHEN mode='Buy' THEN 24500000 ELSE 75000 END,mode,1850,4,3,'Available','Fictional portfolio demonstration apartment. Illustrative imagery; not a real listing.',
 CASE WHEN mode='Buy' THEN 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=85' ELSE 'https://images.unsplash.com/photo-1460317442991-0ec209397118?w=1200&q=85' END
FROM (SELECT DISTINCT location AS city FROM properties) cities CROSS JOIN (VALUES ('Buy'),('Rent')) modes(mode) JOIN categories c ON c.name='Apartments'
WHERE NOT EXISTS (SELECT 1 FROM properties p WHERE p.title=city || ' · ' || CASE WHEN mode='Buy' THEN 'Aranya Heights' ELSE 'Aarohan Residences' END);
-- Expanded illustrative image pool; URLs require browser internet access.
WITH pool AS (SELECT p.id,c.name, row_number() OVER(PARTITION BY c.name ORDER BY p.id) AS rn FROM properties p JOIN categories c ON c.id=p.category_id)
UPDATE properties p SET image_url='https://images.unsplash.com/' || CASE WHEN pool.name='Apartments' THEN (ARRAY['photo-1545324418-cc1a3fa10c00','photo-1460317442991-0ec209397118','photo-1522708323590-d24dbb6b0267','photo-1502672260266-1c1ef2d93688'])[1+((rn-1)%4)] WHEN pool.name IN ('Villas','Bungalows','Farmhouses') THEN (ARRAY['photo-1600596542815-ffad4c1539a9','photo-1600047509807-ba8f99d2cdde','photo-1600585154340-be6161a56a0c','photo-1564013799919-ab600027ffc6','photo-1570129477492-45c003edd2be','photo-1600566753190-17f0baa2a6c3'])[1+((rn-1)%6)] ELSE (ARRAY['photo-1600607687939-ce8a6c25118c','photo-1600566753086-00f18fb6b3ea','photo-1600607687920-4e2a09cf159d','photo-1600210492486-724fe5c67fb0','photo-1600210492493-0946911123ea'])[1+((rn-1)%5)] END || '?auto=format&fit=crop&w=1200&q=85'
FROM pool WHERE p.id=pool.id AND p.description LIKE 'Fictional%';
COMMIT;

BEGIN;
INSERT INTO categories(name) VALUES ('Apartments') ON CONFLICT DO NOTHING;
WITH cities(city) AS (SELECT DISTINCT location FROM properties WHERE location IS NOT NULL UNION SELECT 'Thane' UNION SELECT 'Navi Mumbai'), variants(kind,beds,rent,area) AS (VALUES ('Compact 1 RK',0,7500,240),('Studio',0,9500,300),('Classic 1 BHK',1,12000,420),('Comfort 1 BHK',1,18000,520),('Compact 2 BHK',2,23000,650),('Family 3 BHK',3,38000,950)), listings AS (SELECT city,kind,beds,rent,area,'Rent' AS mode FROM cities CROSS JOIN variants UNION ALL SELECT city,kind,beds,CASE beds WHEN 0 THEN 2200000 WHEN 1 THEN 4200000 WHEN 2 THEN 6800000 ELSE 9500000 END,area,'Buy' FROM cities CROSS JOIN variants WHERE kind IN ('Compact 1 RK','Classic 1 BHK','Compact 2 BHK','Family 3 BHK'))
INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url)
SELECT c.id,'Virasat Everyday · '||l.kind||' · '||l.city||' · '||l.mode,l.city,l.rent,l.mode,l.area,l.beds,CASE WHEN l.beds>=2 THEN 2 ELSE 1 END,'Available','Fictional portfolio listing. Pricing and specifications are illustrative only.',NULL FROM listings l CROSS JOIN categories c WHERE c.name='Apartments' AND NOT EXISTS (SELECT 1 FROM properties p WHERE p.title='Virasat Everyday · '||l.kind||' · '||l.city||' · '||l.mode);
COMMIT;
