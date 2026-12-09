package com.campusfix.repo;

import com.campusfix.model.Complaint;
import com.campusfix.model.User;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComplaintRepo extends JpaRepository<Complaint, Long> {
    List<Complaint> findAllByOrderByCreatedAtDesc();
    List<Complaint> findByStudentOrderByCreatedAtDesc(User student);
    List<Complaint> findByAssignedToOrderByCreatedAtDesc(User staff);
}
