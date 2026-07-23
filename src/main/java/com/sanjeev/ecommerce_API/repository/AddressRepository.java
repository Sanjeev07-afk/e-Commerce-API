package com.sanjeev.ecommerce_API.repository;

import com.sanjeev.ecommerce_API.entity.Address;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AddressRepository extends JpaRepository<Address, Long> {

    /**
     * Retrieves all addresses associated with a user's email.
     */
    List<Address> findByUserEmail(String email);

    /**
     * Retrieves an address by ID and verifies it belongs to the authenticated user's email.
     * Crucial for preventing Insecure Direct Object Reference (IDOR) attacks.
     */
    Optional<Address> findByIdAndUserEmail(Long id, String email);
}
