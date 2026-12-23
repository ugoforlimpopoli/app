-- member of the admin group (ADMIN_GROUP) at last login
ALTER TABLE volunteers ADD COLUMN admin INTEGER NOT NULL DEFAULT 0;
