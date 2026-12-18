package com.lumi.app.modules.cosmetic;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface CosmeticRepositories extends JpaRepository<CosmeticDefinitionEntity, UUID> {
    List<CosmeticDefinitionEntity> findByActiveTrueOrderByCoinCostAscNameAsc();
}