package com.lumi.app.modules.reward;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reward_ledger")
public class RewardLedgerEntity {
    @Id private UUID id;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(name = "source_type", nullable = false, length = 30) private String sourceType;
    @Column(name = "source_id", nullable = false) private UUID sourceId;
    @Column(name = "xp_delta", nullable = false) private int xpDelta;
    @Column(name = "coin_delta", nullable = false) private int coinDelta;
    @Column(name = "idempotency_key", nullable = false, unique = true, length = 120) private String idempotencyKey;
    @Column(name = "audit_note", length = 200) private String auditNote;
    @Column(name = "created_at", nullable = false) private Instant createdAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getSourceType() { return sourceType; }
    public void setSourceType(String sourceType) { this.sourceType = sourceType; }
    public UUID getSourceId() { return sourceId; }
    public void setSourceId(UUID sourceId) { this.sourceId = sourceId; }
    public int getXpDelta() { return xpDelta; }
    public void setXpDelta(int xpDelta) { this.xpDelta = xpDelta; }
    public int getCoinDelta() { return coinDelta; }
    public void setCoinDelta(int coinDelta) { this.coinDelta = coinDelta; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public void setIdempotencyKey(String idempotencyKey) { this.idempotencyKey = idempotencyKey; }
    public String getAuditNote() { return auditNote; }
    public void setAuditNote(String auditNote) { this.auditNote = auditNote; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}