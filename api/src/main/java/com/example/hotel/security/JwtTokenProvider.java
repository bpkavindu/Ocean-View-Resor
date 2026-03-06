package com.example.hotel.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.security.Key;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Set;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
public class JwtTokenProvider {

    private static final Logger log = LoggerFactory.getLogger(JwtTokenProvider.class);

    @Value("${security.jwt.secret:changeit}")
    private String secret;

    @Value("${security.jwt.expiration-ms:86400000}")
    private long validityInMs;

    private Key key;

    @PostConstruct
    protected void init(){
        if(secret == null || secret.isBlank()){
            log.warn("JWT secret is empty — generating a random key for runtime only (not for production)");
            key = Keys.secretKeyFor(SignatureAlgorithm.HS256);
            return;
        }

        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        if(keyBytes.length < 32){
            try{
                MessageDigest digest = MessageDigest.getInstance("SHA-256");
                keyBytes = digest.digest(keyBytes);
                log.warn("Provided JWT secret was too short; derived a 256-bit key from it. For production, set a properly-sized secret (>=32 bytes).");
            }catch(NoSuchAlgorithmException e){
                throw new IllegalStateException("Unable to initialize JWT key", e);
            }
        }
        key = Keys.hmacShaKeyFor(keyBytes);
    }

    public String createToken(String username, Set<String> roles){
        Claims claims = Jwts.claims().setSubject(username);
        claims.put("roles", roles.stream().collect(Collectors.toList()));
        Date now = new Date();
        Date exp = new Date(now.getTime()+validityInMs);
        return Jwts.builder().setClaims(claims).setIssuedAt(now).setExpiration(exp).signWith(key, SignatureAlgorithm.HS256).compact();
    }

    public boolean validateToken(String token){
        try{
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
            return true;
        }catch(Exception ex){
            return false;
        }
    }

    public String getUsername(String token){
        return Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody().getSubject();
    }

    @SuppressWarnings("unchecked")
    public java.util.List<String> getRoles(String token){
        io.jsonwebtoken.Claims body = Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody();
        Object r = body.get("roles");
        if(r instanceof java.util.List) return (java.util.List<String>) r;
        return java.util.List.of();
    }
}
