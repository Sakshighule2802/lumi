package com.lumi.app.modules.category;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "categories")
public class CategoryEntity {
    @Id private UUID id;
    @Column(name = "owner_user_id") private UUID ownerUserId;
    @Column(name = "name", nullable = false, length = 50) private String name;
    @Enumerated(EnumType.STRING) @Column(name = "transaction_type", nullable = false, length = 15) private TransactionType transactionType;
    @Column(name = "icon_key", nullable = false, length = 40) private String iconKey;
    @Column(name = "active", nullable = false) private boolean active;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getOwnerUserId() { return ownerUserId; }
    public void setOwnerUserId(UUID ownerUserId) { this.ownerUserId = ownerUserId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public TransactionType getTransactionType() { return transactionType; }
    public void setTransactionType(TransactionType transactionType) { this.transactionType = transactionType; }
    public String getIconKey() { return iconKey; }
    public void setIconKey(String iconKey) { this.iconKey = iconKey; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}