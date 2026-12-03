package com.tracker.backend.dto;

import java.util.UUID;

public record MissedActivity(UUID commitmentId, String timeSlot, String activity) {}
