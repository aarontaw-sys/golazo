-- Golazo Database Schema

CREATE TABLE IF NOT EXISTS argentine_goals (
  id SERIAL PRIMARY KEY,
  player_id INTEGER NOT NULL,
  player_name VARCHAR(255) NOT NULL,
  player_photo TEXT,
  team_name VARCHAR(255) NOT NULL,
  team_logo TEXT,
  opponent_name VARCHAR(255) NOT NULL,
  opponent_logo TEXT,
  league_name VARCHAR(255) NOT NULL,
  league_country VARCHAR(100) NOT NULL,
  league_logo TEXT,
  minute VARCHAR(10),
  match_score VARCHAR(20),
  match_id INTEGER NOT NULL,
  video_url TEXT,
  video_search_attempts INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_argentine_goals_created_at ON argentine_goals(created_at DESC);
CREATE INDEX idx_argentine_goals_player_id ON argentine_goals(player_id);
CREATE INDEX idx_argentine_goals_match_id ON argentine_goals(match_id);

CREATE TABLE IF NOT EXISTS player_cache (
  player_id INTEGER PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  nationality VARCHAR(100),
  photo TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS video_search_queue (
  id SERIAL PRIMARY KEY,
  goal_id INTEGER REFERENCES argentine_goals(id),
  search_query TEXT NOT NULL,
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 12,
  next_attempt_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
