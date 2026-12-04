package com.scitrs.repository;

import com.scitrs.model.Complaint;
import com.scitrs.model.ComplaintStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface ComplaintRepository extends MongoRepository<Complaint, String> {
    Optional<Complaint> findByComplaintCode(String complaintCode);
    List<Complaint> findByCitizenIdOrderByCreatedAtDesc(String citizenId);
    List<Complaint> findByAssignedWorkerIdOrderByCreatedAtDesc(String assignedWorkerId);
    List<Complaint> findAllByOrderByCreatedAtDesc();
    List<Complaint> findByStatusNotInAndDeadlineBefore(List<ComplaintStatus> excluded, Instant now);
    long countByStatus(ComplaintStatus status);
}
