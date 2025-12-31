package com.sportspred.controller;

import com.sportspred.dto.request.PredictionRequest;
import com.sportspred.dto.response.PredictionResponse;
import com.sportspred.entity.Prediction;
import com.sportspred.entity.User;
import com.sportspred.repository.UserRepository;
import com.sportspred.service.PredictionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/predictions")
@RequiredArgsConstructor
public class PredictionController {
    
    private final PredictionService predictionService;
    private final UserRepository userRepository;
    
    @PostMapping
    public ResponseEntity<PredictionResponse> submitPrediction(@Valid @RequestBody PredictionRequest request,
                                                        Authentication authentication) {
        User user = getUserFromAuthentication(authentication);
        Prediction prediction = predictionService.submitPrediction(user.getId(), request);
        return ResponseEntity.ok(PredictionResponse.fromEntity(prediction));
    }
    
    @GetMapping("/matchday/{matchdayId}/league/{leagueId}")
    public ResponseEntity<List<PredictionResponse>> getUserPredictionsForMatchday(@PathVariable Long matchdayId,
                                                                            @PathVariable Long leagueId,
                                                                            Authentication authentication) {
        User user = getUserFromAuthentication(authentication);
        List<Prediction> predictions = predictionService.getUserPredictionsForMatchday(user.getId(), matchdayId, leagueId);
        List<PredictionResponse> responses = predictions.stream()
            .map(PredictionResponse::fromEntity)
            .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }
    
    @GetMapping("/matchday/{matchdayId}/league/{leagueId}/all")
    public ResponseEntity<List<PredictionResponse>> getAllPredictionsForMatchday(@PathVariable Long matchdayId,
                                                                           @PathVariable Long leagueId) {
        List<Prediction> predictions = predictionService.getAllPredictionsForMatchday(matchdayId, leagueId);
        List<PredictionResponse> responses = predictions.stream()
            .map(PredictionResponse::fromEntity)
            .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }
    
    @GetMapping("/league/{leagueId}/status")
    public ResponseEntity<Map<Long, Boolean>> getPredictionStatusForMatchdays(
            @PathVariable Long leagueId,
            @RequestParam List<Long> matchdayIds,
            Authentication authentication) {
        User user = getUserFromAuthentication(authentication);
        Map<Long, Boolean> statusMap = predictionService.getUserPredictionStatusForMatchdays(
            user.getId(), leagueId, matchdayIds);
        return ResponseEntity.ok(statusMap);
    }
    
    private User getUserFromAuthentication(Authentication authentication) {
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
