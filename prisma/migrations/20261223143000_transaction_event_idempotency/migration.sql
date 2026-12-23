-- Prevent duplicate copies of a transaction actor event.
CREATE UNIQUE INDEX "TransactionEvent_transactionId_actorId_eventType_key" ON "TransactionEvent"("transactionId", "actorId", "eventType");
