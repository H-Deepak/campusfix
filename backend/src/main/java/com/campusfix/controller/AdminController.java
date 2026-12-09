package com.campusfix.controller;

import com.campusfix.model.Complaint;
import com.campusfix.model.User;
import com.campusfix.repo.ComplaintRepo;
import com.campusfix.repo.UserRepo;
import com.campusfix.service.NotificationService;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final UserRepo users;
    private final ComplaintRepo complaints;
    private final NotificationService notifier;
    private final PasswordEncoder encoder;

    public AdminController(UserRepo users, ComplaintRepo complaints, NotificationService notifier, PasswordEncoder encoder) {
        this.users = users;
        this.complaints = complaints;
        this.notifier = notifier;
        this.encoder = encoder;
    }

    @GetMapping("/complaints")
    public List<Complaint> all() {
        return complaints.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/staff")
    public List<User> staff() {
        return users.findByRole("STAFF");
    }

    @PostMapping("/staff")
    public User addStaff(@RequestBody Map<String, String> b) {
        String name = b.getOrDefault("name", "").trim();
        String email = b.getOrDefault("email", "").trim().toLowerCase();
        String pw = b.getOrDefault("password", "");
        if (name.isEmpty() || !email.contains("@") || pw.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter name, valid email and a password of 6+ characters");
        }
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is already registered");
        }
        User u = new User();
        u.name = name;
        u.email = email;
        u.password = encoder.encode(pw);
        u.role = "STAFF";
        return users.save(u);
    }

    @PutMapping("/complaints/{id}/assign")
    public Complaint assign(@PathVariable Long id, @RequestBody Map<String, Object> b) {
        Long staffId = null;
        try {
            staffId = Long.valueOf(String.valueOf(b.get("staffId")));
        } catch (Exception ignored) {
        }
        if (staffId == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select a staff member");
        User st = users.findById(staffId)
                .filter(x -> "STAFF".equals(x.role))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid staff member"));
        Complaint c = complaints.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Complaint not found"));
        c.assignedTo = st;
        if (!"RESOLVED".equals(c.status)) c.status = "ASSIGNED";
        c.updatedAt = LocalDateTime.now();
        Complaint saved = complaints.save(c);
        notifier.send(st, "New task assigned: complaint #" + id + " - " + c.title);
        notifier.send(c.student, "Your complaint #" + id + " has been assigned to " + st.name);
        return saved;
    }

    @GetMapping("/reports")
    public Map<String, Object> reports() {
        List<Complaint> all = complaints.findAll();
        List<Complaint> done = all.stream().filter(c -> "RESOLVED".equals(c.status)).toList();
        List<Complaint> rated = all.stream().filter(c -> c.rating != null).toList();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("total", all.size());
        m.put("byStatus", DashboardController.count(all, c -> c.status));
        m.put("byCategory", DashboardController.count(all, c -> c.category));
        m.put("byPriority", DashboardController.count(all, c -> c.priority));
        m.put("resolvedByStaff", DashboardController.count(
                done.stream().filter(c -> c.assignedTo != null).toList(), c -> c.assignedTo.name));
        m.put("feedbackCount", rated.size());
        m.put("avgRating", rated.isEmpty() ? 0 : Math.round(rated.stream().mapToInt(c -> c.rating).average().orElse(0) * 10) / 10.0);
        m.put("resolutionRate", all.isEmpty() ? 0 : Math.round(done.size() * 100.0 / all.size()));
        m.put("avgResolutionHours", done.isEmpty() ? 0 : Math.round(done.stream()
                .mapToLong(c -> Duration.between(c.createdAt, c.updatedAt).toMinutes()).average().orElse(0) / 6.0) / 10.0);
        return m;
    }
}
