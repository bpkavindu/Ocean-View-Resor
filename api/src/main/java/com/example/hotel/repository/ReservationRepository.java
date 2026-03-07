package com.example.hotel.repository;

import com.example.hotel.model.Reservation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ReservationRepository extends MongoRepository<Reservation, String> {
    Optional<Reservation> findByReservationNumber(String reservationNumber);

    List<Reservation> findByRoomId(String roomId);

    List<Reservation> findByRoomNumber(String roomNumber);

    List<Reservation> findByRoomType(String roomType);
}
