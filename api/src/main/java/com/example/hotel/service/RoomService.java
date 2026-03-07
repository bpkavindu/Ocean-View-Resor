package com.example.hotel.service;

import com.example.hotel.dto.RoomRequest;
import com.example.hotel.model.Room;
import com.example.hotel.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RoomService {
    private final RoomRepository roomRepository;

    public List<Room> listAll() {
        List<Room> rooms = roomRepository.findAll();
        rooms.forEach(room -> {
            if (room.getPricePerNight() == null || room.getPricePerNight() <= 0) {
                room.setPricePerNight(defaultPriceByType(room.getRoomType()));
                roomRepository.save(room);
            }
        });
        return rooms;
    }

    public Room create(RoomRequest req) {
        String roomNumber = req.getRoomNumber().trim();
        String roomType = req.getRoomType().trim();
        if (roomRepository.findByRoomNumber(roomNumber).isPresent()) {
            throw new IllegalArgumentException("Room number already exists");
        }

        Room room = new Room();
        room.setRoomNumber(roomNumber);
        room.setRoomType(roomType);
        room.setPricePerNight(req.getPricePerNight());
        return roomRepository.save(room);
    }

    public Room update(String id, RoomRequest req) {
        Optional<Room> opt = roomRepository.findById(id);
        if (opt.isEmpty()) throw new IllegalArgumentException("Room not found");

        Room room = opt.get();
        String roomNumber = req.getRoomNumber().trim();
        String roomType = req.getRoomType().trim();

        Optional<Room> duplicate = roomRepository.findByRoomNumber(roomNumber);
        if (duplicate.isPresent() && !duplicate.get().getId().equals(room.getId())) {
            throw new IllegalArgumentException("Room number already exists");
        }

        room.setRoomNumber(roomNumber);
        room.setRoomType(roomType);
        room.setPricePerNight(req.getPricePerNight());
        return roomRepository.save(room);
    }

    private long defaultPriceByType(String roomType) {
        if ("Single".equals(roomType)) return 5000L;
        if ("Double".equals(roomType)) return 8000L;
        return 12000L;
    }
}
