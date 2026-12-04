package com.scitrs.service;

import com.scitrs.model.*;
import com.scitrs.repository.ComplaintRepository;
import com.scitrs.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ComplaintRepository complaintRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, ComplaintRepository complaintRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.complaintRepository = complaintRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            User admin = new User();
            admin.setFullName("Municipal Commissioner");
            admin.setEmail("admin@scitrs.gov");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setPhone("9876500001");
            admin.setAddress("Civic Administration Building");
            admin.setWard("Central Zone");
            admin.setRole(Role.ADMIN);

            User worker1 = new User();
            worker1.setFullName("Ramesh Kumar");
            worker1.setEmail("ramesh.worker@scitrs.gov");
            worker1.setPassword(passwordEncoder.encode("Worker@123"));
            worker1.setPhone("9876500002");
            worker1.setDepartment("Sanitation & Drainage");
            worker1.setWard("Ward 12");
            worker1.setRole(Role.WORKER);

            User worker2 = new User();
            worker2.setFullName("Suresh Reddy");
            worker2.setEmail("suresh.worker@scitrs.gov");
            worker2.setPassword(passwordEncoder.encode("Worker@123"));
            worker2.setPhone("9876500003");
            worker2.setDepartment("Roads & Streetlights");
            worker2.setWard("Ward 08");
            worker2.setRole(Role.WORKER);

            User citizen = new User();
            citizen.setFullName("Ananya Sharma");
            citizen.setEmail("citizen@scitrs.gov");
            citizen.setPassword(passwordEncoder.encode("Citizen@123"));
            citizen.setPhone("9876500004");
            citizen.setAddress("14-2-88, Gandhi Nagar");
            citizen.setWard("Ward 12");
            citizen.setRole(Role.CITIZEN);

            userRepository.saveAll(List.of(admin, worker1, worker2, citizen));

            if (complaintRepository.count() == 0) {
                Complaint c1 = new Complaint();
                c1.setComplaintCode("SCITRS-2026-10001");
                c1.setTitle("Uncollected Garbage Near Gandhi Nagar Park");
                c1.setCategory("Garbage Collection");
                c1.setDescription("Municipal bin has been overflowing for 3 days near the east gate of Gandhi Nagar Park.");
                c1.setLocationAddress("Gandhi Nagar Park East Gate, Ward 12");
                c1.setWard("Ward 12");
                c1.setStatus(ComplaintStatus.IN_PROGRESS);
                c1.setPriority(Priority.HIGH);
                c1.setCitizenId(citizen.getId());
                c1.setCitizenName(citizen.getFullName());
                c1.setCitizenEmail(citizen.getEmail());
                c1.setCitizenPhone(citizen.getPhone());
                c1.setAssignedWorkerId(worker1.getId());
                c1.setAssignedWorkerName(worker1.getFullName());
                c1.setAssignedByAdminName(admin.getFullName());
                c1.setDeadline(Instant.now().plus(2, ChronoUnit.DAYS));
                c1.setTimeline(List.of(
                        new TimelineEntry(ComplaintStatus.SUBMITTED, "Complaint submitted by citizen.", citizen.getFullName(), "CITIZEN"),
                        new TimelineEntry(ComplaintStatus.VERIFIED, "Verified by Municipal Authority.", admin.getFullName(), "ADMIN"),
                        new TimelineEntry(ComplaintStatus.ASSIGNED, "Assigned to Ramesh Kumar.", admin.getFullName(), "ADMIN"),
                        new TimelineEntry(ComplaintStatus.IN_PROGRESS, "Sanitation crew dispatched to site.", worker1.getFullName(), "WORKER")
                ));

                Complaint c2 = new Complaint();
                c2.setComplaintCode("SCITRS-2026-10002");
                c2.setTitle("Streetlight Outage on Main Market Road");
                c2.setCategory("Streetlight Problems");
                c2.setDescription("Three consecutive LED streetlights are non-functional near Market Cross.");
                c2.setLocationAddress("Main Market Road, Ward 08");
                c2.setWard("Ward 08");
                c2.setStatus(ComplaintStatus.RESOLVED);
                c2.setPriority(Priority.MEDIUM);
                c2.setCitizenId(citizen.getId());
                c2.setCitizenName(citizen.getFullName());
                c2.setCitizenEmail(citizen.getEmail());
                c2.setCitizenPhone(citizen.getPhone());
                c2.setAssignedWorkerId(worker2.getId());
                c2.setAssignedWorkerName(worker2.getFullName());
                c2.setAssignedByAdminName(admin.getFullName());
                c2.setWorkerNotes("Replaced faulty driver units and restored all 3 LED fixtures.");
                c2.setResolvedAt(Instant.now().minus(1, ChronoUnit.DAYS));
                c2.setTimeline(List.of(
                        new TimelineEntry(ComplaintStatus.SUBMITTED, "Complaint submitted by citizen.", citizen.getFullName(), "CITIZEN"),
                        new TimelineEntry(ComplaintStatus.VERIFIED, "Verified by Municipal Authority.", admin.getFullName(), "ADMIN"),
                        new TimelineEntry(ComplaintStatus.ASSIGNED, "Assigned to Suresh Reddy.", admin.getFullName(), "ADMIN"),
                        new TimelineEntry(ComplaintStatus.IN_PROGRESS, "Electrical team inspecting poles.", worker2.getFullName(), "WORKER"),
                        new TimelineEntry(ComplaintStatus.RESOLVED, "All 3 streetlights repaired and tested.", worker2.getFullName(), "WORKER")
                ));

                Complaint c3 = new Complaint();
                c3.setComplaintCode("SCITRS-2026-10003");
                c3.setTitle("Stormwater Drain Blockage at 4th Lane");
                c3.setCategory("Drainage Problems");
                c3.setDescription("Waterlogging due to clogged stormwater drain grate.");
                c3.setLocationAddress("4th Lane, Subhash Colony, Ward 12");
                c3.setWard("Ward 12");
                c3.setStatus(ComplaintStatus.SUBMITTED);
                c3.setPriority(Priority.HIGH);
                c3.setCitizenId(citizen.getId());
                c3.setCitizenName(citizen.getFullName());
                c3.setCitizenEmail(citizen.getEmail());
                c3.setCitizenPhone(citizen.getPhone());
                c3.setTimeline(List.of(
                        new TimelineEntry(ComplaintStatus.SUBMITTED, "Complaint submitted by citizen.", citizen.getFullName(), "CITIZEN")
                ));

                complaintRepository.saveAll(List.of(c1, c2, c3));
            }
        }
    }
}
