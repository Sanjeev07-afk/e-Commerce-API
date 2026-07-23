package com.sanjeev.ecommerce_API.service;

import com.sanjeev.ecommerce_API.dto.OrderRequestDto;
import com.sanjeev.ecommerce_API.dto.OrderResponseDto;
import java.util.List;

public interface OrderService {
    OrderResponseDto checkout(OrderRequestDto requestDto, String userEmail);
    List<OrderResponseDto> getMyOrderHistory(String userEmail);
    OrderResponseDto getOrderById(Long orderId, String userEmail);
    OrderResponseDto updateOrderStatus(Long orderId, String status);
}
