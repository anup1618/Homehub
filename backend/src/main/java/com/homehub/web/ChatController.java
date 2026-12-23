package com.homehub.web;

import com.homehub.dto.ChatDtos.ChatRequest;
import com.homehub.dto.ChatDtos.ChatResponse;
import com.homehub.service.ChatAdvisorService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatAdvisorService chatAdvisorService;

    public ChatController(ChatAdvisorService chatAdvisorService) {
        this.chatAdvisorService = chatAdvisorService;
    }

    @PostMapping("/recommend")
    public ChatResponse recommend(@Valid @RequestBody ChatRequest request) {
        return chatAdvisorService.recommend(request);
    }
}
