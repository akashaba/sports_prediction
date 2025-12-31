package com.sportspred.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "league_standings",
    uniqueConstraints = @UniqueConstraint(columnNames = {"league_id", "user_id"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class LeagueStanding {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "league_id", nullable = false)
    @JsonIgnoreProperties({"members", "standings", "division", "createdBy", "hibernateLazyInitializer", "handler"})
    private League league;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"leagues", "password", "hibernateLazyInitializer", "handler"})
    private User user;
    
    @Column(nullable = false)
    private Integer totalPoints = 0;
    
    @Column(nullable = false)
    private Integer matchdaysPlayed = 0;
    
    @Column(nullable = false)
    private Integer correctScores = 0;
    
    @Column(nullable = false)
    private Integer correctOutcomes = 0;
    
    @Column(nullable = false)
    private Integer lastMatchdayPoints = 0;
    
    @Column
    private Long lastMatchdayId; // Track which matchday the lastMatchdayPoints are from
}
