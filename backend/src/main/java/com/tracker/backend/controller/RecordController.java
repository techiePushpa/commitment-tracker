
package com.tracker.backend.controller;
import jakarta.validation.Valid;
import com.tracker.backend.dto.ClearResponse;
import com.tracker.backend.dto.HistoryPoint;
import com.tracker.backend.dto.SubmitRequest;
import com.tracker.backend.dto.SubmitResponse;
import com.tracker.backend.security.AuthUser;
import com.tracker.backend.service.HistoryService;
import com.tracker.backend.service.RecordService;
import com.tracker.backend.config.AppProperties;
import java.time.LocalDate;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/records")
public class RecordController {

    private static final int HISTORY_DAYS = 30;

    private final RecordService recordService;
    private final HistoryService historyService;
    private final AppProperties props;

    public RecordController(
            RecordService recordService,
            HistoryService historyService,
            AppProperties props) {
        this.recordService = recordService;
        this.historyService = historyService;
        this.props = props;
    }

    @GetMapping("/history")
    public List<HistoryPoint> history(
            @AuthenticationPrincipal AuthUser user) {
        LocalDate today = LocalDate.now(props.zone());
        return historyService.history(
                user.id(),
                today.minusDays(HISTORY_DAYS - 1L),
                today
        );
    }

    @PostMapping("/submit")
    public SubmitResponse submit(
            @AuthenticationPrincipal AuthUser user,
            @Valid @RequestBody SubmitRequest request) {
        return recordService.submit(user.id(), request);
    }

    @DeleteMapping("/clear")
    public ClearResponse clear(
            @AuthenticationPrincipal AuthUser user) {
        return recordService.clear(user.id());
    }
}
