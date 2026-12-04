package com.scitrs.model;

import java.time.Instant;

public class TimelineEntry {
    private ComplaintStatus status;
    private String note;
    private String updatedBy;
    private String updatedByRole;
    private Instant timestamp;

    public TimelineEntry() {}

    public TimelineEntry(ComplaintStatus status, String note, String updatedBy, String updatedByRole) {
        this.status = status;
        this.note = note;
        this.updatedBy = updatedBy;
        this.updatedByRole = updatedByRole;
        this.timestamp = Instant.now();
    }

    public ComplaintStatus getStatus() { return status; }
    public void setStatus(ComplaintStatus status) { this.status = status; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public String getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(String updatedBy) { this.updatedBy = updatedBy; }

    public String getUpdatedByRole() { return updatedByRole; }
    public void setUpdatedByRole(String updatedByRole) { this.updatedByRole = updatedByRole; }

    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
}
