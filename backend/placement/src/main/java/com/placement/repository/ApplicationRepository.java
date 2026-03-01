package com.placement.repository;

import com.placement.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByUserEmail(String userEmail);
    List<Application> findByCompanyId(Long companyId);
    Optional<Application> findByUserEmailAndCompanyId(String userEmail, Long companyId);
}
