---
title: Invoice
sidebar_position: 2
---

# Invoice

**Invoices** are the core payment primitive of the gateway. They represent a time-bound payment request tied to a
specific _token_ and _blockchain_ network.

When an invoice is created, a unique payment address is generated. The payer is expected to send the required amount to
this address within the invoice lifetime.

Each invoice contains a fixed fiat-denominated price defined by the merchant. The system continuously monitors incoming
blockchain transactions and updates the invoice state based on detected payments and their confirmation status.

Invoices support multiple payment scenarios, including partial payments, overpayments, and expired invoices. Final
invoice resolution is determined based on confirmed blockchain transactions or expiration rules.

## How It Works

1. Create an Invoice.
2. The gateway generates payment details for the selected token and blockchain.
3. The customer sends one or more blockchain transactions.
4. The gateway tracks incoming payments and calculates the invoice status.
5. Payment-level and invoice-level webhooks notify your application about transaction updates and final invoice state
   changes.

---

## Create Invoice

Creates a new invoice and returns the created Invoice object.

```shell title="Request"
curl -X POST "$ZERO_PAY_URL/api/invoice/create" \
  -u "$ZERO_PAY_PROJECT_ID:$ZERO_PAY_PROJECT_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "token": "USDT",
    "blockchain": "ethereum",
    "price": {
      "amount": 500,
      "currency": "USD"
    },
    "reference": null
  }'
```

| Field            | Type             | Description                                                                                 |
|------------------|------------------|---------------------------------------------------------------------------------------------|
| `token`          | `string`         | Cryptocurrency token used for payment (e.g. ETH, BTC).                                      |
| `blockchain`     | `string`         | Blockchain network where the payment will be processed (e.g. ethereum).                     |
| `price.amount`   | `number`         | Invoice amount in fiat currency defined by the merchant.                                    |
| `price.currency` | `string`         | Fiat currency code used for pricing (e.g. USD, EUR).                                        |
| `reference`      | `string \| null` | Merchant-defined data used to associate gateway entities with internal application records. |

> **Using `reference`**
>
> The `reference` field is not interpreted by the gateway and is returned unchanged in Retrieve API responses and
> webhook
> notifications.
>
> A common integration pattern is to store the identifier of your internal record in `reference`. For example, your
> application may generate a UUID, use it as the primary key in its own database, and include the same value when
> creating
> the entity via the API.
>
> This allows webhook handlers to locate the corresponding local record immediately without maintaining an additional
> mapping between internal identifiers and gateway identifiers.
---

## Invoice Object

The Invoice object represents the current state of an invoice.

| Field                     | Type             | Description                                                                      |
|---------------------------|------------------|----------------------------------------------------------------------------------|
| `id`                      | `string`         | Unique invoice identifier.                                                       |
| `token`                   | `string`         | Cryptocurrency used for payment.                                                 |
| `blockchain`              | `string`         | Blockchain network used by the invoice.                                          |
| `address`                 | `string`         | Deposit address assigned to the invoice.                                         |
| `status`                  | `string`         | Current invoice status.                                                          |
| `rates.vsFiat`            | `string`         | Exchange rate used to convert the fiat amount into cryptocurrency.               |
| `rates.vsCrypto`          | `string`         | Inverse exchange rate used for reference.                                        |
| `pricing.fiat.amount`     | `string`         | Requested fiat amount.                                                           |
| `pricing.fiat.currency`   | `string`         | Fiat currency.                                                                   |
| `pricing.crypto.amount`   | `string`         | Cryptocurrency amount to be paid.                                                |
| `pricing.crypto.currency` | `string`         | Cryptocurrency symbol.                                                           |
| `totals.confirmed`        | `string`         | Total confirmed amount received.                                                 |
| `totals.pending`          | `string`         | Total amount detected but not yet confirmed.                                     |
| `totals.remaining`        | `string`         | Remaining amount required to complete the invoice.                               |
| `meta.memo`               | `string`         | Numeric memo/tag value used by supported blockchain networks.                    |
| `meta.description`        | `string \| null` | Optional invoice description.                                                    |
| `meta.reference`          | `string \| null` | Optional data.                                                                   |
| `meta.tolerancePercent`   | `number`         | Allowed payment deviation before an invoice is considered underpaid or overpaid. |
| `txs`                     | `Transaction[]`  | Transactions associated with the invoice.                                        |
| `txs[].id`                | `string`         | Transaction identifier.                                                          |
| `txs[].txid`              | `string`         | Blockchain transaction hash.                                                     |
| `txs[].amount`            | `string`         | Transaction amount.                                                              |
| `txs[].status`            | `string`         | Transaction status.                                                              |
| `txs[].detectedAt`        | `string`         | Timestamp when the transaction was first detected.                               |
| `projectId`               | `string`         | Identifier of the project that owns the invoice.                                 |
| `expiresAt`               | `string`         | Invoice expiration time (ISO 8601).                                              |
| `createdAt`               | `string`         | Invoice creation time (ISO 8601).                                                |

### Statuses

The `status` field represents the current state of the Invoice.

| Status      | Description                                                      |
|-------------|------------------------------------------------------------------|
| `pending`   | Invoice is active and has not reached a final payment state yet. |
| `underpaid` | Received payments are less than the required amount.             |
| `paid`      | Required payment amount has been fully received.                 |
| `overpaid`  | Received payments exceed the required amount.                    |
| `expired`   | Invoice expired before receiving the required payment amount.    |

The `status` field is the source of truth for the current Invoice state. Do not calculate Invoice status manually from
payment amounts.

Payment-level webhook events represent individual blockchain transactions, while invoice-level webhook events represent
changes to this aggregated status.

### Example

```json
{
  "id": "705cbb0a-50bb-4bbc-a2c2-50b038596e3e",
  "token": "USDT",
  "blockchain": "ethereum",
  "address": "0x962e3a8247d53ed08896354519eb2a46a427f1bd",
  "status": "pending",
  "rates": {
	"vsFiat": "0.998923999999999865",
	"vsCrypto": "1.001077159023109000"
  },
  "pricing": {
	"fiat": {
	  "amount": "500.00",
	  "currency": "USD"
	},
	"crypto": {
	  "amount": "500.53858",
	  "currency": "USDT"
	}
  },
  "totals": {
	"confirmed": "0.000000",
	"pending": "0.000000",
	"remaining": "500.538580"
  },
  "meta": {
	"memo": "10002",
	"reference": null,
	"description": null,
	"tolerancePercent": 1
  },
  "txs": [],
  "projectId": "e6bcb77d-0c94-4101-b72f-bc88cde07867",
  "expiresAt": "2026-08-02T10:18:00.000Z",
  "createdAt": "2026-08-02T09:18:04.897Z"
}
```

---

## Retrieve Invoice

Retrieves the latest state of an invoice.

To retrieve an invoice, provide its unique identifier in the `id` query parameter.

```shell title="Request"
curl -X GET \
  "$ZERO_PAY_URL/api/invoice/retrieve?id=705cbb0a-50bb-4bbc-a2c2-50b038596e3e" \
  -u "$ZERO_PAY_PROJECT_ID:$ZERO_PAY_PROJECT_SECRET"
```

Returns an [Invoice Object](#invoice-object).

## Building a Payment Page

To build a custom payment page, use the Invoice object returned by the API.

The payment page should display the required payment details and provide the customer with clear instructions on how to
complete the payment.

### Payment Details

Extract the following fields from the Invoice object:

| Field                   | Description                                          |
|-------------------------|------------------------------------------------------|
| `token`                 | Cryptocurrency token required for payment.           |
| `blockchain`            | Blockchain network where the payment should be sent. |
| `address`               | Payment address generated for the Invoice.           |
| `pricing.crypto.amount` | Exact amount required for payment.                   |
| `expiresAt`             | Time when the Invoice expires.                       |

These values should be displayed to the customer in your payment interface.

For better user experience, it is recommended to generate a QR code containing the payment details, especially for
mobile wallet users.

### Amount Formatting

The crypto amount may contain a long fractional part depending on token precision.

For display purposes, the amount can be shortened to improve readability.

When shortening the amount, always round up the last visible digit. The displayed amount must never be
lower than the required payment amount, as this may result in an underpayment.

A slightly higher payment amount is acceptable.

### Example Payment Page

A payment page can be implemented using the Invoice object:

![Invoice Page](../../static/images/invoice-page.png "Invoice Page")

## Webhook

Invoice webhooks are divided into two categories:

- **Invoice-level events**
- **Payment-level events**

### Invoice-level Events

Invoice-level events indicate that the overall invoice state has changed.

These events contain only the Invoice identifier. After receiving one of these events, retrieve the latest Invoice state
using the Retrieve API.

Supported events:

| Event               | Description                                         |
|---------------------|-----------------------------------------------------|
| `invoice:paid`      | The invoice has been paid successfully.             |
| `invoice:underpaid` | The invoice was paid below the required amount.     |
| `invoice:overpaid`  | The invoice received more than the required amount. |
| `invoice:expired`   | The invoice expired before being fully paid.        |

All invoice-level events share the same payload structure. Only the `event` field differs.

#### Example

```json
{
  "id": "1",
  "event": "invoice:paid",
  "data": {
	"id": "705cbb0a-50bb-4bbc-a2c2-50b038596e3e",
	"meta": {
	  "reference": null
	}
  },
  "timestamp": "2026-08-02T09:18:06.253Z"
}
```

---

### Payment-level Events

Payment-level events represent individual blockchain transactions associated with an Invoice.

Unlike invoice-level events, these events already contain all information required to process the payment and typically
do not require an additional Retrieve API request.

Supported events:

| Event                       | Description                                                                   |
|-----------------------------|-------------------------------------------------------------------------------|
| `invoice:payment:pending`   | Transaction detected but not yet confirmed.                                   |
| `invoice:payment:confirmed` | Transaction has reached the required number of confirmations.                 |
| `invoice:payment:failed`    | Transaction became invalid (for example, due to a blockchain reorganization). |

All payment-level events share the same payload structure. Only the `event` field differs.

#### Example

```json
{
  "id": "c2d4c264-15bb-43d4-a8d3-b782b92bb7f1",
  "event": "invoice:payment:confirmed",
  "data": {
	"id": "705cbb0a-50bb-4bbc-a2c2-50b038596e3e",
	"tx": {
	  "id": "4f89d3a2-1b7c-4e5f-9a2d-8c3b7e1a6f0d",
	  "txid": "0xf241bfea3516287926391649037dc57f19f772fa5c8256878d3ba00f27e0b850",
	  "token": "USDT",
	  "amount": "500.538580",
	  "blockchain": "ethereum",
	  "detectedAt": "2026-08-02T09:18:05.672Z"
	},
	"meta": {
	  "reference": null
	}
  },
  "timestamp": "2026-08-02T09:18:06.253Z"
}
```