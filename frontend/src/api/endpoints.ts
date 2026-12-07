import client from './client';

// --- Auth ---
export const authLogin = (email: string, password: string) =>
  client.post('/api/auth/login', { email, password });

export const authRegister = (email: string, password: string, full_name: string) =>
  client.post('/api/auth/register', { email, password, full_name });

export const authMe = () => client.get('/api/auth/me');

// --- Command ---
export const sendCommand = (command: string, context: Record<string, unknown> = {}) =>
  client.post('/api/command', { command, context });

// --- Dashboard ---
export const getDashboardBriefing = () => client.get('/api/dashboard/briefing');

// --- Emails ---
export const getEmails = (category?: string) =>
  client.get('/api/emails', { params: category ? { category } : {} });

export const getEmail = (id: number) => client.get(`/api/emails/${id}`);

export const generateEmailReply = (id: number) =>
  client.post(`/api/emails/${id}/generate-reply`);

export const requestEmailSend = (id: number) =>
  client.post(`/api/emails/${id}/request-send`);

// --- Calendar ---
export const getCalendarEvents = () => client.get('/api/calendar/events');

export const createCalendarEvent = (data: Record<string, unknown>) =>
  client.post('/api/calendar/events', data);

// --- Financial ---
export const getBills = () => client.get('/api/financial/bills');

export const getRefunds = () => client.get('/api/financial/refunds');

export const getFinancialSummary = () => client.get('/api/financial/summary');

// --- Tasks ---
export const getTasks = () => client.get('/api/tasks');

export const createTask = (data: Record<string, unknown>) =>
  client.post('/api/tasks', data);

export const updateTask = (id: number, data: Record<string, unknown>) =>
  client.patch(`/api/tasks/${id}`, data);

// --- Agents ---
export const getAgents = () => client.get('/api/agents');

export const getAgentHistory = (agentName: string) =>
  client.get(`/api/agents/${agentName}/history`);

// --- Approvals ---
export const getApprovals = () => client.get('/api/approvals');

export const approveAction = (id: number) =>
  client.post(`/api/approvals/${id}/approve`);

export const rejectAction = (id: number) =>
  client.post(`/api/approvals/${id}/reject`);

// --- Notifications ---
export const getNotifications = () => client.get('/api/notifications');

export const markNotificationRead = (id: number) =>
  client.patch(`/api/notifications/${id}/read`);

// --- Refunds & Expenses ---
export const createRefund = (data: Record<string, unknown>) =>
  client.post('/api/financial/refunds', data);

export const updateRefund = (id: number, data: Record<string, unknown>) =>
  client.patch(`/api/financial/refunds/${id}`, data);

export const generateRefundFollowup = (id: number) =>
  client.post(`/api/financial/refunds/${id}/followup`);

export const getExpenses = () => client.get('/api/financial/expenses');

export const createExpense = (data: Record<string, unknown>) =>
  client.post('/api/financial/expenses', data);

export const requestBillPayment = (id: number) =>
  client.post(`/api/financial/bills/${id}/request-payment`);

// --- Documents ---
export const getDocuments = () => client.get('/api/documents');

export const createDocument = (data: Record<string, unknown>) =>
  client.post('/api/documents', data);

export const uploadDocument = (file: File) => {
  const form = new FormData();
  form.append('file', file);
  return client.post('/api/documents/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const reviewDocument = (id: number) =>
  client.post(`/api/documents/${id}/review`);

export const requestDocumentSubmit = (id: number) =>
  client.post(`/api/documents/${id}/request-submit`);

// --- Activity & History ---
export const getActivityLogs = () => client.get('/api/activity');

export const getCommandHistory = () => client.get('/api/command/history');

// --- Settings & Integrations ---
export const getPreferences = () => client.get('/api/settings/preferences');

export const updatePreferences = (data: Record<string, unknown>) =>
  client.patch('/api/settings/preferences', data);

export const getIntegrations = () => client.get('/api/settings/integrations');

export const toggleIntegration = (provider: string) =>
  client.post(`/api/settings/integrations/${provider}/toggle`);
