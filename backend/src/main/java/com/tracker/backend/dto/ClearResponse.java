package com.tracker.backend.dto;

import java.util.List;

public record ClearResponse(String message, List<CommitmentResponse> commitments) {}
