# SCITRS MongoDB Schema Documentation

Database Name: `scitrs_db`

## Collections

### 1. `users`
- `_id` (ObjectId)
- `fullName` (String)
- `email` (String, unique index)
- `password` (String, BCrypt hashed)
- `phone` (String)
- `address` (String)
- `ward` (String)
- `department` (String, used for `WORKER` accounts)
- `role` (Enum: `CITIZEN`, `ADMIN`, `WORKER`)
- `active` (Boolean)
- `createdAt` (ISODate)

### 2. `complaints`
- `_id` (ObjectId)
- `complaintCode` (String, unique index, e.g. `SCITRS-2026-10001`)
- `title` (String)
- `category` (String: Garbage Collection, Drainage Problems, Water Leakage, Damaged Roads, Streetlight Problems, Other Civic Issues)
- `description` (String)
- `locationAddress` (String)
- `ward` (String)
- `latitude` / `longitude` (Double, optional GPS coordinates)
- `imageUrl` (String, uploaded issue photo path)
- `completionImageUrl` (String, uploaded completion photo path)
- `status` (Enum: `SUBMITTED`, `VERIFIED`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `OVERDUE`)
- `priority` (Enum: `LOW`, `MEDIUM`, `HIGH`, `URGENT`)
- `citizenId`, `citizenName`, `citizenEmail`, `citizenPhone`
- `assignedWorkerId`, `assignedWorkerName`, `assignedByAdminName`
- `workerNotes`, `adminNotes`
- `deadline`, `createdAt`, `updatedAt`, `resolvedAt` (ISODate)
- `timeline` (Array of `{ status, note, updatedBy, updatedByRole, timestamp }`)

### 3. `notifications`
- `_id` (ObjectId)
- `userId` (String)
- `complaintCode` (String)
- `title`, `message`, `type`
- `read` (Boolean)
- `createdAt` (ISODate)

### 4. `contact_messages`
- `_id` (ObjectId)
- `name`, `email`, `subject`, `message`, `createdAt`
