package com.example.hotel.repository;

import com.example.hotel.model.Room;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface RoomRepository extends MongoRepository<Room, String> {
    List<Room> findByRoomType(String roomType);
    Optional<Room> findByRoomNumber(String roomNumber);
}
