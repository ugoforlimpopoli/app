CREATE TABLE volunteers (sub TEXT PRIMARY KEY, username TEXT NOT NULL, display_name TEXT NOT NULL);
-- times are unix seconds (UTC)
CREATE TABLE shifts (
  id INTEGER PRIMARY KEY,
  sub TEXT NOT NULL REFERENCES volunteers(sub),
  start INTEGER NOT NULL,
  "end" INTEGER NOT NULL CHECK ("end" > start)
);
CREATE INDEX shifts_time ON shifts(start, "end");
-- id is 'v:<sub>' for volunteers, the device id for attendees
CREATE TABLE presence (id TEXT PRIMARY KEY, sub TEXT REFERENCES volunteers(sub), since INTEGER NOT NULL);
CREATE TABLE push_subs (
  endpoint TEXT PRIMARY KEY, p256dh TEXT NOT NULL, auth TEXT NOT NULL,
  sub TEXT REFERENCES volunteers(sub),
  opened INTEGER NOT NULL, closed INTEGER NOT NULL, reminder INTEGER NOT NULL
);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
