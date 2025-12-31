package com.sportspred.controller;

import com.sportspred.dto.request.CreateLeagueRequest;
import com.sportspred.dto.request.JoinLeagueRequest;
import com.sportspred.dto.response.LeagueResponseDto;
import com.sportspred.dto.response.LeagueMemberDto;
import com.sportspred.entity.League;
import com.sportspred.entity.User;
import com.sportspred.repository.UserRepository;
import com.sportspred.service.LeagueService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/leagues")
@RequiredArgsConstructor
public class LeagueController {
    
    private final LeagueService leagueService;
    private final UserRepository userRepository;
    
    @PostMapping
    public ResponseEntity<LeagueResponseDto> createLeague(@Valid @RequestBody CreateLeagueRequest request,
                                                           Authentication authentication) {
        User user = getUserFromAuthentication(authentication);
        League league = leagueService.createLeague(user.getId(), request);
        return ResponseEntity.ok(mapToDto(league));
    }
    
    @PostMapping("/join")
    public ResponseEntity<LeagueResponseDto> joinLeague(@Valid @RequestBody JoinLeagueRequest request,
                                                         Authentication authentication) {
        User user = getUserFromAuthentication(authentication);
        League league = leagueService.joinLeague(user.getId(), request);
        return ResponseEntity.ok(mapToDto(league));
    }
    
    @GetMapping
    public ResponseEntity<List<LeagueResponseDto>> getUserLeagues(Authentication authentication) {
        User user = getUserFromAuthentication(authentication);
        List<League> leagues = leagueService.getUserLeagues(user.getId());
        
        // Debug logging
        for (League league : leagues) {
            System.out.println("League ID: " + league.getId() + ", Members count: " + 
                (league.getMembers() != null ? league.getMembers().size() : "null"));
            if (league.getMembers() != null) {
                league.getMembers().forEach(m -> System.out.println("  Member: " + m.getUsername()));
            }
        }
        
        return ResponseEntity.ok(leagues.stream().map(this::mapToDto).collect(Collectors.toList()));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<LeagueResponseDto> getLeagueById(@PathVariable Long id) {
        League league = leagueService.getLeagueById(id);
        return ResponseEntity.ok(mapToDto(league));
    }
    
    private User getUserFromAuthentication(Authentication authentication) {
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    private LeagueResponseDto mapToDto(League league) {
        LeagueResponseDto dto = new LeagueResponseDto();
        dto.setId(league.getId());
        dto.setName(league.getName());
        dto.setCode(league.getCode());
        
        LeagueResponseDto.DivisionDto divisionDto = new LeagueResponseDto.DivisionDto();
        divisionDto.setId(league.getDivision().getId());
        divisionDto.setName(league.getDivision().getName());
        divisionDto.setCode(league.getDivision().getCode());
        dto.setDivision(divisionDto);
        
        LeagueMemberDto createdByDto = new LeagueMemberDto();
        createdByDto.setId(league.getCreatedBy().getId());
        createdByDto.setUsername(league.getCreatedBy().getUsername());
        createdByDto.setEmail(league.getCreatedBy().getEmail());
        createdByDto.setRole(league.getCreatedBy().getRole().name());
        dto.setCreatedBy(createdByDto);
        
        List<LeagueMemberDto> members = league.getMembers().stream()
                .map(member -> {
                    LeagueMemberDto memberDto = new LeagueMemberDto();
                    memberDto.setId(member.getId());
                    memberDto.setUsername(member.getUsername());
                    memberDto.setEmail(member.getEmail());
                    memberDto.setRole(member.getRole().name());
                    return memberDto;
                })
                .collect(Collectors.toList());
        dto.setMembers(members);
        
        return dto;
    }
}
