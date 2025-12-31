package com.sportspred.repository;

import com.sportspred.entity.Prediction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PredictionRepository extends JpaRepository<Prediction, Long> {
    Optional<Prediction> findByFixtureIdAndUserIdAndLeagueId(Long fixtureId, Long userId, Long leagueId);
    
    List<Prediction> findByUserIdAndLeagueId(Long userId, Long leagueId);
    
    List<Prediction> findByFixtureId(Long fixtureId);
    
    @Query("SELECT p FROM Prediction p WHERE p.fixture.matchday.id = :matchdayId AND p.user.id = :userId AND p.league.id = :leagueId")
    List<Prediction> findByMatchdayIdAndUserIdAndLeagueId(Long matchdayId, Long userId, Long leagueId);
    
    @Query("SELECT p FROM Prediction p WHERE p.fixture.matchday.id = :matchdayId AND p.league.id = :leagueId")
    List<Prediction> findByMatchdayIdAndLeagueId(Long matchdayId, Long leagueId);
}
