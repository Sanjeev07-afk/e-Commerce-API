package com.sanjeev.ecommerce_API.service.impl;

import com.sanjeev.ecommerce_API.dto.OrderRequestDto;
import com.sanjeev.ecommerce_API.dto.OrderItemResponseDto;
import com.sanjeev.ecommerce_API.dto.OrderResponseDto;
import com.sanjeev.ecommerce_API.entity.*;
import com.sanjeev.ecommerce_API.exception.ResourceNotFoundException;
import com.sanjeev.ecommerce_API.repository.*;
import com.sanjeev.ecommerce_API.service.OrderService;
import com.sanjeev.ecommerce_API.service.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    @Override
    @Transactional
    public OrderResponseDto checkout(OrderRequestDto requestDto, String userEmail) {
        log.info("Starting checkout process for user: {}", userEmail);

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        // 1. Fetch Cart
        Cart cart = cartRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user: " + userEmail));

        if (cart.getCartItems().isEmpty()) {
            log.error("Checkout failed: Cart is empty for user {}", userEmail);
            throw new RuntimeException("Cannot checkout an empty cart");
        }

        // 2. Fetch and Validate Shipping Address (IDOR protection)
        Address address = addressRepository.findByIdAndUserEmail(requestDto.getAddressId(), userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found or access denied for ID: " + requestDto.getAddressId()));

        String formattedAddress = String.format("%s, %s, %s - %s, %s",
                address.getStreet(), address.getCity(), address.getState(), address.getZipCode(), address.getCountry());

        // 3. Create Order skeleton (Initially PENDING)
        Order order = Order.builder()
                .user(user)
                .totalPrice(cart.getTotalPrice())
                .shippingAddress(formattedAddress)
                .orderStatus(OrderStatus.PENDING)
                .build();

        // 4. Map CartItems to OrderItems & Deduct Stock
        for (CartItem cartItem : cart.getCartItems()) {
            log.info("Deducting stock for product ID: {}, quantity: {}", cartItem.getProduct().getId(), cartItem.getQuantity());
            // Deduct stock using Pessimistic Lock (prevents race conditions)
            productService.deductStockPessimistic(cartItem.getProduct().getId(), cartItem.getQuantity());

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(cartItem.getProduct())
                    .quantity(cartItem.getQuantity())
                    .price(cartItem.getProduct().getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity())))
                    .build();

            order.getOrderItems().add(orderItem);
        }

        // Save order as PENDING
        Order savedOrder = orderRepository.save(order);
        log.info("Order generated with ID: {} in PENDING state", savedOrder.getId());

        // 5. Simulate Payment Process
        // If payment fails, throwing an exception rolls back stock deductions and order inserts!
        simulatePayment(userEmail, cart.getTotalPrice());

        // Payment succeeded -> confirm order
        savedOrder.setOrderStatus(OrderStatus.CONFIRMED);
        orderRepository.save(savedOrder);
        log.info("Payment confirmed. Order ID: {} status updated to CONFIRMED", savedOrder.getId());

        // 6. Clear user's Cart
        cart.getCartItems().clear();
        cart.setTotalPrice(BigDecimal.ZERO);
        cartRepository.save(cart);
        log.info("Cart cleared successfully for user: {}", userEmail);

        return mapToResponseDto(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponseDto> getMyOrderHistory(String userEmail) {
        log.info("Fetching order history for user: {}", userEmail);
        return orderRepository.findByUserEmail(userEmail).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponseDto getOrderById(Long orderId, String userEmail) {
        log.info("Fetching order details for ID: {} for user: {}", orderId, userEmail);
        Order order = orderRepository.findByIdAndUserEmail(orderId, userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found or access denied for ID: " + orderId));
        return mapToResponseDto(order);
    }

    @Override
    @Transactional
    public OrderResponseDto updateOrderStatus(Long orderId, String status) {
        log.info("Admin request to update order ID: {} status to {}", orderId, status);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + orderId));

        try {
            OrderStatus newStatus = OrderStatus.valueOf(status.toUpperCase());
            order.setOrderStatus(newStatus);
        } catch (IllegalArgumentException e) {
            log.error("Failed to update status: Invalid order status value {}", status);
            throw new RuntimeException("Invalid order status: " + status);
        }

        Order updatedOrder = orderRepository.save(order);
        log.info("Order ID: {} status updated successfully to {}", orderId, status);
        return mapToResponseDto(updatedOrder);
    }

    /**
     * Simulates payment gateway processing.
     * Throws an exception if payment fails to show transaction rollback logic.
     */
    private void simulatePayment(String userEmail, BigDecimal amount) {
        log.info("Initiating simulated payment process for user {} of amount {}", userEmail, amount);
        
        // Let's simulate a payment limit failure (e.g. over $50,000 triggers card decline)
        if (amount.compareTo(BigDecimal.valueOf(50000)) > 0) {
            log.error("Payment Failed: Card declined for user {}. Limit exceeded.", userEmail);
            throw new RuntimeException("Payment Failed: Card declined. Transaction limit exceeded.");
        }
        
        log.info("Payment SUCCESS for user {}", userEmail);
    }

    private OrderResponseDto mapToResponseDto(Order order) {
        return OrderResponseDto.builder()
                .id(order.getId())
                .totalPrice(order.getTotalPrice())
                .shippingAddress(order.getShippingAddress())
                .orderStatus(order.getOrderStatus())
                .createdAt(order.getCreatedAt())
                .orderItems(order.getOrderItems().stream()
                        .map(item -> OrderItemResponseDto.builder()
                                .id(item.getId())
                                .productId(item.getProduct().getId())
                                .productName(item.getProduct().getName())
                                .quantity(item.getQuantity())
                                .price(item.getPrice())
                                .build())
                        .collect(Collectors.toList()))
                .build();
    }
}
