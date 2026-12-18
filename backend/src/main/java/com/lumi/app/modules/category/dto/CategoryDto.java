package com.lumi.app.modules.category.dto;

import com.lumi.app.modules.category.*;
import java.util.UUID;

public record CategoryDto(UUID id, String name, TransactionType transactionType, String iconKey, boolean system) {
    public static CategoryDto from(CategoryEntity c) {
        return new CategoryDto(c.getId(), c.getName(), c.getTransactionType(), c.getIconKey(), c.getOwnerUserId() == null);
    }
}