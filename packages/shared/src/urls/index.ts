// Auth
export const AUTH_LOGIN = '/auth/login';
export const AUTH_H5_LOGIN = '/auth/h5/login';

// Safety notice
export const SAFETY_NOTICE = '/safety-notice';

// Appointments
export const APPOINTMENTS = '/appointments';
export const APPOINTMENTS_HISTORY = '/appointments/history';
export const appointmentStatusUrl = (id: number) => `/appointments/${id}/status`;
export const appointmentsWriteOff = (id: number) => `/appointments/${id}/verify`;
// Users
export const USERS = '/users';
export const USER_PROFILE = '/users/me';
export const USER_SIGNATURES = '/users/me/signatures';
export const userSignatureUrl = (id: number) => `${USER_SIGNATURES}/${id}`;
export const USER_PERSONS = '/users/me/persons';
export const userPersonUrl = (id: number) => `${USER_PERSONS}/${id}`;

// Dashboard
export const DASHBOARD_STATS = '/dashboard/stats';
export const DASHBOARD_DAILY = '/dashboard/daily';
export const DASHBOARD_STATUS_DISTRIBUTION = '/dashboard/status-distribution';

// Setting / Capacity
export const SETTING_CAPACITY_DEFAULT = '/setting/capacity/default';
export const SETTING_CAPACITY_CONFIG = '/setting/capacity/config';
export const SETTING_CAPACITY = '/setting/capacity';
export const SETTING_CAPACITY_APPOINTMENT = '/setting/capacity/appointment';
export const SETTING_BOOKING_RULES = '/setting/booking-rules';
export const SETTING_SIGNATURE_TEMPLATE = '/setting/signature-template';
