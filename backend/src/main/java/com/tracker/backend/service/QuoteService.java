package com.tracker.backend.service;

import com.tracker.backend.dto.QuoteResponse;
import java.time.LocalDate;
import java.util.List;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
public class QuoteService {

    private static final List<QuoteResponse> QUOTES = List.of(
            new QuoteResponse("We are what we repeatedly do. Excellence, then, is not an act, but a habit.", "Will Durant"),
            new QuoteResponse("It does not matter how slowly you go as long as you do not stop.", "Confucius"),
            new QuoteResponse("Well begun is half done.", "Aristotle"),
            new QuoteResponse("The journey of a thousand miles begins with a single step.", "Lao Tzu"),
            new QuoteResponse("What we do every day matters more than what we do once in a while.", "Gretchen Rubin"),
            new QuoteResponse("You do not rise to the level of your goals. You fall to the level of your systems.", "James Clear"),
            new QuoteResponse("Motivation is what gets you started. Habit is what keeps you going.", "Jim Ryun"),
            new QuoteResponse("Success is the sum of small efforts, repeated day in and day out.", "Robert Collier"),
            new QuoteResponse("Discipline is the bridge between goals and accomplishment.", "Jim Rohn"),
            new QuoteResponse("Energy and persistence conquer all things.", "Benjamin Franklin"),
            new QuoteResponse("Lost time is never found again.", "Benjamin Franklin"),
            new QuoteResponse("Well done is better than well said.", "Benjamin Franklin"),
            new QuoteResponse("Never put off till tomorrow what may be done today.", "Thomas Jefferson"),
            new QuoteResponse("He who has a why to live can bear almost any how.", "Friedrich Nietzsche"),
            new QuoteResponse("Nothing will work unless you do.", "Maya Angelou"),
            new QuoteResponse("Small deeds done are better than great deeds planned.", "Peter Marshall"),
            new QuoteResponse("Perseverance is not a long race; it is many short races one after the other.", "Walter Elliot"),
            new QuoteResponse("A year from now you may wish you had started today.", "Karen Lamb"),
            new QuoteResponse("Don't watch the clock; do what it does. Keep going.", "Sam Levenson"),
            new QuoteResponse("Courage doesn't always roar. Sometimes courage is the quiet voice at the end of the day saying, 'I will try again tomorrow.'", "Mary Anne Radmacher"),
            new QuoteResponse("Little by little, one travels far.", "J.R.R. Tolkien"),
            new QuoteResponse("Genius is one percent inspiration and ninety-nine percent perspiration.", "Thomas Edison"),
            new QuoteResponse("Amateurs sit and wait for inspiration, the rest of us just get up and go to work.", "Stephen King"),
            new QuoteResponse("The only way to do great work is to love what you do.", "Steve Jobs"),
            new QuoteResponse("Do what you can, with what you have, where you are.", "Theodore Roosevelt"),
            new QuoteResponse("Efforts and courage are not enough without purpose and direction.", "John F. Kennedy"),
            new QuoteResponse("The man who moves a mountain begins by carrying away small stones.", "Confucius"));

    /** One quote per calendar day; the date is the cache key, so each day is computed once and kept in memory. */
    @Cacheable(cacheNames = "dailyQuote", key = "#date")
    public QuoteResponse quoteFor(LocalDate date) {
        int index = (int) Math.floorMod(date.toEpochDay(), (long) QUOTES.size());
        return QUOTES.get(index);
    }
}
