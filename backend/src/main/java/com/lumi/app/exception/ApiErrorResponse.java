package com.lumi.app.exception;

import java.time.Instant;
import java.util.Map;

public record ApiErrorResponse(
    Instant timestamp,
    int status,
    String errorCode,
    String message,
    Map<String, String> fieldErrors,
    String path
) {}
