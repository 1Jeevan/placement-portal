package com.placement.controller;

import com.placement.entity.Company;
import com.placement.repository.CompanyRepository;
import com.placement.entity.Application;
import com.placement.repository.ApplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/student")
@CrossOrigin(origins = "*")
public class StudentController {

    @Autowired
    private CompanyRepository companyRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @GetMapping("/companies")
    public ResponseEntity<List<Company>> getOpenCompanies() {
        return ResponseEntity.ok(companyRepository.findByStatus("OPEN"));
    }

    @PostMapping("/apply")
    public ResponseEntity<?> applyToCompany(@RequestBody Map<String, Object> payload) {
        String userEmail = (String) payload.get("userEmail");
        Long companyId = Long.valueOf(payload.get("companyId").toString());

        Optional<Application> existing = applicationRepository.findByUserEmailAndCompanyId(userEmail, companyId);
        if (existing.isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Already applied"));
        }

        Application application = Application.builder()
                .userEmail(userEmail)
                .companyId(companyId)
                .status("APPLIED")
                .build();
        
        applicationRepository.save(application);
        return ResponseEntity.ok(Map.of("message", "Successfully applied"));
    }

    @GetMapping("/applications")
    public ResponseEntity<List<Application>> getMyApplications(@RequestParam String email) {
        return ResponseEntity.ok(applicationRepository.findByUserEmail(email));
    }
}
