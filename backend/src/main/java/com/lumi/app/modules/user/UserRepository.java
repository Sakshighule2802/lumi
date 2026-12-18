package com.lumi.app.modules.user;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<UserEntity, UUID> {
    boolean existsByEmailNormalized(String emailNormalized);
    Optional<UserEntity> findByEmailNormalized(String emailNormalized);
}