package com.scitrs.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "notifications")
public class Notification {
    @Id
    private String id;
    private String userId;
    private String complaintCode;
    private String title;
    private String message;
    private String type; // INFO, STATUS_UPDATE, ASSIGNMENT, OVERDUE, RESOLVED
    private boolean read = false;
    private Instant createdAt = Instant.now();

    public Notification() {}

    public Notification(String userId, String complaintCode, String title, String message, String type) {
        this.userId = userId;
        this.complaintCode = complaintCode;
        this.title = title;
        this.message = message;
        this.type = type;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getComplaintCode() { return complaintCode; }
    public void setComplaintCode(String complaintCode) { this.complaintCode = complaintCode; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
