package com.sportspred.repository;

import com.sportspred.entity.Division;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DivisionRepository extends JpaRepository<Division, Long> {
    Optional<Division> findByCode(String code);
    List<Division> findBySportId(Long sportId);
    boolean existsByCode(String code);
}
