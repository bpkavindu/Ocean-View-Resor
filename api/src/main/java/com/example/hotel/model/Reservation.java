package com.example.hotel.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Data
@Document(collection = "reservations")
public class Reservation {
    @Id
    private String id;
    private String reservationNumber;
    private String guestName;
    private String address;
    private String contact;
    private String roomType;
    private String roomId; // assigned room id
    private String roomNumber; // assigned room number snapshot
    private Long roomPrice; // room price snapshot at booking time (LKR)
    private LocalDate checkIn;
    private LocalDate checkOut;
}
