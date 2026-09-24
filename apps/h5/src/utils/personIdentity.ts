import type { AppointmentPerson } from '@qianfo/shared'

export function personIdentity(person: AppointmentPerson): string {
  return JSON.stringify([person.name.trim(), person.idCard.trim().toUpperCase()])
}
