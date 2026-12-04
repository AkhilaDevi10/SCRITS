package com.scitrs.controller;

import com.scitrs.model.Complaint;
import com.scitrs.model.ComplaintStatus;
import com.scitrs.model.TimelineEntry;
import com.scitrs.model.User;
import com.scitrs.repository.ComplaintRepository;
import com.scitrs.service.FileStorageService;
import com.scitrs.service.NotificationService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/worker")
public class WorkerController {

    private final ComplaintRepository complaintRepository;
    private final FileStorageService fileStorageService;
    private final NotificationService notificationService;

    public WorkerController(ComplaintRepository complaintRepository,
                            FileStorageService fileStorageService,
                            NotificationService notificationService) {
        this.complaintRepository = complaintRepository;
        this.fileStorageService = fileStorageService;
        this.notificationService = notificationService;
    }

    @GetMapping("/tasks")
    public ResponseEntity<List<Complaint>> getMyTasks(@AuthenticationPrincipal User worker) {
        return ResponseEntity.ok(complaintRepository.findByAssignedWorkerIdOrderByCreatedAtDesc(worker.getId()));
    }

    @PutMapping("/tasks/{id}/start")
    public ResponseEntity<Complaint> startTask(@PathVariable String id,
                                               @AuthenticationPrincipal User worker,
                                               @RequestBody(required = false) Map<String, String> body) {
        Complaint c = getOwnedTask(id, worker);
        c.setStatus(ComplaintStatus.IN_PROGRESS);
        c.setUpdatedAt(Instant.now());
        String note = body != null ? body.getOrDefault("note", "Worker accepted task and started field work.") : "Worker accepted task and started field work.";
        c.setWorkerNotes(note);
        c.getTimeline().add(new TimelineEntry(ComplaintStatus.IN_PROGRESS, note, worker.getFullName(), "WORKER"));
        Complaint saved = complaintRepository.save(c);

        notificationService.send(c.getCitizenId(), c.getComplaintCode(),
                "Work In Progress",
                worker.getFullName() + " has started working on your complaint " + c.getComplaintCode() + ".",
                "STATUS_UPDATE");

        return ResponseEntity.ok(saved);
    }

    @PutMapping("/tasks/{id}/progress")
    public ResponseEntity<Complaint> updateProgress(@PathVariable String id,
                                                    @AuthenticationPrincipal User worker,
                                                    @RequestBody Map<String, String> body) {
        Complaint c = getOwnedTask(id, worker);
        String note = body.getOrDefault("note", "Work progress updated.");
        c.setWorkerNotes(note);
        c.setUpdatedAt(Instant.now());
        c.getTimeline().add(new TimelineEntry(c.getStatus(), note, worker.getFullName(), "WORKER"));
        return ResponseEntity.ok(complaintRepository.save(c));
    }

    @PutMapping(value = "/tasks/{id}/complete", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Complaint> completeTask(
            @PathVariable String id,
            @AuthenticationPrincipal User worker,
            @RequestParam(value = "note", required = false, defaultValue = "Issue resolved and verified on-site.") String note,
            @RequestParam(value = "completionImage", required = false) MultipartFile completionImage
    ) throws IOException {
        Complaint c = getOwnedTask(id, worker);
        if (completionImage != null && !completionImage.isEmpty()) {
            c.setCompletionImageUrl(fileStorageService.storeFile(completionImage));
        }
        c.setStatus(ComplaintStatus.RESOLVED);
        c.setWorkerNotes(note);
        c.setResolvedAt(Instant.now());
        c.setUpdatedAt(Instant.now());
        c.getTimeline().add(new TimelineEntry(ComplaintStatus.RESOLVED, note, worker.getFullName(), "WORKER"));
        Complaint saved = complaintRepository.save(c);

        notificationService.send(c.getCitizenId(), c.getComplaintCode(),
                "Complaint Resolved!",
                "Your complaint " + c.getComplaintCode() + " has been resolved by " + worker.getFullName() + ".",
                "RESOLVED");

        return ResponseEntity.ok(saved);
    }

    private Complaint getOwnedTask(String id, User worker) {
        Complaint c = complaintRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));
        if (!worker.getId().equals(c.getAssignedWorkerId())) {
            throw new SecurityException("This task is not assigned to you.");
        }
        return c;
    }
}
