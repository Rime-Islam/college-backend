import { Purchase } from "./manufacturePurchase.model";

export const generateInvoiceId = async (): Promise<string> => {
  const lastInvoice = await Purchase.findOne(
    {
      invoice_id: { $regex: /^IV-\d{6}$/ }, 
    },
    { invoice_id: 1 },
    { sort: { createdAt: -1 } } 
  );

  if (!lastInvoice?.invoice_id) {
    return "IV-000001";
  }

  const numericPart = lastInvoice.invoice_id.split("-")[1];
  const nextNumber = (Number(numericPart) + 1)
    .toString()
    .padStart(6, "0");

  return `IV-${nextNumber}`;
};

