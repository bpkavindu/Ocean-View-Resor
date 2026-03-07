package com.example.hotel.dto;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.time.LocalDate;

@Data
public class ReservationRequest {
    @NotBlank
    private String guestName;

    @NotBlank
    private String address;

    @NotBlank
    @Pattern(regexp = "^\\+?\\d{7,15}$", message = "Invalid contact number")
    private String contact;

    @NotBlank
    private String roomType;

    // Selected room id from room list. Optional for backward compatibility.
    private String roomId;

    @NotNull
    private LocalDate checkIn;

    @NotNull
    private LocalDate checkOut;
}
