package com.sportspred.repository;

import com.sportspred.entity.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeamRepository extends JpaRepository<Team, Long> {
    List<Team> findByDivisionId(Long divisionId);
    Optional<Team> findByCodeAndDivisionId(String code, Long divisionId);
}
