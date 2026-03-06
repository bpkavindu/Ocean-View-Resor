package com.example.hotel.dto;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.time.LocalDate;

@Data
public class ReservationRequest {
    @NotBlank
    private String guestName;

    private String address;

    @NotBlank
    @Pattern(regexp = "^\\+?\\d{7,15}$", message = "Invalid contact number")
    private String contact;

    @NotBlank
    private String roomType;

    private LocalDate checkIn;
    private LocalDate checkOut;
}
