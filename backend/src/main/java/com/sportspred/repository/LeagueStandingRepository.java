package com.sportspred.repository;

import com.sportspred.entity.LeagueStanding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeagueStandingRepository extends JpaRepository<LeagueStanding, Long> {
    Optional<LeagueStanding> findByLeagueIdAndUserId(Long leagueId, Long userId);
    List<LeagueStanding> findByLeagueIdOrderByTotalPointsDescMatchdaysPlayedDesc(Long leagueId);
}
