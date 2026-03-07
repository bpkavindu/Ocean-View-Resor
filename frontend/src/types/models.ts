export interface User {
  username: string
  roles: string[]
}

export interface AuthResponse {
  token: string
  roles?: string[]
}

export interface Reservation {
  _id?: string
  reservationNumber: string
  guestName: string
  address: string
  contact: string
  roomType: string
  roomNumber?: string
  roomPrice?: number
  checkIn: string
  checkOut: string
  createdAt?: string
  total?: number
}

export interface ReservationRequest {
  guestName: string
  address: string
  contact: string
  roomType: string
  roomId?: string
  checkIn: string
  checkOut: string
}

export interface Room {
  id?: string
  _id?: string
  roomNumber: string
  roomType: string
  pricePerNight: number
}

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
  roles?: string[]
}
