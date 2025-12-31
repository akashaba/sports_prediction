package com.sportspred.config;

import com.sportspred.entity.*;
import com.sportspred.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    
    private final SportRepository sportRepository;
    private final DivisionRepository divisionRepository;
    private final TeamRepository teamRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) {
        if (sportRepository.count() > 0) {
            return; // Data already seeded
        }
        
        // Create Sport
        Sport soccer = new Sport();
        soccer.setName("Soccer");
        soccer.setCode("SOCCER");
        sportRepository.save(soccer);
        
        // Create Divisions
        Division epl = new Division();
        epl.setName("English Premier League");
        epl.setCode("EPL");
        epl.setSport(soccer);
        divisionRepository.save(epl);
        
        Division championship = new Division();
        championship.setName("Championship");
        championship.setCode("CHAMP");
        championship.setSport(soccer);
        divisionRepository.save(championship);
        
        // Create EPL Teams
        List<String> eplTeams = Arrays.asList(
            "Arsenal", "Aston Villa", "Bournemouth", "Brentford", "Brighton",
            "Chelsea", "Crystal Palace", "Everton", "Fulham", "Liverpool",
            "Luton Town", "Manchester City", "Manchester United", "Newcastle",
            "Nottingham Forest", "Sheffield United", "Tottenham", "West Ham",
            "Wolverhampton", "Burnley"
        );
        
        for (String teamName : eplTeams) {
            Team team = new Team();
            team.setName(teamName);
            team.setCode(teamName.toUpperCase().replace(" ", "_"));
            team.setDivision(epl);
            teamRepository.save(team);
        }
        
        // Create Championship Teams
        List<String> champTeams = Arrays.asList(
            "Leicester City", "Ipswich Town", "Leeds United", "Southampton",
            "West Brom", "Norwich City", "Coventry City", "Hull City",
            "Middlesbrough", "Preston North End", "Bristol City", "Cardiff City",
            "Millwall", "Blackburn Rovers", "Queens Park Rangers", "Stoke City",
            "Sunderland", "Swansea City", "Watford", "Plymouth Argyle"
        );
        
        for (String teamName : champTeams) {
            Team team = new Team();
            team.setName(teamName);
            team.setCode(teamName.toUpperCase().replace(" ", "_"));
            team.setDivision(championship);
            teamRepository.save(team);
        }
        
        // Create Super Admin User
        User superAdmin = new User();
        superAdmin.setUsername("superadmin");
        superAdmin.setEmail("superadmin@sportspred.com");
        superAdmin.setPassword(passwordEncoder.encode("super123"));
        superAdmin.setRole(User.Role.SUPER_ADMIN);
        userRepository.save(superAdmin);

        // Create Admin User
        User admin = new User();
        admin.setUsername("admin");
        admin.setEmail("admin@sportspred.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setRole(User.Role.ADMIN);
        userRepository.save(admin);
        
        // Create Test User
        User testUser = new User();
        testUser.setUsername("testuser");
        testUser.setEmail("test@sportspred.com");
        testUser.setPassword(passwordEncoder.encode("test123"));
        testUser.setRole(User.Role.USER);
        userRepository.save(testUser);
        
        System.out.println("✓ Data seeding completed successfully!");
        System.out.println("✓ Created " + eplTeams.size() + " EPL teams");
        System.out.println("✓ Created " + champTeams.size() + " Championship teams");
        System.out.println("✓ Admin credentials - username: admin, password: admin123");
        System.out.println("✓ Test user credentials - username: testuser, password: test123");
    }
}
