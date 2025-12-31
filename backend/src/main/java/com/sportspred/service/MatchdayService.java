package com.sportspred.service;

import com.sportspred.dto.request.CreateMatchdayRequest;
import com.sportspred.entity.Division;
import com.sportspred.entity.Matchday;
import com.sportspred.exception.ResourceNotFoundException;
import com.sportspred.repository.DivisionRepository;
import com.sportspred.repository.MatchdayRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MatchdayService {
    
    private final MatchdayRepository matchdayRepository;
    private final DivisionRepository divisionRepository;
    
    @Transactional
    public Matchday createMatchday(CreateMatchdayRequest request) {
        Division division = divisionRepository.findById(request.getDivisionId())
                .orElseThrow(() -> new ResourceNotFoundException("Division not found"));
        
        Matchday matchday = new Matchday();
        matchday.setName(request.getName());
        matchday.setNumber(request.getNumber());
        matchday.setDivision(division);
        matchday.setStartDate(request.getStartDate());
        matchday.setEndDate(request.getEndDate());
        matchday.setStatus(Matchday.Status.UPCOMING);
        
        return matchdayRepository.save(matchday);
    }
    
    public List<Matchday> getMatchdaysByDivision(Long divisionId) {
        return matchdayRepository.findByDivisionIdOrderByNumberAsc(divisionId);
    }
    
    public Matchday getMatchdayById(Long matchdayId) {
        return matchdayRepository.findById(matchdayId)
                .orElseThrow(() -> new ResourceNotFoundException("Matchday not found"));
    }
    
    @Transactional
    public Matchday updateMatchdayStatus(Long matchdayId, Matchday.Status status) {
        Matchday matchday = getMatchdayById(matchdayId);
        matchday.setStatus(status);
        return matchdayRepository.save(matchday);
    }
}
