CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE users (id TEXT PRIMARY KEY, login TEXT NOT NULL UNIQUE, password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student','editor','admin')), scopes TEXT NOT NULL DEFAULT '[]', reviewer INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, created TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX sessions_expiry ON sessions(expires);
--> statement-breakpoint
CREATE TABLE posts (id TEXT PRIMARY KEY, kind TEXT NOT NULL, author TEXT REFERENCES users(id) ON DELETE SET NULL, edited_by TEXT REFERENCES users(id) ON DELETE SET NULL, approved_by TEXT REFERENCES users(id) ON DELETE SET NULL, state TEXT NOT NULL CHECK(state IN ('pending','published','archived')), draft TEXT NOT NULL, live TEXT, revision INTEGER NOT NULL DEFAULT 1, updated TEXT NOT NULL, published TEXT);
--> statement-breakpoint
CREATE INDEX posts_public ON posts(state,published);
--> statement-breakpoint
CREATE TABLE applications (id TEXT PRIMARY KEY, post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, name TEXT NOT NULL, grade INTEGER NOT NULL, contact TEXT NOT NULL, consent TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', created TEXT NOT NULL, updated TEXT NOT NULL, UNIQUE(post_id,user_id));
--> statement-breakpoint
CREATE INDEX applications_user ON applications(user_id);
--> statement-breakpoint
CREATE TABLE images (id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, bytes BLOB NOT NULL, created TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE audit (id INTEGER PRIMARY KEY AUTOINCREMENT, actor TEXT, action TEXT NOT NULL, target TEXT NOT NULL, created TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);

