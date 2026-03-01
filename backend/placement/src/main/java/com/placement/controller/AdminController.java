package com.placement.controller;

import com.placement.entity.Company;
import com.placement.repository.CompanyRepository;
import com.placement.entity.Application;
import com.placement.repository.ApplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private CompanyRepository companyRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @PostMapping("/add-company")
    public ResponseEntity<?> addCompany(@RequestBody Company company) {
        Company savedCompany = companyRepository.save(company);
        return ResponseEntity.ok(savedCompany);
    }

    @GetMapping("/companies")
    public ResponseEntity<List<Company>> getAllCompanies() {
        return ResponseEntity.ok(companyRepository.findAll());
    }

    @GetMapping("/applications/{companyId}")
    public ResponseEntity<List<Application>> getApplicationsForCompany(@PathVariable Long companyId) {
        return ResponseEntity.ok(applicationRepository.findByCompanyId(companyId));
    }

    @PostMapping("/upload-results/{companyId}")
    public ResponseEntity<?> uploadResults(@PathVariable Long companyId, @RequestParam("file") MultipartFile file) {
        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String line;
            boolean isFirstLine = true;
            while ((line = br.readLine()) != null) {
                // assume CSV has headers: email,status
                if (isFirstLine) {
                    isFirstLine = false;
                    continue;
                }
                String[] values = line.split(",");
                if (values.length >= 2) {
                    String email = values[0].trim();
                    String status = values[1].trim(); // e.g. "SELECTED", "REJECTED"
                    applicationRepository.findByUserEmailAndCompanyId(email, companyId).ifPresent(app -> {
                        app.setStatus(status);
                        applicationRepository.save(app);
                    });
                }
            }
            return ResponseEntity.ok(Map.of("message", "Results uploaded successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error parsing CSV file"));
        }
    }

    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics() {
        try {
            // In a real scenario, this mock data will be queried from the database 
            // for the Hackathon demo, we will generate varying profiles simulating a student cohort
            List<Map<String, Object>> mockStudentsDataset = List.of(
                Map.of("dsa_score", 45, "aptitude", 80, "cgpa", 8.1, "status", "REJECTED"),
                Map.of("dsa_score", 90, "aptitude", 82, "cgpa", 8.5, "status", "SELECTED"),
                Map.of("dsa_score", 50, "aptitude", 89, "cgpa", 7.9, "status", "REJECTED"),
                Map.of("dsa_score", 95, "aptitude", 75, "cgpa", 8.8, "status", "SELECTED"),
                Map.of("dsa_score", 40, "aptitude", 95, "cgpa", 8.4, "status", "REJECTED"),
                Map.of("dsa_score", 85, "aptitude", 88, "cgpa", 8.2, "status", "SELECTED"),
                Map.of("dsa_score", 30, "aptitude", 70, "cgpa", 7.5, "status", "REJECTED"),
                Map.of("dsa_score", 92, "aptitude", 90, "cgpa", 9.1, "status", "SELECTED"),
                Map.of("dsa_score", 55, "aptitude", 85, "cgpa", 8.0, "status", "REJECTED"),
                Map.of("dsa_score", 88, "aptitude", 87, "cgpa", 8.6, "status", "SELECTED")
            );

            Map<String, Object> payload = Map.of("students", mockStudentsDataset);

            org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
            java.util.Map response = restTemplate.postForObject("http://127.0.0.1:5000/analyze", payload, java.util.Map.class);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "insight", "Unable to reach Python AI Server. Please ensure it is running on port 5000. Error: " + e.getMessage()
            ));
        }
    }
}
