package com.campusfix.service;

import com.campusfix.model.Notification;
import com.campusfix.model.User;
import com.campusfix.repo.NotificationRepo;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {
    private final NotificationRepo repo;

    public NotificationService(NotificationRepo repo) {
        this.repo = repo;
    }

    public void send(User user, String message) {
        if (user == null) return;
        Notification n = new Notification();
        n.user = user;
        n.message = message;
        repo.save(n);
    }
}
