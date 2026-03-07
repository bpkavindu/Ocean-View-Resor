package com.example.hotel.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "rooms")
public class Room {
    @Id
    private String id;
    private String roomNumber;
    private String roomType; // Single, Double, Deluxe
    private Long pricePerNight; // LKR
}
