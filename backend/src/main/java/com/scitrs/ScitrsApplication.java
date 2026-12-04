package com.scitrs;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class ScitrsApplication {
    public static void main(String[] args) {
        SpringApplication.run(ScitrsApplication.class, args);
    }
}
