// Run in mongosh: mongosh < database/init-mongo.js
use scitrs_db;

db.users.createIndex({ email: 1 }, { unique: true });
db.complaints.createIndex({ complaintCode: 1 }, { unique: true });
db.complaints.createIndex({ citizenId: 1 });
db.complaints.createIndex({ assignedWorkerId: 1 });
db.complaints.createIndex({ status: 1 });
db.notifications.createIndex({ userId: 1, createdAt: -1 });

print("SCITRS MongoDB indexes initialized on scitrs_db.");
