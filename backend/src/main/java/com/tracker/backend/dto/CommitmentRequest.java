package com.tracker.backend.dto;

import jakarta.validation.constraints.Size;

/** Both fields may be blank: a blank activity makes the row an empty (unscored) slot. */
public record CommitmentRequest(
        @Size(max = 100) String timeSlot,
        @Size(max = 200) String activity) {}
