package com.sportspred.repository;

import com.sportspred.entity.Fixture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FixtureRepository extends JpaRepository<Fixture, Long> {
    List<Fixture> findByMatchdayId(Long matchdayId);
    List<Fixture> findByMatchdayIdAndStatus(Long matchdayId, Fixture.Status status);
}
