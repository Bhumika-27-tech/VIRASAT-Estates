import { randomInt, createHmac } from 'node:crypto';
import 'dotenv/config';
import express from 'express';
import pg from 'pg';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import { z } from 'zod';

const app = express();
const PORT = process.env.PORT || 4000;
const secret = process.env.JWT_SECRET;
const origin = process.env.FRONTEND_ORIGIN;
if (!process.env.DATABASE_URL || !origin || !secret || secret.length < 32) {
  throw new Error('Check DATABASE_URL, FRONTEND_ORIGIN and JWT_SECRET in .env');
}
const db = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000
});

app.use(helmet(), cors({ origin, credentials: true }),
  express.json({ limit: '32kb' }), cookieParser(),
  rateLimit({ windowMs: 60000, limit: 100 }));
app.use((req, res, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers.origin !== origin) {
    return res.sendStatus(403);
  }
  next();
});

// Separate cookies and role checks prevent customer access to admin APIs.
const cookieOptions = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/' };
const auth = role => async (req, res, next) => {
  try {
    const payload = jwt.verify(req.cookies[`${role}_session`], secret, { algorithms: ['HS256'] });
    if (payload.role !== role) return res.sendStatus(403);
    if(role==='user'){const u=(await db.query('SELECT email_verified,session_version FROM users WHERE id=$1',[payload.sub])).rows[0];if(!u?.email_verified || u.session_version!==(payload.version??0)) return res.sendStatus(401);}
    req.identity = payload;
    next();
  } catch {
    res.sendStatus(401);
  }
};
function signIn(res, account, role) {
  const token = jwt.sign({ sub: String(account.id), role, version: account.session_version ?? 0 }, secret, { expiresIn: '2h' });
  res.cookie(`${role}_session`, token, { ...cookieOptions, maxAge: 7200000 });
}
const loginLimit = rateLimit({ windowMs: 600000, limit: 10 });
const credentials = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(200) });

// Public collection endpoints.
app.get('/api/health', async (req, res) => {
  await db.query('SELECT 1');
  res.json({ status: 'ok', database: 'connected' });
});
app.get('/api/properties', async (req, res) => {
  const result = await db.query(`SELECT p.*, c.name AS category FROM properties p
    LEFT JOIN categories c ON c.id = p.category_id ORDER BY p.id`);
  res.json(result.rows);
});
app.get('/api/categories', async (req, res) => {
  res.json((await db.query('SELECT * FROM categories ORDER BY name')).rows);
});

// Customer account endpoints.
// Email challenges: hashed codes, expiry, atomic attempt consumption.
const strongPassword = z.string().min(10).max(72).refine(p => Buffer.byteLength(p)<=72 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /[0-9]/.test(p), 'Use 10 characters, upper/lowercase and a number');
const emailSchema = z.string().trim().email().max(254).transform(e=>e.toLowerCase());
const digest = (email,purpose,code) => createHmac('sha256',secret).update(JSON.stringify([email,purpose,code])).digest('hex');
async function deliverCode(email, code, purpose) {
  const production = process.env.NODE_ENV === 'production';
  const url = production ? 'https://api.resend.com/emails' : 'http://127.0.0.1:8025/api/v1/send';
  const from = production ? process.env.MAIL_FROM : 'VIRASAT <verification@example.com>';
  if (production && (!from || !process.env.RESEND_API_KEY)) throw Error('Email service not configured');
  const subject = 'VIRASAT '+(purpose==='verify'?'verification':'password reset')+' code';
  const body = `Your code is ${code}. It expires in 5 minutes. Do not share it.`;
  const response = await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',...(production?{Authorization:'Bearer '+process.env.RESEND_API_KEY}:{})},body:JSON.stringify(production?{from,to:[email],subject,text:body}:{From:{Email:'verification@example.com',Name:'VIRASAT'},To:[{Email:email}],Subject:subject,Text:body}),signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw Error('Email delivery failed');
}
async function issueCode(email,purpose) {
  const code=String(randomInt(100000,1000000));
  const r=await db.query(`INSERT INTO auth_codes(email,purpose,code_hash,expires_at,sent_at,attempts) VALUES($1,$2,$3,now()+interval '5 minutes',now(),0) ON CONFLICT(email,purpose) DO UPDATE SET code_hash=excluded.code_hash,expires_at=excluded.expires_at,sent_at=now(),attempts=0 WHERE auth_codes.sent_at < now()-interval '60 seconds' RETURNING email`,[email,purpose,digest(email,purpose,code)]);
  if (!r.rowCount) return;
  try { await deliverCode(email,code,purpose); } catch(e) { await db.query('DELETE FROM auth_codes WHERE email=$1 AND purpose=$2 AND code_hash=$3',[email,purpose,digest(email,purpose,code)]); throw e; }
}
app.post('/api/register', loginLimit, async (req,res)=>{
  const v=z.object({name:z.string().trim().min(1).max(80),email:emailSchema,password:strongPassword}).parse(req.body);
  const r=await db.query('INSERT INTO users(name,email,password_hash,email_verified) VALUES($1,$2,$3,false) ON CONFLICT(email) DO NOTHING RETURNING id',[v.name,v.email,await bcrypt.hash(v.password,12)]);
  if(!r.rowCount) return res.status(409).json({error:'Account already exists. Sign in or request verification.'});
  await issueCode(v.email,'verify'); res.status(201).json({verificationRequired:true});
});
app.post('/api/auth/send-code',loginLimit,async(req,res)=>{
  const v=z.object({email:emailSchema,purpose:z.enum(['verify','reset'])}).parse(req.body);
  const u=(await db.query('SELECT email_verified FROM users WHERE email=$1',[v.email])).rows[0];
  if(u && (v.purpose==='reset' || !u.email_verified)) await issueCode(v.email,v.purpose);
  res.json({ok:true});
});
app.post('/api/auth/confirm-code',loginLimit,async(req,res)=>{
  const v=z.object({email:emailSchema,purpose:z.enum(['verify','reset']),code:z.string().regex(/^\d{6}$/),password:strongPassword.optional()}).parse(req.body);
  if(v.purpose==='reset'&&!v.password) return res.status(400).json({error:'New password required'});
  const client=await db.connect();
  try {
    await client.query('BEGIN');
    const r=await client.query(`UPDATE auth_codes SET attempts=attempts+1 WHERE email=$1 AND purpose=$2 AND expires_at>now() AND attempts<5 RETURNING code_hash`,[v.email,v.purpose]);
    if(r.rows[0]?.code_hash!==digest(v.email,v.purpose,v.code)){await client.query('COMMIT');return res.status(400).json({error:'Invalid or expired code. Request a new code if needed.'});}
    await client.query('DELETE FROM auth_codes WHERE email=$1 AND purpose=$2',[v.email,v.purpose]);
    if(v.purpose==='verify') await client.query('UPDATE users SET email_verified=true WHERE email=$1',[v.email]);
    else await client.query('UPDATE users SET password_hash=$2,session_version=session_version+1 WHERE email=$1',[v.email,await bcrypt.hash(v.password,12)]);
    await client.query('COMMIT');res.json({ok:true});
  } catch(e){await client.query('ROLLBACK');throw e;} finally{client.release();}
});
app.post('/api/user/login', loginLimit, async (req, res) => {
  const v = credentials.parse(req.body);
  const user = (await db.query('SELECT * FROM users WHERE email=$1', [v.email.toLowerCase()])).rows[0];
  if (!user || !await bcrypt.compare(v.password, user.password_hash)) return res.sendStatus(401);
  if (!user.email_verified) return res.status(403).json({error:'Verify your email before signing in.'});
  signIn(res, user, 'user');
  res.json({ id: user.id, name: user.name, email: user.email });
});
app.get('/api/user/me', auth('user'), async (req, res) => {
  const user = (await db.query('SELECT id,name,email FROM users WHERE id=$1', [req.identity.sub])).rows[0];
  if (!user) return res.sendStatus(401);
  res.json(user);
});
app.post('/api/user/logout', (req, res) => {
  res.clearCookie('user_session', cookieOptions).json({ ok: true });
});
app.post('/api/enquiries', auth('user'), async (req, res) => {
  const v = z.object({ message: z.string().trim().min(1).max(500), property_id: z.number().int().positive().nullable().optional() }).parse(req.body);
  const result = await db.query('INSERT INTO enquiries(name,message,property_id,user_id) SELECT name,$1,$2,id FROM users WHERE id=$3 RETURNING id', [v.message, v.property_id ?? null, req.identity.sub]);
  if (!result.rows.length) return res.sendStatus(401);
  res.status(201).json({ ok: true });
});

// Customer inbox: ownership is enforced by the authenticated user ID.
app.get('/api/user/enquiries', auth('user'), async (req,res) => {
  res.json((await db.query(`SELECT e.*, COALESCE((SELECT json_agg(r ORDER BY r.id) FROM enquiry_replies r WHERE r.enquiry_id=e.id),'[]'::json) AS replies FROM enquiries e WHERE e.user_id=$1 ORDER BY e.id DESC`,[req.identity.sub])).rows);
});
app.post('/api/user/enquiries/:id/read', auth('user'), async (req,res) => {
  const id=z.coerce.number().int().positive().parse(req.params.id);
  await db.query('UPDATE enquiry_replies SET read_at=now() WHERE enquiry_id=$1 AND sender=$3 AND read_at IS NULL AND EXISTS (SELECT 1 FROM enquiries WHERE id=$1 AND user_id=$2)',[id,req.identity.sub,'admin']);
  res.json({ok:true});
});
app.post('/api/user/enquiries/:id/replies', auth('user'), async (req,res) => {
  const id=z.coerce.number().int().positive().parse(req.params.id);
  const {message}=z.object({message:z.string().trim().min(1).max(2000)}).parse(req.body);
  const result=await db.query(`WITH updated AS (UPDATE enquiries SET status='Awaiting reply',activity_at=now() WHERE id=$1 AND user_id=$2 RETURNING id) INSERT INTO enquiry_replies(enquiry_id,message,sender) SELECT id,$3,'user' FROM updated RETURNING id`,[id,req.identity.sub,message]);
  if(!result.rowCount)return res.sendStatus(404);
  res.status(201).json({ok:true});
});
app.post('/api/admin/enquiries/:id/replies', auth('admin'), async (req,res) => {
  const id=z.coerce.number().int().positive().parse(req.params.id);
  const {message}=z.object({message:z.string().trim().min(1).max(2000)}).parse(req.body);
  const result=await db.query(`WITH updated AS (UPDATE enquiries SET status='Contacted', activity_at=now() WHERE id=$1 AND user_id IS NOT NULL RETURNING id) INSERT INTO enquiry_replies(enquiry_id,message) SELECT id,$2 FROM updated RETURNING id`,[id,message]);
  if(!result.rowCount)return res.sendStatus(404);
  res.status(201).json({ok:true});
});

// Account-scoped saved properties. No guest writes or shared browser storage.
async function savedIds(userId) {
  return (await db.query('SELECT property_id FROM wishlist WHERE user_id=$1 ORDER BY property_id', [userId])).rows.map(r => r.property_id);
}
app.get('/api/wishlist', auth('user'), async (req,res) => res.json(await savedIds(req.identity.sub)));
app.put('/api/wishlist/:id', auth('user'), async (req,res) => {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  await db.query('INSERT INTO wishlist(user_id,property_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[req.identity.sub,id]);
  res.json(await savedIds(req.identity.sub));
});
app.delete('/api/wishlist/:id', auth('user'), async (req,res) => {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  await db.query('DELETE FROM wishlist WHERE user_id=$1 AND property_id=$2',[req.identity.sub,id]);
  res.json(await savedIds(req.identity.sub));
});

// Administrator endpoints retain existing admin accounts.
app.post('/api/login', loginLimit, async (req, res) => {
  const v = credentials.parse(req.body);
  const admin = (await db.query('SELECT * FROM admins WHERE email=$1', [v.email])).rows[0];
  if (!admin || !await bcrypt.compare(v.password, admin.password_hash)) return res.sendStatus(401);
  signIn(res, admin, 'admin');
  res.json({ ok: true });
});
app.post('/api/logout', (req, res) => {
  res.clearCookie('admin_session', cookieOptions).json({ ok: true });
});
app.get('/api/admin/users', auth('admin'), async (req,res) => {
  res.json((await db.query('SELECT id,name,email FROM users ORDER BY id')).rows);
});
app.get('/api/admin/enquiries', auth('admin'), async (req, res) => {
  res.json((await db.query(`SELECT e.*, COALESCE((SELECT json_agg(r ORDER BY r.id) FROM enquiry_replies r WHERE r.enquiry_id=e.id),'[]'::json) AS replies FROM enquiries e ORDER BY e.created_at DESC`)).rows);
});
// Full property management, restricted to administrators.
const propertyInput = z.object({title:z.string().trim().min(1).max(160),location:z.string().trim().min(1).max(100),category:z.string().min(1).max(80),price:z.coerce.number().positive(),listing_type:z.enum(['Buy','Rent']),area:z.coerce.number().int().positive(),beds:z.coerce.number().int().min(0),baths:z.coerce.number().int().min(0),availability:z.enum(['Available','Sold','Rented']),description:z.string().max(4000),image_url:z.string().url().regex(/^https:\/\//).or(z.literal('')),gallery:z.array(z.string().url().regex(/^https:\/\//)).max(12)});
async function saveProperty(req,res){
 const v=propertyInput.parse(req.body);
 const category=(await db.query('SELECT id FROM categories WHERE name=$1',[v.category])).rows[0];
 if(!category)return res.status(400).json({error:'Unknown category'});
 const args=[category.id,v.title,v.location,v.price,v.listing_type,v.area,v.beds,v.baths,v.availability,v.description,v.image_url,JSON.stringify(v.gallery)];
 const result=req.method==='POST'?await db.query('INSERT INTO properties(category_id,title,location,price,listing_type,area,beds,baths,availability,description,image_url,gallery) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id',args):await db.query('UPDATE properties SET category_id=$1,title=$2,location=$3,price=$4,listing_type=$5,area=$6,beds=$7,baths=$8,availability=$9,description=$10,image_url=$11,gallery=$12 WHERE id=$13 RETURNING id',[...args,z.coerce.number().int().positive().parse(req.params.id)]);
 if(!result.rowCount)return res.sendStatus(404);
 res.json(result.rows[0]);
}
app.post('/api/admin/properties',auth('admin'),saveProperty);
app.put('/api/admin/properties/:id',auth('admin'),saveProperty);
app.delete('/api/admin/properties/:id',auth('admin'),async(req,res)=>{const result=await db.query('DELETE FROM properties WHERE id=$1',[z.coerce.number().int().positive().parse(req.params.id)]);if(!result.rowCount)return res.sendStatus(404);res.json({ok:true});});
app.patch('/api/admin/enquiries/:id',auth('admin'),async(req,res)=>{const v=z.object({status:z.enum(['Closed','Scheduled'])}).parse(req.body);const result=await db.query('UPDATE enquiries SET status=$1,activity_at=now() WHERE id=$2',[v.status,z.coerce.number().int().positive().parse(req.params.id)]);if(!result.rowCount)return res.sendStatus(404);res.json({ok:true});});
app.patch('/api/admin/properties/:id', auth('admin'), async (req, res) => {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  const v = z.object({ availability: z.enum(['Available', 'Sold', 'Rented']) }).parse(req.body);
  const result = await db.query('UPDATE properties SET availability=$1 WHERE id=$2', [v.availability, id]);
  if (!result.rowCount) return res.sendStatus(404);
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  console.error('Backend error:', err.code, err.message);
  const invalid = err instanceof z.ZodError || err.code === '23503';
  res.status(invalid ? 400 : 500).json({ error: invalid ? 'Invalid input' : 'Server error' });
});
async function startServer() {
  try {
    await db.query('SELECT 1');
    console.log('PostgreSQL connected successfully!');
    app.listen(PORT, () => console.log(`VIRASAT Estates backend: http://localhost:${PORT}`));
  } catch (error) {
    console.error('Database connection failed:', error.code, error.message);
    await db.end();
    process.exit(1);
  }
}
startServer();
