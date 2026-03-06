package com.example.hotel.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class ReservationResponse {
    private String reservationNumber;
    private String guestName;
    private String address;
    private String contact;
    private String roomType;
    private String roomId;
    private LocalDate checkIn;
    private LocalDate checkOut;
}
