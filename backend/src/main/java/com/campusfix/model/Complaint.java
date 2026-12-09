package com.campusfix.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "complaints")
public class Complaint {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String title;
    public String category;
    /** LOW, MEDIUM, HIGH, URGENT */
    public String priority;
    /** PENDING, ASSIGNED, IN_PROGRESS, RESOLVED */
    public String status = "PENDING";
    @Column(length = 2000)
    public String description;
    public String imageUrl;
    @Column(length = 1000)
    public String resolutionNote;
    public Integer rating;
    @Column(length = 1000)
    public String feedback;
    public LocalDateTime createdAt = LocalDateTime.now();
    public LocalDateTime updatedAt = LocalDateTime.now();
    @ManyToOne
    public User student;
    @ManyToOne
    public User assignedTo;
}
