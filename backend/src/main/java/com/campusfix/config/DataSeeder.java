package com.campusfix.config;

import com.campusfix.model.User;
import com.campusfix.repo.UserRepo;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Creates the default admin and staff accounts on first start. */
@Component
public class DataSeeder implements CommandLineRunner {
    private final UserRepo users;
    private final PasswordEncoder encoder;

    public DataSeeder(UserRepo users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    private void seed(String name, String email, String password, String role) {
        if (users.existsByEmail(email)) return;
        User u = new User();
        u.name = name;
        u.email = email;
        u.password = encoder.encode(password);
        u.role = role;
        users.save(u);
    }

    @Override
    public void run(String... args) {
        seed("Campus Admin", "admin@campusfix.com", "admin123", "ADMIN");
        seed("Ravi Electrician", "staff@campusfix.com", "staff123", "STAFF");
        seed("Meena Maintenance", "staff2@campusfix.com", "staff123", "STAFF");
    }
}
