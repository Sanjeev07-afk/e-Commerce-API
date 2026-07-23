package com.sanjeev.ecommerce_API.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Address entity representing user billing and shipping addresses.
 */
@Entity
@Table(name = "addresses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Address {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String street;

    @Column(nullable = false, length = 50)
    private String city;

    @Column(nullable = false, length = 50)
    private String state;

    @Column(nullable = false, name = "zip_code", length = 15)
    private String zipCode;

    @Column(nullable = false, length = 50)
    private String country;

    /**
     * Why FetchType.LAZY?
     * Avoids N+1 select query issues. Hibernate will load the User entity proxy and 
     * only query MySQL for the User details if explicitly requested (e.g. user.getEmail()).
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}
