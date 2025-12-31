package com.sportspred.service;

import com.sportspred.dto.request.CreateLeagueRequest;
import com.sportspred.dto.request.JoinLeagueRequest;
import com.sportspred.entity.Division;
import com.sportspred.entity.League;
import com.sportspred.entity.User;
import com.sportspred.exception.DuplicateResourceException;
import com.sportspred.exception.ResourceNotFoundException;
import com.sportspred.repository.DivisionRepository;
import com.sportspred.repository.LeagueRepository;
import com.sportspred.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LeagueService {
    
    private final LeagueRepository leagueRepository;
    private final UserRepository userRepository;
    private final DivisionRepository divisionRepository;
    private static final String CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final SecureRandom random = new SecureRandom();
    
    @Transactional
    public League createLeague(Long userId, CreateLeagueRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        Division division = divisionRepository.findById(request.getDivisionId())
                .orElseThrow(() -> new ResourceNotFoundException("Division not found"));
        
        String code = request.getCode();
        if (code == null || code.isEmpty()) {
            code = generateUniqueCode();
        } else {
            if (leagueRepository.existsByCode(code)) {
                throw new DuplicateResourceException("League code already exists");
            }
        }
        
        League league = new League();
        league.setName(request.getName());
        league.setCode(code);
        league.setDivision(division);
        league.setCreatedBy(user);
        league.setMembers(new java.util.HashSet<>());
        league.getMembers().add(user);
        
        return leagueRepository.save(league);
    }
    
    @Transactional
    public League joinLeague(Long userId, JoinLeagueRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        League league = leagueRepository.findByCode(request.getCode())
                .orElseThrow(() -> new ResourceNotFoundException("League not found with code: " + request.getCode()));
        
        // Check if user is already a member by querying their leagues
        List<Long> userLeagueIds = leagueRepository.findLeagueIdsByMember(userId);
        boolean isMember = userLeagueIds.stream().anyMatch(id -> id.equals(league.getId()));
        
        if (isMember) {
            throw new DuplicateResourceException("You are already a member of this league");
        }
        
        if (league.getMembers() == null) {
            league.setMembers(new java.util.HashSet<>());
        }
        league.getMembers().add(user);
        return leagueRepository.save(league);
    }
    
    @Transactional(readOnly = true)
    public List<League> getUserLeagues(Long userId) {
        List<Long> ids = leagueRepository.findLeagueIdsByMember(userId);
        if (ids.isEmpty()) {
            return java.util.Collections.emptyList();
        }
        return leagueRepository.findByIdInWithMembers(ids);
    }
    
    @Transactional(readOnly = true)
    public League getLeagueById(Long leagueId) {
        return leagueRepository.findByIdWithMembers(leagueId)
                .orElseThrow(() -> new ResourceNotFoundException("League not found"));
    }
    
    private String generateUniqueCode() {
        String code;
        do {
            code = generateRandomCode();
        } while (leagueRepository.existsByCode(code));
        return code;
    }
    
    private String generateRandomCode() {
        StringBuilder code = new StringBuilder(6);
        for (int i = 0; i < 6; i++) {
            code.append(CHARACTERS.charAt(random.nextInt(CHARACTERS.length())));
        }
        return code.toString();
    }
}
