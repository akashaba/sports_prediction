package com.sportspred.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeagueResponseDto {
    private Long id;
    private String name;
    private String code;
    private DivisionDto division;
    private LeagueMemberDto createdBy;
    private List<LeagueMemberDto> members;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DivisionDto {
        private Long id;
        private String name;
        private String code;
    }
}
