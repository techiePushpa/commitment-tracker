package com.tracker.backend.dto;

import java.util.List;

public record DashboardSummary(
        String fullName,
        int currentStreak,
        List<MissedActivity> yesterdayMissed,
        List<HistoryPoint> multiDayHistory) {}
