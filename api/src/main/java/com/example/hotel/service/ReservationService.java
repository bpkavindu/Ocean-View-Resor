package com.example.hotel.service;

import com.example.hotel.dto.ReservationRequest;
import com.example.hotel.model.Reservation;
import com.example.hotel.model.Room;
import com.example.hotel.repository.ReservationRepository;
import com.example.hotel.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReservationService {
    private final ReservationRepository reservationRepository;
    private final RoomRepository roomRepository;

    public Reservation createReservation(ReservationRequest req){
        // basic date validation
        if(req.getCheckIn()==null || req.getCheckOut()==null || !req.getCheckOut().isAfter(req.getCheckIn())){
            throw new IllegalArgumentException("Invalid check-in/check-out dates");
        }

        // If a specific room is selected, reserve that exact room.
        if (req.getRoomId() != null && !req.getRoomId().isBlank()) {
            Room selectedRoom = roomRepository.findById(req.getRoomId())
                    .orElseThrow(() -> new IllegalArgumentException("Selected room not found"));

            if (!selectedRoom.getRoomType().equals(req.getRoomType())) {
                throw new IllegalArgumentException("Selected room does not match room type");
            }

            List<Reservation> existing = reservationRepository.findByRoomId(selectedRoom.getId());
            boolean conflict = existing.stream().anyMatch(ex -> datesOverlap(ex.getCheckIn(), ex.getCheckOut(), req.getCheckIn(), req.getCheckOut()));
            if (conflict) {
                throw new IllegalStateException("Selected room is not available for the chosen dates");
            }

            Reservation res = new Reservation();
            res.setReservationNumber(generateReservationNumber());
            res.setGuestName(req.getGuestName().trim());
            res.setAddress(req.getAddress().trim());
            res.setContact(req.getContact().trim());
            res.setRoomType(selectedRoom.getRoomType());
            res.setRoomId(selectedRoom.getId());
            res.setRoomNumber(selectedRoom.getRoomNumber());
            res.setRoomPrice(selectedRoom.getPricePerNight() != null ? selectedRoom.getPricePerNight() : defaultRate(selectedRoom.getRoomType()));
            res.setCheckIn(req.getCheckIn());
            res.setCheckOut(req.getCheckOut());
            return reservationRepository.save(res);
        }

        // find available room of requested type
        List<Room> rooms = roomRepository.findByRoomType(req.getRoomType());
        for(Room r: rooms){
            List<Reservation> existing = reservationRepository.findByRoomId(r.getId());
            boolean conflict = existing.stream().anyMatch(ex -> datesOverlap(ex.getCheckIn(), ex.getCheckOut(), req.getCheckIn(), req.getCheckOut()));
            if(!conflict){
                Reservation res = new Reservation();
                res.setReservationNumber(generateReservationNumber());
                res.setGuestName(req.getGuestName().trim());
                res.setAddress(req.getAddress().trim());
                res.setContact(req.getContact().trim());
                res.setRoomType(r.getRoomType());
                res.setRoomId(r.getId());
                res.setRoomNumber(r.getRoomNumber());
                res.setRoomPrice(r.getPricePerNight() != null ? r.getPricePerNight() : defaultRate(r.getRoomType()));
                res.setCheckIn(req.getCheckIn());
                res.setCheckOut(req.getCheckOut());
                return reservationRepository.save(res);
            }
        }
        throw new IllegalStateException("No available rooms for the selected dates and room type");
    }

    public Optional<Reservation> findByReservationNumber(String reservationNumber){
        return reservationRepository.findByReservationNumber(reservationNumber)
                .map(this::ensureRoomPrice);
    }

    public java.util.List<Reservation> listAll(){
        return reservationRepository.findAll().stream().map(this::ensureRoomPrice).toList();
    }

    public boolean deleteById(String id){
        if(reservationRepository.existsById(id)){
            reservationRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public Reservation updateReservation(String id, ReservationRequest req){
        java.util.Optional<Reservation> opt = reservationRepository.findById(id);
        if(opt.isEmpty()) throw new IllegalArgumentException("Reservation not found");
        Reservation existing = opt.get();
        if(req.getCheckIn()==null || req.getCheckOut()==null || !req.getCheckOut().isAfter(req.getCheckIn())){
            throw new IllegalArgumentException("Invalid check-in/check-out dates");
        }

        // check room availability for the same room
        java.util.List<Reservation> reservations = reservationRepository.findByRoomId(existing.getRoomId());
        boolean conflict = reservations.stream().filter(r -> !r.getId().equals(existing.getId()))
                .anyMatch(r -> datesOverlap(r.getCheckIn(), r.getCheckOut(), req.getCheckIn(), req.getCheckOut()));
        if(conflict) throw new IllegalStateException("Updated dates conflict with existing booking");

        existing.setGuestName(req.getGuestName().trim());
        existing.setAddress(req.getAddress().trim());
        existing.setContact(req.getContact().trim());
        roomRepository.findById(existing.getRoomId()).ifPresent(room -> {
            existing.setRoomType(room.getRoomType());
            existing.setRoomNumber(room.getRoomNumber());
            existing.setRoomPrice(room.getPricePerNight() != null ? room.getPricePerNight() : defaultRate(room.getRoomType()));
        });
        existing.setCheckIn(req.getCheckIn());
        existing.setCheckOut(req.getCheckOut());
        return reservationRepository.save(existing);
    }

    private String generateReservationNumber(){
        return "OVR-"+UUID.randomUUID().toString().substring(0,8).toUpperCase();
    }

    private boolean datesOverlap(java.time.LocalDate aStart, java.time.LocalDate aEnd, java.time.LocalDate bStart, java.time.LocalDate bEnd){
        // [aStart, aEnd) overlaps [bStart, bEnd) if aStart < bEnd && bStart < aEnd
        return aStart.isBefore(bEnd) && bStart.isBefore(aEnd);
    }

    private long defaultRate(String roomType) {
        if ("Single".equals(roomType)) return 5000L;
        if ("Double".equals(roomType)) return 8000L;
        return 12000L;
    }

    private Reservation ensureRoomPrice(Reservation reservation) {
        boolean hasPrice = reservation.getRoomPrice() != null && reservation.getRoomPrice() > 0;
        boolean hasRoomNumber = reservation.getRoomNumber() != null && !reservation.getRoomNumber().isBlank();
        if (hasPrice && hasRoomNumber) {
            return reservation;
        }

        Long resolvedPrice = null;
        String resolvedRoomNumber = reservation.getRoomNumber();
        if (reservation.getRoomId() != null && !reservation.getRoomId().isBlank()) {
            Room room = roomRepository.findById(reservation.getRoomId()).orElse(null);
            if (room != null) {
                resolvedPrice = room.getPricePerNight();
                resolvedRoomNumber = room.getRoomNumber();
            }
        }

        if (resolvedPrice == null || resolvedPrice <= 0) {
            resolvedPrice = defaultRate(reservation.getRoomType());
        }

        reservation.setRoomPrice(resolvedPrice);
        reservation.setRoomNumber(resolvedRoomNumber);
        return reservationRepository.save(reservation);
    }
}
