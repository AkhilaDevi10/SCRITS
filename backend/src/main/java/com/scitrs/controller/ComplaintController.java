package com.scitrs.controller;

import com.scitrs.model.*;
import com.scitrs.repository.ComplaintRepository;
import com.scitrs.repository.UserRepository;
import com.scitrs.service.FileStorageService;
import com.scitrs.service.NotificationService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Year;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;
    private final NotificationService notificationService;

    public ComplaintController(ComplaintRepository complaintRepository,
                               UserRepository userRepository,
                               FileStorageService fileStorageService,
                               NotificationService notificationService) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.fileStorageService = fileStorageService;
        this.notificationService = notificationService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Complaint> createComplaint(
            @AuthenticationPrincipal User citizen,
            @RequestParam("title") String title,
            @RequestParam("category") String category,
            @RequestParam("description") String description,
            @RequestParam("locationAddress") String locationAddress,
            @RequestParam(value = "ward", required = false, defaultValue = "") String ward,
            @RequestParam(value = "latitude", required = false) Double latitude,
            @RequestParam(value = "longitude", required = false) Double longitude,
            @RequestParam(value = "image", required = false) MultipartFile image
    ) throws IOException {
        if (title.isBlank() || category.isBlank() || description.isBlank() || locationAddress.isBlank()) {
            throw new IllegalArgumentException("Title, category, description, and location are required.");
        }

        Complaint complaint = new Complaint();
        complaint.setComplaintCode(generateUniqueCode());
        complaint.setTitle(title.trim());
        complaint.setCategory(category.trim());
        complaint.setDescription(description.trim());
        complaint.setLocationAddress(locationAddress.trim());
        complaint.setWard(ward.trim());
        complaint.setLatitude(latitude);
        complaint.setLongitude(longitude);
        complaint.setStatus(ComplaintStatus.SUBMITTED);
        complaint.setPriority(Priority.MEDIUM);

        if (image != null && !image.isEmpty()) {
            complaint.setImageUrl(fileStorageService.storeFile(image));
        }

        complaint.setCitizenId(citizen.getId());
        complaint.setCitizenName(citizen.getFullName());
        complaint.setCitizenEmail(citizen.getEmail());
        complaint.setCitizenPhone(citizen.getPhone());

        complaint.getTimeline().add(new TimelineEntry(
                ComplaintStatus.SUBMITTED,
                "Complaint submitted and registered in SCITRS.",
                citizen.getFullName(),
                citizen.getRole().name()
        ));

        Complaint saved = complaintRepository.save(complaint);

        notificationService.send(citizen.getId(), saved.getComplaintCode(),
                "Complaint Registered",
                "Your complaint " + saved.getComplaintCode() + " (" + saved.getCategory() + ") has been submitted.",
                "INFO");

        // Notify all admins
        userRepository.findByRole(Role.ADMIN).forEach(admin ->
                notificationService.send(admin.getId(), saved.getComplaintCode(),
                        "New Citizen Complaint",
                        saved.getCitizenName() + " reported " + saved.getCategory() + " at " + saved.getLocationAddress(),
                        "INFO")
        );

        return ResponseEntity.ok(saved);
    }

    @GetMapping("/my")
    public ResponseEntity<List<Complaint>> getMyComplaints(@AuthenticationPrincipal User citizen) {
        return ResponseEntity.ok(complaintRepository.findByCitizenIdOrderByCreatedAtDesc(citizen.getId()));
    }

    @GetMapping("/track/{code}")
    public ResponseEntity<Complaint> trackByCode(@PathVariable String code) {
        Complaint complaint = complaintRepository.findByComplaintCode(code.trim().toUpperCase())
                .orElseThrow(() -> new IllegalArgumentException("No complaint found with ID: " + code));
        return ResponseEntity.ok(complaint);
    }

    @GetMapping("/public-stats")
    public ResponseEntity<Map<String, Long>> getPublicStats() {
        long total = complaintRepository.count();
        long resolved = complaintRepository.countByStatus(ComplaintStatus.RESOLVED);
        long inProgress = complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS)
                + complaintRepository.countByStatus(ComplaintStatus.ASSIGNED)
                + complaintRepository.countByStatus(ComplaintStatus.VERIFIED);
        long submitted = complaintRepository.countByStatus(ComplaintStatus.SUBMITTED);
        return ResponseEntity.ok(Map.of(
                "total", total,
                "resolved", resolved,
                "inProgress", inProgress,
                "submitted", submitted
        ));
    }

    private String generateUniqueCode() {
        int year = Year.now().getValue();
        String code;
        do {
            int num = ThreadLocalRandom.current().nextInt(10000, 99999);
            code = "SCITRS-" + year + "-" + num;
        } while (complaintRepository.findByComplaintCode(code).isPresent());
        return code;
    }
}
