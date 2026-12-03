package com.tracker.backend.dto;

public record ErrorResponse(int status, String error, String message) {}
