package com.tracker.backend;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@AutoConfigureMockMvc
class TrackerFlowTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper om;

    private JsonNode json(String body) throws Exception { return om.readTree(body); }

    @Test
    void fullFlow() throws Exception {
        // protected endpoints reject anonymous calls; public ones work
        mvc.perform(get("/api/commitments")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/quote")).andExpect(status().isOk()).andExpect(jsonPath("$.quote").isNotEmpty());

        // signup
        String signup = mvc.perform(post("/api/auth/signup").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"A@b.com\",\"password\":\"password123\",\"fullName\":\"Ann\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String token = json(signup).get("token").asText();
        assertEquals("a@b.com", json(signup).get("email").asText());
        mvc.perform(post("/api/auth/signup").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"a@b.com\",\"password\":\"password123\",\"fullName\":\"Ann\"}"))
                .andExpect(status().isConflict());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"a@b.com\",\"password\":\"wrong\"}")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"a@b.com\",\"password\":\"password123\"}")).andExpect(status().isOk());

        // 16 seeded rows
        String h = "Bearer " + token;
        JsonNode rows = json(mvc.perform(get("/api/commitments").header("Authorization", h))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertEquals(16, rows.size());
        assertEquals("Wake up & hydrate", rows.get(0).get("activity").asText());
        assertEquals("", rows.get(15).get("activity").asText());

        // fill custom slot 14
        String slot14 = rows.get(13).get("id").asText();
        mvc.perform(put("/api/commitments/" + slot14).header("Authorization", h)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"timeSlot\":\"8:00 PM – 8:30 PM\",\"activity\":\"Read\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.activity").value("Read"));
        // add + delete a row
        String added = mvc.perform(post("/api/commitments").header("Authorization", h)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"timeSlot\":\"\",\"activity\":\"\"}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.sortOrder").value(17))
                .andReturn().getResponse().getContentAsString();
        mvc.perform(delete("/api/commitments/" + json(added).get("id").asText()).header("Authorization", h))
                .andExpect(status().isNoContent());

        // submit: 14 scored rows (13 + "Read"), tick the first 7
        StringBuilder items = new StringBuilder();
        for (int i = 0; i < 14; i++) {
            if (i > 0) items.append(',');
            String id = i < 13 ? rows.get(i).get("id").asText() : slot14;
            items.append("{\"commitmentId\":\"").append(id).append("\",\"completed\":").append(i < 7).append('}');
        }
        // also tick an empty custom slot: must be ignored
        items.append(",{\"commitmentId\":\"").append(rows.get(14).get("id").asText()).append("\",\"completed\":true}");
        String today = LocalDate.now(java.time.ZoneId.of("UTC")).toString();
        String body = "{\"date\":\"" + today + "\",\"items\":[" + items + "]}";
        JsonNode res = json(mvc.perform(post("/api/records/submit").header("Authorization", h)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertEquals(14, res.get("totalCount").asInt());
        assertEquals(7, res.get("completedCount").asInt());
        assertEquals(50.0, res.get("completionPercentage").asDouble());
        assertEquals(7, res.get("missedActivities").size());
        assertEquals(14, res.get("singleDayTimeline").size());
        assertEquals(50.0, res.get("singleDayTimeline").get(13).get("cumulativePercentage").asDouble());
        assertEquals(1, res.get("multiDayHistory").size());
        assertFalse(res.get("encouragementMessage").asText().isBlank());

        // resubmit same day = upsert (no unique-constraint error), now all ticked
        String all = body.replace("false", "true");
        JsonNode res2 = json(mvc.perform(post("/api/records/submit").header("Authorization", h)
                        .contentType(MediaType.APPLICATION_JSON).content(all))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertEquals(100.0, res2.get("completionPercentage").asDouble());

        // dashboard
        mvc.perform(get("/api/dashboard/summary").header("Authorization", h))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Ann"))
                .andExpect(jsonPath("$.currentStreak").value(1))
                .andExpect(jsonPath("$.multiDayHistory.length()").value(1));

        // clear
        mvc.perform(delete("/api/records/clear").header("Authorization", h))
                .andExpect(status().isOk()).andExpect(jsonPath("$.commitments.length()").value(16));
        mvc.perform(get("/api/dashboard/summary").header("Authorization", h))
                .andExpect(jsonPath("$.currentStreak").value(0))
                .andExpect(jsonPath("$.multiDayHistory.length()").value(0));
        mvc.perform(get("/api/commitments").header("Authorization", h))
                .andExpect(jsonPath("$.length()").value(16))
                .andExpect(jsonPath("$[13].activity").value(""));
    }

    @Test
    void corsPreflightAllowsFrontend() throws Exception {
        mvc.perform(options("/api/commitments")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "PUT")
                        .header("Access-Control-Request-Headers", "authorization"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }
}
