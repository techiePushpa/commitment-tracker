package com.tracker.backend.dto;

public record AuthResponse(String token, String email, String fullName) {}
