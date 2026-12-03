package com.tracker.backend.repository;

import com.tracker.backend.entity.DailyRecord;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DailyRecordRepository extends JpaRepository<DailyRecord, UUID> {

    @Query("select r from DailyRecord r join fetch r.commitment c "
            + "where r.user.id = :userId and r.recordDate = :date order by c.sortOrder asc")
    List<DailyRecord> findByUserAndDate(@Param("userId") UUID userId, @Param("date") LocalDate date);

    @Query("select r from DailyRecord r join fetch r.commitment c "
            + "where r.user.id = :userId and r.recordDate between :from and :to "
            + "order by r.recordDate asc, c.sortOrder asc")
    List<DailyRecord> findByUserAndRange(@Param("userId") UUID userId,
                                         @Param("from") LocalDate from,
                                         @Param("to") LocalDate to);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from DailyRecord r where r.user.id = :userId")
    void deleteAllByUserId(@Param("userId") UUID userId);
}
