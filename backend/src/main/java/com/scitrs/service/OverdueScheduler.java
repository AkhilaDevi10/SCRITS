package com.scitrs.service;

import com.scitrs.model.Complaint;
import com.scitrs.model.ComplaintStatus;
import com.scitrs.model.TimelineEntry;
import com.scitrs.repository.ComplaintRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

@Component
public class OverdueScheduler {

    private final ComplaintRepository complaintRepository;
    private final NotificationService notificationService;

    public OverdueScheduler(ComplaintRepository complaintRepository, NotificationService notificationService) {
        this.complaintRepository = complaintRepository;
        this.notificationService = notificationService;
    }

    // Runs every 15 minutes to flag complaints past their deadline
    @Scheduled(fixedRate = 900000)
    public void flagOverdueComplaints() {
        List<Complaint> overdue = complaintRepository.findByStatusNotInAndDeadlineBefore(
                List.of(ComplaintStatus.RESOLVED, ComplaintStatus.OVERDUE),
                Instant.now()
        );
        for (Complaint c : overdue) {
            c.setStatus(ComplaintStatus.OVERDUE);
            c.setUpdatedAt(Instant.now());
            c.getTimeline().add(new TimelineEntry(
                    ComplaintStatus.OVERDUE,
                    "Deadline exceeded — automatically escalated to Overdue.",
                    "System",
                    "SYSTEM"
            ));
            complaintRepository.save(c);
            notificationService.send(c.getCitizenId(), c.getComplaintCode(),
                    "Complaint Escalated: Overdue",
                    "Your complaint " + c.getComplaintCode() + " has exceeded its target deadline and has been escalated.",
                    "OVERDUE");
            if (c.getAssignedWorkerId() != null) {
                notificationService.send(c.getAssignedWorkerId(), c.getComplaintCode(),
                        "Task Overdue Alert",
                        "Assigned task " + c.getComplaintCode() + " is now overdue. Please prioritize immediately.",
                        "OVERDUE");
            }
        }
    }
}
