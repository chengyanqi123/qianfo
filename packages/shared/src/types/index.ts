// ========== 预约相关 ==========

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled'

export interface AppointmentPerson {
  name: string
  idCard: string
}

export interface Appointment {
  id: number
  userId: number
  date: string // 'YYYY-MM-DD'
  time: string // 'HH:mm'
  count: number // 人数
  persons: AppointmentPerson[] // 第一人为预约人本人
  useVehicle: boolean // 是否需要用车
  needGuide: boolean // 是否需要导赏员
  phone: string
  status: AppointmentStatus
  createdAt: string
  remark?: string
}

export interface CreateAppointmentDto {
  date: string
  time: string
  count: number
  persons: AppointmentPerson[] // 数量与 count 一致，第一人为预约人本人
  useVehicle: boolean // 是否需要用车
  needGuide: boolean // 是否需要导赏员
  phone: string
  remark?: string
}

// ========== 用户相关 ==========

export type UserRole = 'admin' | 'user'

export interface User {
  id: number
  role: UserRole
  createdAt: string
  username?: string
  phone?: string
  // 微信相关
  avatar?: string
  openid?: string
  nickname?: string
  sex?: number
  province?: string
  city?: string
  country?: string
  headimgurl?: string
  privilege?: string[]
  unionid?: string
}

export interface LoginDto {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  user: User
}

// ========== 森林防火安全须知签名 ==========

export interface SafetyNotice {
  id: number
  openId: string
  username: string
  userName: string
  nickName: string
  content: string
  signature: string
  createdAt: string
  updatedAt: string
}

export interface SafetyNoticeDTO {
  content: string
  signature?: string
  signatureId?: number
}

export interface SignatureTemplate {
  content: string
  startTime?: string
  endTime?: string
  advanceDays?: number
  updatedAt?: string
}

export interface SignatureTemplateUpdateDTO extends BookingRules {
  content: string
}

export interface SavedSignature {
  id: number
  name: string
  signature: string
  isDefault: boolean
}

export interface SavedPerson extends AppointmentPerson {
  id: number
  phone: string
  isDefault: boolean
}

export interface BookingRules {
  startTime: string // HH:mm
  endTime: string // HH:mm
  advanceDays: number // 包含今天
}

export interface HiddenBookingRules {
  hiddenEnabled: boolean
  hiddenStartTime: string // HH:mm
  hiddenEndTime: string // HH:mm，支持 24:00
}

// ========== 通用分页 ==========

export interface PageQuery {
  page: number
  pageSize: number
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface Result<T> {
  code: number
  message: string
  data: T
}

// ========== Dashboard 统计 ==========

export interface DashboardStats {
  totalAppointments: number
  todayAppointments: number
  totalUsers: number
  pendingAppointments: number
}

export interface DailyCount {
  date: string
  count: number
}

// ========== 设置 | 预约限制相关 ==========
export interface LimitResult {
  default: number
  dailys: { date: string; count: number; confirmedCount: number }[]
}
export interface SetDefaultLimitParams {
  capacity: number
}
export interface GetLimitByDateParams {
  startDate: string
  endDate: string
}
export interface SetLimitByDateParams {
  date: string
  capacity: number
}

export interface GetAppointmentInfoByDateParams {
  startDate: string // 日期字符串 'YYYY-MM-DD'
  endDate: string // 日期字符串 'YYYY-MM-DD'
}
export type AppointmentInfoResult = Record<
  string, // 日期字符串 'YYYY-MM-DD'
  {
    limit: number // 当天的预约限制
    confirmed: number // 已预约（包含确认和预约中）的数量
    remaining: number // 剩余可预约数量
  }
>
