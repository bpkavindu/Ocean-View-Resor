package com.example.hotel.controller;

import com.example.hotel.dto.ReservationRequest;
import com.example.hotel.model.Reservation;
import com.example.hotel.service.ReservationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody ReservationRequest req){
        try{
            Reservation r = reservationService.createReservation(req);
            return ResponseEntity.ok(r);
        }catch(IllegalArgumentException ex){
            return ResponseEntity.badRequest().body(ex.getMessage());
        }catch(IllegalStateException ex){
            return ResponseEntity.status(409).body(ex.getMessage());
        }
    }

    @GetMapping("/{reservationNumber}")
    public ResponseEntity<?> getByNumber(@PathVariable String reservationNumber){
        java.util.Optional<com.example.hotel.model.Reservation> opt = reservationService.findByReservationNumber(reservationNumber);
        return opt.map(ResponseEntity::ok).orElseGet(()->ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<?> listAll(){
        return ResponseEntity.ok(reservationService.listAll());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancel(@PathVariable String id){
        boolean removed = reservationService.deleteById(id);
        if(removed) return ResponseEntity.noContent().build();
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable String id, @Valid @RequestBody ReservationRequest req){
        try{
            com.example.hotel.model.Reservation updated = reservationService.updateReservation(id, req);
            return ResponseEntity.ok(updated);
        }catch(IllegalArgumentException ex){
            return ResponseEntity.badRequest().body(ex.getMessage());
        }catch(IllegalStateException ex){
            return ResponseEntity.status(409).body(ex.getMessage());
        }
    }
}
