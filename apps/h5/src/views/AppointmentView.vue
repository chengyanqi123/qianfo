<template>
  <div>
    <van-nav-bar title="千佛云境" fixed placeholder />

    <van-pull-refresh v-model="refreshing" @refresh="init">
      <div class="page-container">
        <van-form ref="formRef" @submit="onSubmit" class="form-card">
          <!-- 预约日期 -->
          <van-field
            v-model="form.date"
            name="date"
            label="预约日期"
            placeholder="请选择日期"
            readonly
            is-link
            :rules="[{ required: true, message: '请选择预约日期' }]"
            @click="showDatePicker = true"
          />
          <!-- 预约时间 -->
          <van-field
            v-model="form.time"
            name="time"
            label="预约时间"
            placeholder="请选择时间"
            readonly
            is-link
            :rules="[{ required: true, message: '请选择预约时间' }]"
            @click="showTimePicker = true"
          />
          <!-- 联系电话 -->
          <van-field
            v-model="form.phone"
            name="phone"
            label="联系电话"
            placeholder="请输入联系电话"
            type="tel"
            clearable
            :rules="[
              { required: true, message: '请填写联系电话' },
              { pattern: /^1[3-9]\d{9}$/, message: '请填写正确的联系电话' },
            ]"
            @blur="autoFill('phone')"
          >
            <!-- <template #button>
            <van-button size="small" type="primary" plain @click="handleSendCode"> 发送验证码 </van-button>
          </template> -->
          </van-field>
          <!-- 人数与预约人员 -->
          <van-field name="count" label="预约人数" :rules="[{ required: true }]">
            <template #input>
              <van-stepper v-model="form.count" min="1" max="7" />
            </template>
          </van-field>
          <!-- 备注 -->
          <van-field
            v-model="form.remark"
            name="remark"
            label="备注"
            type="textarea"
            rows="2"
            autosize
            placeholder="选填，如特殊需求"
            maxlength="100"
            show-word-limit
            :rules="[
              { required: false, message: '备注不能超过80字', validator: (value: string) => value.length <= 80 },
            ]"
          />

          <!-- 同行人员 -->
          <div v-for="(person, index) in form.persons" :key="index" class="person-section">
            <div class="person-header">
              <div class="person-title">{{ index === 0 ? '预约人本人' : `同行人员 ${index}` }}</div>
              <van-button
                v-if="index > 0"
                size="small"
                type="primary"
                plain
                native-type="button"
                @click="openPersonPicker(index)"
              >
                快速添加
              </van-button>
            </div>
            <van-field
              v-model="person.name"
              :name="`person-name-${index}`"
              label="姓名"
              placeholder="请输入姓名"
              maxlength="64"
              clearable
              :rules="[{ required: true, message: '请填写姓名' }]"
              @blur="index === 0 && autoFill('name')"
            />
            <van-field
              v-model="person.idCard"
              :name="`person-id-card-${index}`"
              label="身份证号"
              placeholder="请输入身份证号"
              maxlength="18"
              clearable
              :rules="[
                { required: true, message: '请填写身份证号' },
                { pattern: /^\d{17}[\dXx]$/, message: '请填写正确的18位身份证号' },
              ]"
            />
          </div>

          <!-- 协议阅读 -->
          <div class="submit-btn">
            <van-checkbox
              class="agreement-checkbox"
              shape="square"
              icon-size="14px"
              :model-value="agreementSigned"
              @update:model-value="onAgreementChange"
            >
              <span>我已阅读</span>
              <span style="color: var(--van-primary-color)">《安全承诺及告知书》</span>
              <span>并签字</span>
            </van-checkbox>
            <van-button
              round
              block
              type="primary"
              native-type="submit"
              :loading="submitting"
              :disabled="!agreementSigned || submitting"
            >
              提交预约
            </van-button>
          </div>
        </van-form>
      </div>
    </van-pull-refresh>

    <!-- 日期选择器 -->
    <van-calendar
      v-if="inited"
      v-model:show="showDatePicker"
      @confirm="onCalendarConfirm"
      switch-mode="month"
      :min-date="dateAllowRange[0]"
      :max-date="dateAllowRange[1]"
      :formatter="formatter"
    />

    <!-- 时间选择器 -->
    <van-popup v-model:show="showTimePicker" position="bottom" round>
      <van-time-picker
        v-model="timePickerValue"
        title="选择时间"
        :filter="timeFilter"
        @confirm="onTimeConfirm"
        @cancel="showTimePicker = false"
      />
    </van-popup>

    <SavedPersonPicker
      v-model:visible="personPickerVisible"
      :unavailable-keys="unavailablePersonKeys"
      @select="onSavedPersonSelected"
    />
    <SafetyNoticeDialog v-model:visible="safetyNoticeVisible" @signed="onAgreementSigned" />
  </div>
</template>

<script setup lang="ts">
import { computed, onActivated, onDeactivated, ref, shallowRef, toRaw, watch } from 'vue'
import { showSuccessToast, showFailToast, type FormInstance, type PickerOption } from 'vant'
import { submitAppointment } from '@/api/appointment'
import type { CreateAppointmentDto, HiddenBookingRules, SavedPerson } from '@qianfo/shared'
import dayjs from 'dayjs'
import { getBookingRules, getDefaultLimit, getReserveByDate } from '@/api/setting'
import { getPersons } from '@/api/profile'
import { useAppointmentHistory } from '@/hooks/useAppointmentHistory'
import SafetyNoticeDialog from '@/components/SafetyNoticeDialog.vue'
import SavedPersonPicker from '@/components/profile/SavedPersonPicker.vue'
import { personIdentity } from '@/utils/personIdentity'
defineOptions({ name: 'AppointmentView' })

const formRef = ref<FormInstance>()
const showDatePicker = ref(false)
const showTimePicker = ref(false)
const inited = ref(false)
const refreshing = ref(false)
const submitting = ref(false)
const agreementSigned = shallowRef(false)
const safetyNoticeVisible = shallowRef(false)
const personPickerVisible = shallowRef(false)
const selectedPersonIndex = shallowRef<number | null>(null)
//
const { getHistory, addHistory } = useAppointmentHistory()
//
const defaultAdvanceDays = 7
const dateAllowRange = ref<[Date, Date]>([new Date(), dayjs().add(defaultAdvanceDays - 1, 'day').toDate()])
const timeAllowRange = ref<[string, string]>(['07:00', '18:00'])
const hiddenBookingRules = shallowRef<Partial<HiddenBookingRules>>({})
const calendarTime = shallowRef(dayjs().format('HH:mm'))
const timePickerValue = ref<string[]>(['07', '00'])
const defaultForm: CreateAppointmentDto = {
  date: '',
  time: '',
  count: 1,
  persons: [{ name: '', idCard: '' }],
  useVehicle: false,
  needGuide: false,
  phone: '',
  remark: '',
}
const form = ref<CreateAppointmentDto>({ ...defaultForm, persons: [{ name: '', idCard: '' }] })
const unavailablePersonKeys = computed(() =>
  form.value.persons.filter((_, index) => index !== selectedPersonIndex.value).map(personIdentity),
)
watch(
  () => form.value.count,
  (count) => {
    const persons = form.value.persons
    while (persons.length < count) persons.push({ name: '', idCard: '' })
    if (persons.length > count) persons.splice(count)
  },
)
const setting = ref({
  totalLimit: -1,
})
const daliys = ref<Awaited<ReturnType<typeof getReserveByDate>>>({})

watch(showDatePicker, (shown, _, onCleanup) => {
  if (!shown) return
  const updateTime = () => {
    calendarTime.value = dayjs().format('HH:mm')
  }
  updateTime()
  const timer = window.setInterval(updateTime, 1000)
  onCleanup(() => window.clearInterval(timer))
})

// 初始化
async function init() {
  inited.value = false
  hiddenBookingRules.value = {}
  try {
    const rules = await getBookingRules()
    const { startTime, endTime, advanceDays, hiddenEnabled, hiddenStartTime, hiddenEndTime } = rules
    hiddenBookingRules.value = { hiddenEnabled, hiddenStartTime, hiddenEndTime }
    timeAllowRange.value = [startTime ?? timeAllowRange.value[0], endTime ?? timeAllowRange.value[1]]
    dateAllowRange.value = [
      new Date(),
      dayjs()
        .add((advanceDays ?? defaultAdvanceDays) - 1, 'day')
        .toDate(),
    ]
    if (
      form.value.date &&
      (form.value.date < dayjs(dateAllowRange.value[0]).format('YYYY-MM-DD') ||
        form.value.date > dayjs(dateAllowRange.value[1]).format('YYYY-MM-DD'))
    ) {
      form.value.date = ''
      form.value.time = ''
    }
    if (form.value.time && !isAllowedTime(form.value.time, form.value.date)) form.value.time = ''
  } catch {
    /* 请求拦截器统一提示。 */
  }
  try {
    const person = (await getPersons()).find((item) => item.isDefault)
    if (person && !form.value.persons[0].name) {
      form.value.persons[0] = { name: person.name, idCard: person.idCard }
      form.value.phone = person.phone
    }
  } catch {
    /* 请求拦截器统一提示。 */
  }
  getDefaultLimit()
    .then((data) => {
      setting.value.totalLimit = data
      // 获取预约人数的限制
      return getReserveByDate({
        startDate: dayjs(dateAllowRange.value[0]).format('YYYY-MM-DD'),
        endDate: dayjs(dateAllowRange.value[1]).format('YYYY-MM-DD'),
      })
    })
    .then((data) => {
      daliys.value = data || {}
      // 获取营业时间段
    })
    .catch((e) => {
      // showFailToast(e?.message || '系统初始化失败，请稍后重试!');
    })
    .finally(() => {
      inited.value = true
      refreshing.value = false
    })
}
onActivated(init)
onDeactivated(() => {
  showDatePicker.value = false
})

function minutes(value: string) {
  const [hour, minute] = value.split(':').map(Number)
  return hour * 60 + minute
}

function isAllowedTime(value: string, date: string) {
  const selected = minutes(value)
  if (selected < minutes(timeAllowRange.value[0]) || selected > minutes(timeAllowRange.value[1])) return false
  if (date === dayjs().format('YYYY-MM-DD')) {
    return selected > dayjs().hour() * 60 + dayjs().minute() + 15
  }
  return true
}

function availableSlots(date: string) {
  const slots: string[] = []
  for (let minute = 0; minute < 1440; minute += 30) {
    const value = `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`
    if (isAllowedTime(value, date)) slots.push(value)
  }
  return slots
}

const clockTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/

function isHiddenBookingActive(now: string) {
  const { hiddenEnabled, hiddenStartTime, hiddenEndTime } = hiddenBookingRules.value
  if (
    hiddenEnabled !== true ||
    !hiddenStartTime ||
    !hiddenEndTime ||
    !clockTime.test(hiddenStartTime) ||
    (hiddenEndTime !== '24:00' && !clockTime.test(hiddenEndTime))
  ) {
    return false
  }

  if (hiddenStartTime <= hiddenEndTime) return now >= hiddenStartTime && now < hiddenEndTime
  return now >= hiddenStartTime || now < hiddenEndTime
}

function isDateAtCapacity(date: string, now = dayjs().format('HH:mm')) {
  const daily = daliys.value[date]
  if (!daily || daily.remaining > 0 || (setting.value.totalLimit === -1 && daily.limit === -1)) return false
  return daily.limit === 0 || !isHiddenBookingActive(now)
}

// 日期选择
function onCalendarConfirm(value: Date) {
  const selectDate = dayjs(value).format('YYYY-MM-DD')
  const today = dayjs().format('YYYY-MM-DD')
  // 如果选择日期在今天之前
  if (dayjs(selectDate).isBefore(today)) {
    showFailToast({
      type: 'fail',
      mask: true,
      message: '请选择有效日期',
      duration: 1800,
    })
    return
  }
  if (availableSlots(selectDate).length === 0) {
    showFailToast('该日期没有可预约的时间')
    return
  }
  if (isDateAtCapacity(selectDate)) {
    showFailToast('该日期已约满，请重新选择')
    return
  }
  if (form.value.time && !isAllowedTime(form.value.time, selectDate)) form.value.time = ''
  form.value.date = selectDate
  showDatePicker.value = false
}
function formatter(day: any) {
  const date = dayjs(day.date)
  const dateString = date.format('YYYY-MM-DD')
  if (dateString === dayjs().format('YYYY-MM-DD')) day.text = '今天'
  if (availableSlots(dateString).length === 0) {
    day.type = 'disabled'
    day.bottomInfo = '不可预约'
    return day
  }

  const daily = daliys.value[dateString]
  if (!daily) return day

  // 不限额
  const { limit, remaining } = daily
  const isNotLimit = setting.value.totalLimit === -1 && limit === -1
  if (isNotLimit) {
    day.bottomInfo = '不限'
    return day
  }

  // 有限额
  if (isDateAtCapacity(dateString, calendarTime.value)) {
    day.type = 'disabled'
    day.bottomInfo = '已约满'
  } else if (remaining > 0) {
    day.bottomInfo = `余${remaining}`
  }

  return day
}

// 时间选择
function onTimeConfirm({ selectedValues }: { selectedValues: string[] }) {
  const value = selectedValues.slice(0, 2).join(':')
  if (!isAllowedTime(value, form.value.date || dayjs().format('YYYY-MM-DD'))) {
    showFailToast('请选择可预约时间')
    return
  }
  form.value.time = value
  showTimePicker.value = false
}
function timeFilter(type: string, options: PickerOption[]) {
  const slots = availableSlots(form.value.date || dayjs().format('YYYY-MM-DD'))
  if (type === 'hour') {
    return options.filter((o) => slots.some((slot) => slot.startsWith(`${o.value}:`)))
  }
  if (type === 'minute') {
    return options.filter((o) => slots.includes(`${timePickerValue.value[0]}:${o.value}`))
  }
  return options
}

// 自动填充
function openPersonPicker(index: number) {
  selectedPersonIndex.value = index
  personPickerVisible.value = true
}

function onSavedPersonSelected(person: SavedPerson) {
  const index = selectedPersonIndex.value
  if (index === null || !form.value.persons[index]) return
  if (unavailablePersonKeys.value.includes(personIdentity(person))) {
    showFailToast('该预约人已添加')
    return
  }
  form.value.persons[index] = { name: person.name, idCard: person.idCard }
  if (index === 0) form.value.phone = person.phone
  selectedPersonIndex.value = null
}

function autoFill(field: 'name' | 'phone') {
  if (field === 'name') {
    if (form.value.phone) return
    const phone = getHistory(form.value.persons[0].name)
    phone && (form.value.phone = phone)
    return
  }
  if (field === 'phone') {
    if (form.value.persons[0].name) return
    const name = getHistory(form.value.phone)
    name && (form.value.persons[0].name = name)
    return
  }
}

// 提交和重置
async function onSubmit() {
  const identities = form.value.persons.map(personIdentity)
  if (new Set(identities).size !== identities.length) {
    showFailToast('预约人员不能重复')
    return
  }

  if (!agreementSigned.value) {
    showFailToast('请先阅读协议并完成签字')
    return
  }

  if (!isAllowedTime(form.value.time, form.value.date)) {
    showFailToast('预约时间已不可用，请重新选择')
    return
  }
  if (isDateAtCapacity(form.value.date)) {
    showFailToast('该日期已约满，请重新选择')
    return
  }
  submitting.value = true
  try {
    await submitAppointment(toRaw(form.value))
    showSuccessToast('预约成功！')
    addHistory(form.value.persons[0].name, form.value.phone)

    resetForm()
    await init()
  } catch {
    // 错误由请求拦截器提示
  } finally {
    submitting.value = false
  }
}
function resetForm() {
  formRef.value?.resetValidation()
  form.value = { ...defaultForm, persons: [{ name: '', idCard: '' }] }
  agreementSigned.value = false
}

function onAgreementChange(checked: boolean) {
  if (checked) {
    safetyNoticeVisible.value = true
    return
  }
  agreementSigned.value = false
}

function onAgreementSigned() {
  agreementSigned.value = true
}
</script>

<style scoped>
.page-container {
  /* min-height: 100vh; */
  width: 100%;
}

.form-card {
  margin: 16px;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.person-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px 8px;
}

.person-title {
  color: #323233;
  font-size: 14px;
  font-weight: bold;
}

.submit-btn {
  padding: 16px;
}

.agreement-checkbox {
  margin-bottom: 12px;
  font-size: 13.5px;
  --van-checkbox-label-margin: 6px;
}

.loading-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
