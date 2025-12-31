package com.sportspred.repository;

import com.sportspred.entity.League;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeagueRepository extends JpaRepository<League, Long> {
    @Query("SELECT l FROM League l LEFT JOIN FETCH l.members LEFT JOIN FETCH l.division LEFT JOIN FETCH l.createdBy WHERE l.code = :code")
    Optional<League> findByCode(@Param("code") String code);

    // Step 1: find league ids for the user (no fetch to avoid filtering members)
    @Query("SELECT l.id FROM League l JOIN l.members m WHERE m.id = :userId")
    List<Long> findLeagueIdsByMember(@Param("userId") Long userId);

    // Step 2: fetch leagues with all members/division/creator
    @Query("SELECT DISTINCT l FROM League l LEFT JOIN FETCH l.members LEFT JOIN FETCH l.division LEFT JOIN FETCH l.createdBy WHERE l.id IN :ids")
    List<League> findByIdInWithMembers(@Param("ids") List<Long> ids);

    @Query("SELECT l FROM League l LEFT JOIN FETCH l.members LEFT JOIN FETCH l.division LEFT JOIN FETCH l.createdBy WHERE l.id = :id")
    Optional<League> findByIdWithMembers(@Param("id") Long id);

    List<League> findByDivisionId(Long divisionId);
    boolean existsByCode(String code);
}
