package com.campusfix.controller;

import com.campusfix.model.Complaint;
import com.campusfix.model.Notification;
import com.campusfix.model.User;
import com.campusfix.repo.ComplaintRepo;
import com.campusfix.repo.NotificationRepo;
import com.campusfix.repo.UserRepo;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class DashboardController {
    private final UserRepo users;
    private final ComplaintRepo complaints;
    private final NotificationRepo notifications;

    public DashboardController(UserRepo users, ComplaintRepo complaints, NotificationRepo notifications) {
        this.users = users;
        this.complaints = complaints;
        this.notifications = notifications;
    }

    public static Map<String, Long> count(List<Complaint> list, Function<Complaint, String> key) {
        return list.stream().collect(Collectors.groupingBy(key, TreeMap::new, Collectors.counting()));
    }

    private User me(Authentication a) {
        return users.findByEmail(a.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    @GetMapping("/dashboard/stats")
    public Map<String, Object> stats(Authentication auth) {
        User u = me(auth);
        List<Complaint> list;
        if ("ADMIN".equals(u.role)) list = complaints.findAllByOrderByCreatedAtDesc();
        else if ("STAFF".equals(u.role)) list = complaints.findByAssignedToOrderByCreatedAtDesc(u);
        else list = complaints.findByStudentOrderByCreatedAtDesc(u);

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("total", list.size());
        for (String s : List.of("PENDING", "ASSIGNED", "IN_PROGRESS", "RESOLVED")) {
            m.put(s, list.stream().filter(c -> s.equals(c.status)).count());
        }
        m.put("byStatus", count(list, c -> c.status));
        m.put("byCategory", count(list, c -> c.category));
        m.put("recent", list.stream().limit(5).toList());
        return m;
    }

    @GetMapping("/notifications")
    public List<Notification> myNotifications(Authentication auth) {
        return notifications.findByUserOrderByCreatedAtDesc(me(auth));
    }

    @PutMapping("/notifications/read")
    public Map<String, String> markRead(Authentication auth) {
        List<Notification> list = notifications.findByUserOrderByCreatedAtDesc(me(auth));
        list.forEach(n -> n.seen = true);
        notifications.saveAll(list);
        return Map.of("message", "ok");
    }
}
