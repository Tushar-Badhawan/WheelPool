@'
-- Create database
CREATE DATABASE wheelpool;

-- Connect to database
\c wheelpool;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    gender VARCHAR(20) CHECK (gender IN ('male', 'female', 'prefer-not-to-say')),
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('traveler', 'rider')),
    
    -- Rider specific fields
    driver_photo TEXT,
    vehicle_photo TEXT,
    license_plate VARCHAR(20),
    driver_license TEXT,
    
    -- Common fields
    rating DECIMAL(3,2) DEFAULT 0,
    total_rides INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rides table
CREATE TABLE rides (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    from_address TEXT NOT NULL,
    from_lat DECIMAL(10,8),
    from_lng DECIMAL(11,8),
    
    to_address TEXT NOT NULL,
    to_lat DECIMAL(10,8),
    to_lng DECIMAL(11,8),
    
    date_time TIMESTAMPTZ NOT NULL,
    available_seats INTEGER NOT NULL CHECK (available_seats > 0),
    price_per_seat DECIMAL(10,2) NOT NULL CHECK (price_per_seat >= 0),
    gender_preference VARCHAR(20) DEFAULT 'mixed' CHECK (gender_preference IN ('mixed', 'women-only')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ride requests table
CREATE TABLE ride_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ride_id UUID NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(ride_id, user_id)
);

-- Ride passengers table
CREATE TABLE ride_passengers (
    ride_id UUID NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    
    PRIMARY KEY (ride_id, user_id)
);

-- Create indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_user_type ON users(user_type);
CREATE INDEX idx_rides_driver ON rides(driver_id);
CREATE INDEX idx_rides_status ON rides(status);
CREATE INDEX idx_rides_date_time ON rides(date_time);
CREATE INDEX idx_ride_requests_ride ON ride_requests(ride_id);
CREATE INDEX idx_ride_requests_user ON ride_requests(user_id);
'@ | Out-File -FilePath database/schema.sql -Encoding utf8