package com.sportspred.repository;

import com.sportspred.entity.Matchday;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MatchdayRepository extends JpaRepository<Matchday, Long> {
    List<Matchday> findByDivisionIdOrderByNumberAsc(Long divisionId);
    List<Matchday> findByDivisionIdAndStatus(Long divisionId, Matchday.Status status);
}
