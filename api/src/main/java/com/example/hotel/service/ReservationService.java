package com.example.hotel.service;

import com.example.hotel.dto.ReservationRequest;
import com.example.hotel.model.Reservation;
import com.example.hotel.model.Room;
import com.example.hotel.repository.ReservationRepository;
import com.example.hotel.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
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

        if (req.getRoomId() == null || req.getRoomId().isBlank()) {
            throw new IllegalArgumentException("Please select a room");
        }

        // If a specific room is selected, reserve that exact room.
        Room selectedRoom = roomRepository.findById(req.getRoomId())
                .orElseThrow(() -> new IllegalArgumentException("Selected room not found"));

        if (!selectedRoom.getRoomType().equals(req.getRoomType())) {
            throw new IllegalArgumentException("Selected room does not match room type");
        }

        if (hasRoomConflict(selectedRoom.getId(), selectedRoom.getRoomNumber(), req.getCheckIn(), req.getCheckOut(), null)) {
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

        String targetRoomId = (req.getRoomId() != null && !req.getRoomId().isBlank()) ? req.getRoomId() : existing.getRoomId();
        Room targetRoom = roomRepository.findById(targetRoomId)
                .orElseThrow(() -> new IllegalArgumentException("Selected room not found"));

        if (!targetRoom.getRoomType().equals(req.getRoomType())) {
            throw new IllegalArgumentException("Selected room does not match room type");
        }

        boolean conflict = hasRoomConflict(targetRoom.getId(), targetRoom.getRoomNumber(), req.getCheckIn(), req.getCheckOut(), existing.getId());
        if(conflict) throw new IllegalStateException("Updated dates conflict with existing booking for this room");

        existing.setGuestName(req.getGuestName().trim());
        existing.setAddress(req.getAddress().trim());
        existing.setContact(req.getContact().trim());
        existing.setRoomId(targetRoom.getId());
        existing.setRoomType(targetRoom.getRoomType());
        existing.setRoomNumber(targetRoom.getRoomNumber());
        existing.setRoomPrice(targetRoom.getPricePerNight() != null ? targetRoom.getPricePerNight() : defaultRate(targetRoom.getRoomType()));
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

    private boolean hasRoomConflict(String roomId, String roomNumber, LocalDate checkIn, LocalDate checkOut, String excludeReservationId) {
        LinkedHashMap<String, Reservation> candidates = new LinkedHashMap<>();
        if (roomId != null && !roomId.isBlank()) {
            reservationRepository.findByRoomId(roomId).forEach(r -> candidates.put(r.getId(), r));
        }
        if (roomNumber != null && !roomNumber.isBlank()) {
            reservationRepository.findByRoomNumber(roomNumber).forEach(r -> candidates.put(r.getId(), r));
        }
        return candidates.values().stream()
                .filter(r -> excludeReservationId == null || !excludeReservationId.equals(r.getId()))
                .anyMatch(r -> datesOverlap(r.getCheckIn(), r.getCheckOut(), checkIn, checkOut));
    }
}
