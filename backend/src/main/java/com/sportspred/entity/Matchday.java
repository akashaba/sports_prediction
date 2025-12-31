package com.sportspred.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "matchdays")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Matchday {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(nullable = false)
    private Integer number;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "division_id", nullable = false)
    @JsonIgnoreProperties({"leagues", "teams", "matchdays", "sport", "hibernateLazyInitializer", "handler"})
    private Division division;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.UPCOMING;
    
    @Column(nullable = false, columnDefinition = "TIMESTAMP WITH TIME ZONE")
    private Instant startDate;
    
    @Column(columnDefinition = "TIMESTAMP WITH TIME ZONE")
    private Instant endDate;
    
    @OneToMany(mappedBy = "matchday", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<Fixture> fixtures = new ArrayList<>();
    
    public enum Status {
        UPCOMING, IN_PROGRESS, COMPLETED
    }
    
    /**
     * Returns the effective status based on current date/time.
     * This is computed dynamically and returned in JSON responses.
     */
    @JsonProperty("computedStatus")
    public String getComputedStatus() {
        // If manually set to COMPLETED, respect that
        if (status == Status.COMPLETED) {
            return "COMPLETED";
        }
        
        Instant now = Instant.now();
        Instant deadline = endDate != null ? endDate : startDate;
        
        if (now.isBefore(startDate)) {
            return "UPCOMING";
        } else if (now.isBefore(deadline)) {
            return "IN_PROGRESS";
        } else {
            // After deadline, show as COMPLETED
            return "COMPLETED";
        }
    }
    
    /**
     * Returns whether predictions are currently allowed.
     * Predictions are open if:
     * 1. Status is not COMPLETED
     * 2. Current time is before the deadline
     */
    @JsonProperty("predictionsOpen")
    public boolean isPredictionsOpen() {
        // If admin has marked as completed, predictions are closed
        if (status == Status.COMPLETED) {
            return false;
        }
        
        // Check if current time is before the deadline
        Instant now = Instant.now();
        Instant deadline = endDate != null ? endDate : startDate;
        
        return now.isBefore(deadline);
    }
}
