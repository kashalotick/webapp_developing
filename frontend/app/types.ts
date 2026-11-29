// types/api.ts

// ---------- Common ----------
export interface ErrorSchema {
    code: string
    message: string
}

// export interface ValidationError {
//     loc: (string | number)[]
//     msg: string
//     type: string
//     input?: unknown
//     ctx?: Record<string, unknown>
// }
//
// export interface HTTPValidationError {
//     detail?: ValidationError[]
// }

// ---------- Auth ----------
export interface UserPost {
    login: string
    password: string
}

export interface AccessTokenRead {
    token: string
}

// ---------- Drivers ----------
export interface DriverCreate {
    name: string // 1..255
    country: string
    team: string // 1..255
    number: number // 1..99
}

export interface DriverRead extends DriverCreate {
    id: number
    rating: number
}

export type DriverUpdate = Partial<{
    name: string | null
    country: string | null
    team: string | null
    number: number | null
}>

export interface DriverReadShort {
    id: number
    name: string
}

export interface RatingDelta {
    delta: number // -100..100
}

// ---------- Races ----------
export interface RaceCreate {
    championship: string // 1..255
    name: string // 1..255
    start_date: string // ISO date-time
    duration: string // ISO 8601 duration, напр. "PT1H30M"
    track: string // 1..255
}

export interface RaceRead extends RaceCreate {
    id: number
}

export interface RaceReadShort {
    id: number
    name: string
}

export type RaceUpdate = Partial<{
    championship: string | null
    name: string | null
    start_date: string | null
    duration: string | null
    track: string | null
}>

// ---------- Race <-> Driver ----------
export interface DriverRegistration {
    driver_id: number
}

export interface DriverInRace {
    driver_id: number
    race_id: number
}

