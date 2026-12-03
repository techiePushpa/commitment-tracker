package com.tracker.backend.service;

import com.tracker.backend.config.AppProperties;
import com.tracker.backend.dto.DashboardSummary;
import com.tracker.backend.dto.HistoryPoint;
import com.tracker.backend.dto.MissedActivity;
import com.tracker.backend.exception.ApiException;
import com.tracker.backend.repository.DailyRecordRepository;
import com.tracker.backend.repository.UserRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private static final int HISTORY_DAYS = 30;

    private final UserRepository userRepository;
    private final DailyRecordRepository recordRepository;
    private final HistoryService historyService;
    private final AppProperties props;

    public DashboardService(UserRepository userRepository, DailyRecordRepository recordRepository,
                            HistoryService historyService, AppProperties props) {
        this.userRepository = userRepository;
        this.recordRepository = recordRepository;
        this.historyService = historyService;
        this.props = props;
    }

    @Transactional(readOnly = true)
    public DashboardSummary summary(UUID userId) {
        String fullName = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User no longer exists"))
                .getFullName();

        LocalDate today = LocalDate.now(props.zone());
        LocalDate yesterday = today.minusDays(1);

        List<MissedActivity> yesterdayMissed = recordRepository.findByUserAndDate(userId, yesterday).stream()
                .filter(r -> !Boolean.TRUE.equals(r.getIsCompleted()))
                .map(r -> new MissedActivity(r.getCommitment().getId(),
                        r.getCommitment().getTimeSlot(), r.getCommitment().getActivity()))
                .toList();

        List<HistoryPoint> history = historyService.history(userId, today.minusDays(HISTORY_DAYS - 1L), today);
        return new DashboardSummary(fullName, historyService.currentStreak(userId, today), yesterdayMissed, history);
    }
}
