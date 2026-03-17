export interface Company {
  id: number
  name: string
  industry?: string
  website?: string
  phone?: string
  address?: string
  created_at: string
  updated_at: string
  contacts?: Contact[]
  deals?: Deal[]
}

export interface Contact {
  id: number
  first_name: string
  last_name: string
  email?: string
  phone?: string
  job_title?: string
  company_id?: number
  company_name?: string
  created_at: string
  updated_at: string
  deals?: Deal[]
  activities?: Activity[]
}

export interface Deal {
  id: number
  title: string
  value: number
  stage: 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost'
  contact_id?: number
  contact_name?: string
  company_id?: number
  company_name?: string
  close_date?: string
  created_at: string
  updated_at: string
  activities?: Activity[]
}

export interface Activity {
  id: number
  type: 'call' | 'email' | 'meeting' | 'note' | 'task'
  subject: string
  notes?: string
  due_date?: string
  completed: number
  contact_id?: number
  contact_name?: string
  deal_id?: number
  deal_title?: string
  created_at: string
  updated_at: string
}

export interface DashboardData {
  totalContacts: number
  totalCompanies: number
  openDeals: number
  totalDealValue: number
  dealsByStage: { stage: string; count: number; value: number }[]
  recentActivities: Activity[]
}
