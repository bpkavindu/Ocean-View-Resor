package com.example.hotel.config;

import com.example.hotel.model.Role;
import com.example.hotel.model.Room;
import com.example.hotel.model.User;
import com.example.hotel.repository.RoomRepository;
import com.example.hotel.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.HashSet;
import java.util.stream.IntStream;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    public CommandLineRunner init(UserRepository userRepository, RoomRepository roomRepository, org.springframework.security.crypto.password.PasswordEncoder passwordEncoder){
        return args -> {
            try{
                if(userRepository.findByUsername("admin").isEmpty()){
                    User u = new User();
                    u.setUsername("admin");
                    u.setPassword(passwordEncoder.encode("admin123"));
                    u.setRoles(new HashSet<>(java.util.Set.of(Role.ROLE_ADMIN)));
                    userRepository.save(u);
                    log.info("Seeded admin user");
                }
                if(userRepository.findByUsername("reception").isEmpty()){
                    User u = new User();
                    u.setUsername("reception");
                    u.setPassword(passwordEncoder.encode("recept123"));
                    u.setRoles(new HashSet<>(java.util.Set.of(Role.ROLE_RECEPTIONIST)));
                    userRepository.save(u);
                    log.info("Seeded reception user");
                }

                if(roomRepository.count()==0){
                    // create some rooms
                    IntStream.rangeClosed(101,110).forEach(n->{
                        Room r = new Room(); r.setRoomNumber(String.valueOf(n)); r.setRoomType("Single"); r.setPricePerNight(5000L); roomRepository.save(r);
                    });
                    IntStream.rangeClosed(201,205).forEach(n->{
                        Room r = new Room(); r.setRoomNumber(String.valueOf(n)); r.setRoomType("Double"); r.setPricePerNight(8000L); roomRepository.save(r);
                    });
                    IntStream.rangeClosed(301,303).forEach(n->{
                        Room r = new Room(); r.setRoomNumber(String.valueOf(n)); r.setRoomType("Deluxe"); r.setPricePerNight(12000L); roomRepository.save(r);
                    });
                    log.info("Seeded sample rooms");
                } else {
                    // Backfill missing prices for existing rooms in older databases.
                    roomRepository.findAll().forEach(room -> {
                        if (room.getPricePerNight() == null || room.getPricePerNight() <= 0) {
                            long price = switch (room.getRoomType()) {
                                case "Single" -> 5000L;
                                case "Double" -> 8000L;
                                default -> 12000L;
                            };
                            room.setPricePerNight(price);
                            roomRepository.save(room);
                        }
                    });
                }
            }catch(Exception e){
                log.warn("DataInitializer: MongoDB not available during startup. Continuing without seed data. Detail: {}", e.getMessage());
            }
        };
    }
}
