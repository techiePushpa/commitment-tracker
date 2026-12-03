package com.tracker.backend.service;

import com.tracker.backend.dto.CommitmentRequest;
import com.tracker.backend.dto.CommitmentResponse;
import com.tracker.backend.entity.Commitment;
import com.tracker.backend.exception.ApiException;
import com.tracker.backend.repository.CommitmentRepository;
import com.tracker.backend.repository.UserRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CommitmentService {

    private final CommitmentRepository commitmentRepository;
    private final UserRepository userRepository;

    public CommitmentService(CommitmentRepository commitmentRepository, UserRepository userRepository) {
        this.commitmentRepository = commitmentRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<CommitmentResponse> list(UUID userId) {
        return commitmentRepository.findActiveByUserId(userId).stream().map(CommitmentResponse::from).toList();
    }

    @Transactional
    public CommitmentResponse create(UUID userId, CommitmentRequest req) {
        Commitment c = new Commitment();
        c.setUser(userRepository.getReferenceById(userId));
        c.setTimeSlot(clean(req.timeSlot()));
        c.setActivity(clean(req.activity()));
        c.setSortOrder(commitmentRepository.findMaxSortOrder(userId) + 1);
        c.setIsActive(true);
        return CommitmentResponse.from(commitmentRepository.save(c));
    }

    @Transactional
    public CommitmentResponse update(UUID userId, UUID id, CommitmentRequest req) {
        Commitment c = find(userId, id);
        c.setTimeSlot(clean(req.timeSlot()));
        c.setActivity(clean(req.activity()));
        return CommitmentResponse.from(c);
    }

    /**
     * Soft delete: past daily_records keep pointing at the row so history stays intact,
     * but the row disappears from the schedule and from future scoring.
     */
    @Transactional
    public void delete(UUID userId, UUID id) {
        find(userId, id).setIsActive(false);
    }

    private Commitment find(UUID userId, UUID id) {
        return commitmentRepository.findActiveByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Commitment not found"));
    }

    private static String clean(String s) {
        return s == null ? "" : s.trim();
    }
}
