package com.tracker.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record SubmitRequest(
        @NotNull LocalDate date,
        @NotNull @Valid List<Item> items) {

    public record Item(@NotNull UUID commitmentId, boolean completed) {}
}
