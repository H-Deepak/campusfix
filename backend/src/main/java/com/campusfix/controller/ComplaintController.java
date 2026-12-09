package com.campusfix.controller;

import com.campusfix.model.Complaint;
import com.campusfix.model.User;
import com.campusfix.repo.ComplaintRepo;
import com.campusfix.repo.UserRepo;
import com.campusfix.service.NotificationService;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

/** Student and staff complaint endpoints. */
@RestController
@RequestMapping("/api")
public class ComplaintController {
    private static final List<String> PRIORITIES = List.of("LOW", "MEDIUM", "HIGH", "URGENT");
    private final UserRepo users;
    private final ComplaintRepo complaints;
    private final NotificationService notifier;

    public ComplaintController(UserRepo users, ComplaintRepo complaints, NotificationService notifier) {
        this.users = users;
        this.complaints = complaints;
        this.notifier = notifier;
    }

    private User me(Authentication a) {
        return users.findByEmail(a.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private Complaint find(Long id) {
        return complaints.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Complaint not found"));
    }

    // ---------------- Student ----------------
    @PostMapping(value = "/student/complaints", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Complaint create(@RequestParam String title, @RequestParam String category,
                            @RequestParam String description, @RequestParam String priority,
                            @RequestParam(required = false) MultipartFile image,
                            Authentication auth) throws IOException {
        if (title.isBlank() || description.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title and description are required");
        }
        String pr = priority.toUpperCase();
        if (!PRIORITIES.contains(pr)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid priority");
        }
        Complaint c = new Complaint();
        c.title = title.trim();
        c.category = category;
        c.description = description.trim();
        c.priority = pr;
        c.student = me(auth);

        if (image != null && !image.isEmpty()) {
            String type = image.getContentType();
            if (type == null || !type.startsWith("image/")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only image files are allowed");
            }
            String original = image.getOriginalFilename();
            String ext = (original != null && original.contains("."))
                    ? original.substring(original.lastIndexOf('.')).toLowerCase() : ".jpg";
            if (!ext.matches("\\.(jpg|jpeg|png|gif|webp)")) ext = ".jpg";
            String fileName = UUID.randomUUID() + ext;
            Path dir = Paths.get("uploads");
            Files.createDirectories(dir);
            Files.copy(image.getInputStream(), dir.resolve(fileName));
            c.imageUrl = "/uploads/" + fileName;
        }
        Complaint saved = complaints.save(c);
        users.findByRole("ADMIN").forEach(ad -> notifier.send(ad, "New complaint #" + saved.id + ": " + saved.title));
        return saved;
    }

    @GetMapping("/student/complaints")
    public List<Complaint> mine(Authentication auth) {
        return complaints.findByStudentOrderByCreatedAtDesc(me(auth));
    }

    @PostMapping("/student/complaints/{id}/feedback")
    public Complaint feedback(@PathVariable Long id, @RequestBody Map<String, Object> b, Authentication auth) {
        User s = me(auth);
        Complaint c = find(id);
        if (!c.student.id.equals(s.id)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your complaint");
        }
        if (!"RESOLVED".equals(c.status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Feedback is allowed only after resolution");
        }
        int r = -1;
        try {
            r = Integer.parseInt(String.valueOf(b.get("rating")));
        } catch (Exception ignored) {
        }
        if (r < 1 || r > 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rating must be between 1 and 5");
        }
        Object comments = b.get("comments");
        c.rating = r;
        c.feedback = comments == null ? "" : comments.toString();
        c.updatedAt = LocalDateTime.now();
        Complaint saved = complaints.save(c);
        notifier.send(c.assignedTo, "Feedback on complaint #" + id + ": " + r + "/5");
        return saved;
    }

    // ---------------- Staff ----------------
    @GetMapping("/staff/complaints")
    public List<Complaint> assigned(Authentication auth) {
        return complaints.findByAssignedToOrderByCreatedAtDesc(me(auth));
    }

    @PutMapping("/staff/complaints/{id}/status")
    public Complaint updateStatus(@PathVariable Long id, @RequestBody Map<String, String> b, Authentication auth) {
        User staff = me(auth);
        Complaint c = find(id);
        if (c.assignedTo == null || !c.assignedTo.id.equals(staff.id)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This complaint is not assigned to you");
        }
        String status = b.getOrDefault("status", "");
        if (!status.equals("IN_PROGRESS") && !status.equals("RESOLVED")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be IN_PROGRESS or RESOLVED");
        }
        c.status = status;
        String note = b.get("note");
        if (note != null && !note.isBlank()) c.resolutionNote = note.trim();
        c.updatedAt = LocalDateTime.now();
        Complaint saved = complaints.save(c);
        String label = status.replace('_', ' ');
        if ("RESOLVED".equals(status)) {
            notifier.send(c.student, "Your complaint #" + id + " (" + c.title + ") has been solved by " + staff.name + ". Please rate the resolution.");
        } else {
            notifier.send(c.student, "Work has started on your complaint #" + id + " (" + c.title + ").");
        }
        users.findByRole("ADMIN").forEach(ad -> notifier.send(ad, "Complaint #" + id + " marked " + label + " by " + staff.name));
        return saved;
    }
}
