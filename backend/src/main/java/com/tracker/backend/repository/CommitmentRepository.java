package com.tracker.backend.repository;

import com.tracker.backend.entity.Commitment;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CommitmentRepository extends JpaRepository<Commitment, UUID> {

    @Query("select c from Commitment c where c.user.id = :userId and c.isActive = true order by c.sortOrder asc")
    List<Commitment> findActiveByUserId(@Param("userId") UUID userId);

    @Query("select c from Commitment c where c.id = :id and c.user.id = :userId and c.isActive = true")
    Optional<Commitment> findActiveByIdAndUserId(@Param("id") UUID id, @Param("userId") UUID userId);

    @Query("select coalesce(max(c.sortOrder), 0) from Commitment c where c.user.id = :userId")
    int findMaxSortOrder(@Param("userId") UUID userId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from Commitment c where c.user.id = :userId")
    void deleteAllByUserId(@Param("userId") UUID userId);
}
