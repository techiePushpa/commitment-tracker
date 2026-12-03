package com.tracker.backend.dto;

public record TimelinePoint(String timeSlot, String activity, boolean completed, double cumulativePercentage) {}
