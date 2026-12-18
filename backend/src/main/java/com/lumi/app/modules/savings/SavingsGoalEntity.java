package com.lumi.app.modules.savings;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.UUID;

@Entity
@Table(name = "savings_goals")
public class SavingsGoalEntity {
    @Id private UUID id;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(name = "title", nullable = false, length = 80) private String title;
    @Column(name = "target_amount", nullable = false, precision = 14, scale = 2) private BigDecimal targetAmount;
    @Column(name = "target_date") private LocalDate targetDate;
    @Column(name = "icon_theme", nullable = false, length = 40) private String iconTheme;
    @Enumerated(EnumType.STRING) @Column(name = "status", nullable = false, length = 20) private SavingsGoalStatus status;
    @Column(name = "created_at", nullable = false) private Instant createdAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public BigDecimal getTargetAmount() { return targetAmount; }
    public void setTargetAmount(BigDecimal targetAmount) { this.targetAmount = targetAmount; }
    public LocalDate getTargetDate() { return targetDate; }
    public void setTargetDate(LocalDate targetDate) { this.targetDate = targetDate; }
    public String getIconTheme() { return iconTheme; }
    public void setIconTheme(String iconTheme) { this.iconTheme = iconTheme; }
    public SavingsGoalStatus getStatus() { return status; }
    public void setStatus(SavingsGoalStatus status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}