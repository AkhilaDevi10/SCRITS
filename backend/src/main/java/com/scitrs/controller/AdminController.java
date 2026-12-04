package com.scitrs.controller;

import com.scitrs.model.*;
import com.scitrs.repository.ComplaintRepository;
import com.scitrs.repository.UserRepository;
import com.scitrs.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final PasswordEncoder passwordEncoder;

    public AdminController(ComplaintRepository complaintRepository,
                           UserRepository userRepository,
                           NotificationService notificationService,
                           PasswordEncoder passwordEncoder) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/complaints")
    public ResponseEntity<List<Complaint>> getAllComplaints(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search
    ) {
        List<Complaint> all = complaintRepository.findAllByOrderByCreatedAtDesc();
        return ResponseEntity.ok(all.stream()
                .filter(c -> status == null || status.isBlank() || status.equalsIgnoreCase("ALL")
                        || c.getStatus().name().equalsIgnoreCase(status))
                .filter(c -> category == null || category.isBlank() || category.equalsIgnoreCase("ALL")
                        || c.getCategory().equalsIgnoreCase(category))
                .filter(c -> {
                    if (search == null || search.isBlank()) return true;
                    String q = search.toLowerCase();
                    return (c.getComplaintCode() != null && c.getComplaintCode().toLowerCase().contains(q))
                            || (c.getTitle() != null && c.getTitle().toLowerCase().contains(q))
                            || (c.getLocationAddress() != null && c.getLocationAddress().toLowerCase().contains(q))
                            || (c.getCitizenName() != null && c.getCitizenName().toLowerCase().contains(q));
                })
                .collect(Collectors.toList()));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getAnalytics() {
        List<Complaint> all = complaintRepository.findAll();
        long total = all.size();
        long submitted = all.stream().filter(c -> c.getStatus() == ComplaintStatus.SUBMITTED).count();
        long verified = all.stream().filter(c -> c.getStatus() == ComplaintStatus.VERIFIED).count();
        long assigned = all.stream().filter(c -> c.getStatus() == ComplaintStatus.ASSIGNED).count();
        long inProgress = all.stream().filter(c -> c.getStatus() == ComplaintStatus.IN_PROGRESS).count();
        long resolved = all.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED).count();
        long overdue = all.stream().filter(c -> c.getStatus() == ComplaintStatus.OVERDUE).count();

        Map<String, Long> byCategory = all.stream()
                .collect(Collectors.groupingBy(Complaint::getCategory, Collectors.counting()));

        Map<String, Long> byPriority = all.stream()
                .collect(Collectors.groupingBy(c -> c.getPriority().name(), Collectors.counting()));

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("total", total);
        stats.put("pending", submitted + verified);
        stats.put("submitted", submitted);
        stats.put("verified", verified);
        stats.put("assigned", assigned);
        stats.put("inProgress", inProgress);
        stats.put("resolved", resolved);
        stats.put("overdue", overdue);
        stats.put("resolutionRate", total > 0 ? Math.round((resolved * 100.0) / total) : 0);
        stats.put("byCategory", byCategory);
        stats.put("byPriority", byPriority);
        return ResponseEntity.ok(stats);
    }

    @PutMapping("/complaints/{id}/verify")
    public ResponseEntity<Complaint> verifyComplaint(@PathVariable String id,
                                                     @AuthenticationPrincipal User admin,
                                                     @RequestBody(required = false) Map<String, String> body) {
        Complaint c = complaintRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));
        c.setStatus(ComplaintStatus.VERIFIED);
        c.setUpdatedAt(Instant.now());
        String note = body != null ? body.getOrDefault("note", "Complaint verified by authority.") : "Complaint verified by authority.";
        c.setAdminNotes(note);
        c.getTimeline().add(new TimelineEntry(ComplaintStatus.VERIFIED, note, admin.getFullName(), "ADMIN"));
        Complaint saved = complaintRepository.save(c);

        notificationService.send(c.getCitizenId(), c.getComplaintCode(),
                "Complaint Verified",
                "Your complaint " + c.getComplaintCode() + " has been verified by municipal authorities.",
                "STATUS_UPDATE");

        return ResponseEntity.ok(saved);
    }

    @PutMapping("/complaints/{id}/assign")
    public ResponseEntity<Complaint> assignWorker(@PathVariable String id,
                                                  @AuthenticationPrincipal User admin,
                                                  @RequestBody Map<String, String> body) {
        Complaint c = complaintRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));
        String workerId = body.get("workerId");
        User worker = userRepository.findById(workerId)
                .orElseThrow(() -> new IllegalArgumentException("Worker not found"));

        c.setAssignedWorkerId(worker.getId());
        c.setAssignedWorkerName(worker.getFullName());
        c.setAssignedByAdminName(admin.getFullName());
        c.setStatus(ComplaintStatus.ASSIGNED);
        c.setUpdatedAt(Instant.now());

        if (body.containsKey("priority") && !body.get("priority").isBlank()) {
            c.setPriority(Priority.valueOf(body.get("priority").toUpperCase()));
        }
        if (body.containsKey("deadline") && !body.get("deadline").isBlank()) {
            c.setDeadline(Instant.parse(body.get("deadline")));
        }
        String note = body.getOrDefault("note", "Assigned to field worker " + worker.getFullName());
        c.setAdminNotes(note);
        c.getTimeline().add(new TimelineEntry(ComplaintStatus.ASSIGNED, note, admin.getFullName(), "ADMIN"));

        Complaint saved = complaintRepository.save(c);

        notificationService.send(c.getCitizenId(), c.getComplaintCode(),
                "Worker Assigned",
                "Your complaint " + c.getComplaintCode() + " has been assigned to " + worker.getFullName() + ".",
                "ASSIGNMENT");

        notificationService.send(worker.getId(), c.getComplaintCode(),
                "New Task Assigned",
                "You have been assigned " + c.getComplaintCode() + " (" + c.getPriority() + " priority) at " + c.getLocationAddress(),
                "ASSIGNMENT");

        return ResponseEntity.ok(saved);
    }

    @PutMapping("/complaints/{id}/status")
    public ResponseEntity<Complaint> updateStatus(@PathVariable String id,
                                                  @AuthenticationPrincipal User admin,
                                                  @RequestBody Map<String, String> body) {
        Complaint c = complaintRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));
        ComplaintStatus newStatus = ComplaintStatus.valueOf(body.get("status").toUpperCase());
        String note = body.getOrDefault("note", "Status updated to " + newStatus.name());

        c.setStatus(newStatus);
        c.setUpdatedAt(Instant.now());
        if (newStatus == ComplaintStatus.RESOLVED) {
            c.setResolvedAt(Instant.now());
        }
        c.getTimeline().add(new TimelineEntry(newStatus, note, admin.getFullName(), "ADMIN"));
        Complaint saved = complaintRepository.save(c);

        notificationService.send(c.getCitizenId(), c.getComplaintCode(),
                "Status Updated: " + newStatus.name(),
                "Complaint " + c.getComplaintCode() + " is now " + newStatus.name() + ". " + note,
                "STATUS_UPDATE");

        return ResponseEntity.ok(saved);
    }

    @GetMapping("/workers")
    public ResponseEntity<List<Map<String, Object>>> getWorkers() {
        List<User> workers = userRepository.findByRole(Role.WORKER);
        List<Complaint> all = complaintRepository.findAll();

        List<Map<String, Object>> result = workers.stream().map(w -> {
            Map<String, Object> m = AuthController.sanitizeUser(w);
            long assignedCount = all.stream().filter(c -> w.getId().equals(c.getAssignedWorkerId())).count();
            long activeCount = all.stream().filter(c -> w.getId().equals(c.getAssignedWorkerId())
                    && c.getStatus() != ComplaintStatus.RESOLVED).count();
            long completedCount = all.stream().filter(c -> w.getId().equals(c.getAssignedWorkerId())
                    && c.getStatus() == ComplaintStatus.RESOLVED).count();
            m.put("totalAssigned", assignedCount);
            m.put("activeTasks", activeCount);
            m.put("completedTasks", completedCount);
            return m;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PostMapping("/workers")
    public ResponseEntity<Map<String, Object>> createWorker(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String fullName = body.getOrDefault("fullName", "").trim();
        String password = body.getOrDefault("password", "Worker@123");
        if (email.isEmpty() || fullName.isEmpty()) {
            throw new IllegalArgumentException("Worker name and email are required.");
        }
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered.");
        }
        User w = new User();
        w.setFullName(fullName);
        w.setEmail(email);
        w.setPassword(passwordEncoder.encode(password));
        w.setPhone(body.getOrDefault("phone", ""));
        w.setDepartment(body.getOrDefault("department", "General Civic Maintenance"));
        w.setWard(body.getOrDefault("ward", ""));
        w.setRole(Role.WORKER);
        User saved = userRepository.save(w);
        return ResponseEntity.ok(AuthController.sanitizeUser(saved));
    }

    @PostMapping("/notify")
    public ResponseEntity<Map<String, String>> sendCustomNotification(@RequestBody Map<String, String> body) {
        String userId = body.get("userId");
        String complaintCode = body.getOrDefault("complaintCode", "");
        String title = body.getOrDefault("title", "Authority Update");
        String message = body.getOrDefault("message", "");
        if (userId == null || message.isBlank()) {
            throw new IllegalArgumentException("Recipient and message are required.");
        }
        notificationService.send(userId, complaintCode, title, message, "INFO");
        return ResponseEntity.ok(Map.of("status", "Notification sent"));
    }
}
