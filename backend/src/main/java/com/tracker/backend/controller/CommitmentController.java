package com.tracker.backend.controller;

import com.tracker.backend.dto.CommitmentRequest;
import com.tracker.backend.dto.CommitmentResponse;
import com.tracker.backend.security.AuthUser;
import com.tracker.backend.service.CommitmentService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/commitments")
public class CommitmentController {

    private final CommitmentService commitmentService;

    public CommitmentController(CommitmentService commitmentService) {
        this.commitmentService = commitmentService;
    }

    @GetMapping
    public List<CommitmentResponse> list(@AuthenticationPrincipal AuthUser user) {
        return commitmentService.list(user.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CommitmentResponse create(@AuthenticationPrincipal AuthUser user,
                                     @Valid @RequestBody CommitmentRequest request) {
        return commitmentService.create(user.id(), request);
    }

    @PutMapping("/{id}")
    public CommitmentResponse update(@AuthenticationPrincipal AuthUser user, @PathVariable UUID id,
                                     @Valid @RequestBody CommitmentRequest request) {
        return commitmentService.update(user.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthUser user, @PathVariable UUID id) {
        commitmentService.delete(user.id(), id);
    }
}
