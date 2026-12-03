package com.tracker.backend.dto;

import java.time.LocalDate;
import java.util.List;

public record SubmitResponse(
        LocalDate todayDate,
        double completionPercentage,
        int completedCount,
        int totalCount,
        List<MissedActivity> missedActivities,
        String encouragementMessage,
        List<TimelinePoint> singleDayTimeline,
        List<HistoryPoint> multiDayHistory) {}
