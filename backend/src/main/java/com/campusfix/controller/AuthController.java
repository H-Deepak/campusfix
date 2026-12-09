package com.campusfix.controller;

import com.campusfix.model.User;
import com.campusfix.repo.UserRepo;
import com.campusfix.security.JwtUtil;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepo users;
    private final PasswordEncoder encoder;
    private final JwtUtil jwt;

    public AuthController(UserRepo users, PasswordEncoder encoder, JwtUtil jwt) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    private Map<String, Object> session(User u) {
        return Map.of("token", jwt.generate(u.email, u.role), "user", u);
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> b) {
        String name = b.getOrDefault("name", "").trim();
        String email = b.getOrDefault("email", "").trim().toLowerCase();
        String pw = b.getOrDefault("password", "");
        if (name.isEmpty() || !email.contains("@") || pw.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "Enter your name, a valid email and a password of at least 6 characters"));
        }
        if (users.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is already registered"));
        }
        User u = new User();
        u.name = name;
        u.email = email;
        u.password = encoder.encode(pw);
        u.role = "STUDENT";
        users.save(u);
        return ResponseEntity.ok(session(u));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> b) {
        String email = b.getOrDefault("email", "").trim().toLowerCase();
        String pw = b.getOrDefault("password", "");
        User u = users.findByEmail(email).orElse(null);
        if (u == null || !encoder.matches(pw, u.password)) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid email or password"));
        }
        return ResponseEntity.ok(session(u));
    }
}
