package com.sanjeev.ecommerce_API.controller;

import com.sanjeev.ecommerce_API.dto.OrderRequestDto;
import com.sanjeev.ecommerce_API.dto.OrderResponseDto;
import com.sanjeev.ecommerce_API.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    /**
     * Places an order checking out the user's cart.
     */
    @PostMapping("/checkout")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<OrderResponseDto> checkout(
            @Valid @RequestBody OrderRequestDto requestDto,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        OrderResponseDto responseDto = orderService.checkout(requestDto, userDetails.getUsername());
        return new ResponseEntity<>(responseDto, HttpStatus.CREATED);
    }

    /**
     * Gets order history for the logged-in user.
     */
    @GetMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<OrderResponseDto>> getOrderHistory(@AuthenticationPrincipal UserDetails userDetails) {
        List<OrderResponseDto> history = orderService.getMyOrderHistory(userDetails.getUsername());
        return ResponseEntity.ok(history);
    }

    /**
     * Gets a specific order by ID.
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<OrderResponseDto> getOrderById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        OrderResponseDto responseDto = orderService.getOrderById(id, userDetails.getUsername());
        return ResponseEntity.ok(responseDto);
    }

    /**
     * Updates order status. Restricted to ADMIN.
     */
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderResponseDto> updateStatus(
            @PathVariable Long id,
            @RequestParam String status
    ) {
        OrderResponseDto responseDto = orderService.updateOrderStatus(id, status);
        return ResponseEntity.ok(responseDto);
    }
}
