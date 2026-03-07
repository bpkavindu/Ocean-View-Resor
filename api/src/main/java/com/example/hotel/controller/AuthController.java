package com.example.hotel.controller;

import com.example.hotel.dto.AuthRequest;
import com.example.hotel.dto.AuthResponse;
import com.example.hotel.dto.RegisterRequest;
import com.example.hotel.model.User;
import com.example.hotel.security.JwtTokenProvider;
import com.example.hotel.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    @PostMapping("/register")
    public ResponseEntity<?> register(@jakarta.validation.Valid @RequestBody RegisterRequest req){
        if(userService.findByUsername(req.getUsername()).isPresent()){
            return ResponseEntity.status(409).body("Username already exists");
        }
        com.example.hotel.model.User u = new com.example.hotel.model.User();
        u.setUsername(req.getUsername());
        u.setPassword(req.getPassword());
        if(req.getRoles()!=null){
            java.util.Set<com.example.hotel.model.Role> rs = new java.util.HashSet<>();
            for(String r: req.getRoles()){
                try{ rs.add(com.example.hotel.model.Role.valueOf(r)); }catch(Exception ex){}
            }
            u.setRoles(rs);
        }
        userService.createUser(u);
        return ResponseEntity.ok("User created");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest req){
        java.util.Optional<com.example.hotel.model.User> userOpt = userService.findByUsername(req.getUsername());
        if(userOpt.isEmpty()) return ResponseEntity.status(401).body("Invalid credentials");
        User u = userOpt.get();
        if(!passwordEncoder.matches(req.getPassword(), u.getPassword())){
            return ResponseEntity.status(401).body("Invalid credentials");
        }
        java.util.Set<String> roles = u.getRoles().stream().map(Enum::name).collect(Collectors.toSet());
        String token = tokenProvider.createToken(u.getUsername(), roles);
        return ResponseEntity.ok(new AuthResponse(token, roles));
    }
}
