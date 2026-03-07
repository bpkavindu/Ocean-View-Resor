package com.example.hotel.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class RoomRequest {
    @NotBlank
    private String roomNumber;

    @NotBlank
    private String roomType;

    @NotNull
    @Positive
    private Long pricePerNight;
}
