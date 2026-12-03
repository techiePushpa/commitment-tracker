package com.tracker.backend.service;

import com.tracker.backend.config.AppProperties;
import com.tracker.backend.dto.ClearResponse;
import com.tracker.backend.dto.CommitmentResponse;
import com.tracker.backend.dto.HistoryPoint;
import com.tracker.backend.dto.MissedActivity;
import com.tracker.backend.dto.SubmitRequest;
import com.tracker.backend.dto.SubmitResponse;
import com.tracker.backend.dto.TimelinePoint;
import com.tracker.backend.entity.Commitment;
import com.tracker.backend.entity.DailyRecord;
import com.tracker.backend.entity.User;
import com.tracker.backend.exception.ApiException;
import com.tracker.backend.repository.CommitmentRepository;
import com.tracker.backend.repository.DailyRecordRepository;
import com.tracker.backend.repository.UserRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RecordService {

    private static final int HISTORY_DAYS = 30;

    private final CommitmentRepository commitmentRepository;
    private final DailyRecordRepository recordRepository;
    private final UserRepository userRepository;
    private final HistoryService historyService;
    private final AuthService authService;
    private final AppProperties props;

    public RecordService(CommitmentRepository commitmentRepository, DailyRecordRepository recordRepository,
                         UserRepository userRepository, HistoryService historyService,
                         AuthService authService, AppProperties props) {
        this.commitmentRepository = commitmentRepository;
        this.recordRepository = recordRepository;
        this.userRepository = userRepository;
        this.historyService = historyService;
        this.authService = authService;
        this.props = props;
    }

    /**
     * Upserts one daily_record per scored commitment (active + non-blank activity). Unticked or omitted
     * commitments are stored as not completed. Re-submitting a date replaces that date's records.
     */
    @Transactional
    public SubmitResponse submit(UUID userId, SubmitRequest req) {
        LocalDate today = LocalDate.now(props.zone());
        if (req.date().isAfter(today.plusDays(1))) { // +1 tolerates client/server timezone skew
            throw new ApiException(HttpStatus.BAD_REQUEST, "Date cannot be in the future");
        }

        List<Commitment> scored = commitmentRepository.findActiveByUserId(userId).stream()
                .filter(Commitment::hasActivity).toList();
        Map<UUID, Commitment> scoredById = scored.stream()
                .collect(Collectors.toMap(Commitment::getId, Function.identity()));

        // Items for unknown, foreign, deleted or blank commitments are ignored.
        Map<UUID, Boolean> ticked = new HashMap<>();
        req.items().forEach(i -> {
            if (scoredById.containsKey(i.commitmentId())) {
                ticked.put(i.commitmentId(), i.completed());
            }
        });

        Map<UUID, DailyRecord> existing = recordRepository.findByUserAndDate(userId, req.date()).stream()
                .collect(Collectors.toMap(r -> r.getCommitment().getId(), Function.identity()));

        // Drop stale rows for commitments that are no longer scored, so the day matches the current schedule.
        List<DailyRecord> stale = existing.values().stream()
                .filter(r -> !scoredById.containsKey(r.getCommitment().getId())).toList();
        recordRepository.deleteAll(stale);

        User user = userRepository.getReferenceById(userId);
        LocalDateTime now = LocalDateTime.now();
        List<DailyRecord> toSave = new ArrayList<>(scored.size());
        for (Commitment c : scored) {
            DailyRecord r = existing.get(c.getId());
            if (r == null) {
                r = new DailyRecord();
                r.setUser(user);
                r.setCommitment(c);
                r.setRecordDate(req.date());
            }
            r.setIsCompleted(ticked.getOrDefault(c.getId(), false));
            r.setSubmittedAt(now);
            toSave.add(r);
        }
        recordRepository.saveAll(toSave);

        // Build the response from what was just stored.
        int total = scored.size();
        List<TimelinePoint> timeline = new ArrayList<>(total);
        List<MissedActivity> missed = new ArrayList<>();
        int done = 0;
        for (Commitment c : scored) {
            boolean completed = ticked.getOrDefault(c.getId(), false);
            if (completed) {
                done++;
            } else {
                missed.add(new MissedActivity(c.getId(), c.getTimeSlot(), c.getActivity()));
            }
            timeline.add(new TimelinePoint(c.getTimeSlot(), c.getActivity(), completed,
                    HistoryService.percent(done, total)));
        }
        double pct = HistoryService.percent(done, total);

        LocalDate historyEnd = req.date().isAfter(today) ? req.date() : today;
        List<HistoryPoint> history = historyService.history(userId, historyEnd.minusDays(HISTORY_DAYS - 1L), historyEnd);

        return new SubmitResponse(req.date(), pct, done, total, missed,
                encouragement(pct, total, missed, scored), timeline, history);
    }

    /** Wipes all daily_records for the user and resets their commitments to the default 16 rows. */
    @Transactional
    public ClearResponse clear(UUID userId) {
        recordRepository.deleteAllByUserId(userId);
        commitmentRepository.deleteAllByUserId(userId);
        User user = userRepository.getReferenceById(userId);
        List<CommitmentResponse> fresh = authService.seedDefaultCommitments(user).stream()
                .map(CommitmentResponse::from).toList();
        return new ClearResponse("All records cleared and schedule reset to defaults", fresh);
    }

    private static String encouragement(double pct, int total, List<MissedActivity> missed, List<Commitment> scored) {
        if (total == 0) {
            return "Add a few activities to your schedule so tomorrow has something to measure.";
        }
        String firstMissed = missed.isEmpty() ? null : missed.get(0).activity();
        if (pct >= 100) {
            return "Perfect day — every single commitment done. Keep the rhythm going tomorrow!";
        }
        if (pct >= 80) {
            return "Strong day! Tomorrow, aim to close the gap by nailing \"" + firstMissed + "\" first.";
        }
        if (pct >= 50) {
            return "Solid progress. Tomorrow, pick \"" + firstMissed + "\" and do it early to build momentum.";
        }
        if (pct > 0) {
            return "Every tick counts. Tomorrow, start small: finish \"" + firstMissed + "\" and let the rest follow.";
        }
        return "Today didn't go to plan, and that's okay — tomorrow is a clean slate. Just start with \""
                + scored.get(0).getActivity() + "\".";
    }
}
