# Transaction flow

Quest owner creates an OPEN Quest. A lender selects an owned AVAILABLE item and claims through a conditional Quest update inside a SQLite transaction; only one claim can win. Owner accepts or rejects. Accept creates one transaction. Each party confirms handover; the second confirmation changes transaction to BORROWED. Borrower requests return; lender confirms actual return and completes it. A party can open a dispute before completion. Status events are recorded with actor and timestamp.

No payment or deposit is required. Meeting location and private messaging are not implemented. Current lifecycle has not yet received automated concurrency/integration coverage.
