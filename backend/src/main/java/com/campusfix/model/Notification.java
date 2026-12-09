package com.campusfix.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne
    @JsonIgnore
    public User user;
    @Column(length = 500)
    public String message;
    public boolean seen = false;
    public LocalDateTime createdAt = LocalDateTime.now();
}
