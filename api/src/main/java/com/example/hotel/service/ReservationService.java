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

        // find available room of requested type
        List<Room> rooms = roomRepository.findByRoomType(req.getRoomType());
        for(Room r: rooms){
            List<Reservation> existing = reservationRepository.findByRoomId(r.getId());
            boolean conflict = existing.stream().anyMatch(ex -> datesOverlap(ex.getCheckIn(), ex.getCheckOut(), req.getCheckIn(), req.getCheckOut()));
            if(!conflict){
                Reservation res = new Reservation();
                res.setReservationNumber(generateReservationNumber());
                res.setGuestName(req.getGuestName());
                res.setAddress(req.getAddress());
                res.setContact(req.getContact());
                res.setRoomType(req.getRoomType());
                res.setRoomId(r.getId());
                res.setCheckIn(req.getCheckIn());
                res.setCheckOut(req.getCheckOut());
                return reservationRepository.save(res);
            }
        }
        throw new IllegalStateException("No available rooms for the selected dates and room type");
    }

    public Optional<Reservation> findByReservationNumber(String reservationNumber){
        return reservationRepository.findByReservationNumber(reservationNumber);
    }

    public java.util.List<Reservation> listAll(){
        return reservationRepository.findAll();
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

        existing.setGuestName(req.getGuestName());
        existing.setAddress(req.getAddress());
        existing.setContact(req.getContact());
        existing.setRoomType(req.getRoomType());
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
}
