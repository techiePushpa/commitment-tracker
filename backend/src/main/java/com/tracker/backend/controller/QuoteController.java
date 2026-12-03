package com.tracker.backend.controller;

import com.tracker.backend.config.AppProperties;
import com.tracker.backend.dto.QuoteResponse;
import com.tracker.backend.service.QuoteService;
import java.time.LocalDate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/quote")
public class QuoteController {

    private final QuoteService quoteService;
    private final AppProperties props;

    public QuoteController(QuoteService quoteService, AppProperties props) {
        this.quoteService = quoteService;
        this.props = props;
    }

    @GetMapping
    public QuoteResponse quote() {
        return quoteService.quoteFor(LocalDate.now(props.zone()));
    }
}
