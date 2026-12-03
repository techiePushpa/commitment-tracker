package com.tracker.backend.dto;

import java.time.LocalDate;

public record HistoryPoint(LocalDate date, double percentage, int completedCount, int totalCount, String missedSummary) {}
