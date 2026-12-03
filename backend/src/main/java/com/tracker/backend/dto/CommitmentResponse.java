package com.tracker.backend.dto;

import com.tracker.backend.entity.Commitment;
import java.util.UUID;

public record CommitmentResponse(UUID id, String timeSlot, String activity, int sortOrder) {
    public static CommitmentResponse from(Commitment c) {
        return new CommitmentResponse(c.getId(),
                c.getTimeSlot() == null ? "" : c.getTimeSlot(),
                c.getActivity() == null ? "" : c.getActivity(),
                c.getSortOrder());
    }
}
