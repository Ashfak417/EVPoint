package com.evpoint.backend.exception;

public class DuplicatePlateNumberException extends RuntimeException {

    public DuplicatePlateNumberException(String message) {
        super(message);
    }
}
