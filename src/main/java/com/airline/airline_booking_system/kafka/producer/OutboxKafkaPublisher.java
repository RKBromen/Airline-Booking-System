package com.airline.airline_booking_system.kafka.producer;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Service;

import com.airline.airline_booking_system.outbox.entity.OutboxEvent;
import tools.jackson.databind.node.ObjectNode;
import tools.jackson.databind.json.JsonMapper;

import lombok.extern.slf4j.Slf4j;

import java.util.concurrent.CompletableFuture;
import java.time.ZoneOffset;

@Service
@Slf4j
public class OutboxKafkaPublisher {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final JsonMapper jsonMapper;

    public OutboxKafkaPublisher(
            @Qualifier("outboxKafkaTemplate") KafkaTemplate<String, String> kafkaTemplate,
            JsonMapper jsonMapper) {
        this.kafkaTemplate = kafkaTemplate;
        this.jsonMapper = jsonMapper;
    }

    public CompletableFuture<SendResult<String, String>> publish(
            OutboxEvent event) {
        ObjectNode envelope = jsonMapper.createObjectNode();
        envelope.put("eventId", event.getId().toString());
        envelope.put("aggregateId", event.getAggregateId());
        envelope.put("eventType", event.getEventType());
        envelope.put("eventVersion", event.getEventVersion());
        if (event.getCreatedAt() != null) {
            envelope.put("occurredAt", event.getCreatedAt().toInstant(ZoneOffset.UTC).toString());
        }
        envelope.set("payload", event.getPayload());

        return kafkaTemplate.send(
                event.getTopic(),
                event.getMessageKey(),
                envelope.toString());
    }
}
