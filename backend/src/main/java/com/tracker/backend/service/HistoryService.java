package com.tracker.backend.service;

import com.tracker.backend.config.AppProperties;
import com.tracker.backend.dto.HistoryPoint;
import com.tracker.backend.entity.DailyRecord;
import com.tracker.backend.repository.DailyRecordRepository;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Builds per-day completion stats and the streak from daily_records. */
@Service
public class HistoryService {

    private static final int STREAK_LOOKBACK_DAYS = 365;

    private final DailyRecordRepository recordRepository;
    private final AppProperties props;

    public HistoryService(DailyRecordRepository recordRepository, AppProperties props) {
        this.recordRepository = recordRepository;
        this.props = props;
    }

    /** Chronological points for every date in [from, to] that has submitted records. */
    @Transactional(readOnly = true)
    public List<HistoryPoint> history(UUID userId, LocalDate from, LocalDate to) {
        Map<LocalDate, List<DailyRecord>> byDate = recordRepository.findByUserAndRange(userId, from, to).stream()
                .collect(Collectors.groupingBy(DailyRecord::getRecordDate, LinkedHashMap::new, Collectors.toList()));

        List<HistoryPoint> points = new ArrayList<>(byDate.size());
        byDate.forEach((date, records) -> {
            int total = records.size();
            int done = (int) records.stream().filter(r -> Boolean.TRUE.equals(r.getIsCompleted())).count();
            String missed = records.stream()
                    .filter(r -> !Boolean.TRUE.equals(r.getIsCompleted()))
                    .map(r -> r.getCommitment().getActivity())
                    .collect(Collectors.joining(", "));
            points.add(new HistoryPoint(date, percent(done, total), done, total, missed));
        });
        return points;
    }

    /**
     * Consecutive days (ending today, or yesterday if today isn't submitted yet) whose completion
     * percentage reached app.streak-threshold-percent.
     */
    @Transactional(readOnly = true)
    public int currentStreak(UUID userId, LocalDate today) {
        Map<LocalDate, Double> pctByDate = new LinkedHashMap<>();
        history(userId, today.minusDays(STREAK_LOOKBACK_DAYS), today)
                .forEach(p -> pctByDate.put(p.date(), p.percentage()));

        LocalDate day = qualifies(pctByDate.get(today)) ? today : today.minusDays(1);
        int streak = 0;
        while (qualifies(pctByDate.get(day))) {
            streak++;
            day = day.minusDays(1);
        }
        return streak;
    }

    private boolean qualifies(Double pct) {
        return pct != null && pct >= props.streakThresholdPercent();
    }

    static double percent(int done, int total) {
        return total == 0 ? 0.0 : Math.round(done * 1000.0 / total) / 10.0;
    }
}
