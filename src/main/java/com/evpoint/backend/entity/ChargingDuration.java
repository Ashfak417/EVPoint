package com.evpoint.backend.entity;

import com.evpoint.backend.exception.BadRequestException;
import java.util.Locale;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ChargingDuration {
    THIRTY_MINUTES(30, 1000.0, "30 mins"),
    ONE_HOUR(60, 2500.0, "1 Hour"),
    TWO_HOURS(120, 4500.0, "2 Hours");

    private final int minutes;
    private final double amount;
    private final String label;

    public static ChargingDuration fromValue(String value) {
        try {
            return ChargingDuration.valueOf(value.trim().toUpperCase(Locale.ROOT));
        } catch (Exception ex) {
            throw new BadRequestException("Invalid charging duration");
        }
    }
}
