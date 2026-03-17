import express from 'express'
import cors from 'cors'
import db from './database.js'

const app = express()
app.use(cors())
app.use(express.json())

// Helper
const now = () => new Date().toISOString()

// ── Companies ──────────────────────────────────────────────────────────────
app.get('/api/companies', (req, res) => {
  const rows = db.prepare('SELECT * FROM companies ORDER BY name').all()
  res.json(rows)
})

app.get('/api/companies/:id', (req, res) => {
  const company = db.prepare('SELECT * FROM companies WHERE id = ?').get(req.params.id)
  if (!company) return res.status(404).json({ error: 'Not found' })
  const contacts = db.prepare('SELECT * FROM contacts WHERE company_id = ?').all(req.params.id)
  const deals = db.prepare('SELECT * FROM deals WHERE company_id = ?').all(req.params.id)
  res.json({ ...company, contacts, deals })
})

app.post('/api/companies', (req, res) => {
  const { name, industry, website, phone, address } = req.body
  if (!name) return res.status(400).json({ error: 'Name is required' })
  const result = db.prepare(
    'INSERT INTO companies (name, industry, website, phone, address) VALUES (?, ?, ?, ?, ?)'
  ).run(name, industry || null, website || null, phone || null, address || null)
  res.status(201).json(db.prepare('SELECT * FROM companies WHERE id = ?').get(result.lastInsertRowid))
})

app.put('/api/companies/:id', (req, res) => {
  const { name, industry, website, phone, address } = req.body
  db.prepare(
    'UPDATE companies SET name=?, industry=?, website=?, phone=?, address=?, updated_at=? WHERE id=?'
  ).run(name, industry || null, website || null, phone || null, address || null, now(), req.params.id)
  res.json(db.prepare('SELECT * FROM companies WHERE id = ?').get(req.params.id))
})

app.delete('/api/companies/:id', (req, res) => {
  db.prepare('DELETE FROM companies WHERE id = ?').run(req.params.id)
  res.status(204).end()
})

// ── Contacts ───────────────────────────────────────────────────────────────
app.get('/api/contacts', (req, res) => {
  const rows = db.prepare(`
    SELECT c.*, comp.name as company_name
    FROM contacts c
    LEFT JOIN companies comp ON c.company_id = comp.id
    ORDER BY c.first_name, c.last_name
  `).all()
  res.json(rows)
})

app.get('/api/contacts/:id', (req, res) => {
  const contact = db.prepare(`
    SELECT c.*, comp.name as company_name
    FROM contacts c
    LEFT JOIN companies comp ON c.company_id = comp.id
    WHERE c.id = ?
  `).get(req.params.id)
  if (!contact) return res.status(404).json({ error: 'Not found' })
  const deals = db.prepare('SELECT * FROM deals WHERE contact_id = ?').all(req.params.id)
  const activities = db.prepare('SELECT * FROM activities WHERE contact_id = ?').all(req.params.id)
  res.json({ ...contact, deals, activities })
})

app.post('/api/contacts', (req, res) => {
  const { first_name, last_name, email, phone, job_title, company_id } = req.body
  if (!first_name || !last_name) return res.status(400).json({ error: 'First and last name are required' })
  const result = db.prepare(
    'INSERT INTO contacts (first_name, last_name, email, phone, job_title, company_id) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(first_name, last_name, email || null, phone || null, job_title || null, company_id || null)
  res.status(201).json(db.prepare('SELECT * FROM contacts WHERE id = ?').get(result.lastInsertRowid))
})

app.put('/api/contacts/:id', (req, res) => {
  const { first_name, last_name, email, phone, job_title, company_id } = req.body
  db.prepare(
    'UPDATE contacts SET first_name=?, last_name=?, email=?, phone=?, job_title=?, company_id=?, updated_at=? WHERE id=?'
  ).run(first_name, last_name, email || null, phone || null, job_title || null, company_id || null, now(), req.params.id)
  res.json(db.prepare('SELECT * FROM contacts WHERE id = ?').get(req.params.id))
})

app.delete('/api/contacts/:id', (req, res) => {
  db.prepare('DELETE FROM contacts WHERE id = ?').run(req.params.id)
  res.status(204).end()
})

// ── Deals ──────────────────────────────────────────────────────────────────
app.get('/api/deals', (req, res) => {
  const rows = db.prepare(`
    SELECT d.*,
      c.first_name || ' ' || c.last_name as contact_name,
      comp.name as company_name
    FROM deals d
    LEFT JOIN contacts c ON d.contact_id = c.id
    LEFT JOIN companies comp ON d.company_id = comp.id
    ORDER BY d.created_at DESC
  `).all()
  res.json(rows)
})

app.get('/api/deals/:id', (req, res) => {
  const deal = db.prepare(`
    SELECT d.*,
      c.first_name || ' ' || c.last_name as contact_name,
      comp.name as company_name
    FROM deals d
    LEFT JOIN contacts c ON d.contact_id = c.id
    LEFT JOIN companies comp ON d.company_id = comp.id
    WHERE d.id = ?
  `).get(req.params.id)
  if (!deal) return res.status(404).json({ error: 'Not found' })
  const activities = db.prepare('SELECT * FROM activities WHERE deal_id = ?').all(req.params.id)
  res.json({ ...deal, activities })
})

app.post('/api/deals', (req, res) => {
  const { title, value, stage, contact_id, company_id, close_date } = req.body
  if (!title) return res.status(400).json({ error: 'Title is required' })
  const result = db.prepare(
    'INSERT INTO deals (title, value, stage, contact_id, company_id, close_date) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(title, value || 0, stage || 'lead', contact_id || null, company_id || null, close_date || null)
  res.status(201).json(db.prepare('SELECT * FROM deals WHERE id = ?').get(result.lastInsertRowid))
})

app.put('/api/deals/:id', (req, res) => {
  const { title, value, stage, contact_id, company_id, close_date } = req.body
  db.prepare(
    'UPDATE deals SET title=?, value=?, stage=?, contact_id=?, company_id=?, close_date=?, updated_at=? WHERE id=?'
  ).run(title, value || 0, stage, contact_id || null, company_id || null, close_date || null, now(), req.params.id)
  res.json(db.prepare('SELECT * FROM deals WHERE id = ?').get(req.params.id))
})

app.delete('/api/deals/:id', (req, res) => {
  db.prepare('DELETE FROM deals WHERE id = ?').run(req.params.id)
  res.status(204).end()
})

// ── Activities ─────────────────────────────────────────────────────────────
app.get('/api/activities', (req, res) => {
  const rows = db.prepare(`
    SELECT a.*,
      c.first_name || ' ' || c.last_name as contact_name,
      d.title as deal_title
    FROM activities a
    LEFT JOIN contacts c ON a.contact_id = c.id
    LEFT JOIN deals d ON a.deal_id = d.id
    ORDER BY a.due_date ASC, a.created_at DESC
  `).all()
  res.json(rows)
})

app.post('/api/activities', (req, res) => {
  const { type, subject, notes, due_date, contact_id, deal_id } = req.body
  if (!subject) return res.status(400).json({ error: 'Subject is required' })
  const result = db.prepare(
    'INSERT INTO activities (type, subject, notes, due_date, contact_id, deal_id) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(type || 'note', subject, notes || null, due_date || null, contact_id || null, deal_id || null)
  res.status(201).json(db.prepare('SELECT * FROM activities WHERE id = ?').get(result.lastInsertRowid))
})

app.put('/api/activities/:id', (req, res) => {
  const { type, subject, notes, due_date, completed, contact_id, deal_id } = req.body
  db.prepare(
    'UPDATE activities SET type=?, subject=?, notes=?, due_date=?, completed=?, contact_id=?, deal_id=?, updated_at=? WHERE id=?'
  ).run(type, subject, notes || null, due_date || null, completed ? 1 : 0, contact_id || null, deal_id || null, now(), req.params.id)
  res.json(db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id))
})

app.delete('/api/activities/:id', (req, res) => {
  db.prepare('DELETE FROM activities WHERE id = ?').run(req.params.id)
  res.status(204).end()
})

// ── Dashboard ──────────────────────────────────────────────────────────────
app.get('/api/dashboard', (req, res) => {
  const totalContacts = db.prepare('SELECT COUNT(*) as count FROM contacts').get().count
  const totalCompanies = db.prepare('SELECT COUNT(*) as count FROM companies').get().count
  const openDeals = db.prepare("SELECT COUNT(*) as count FROM deals WHERE stage NOT IN ('won','lost')").get().count
  const totalDealValue = db.prepare("SELECT COALESCE(SUM(value),0) as total FROM deals WHERE stage NOT IN ('won','lost')").get().total
  const dealsByStage = db.prepare(`
    SELECT stage, COUNT(*) as count, COALESCE(SUM(value),0) as value
    FROM deals GROUP BY stage
  `).all()
  const recentActivities = db.prepare(`
    SELECT a.*, c.first_name || ' ' || c.last_name as contact_name
    FROM activities a
    LEFT JOIN contacts c ON a.contact_id = c.id
    ORDER BY a.created_at DESC LIMIT 10
  `).all()
  res.json({ totalContacts, totalCompanies, openDeals, totalDealValue, dealsByStage, recentActivities })
})

app.listen(3001, () => console.log('CRM API running on http://localhost:3001'))
