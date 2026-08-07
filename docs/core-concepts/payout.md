---
sidebar_position: 4
title: Payout
---

# Payout

Payouts allow you to programmatically send cryptocurrency payments to external wallet addresses.

A payout represents a fixed amount transfer in a selected token and blockchain network. After creation, the gateway
processes the transaction asynchronously and tracks its lifecycle until it reaches a final state.

Payouts can be used for:

- User withdrawals
- Balance payouts
- Affiliate rewards
- Automated transfers
- Treasury operations

> Currently, payouts are supported only for **EVM-compatible networks** and **TRON**.

> Payout amount and network fees are deducted from the available balance of the selected token and blockchain.

## How It Works

1. Create a Payout.
2. The gateway validates the request and schedules the transfer.
3. The blockchain transaction is created and broadcasted.
4. The gateway tracks the transaction status.
5. Receive a webhook notification when the payout reaches a final state.

---

## Create Payout

Creates a new payout and returns the created Payout object.

```shell title="Request"
curl -X POST "$ZERO_PAY_URL/api/payout/create" \
  -u "$ZERO_PAY_PROJECT_ID:$ZERO_PAY_PROJECT_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "100",
    "token": "USDT",
    "blockchain": "ethereum",
    "recipient": "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    "reference": null
  }'
```

| Field        | Type             | Description                                                                      |
|--------------|------------------|----------------------------------------------------------------------------------|
| `amount`     | `string`         | Amount to send in the selected token.                                            |
| `token`      | `string`         | Token used for the payout.                                                       |
| `blockchain` | `string`         | Blockchain network used for the transfer.                                        |
| `recipient`  | `string`         | Recipient wallet address.                                                        |
| `reference`  | `string \| null` | Merchant-defined identifier returned in API responses and webhook notifications. |

> **Using `reference`**
>
> The `reference` field can contain an identifier from your internal system, such as a withdrawal ID or user ID.
>
> This allows webhook handlers to associate payout events with existing records without maintaining additional mappings.

---

## Payout Object

The Payout object represents an outgoing blockchain transfer.

| Field          | Type             | Description                                                                                                                          |
|----------------|------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| `id`           | `string`         | Unique payout identifier.                                                                                                            |
| `amount`       | `string`         | Payout amount in the selected token.                                                                                                 |
| `token`        | `string`         | Token used for the payout.                                                                                                           |
| `blockchain`   | `string`         | Blockchain network used for the transfer.                                                                                            |
| `recipient`    | `string`         | Destination wallet address.                                                                                                          |
| `status`       | `string`         | Current payout processing status.                                                                                                    |
| `reference`    | `string \| null` | Merchant-defined identifier.                                                                                                         |
| `feeCost`      | `string`         | Network fee paid in the native blockchain token. The value may decrease after creation when the final transaction fee is calculated. |
| `tx`           | `object \| null` | Blockchain transaction information. Available after transaction creation.                                                            |
| `errorMessage` | `string \| null` | Error description when payout processing fails.                                                                                      |
| `finishedAt`   | `string \| null` | ISO 8601 timestamp when payout reached a final state.                                                                                |
| `createdAt`    | `string`         | ISO 8601 timestamp when payout was created.                                                                                          |


The `tx` field is `null` until the blockchain transaction is created.

| Field  | Type     | Description                        |
|--------|----------|------------------------------------|
| `txid` | `string` | Blockchain transaction identifier. |
| `raw`  | `string` | Signed raw transaction data.       |

### Statuses

A payout is processed asynchronously and can have the following statuses:

| Status                | Description                                               |
|-----------------------|-----------------------------------------------------------|
| `planned`             | Payout has been created and is waiting for processing.    |
| `transaction-created` | Blockchain transaction has been created.                  |
| `broadcasted`         | Transaction has been submitted to the blockchain network. |
| `completed`           | Payout has been successfully completed.                   |
| `failed`              | Payout processing failed.                                 |

Only final states (`completed` and `failed`) produce webhook notifications.

### Example

```json
{
  "id": "1be7d1ff-80ca-44e4-96f8-e47659b54df9",
  "amount": "100",
  "token": "USDT",
  "blockchain": "ethereum",
  "recipient": "0xfbbb31ca0a74f3fd5d24c30392e8245f30bbd99d",
  "status": "planned",
  "reference": null,
  "feeCost": "0.000189186",
  "tx": null,
  "errorMessage": null,
  "finishedAt": null,
  "createdAt": "2026-08-02T21:23:44.439Z"
}
```





---

## Retrieve Payout

Retrieves the current Payout object.

To retrieve a Payout, provide its unique identifier in the `id` query parameter.

```shell title="Request"
curl -X GET \
  "$ZERO_PAY_URL/api/payout/retrieve?id=1be7d1ff-80ca-44e4-96f8-e47659b54df9" \
  -u "$ZERO_PAY_PROJECT_ID:$ZERO_PAY_PROJECT_SECRET"
```

Returns a [Payout Object](#payout-object).

---

## Webhook

Payout webhooks are **status-level events**.

They are thin notifications that indicate that a payout reached a final state. After receiving a webhook notification,
retrieve the latest Payout state using the Retrieve API.

Supported events:

| Event              | Description                             |
|--------------------|-----------------------------------------|
| `payout:completed` | Payout has been successfully completed. |
| `payout:failed`    | Payout processing failed.               |

All payout-level events share the same payload structure. Only the `event` field differs.

### Example

```json title="payout:completed"
{
  "id": "35cd762e-3d47-4f7a-a683-b2027c2902bd",
  "event": "payout:completed",
  "data": {
	"id": "1be7d1ff-80ca-44e4-96f8-e47659b54df9",
	"meta": {
	  "reference": null
	}
  },
  "timestamp": "2026-08-02T09:18:06.253Z"
}
```

---

## Webhook Handling

Payout webhook notifications should be processed idempotently.

Webhook delivery follows an at-least-once model, meaning the same notification may be delivered multiple times.

After receiving a payout webhook:

1. Verify the webhook signature.
2. Check that the webhook notification has not already been processed.
3. Retrieve the latest payout state using the Retrieve API.
4. Update your internal records based on the payout status.