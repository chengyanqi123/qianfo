import type { SavedPerson, SavedSignature, User } from '@qianfo/shared'
import { USER_PERSONS, USER_PROFILE, USER_SIGNATURES, userPersonUrl, userSignatureUrl } from '@qianfo/shared'
import { request } from './request'

export const getProfile = (): Promise<User> => request.get(USER_PROFILE)
export const getSignatures = (): Promise<SavedSignature[]> => request.get(USER_SIGNATURES)
export const addSignature = (data: { name: string; signature: string }): Promise<SavedSignature> =>
  request.post(USER_SIGNATURES, data)
export const setDefaultSignature = (id: number): Promise<void> => request.put(`${userSignatureUrl(id)}/default`)
export const deleteSignature = (id: number): Promise<void> => request.delete(userSignatureUrl(id))
export const getPersons = (): Promise<SavedPerson[]> => request.get(USER_PERSONS)
export const addPerson = (data: { name: string; idCard: string; phone: string }): Promise<SavedPerson> =>
  request.post(USER_PERSONS, data)
export const setDefaultPerson = (id: number): Promise<void> => request.put(`${userPersonUrl(id)}/default`)
export const deletePerson = (id: number): Promise<void> => request.delete(userPersonUrl(id))
