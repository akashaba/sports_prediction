package com.sportspred.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeagueMemberDto {
    private Long id;
    private String username;
    private String email;
    private String role;
}
